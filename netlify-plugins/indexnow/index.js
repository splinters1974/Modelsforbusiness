// IndexNow: after a successful production deploy, tells Bing and the other participating search engines which
// public pages were added, materially changed or removed. The same file is used on every site; the domain and key
// are set per site in netlify.toml.
//
// - Pages come from the built sitemap. noindex pages, and pages whose canonical points elsewhere, are never sent.
// - "Changed" means the title, description, canonical, main text, links or image descriptions changed. Styling,
//   scripts, menus and footers don't count, so a redesign or a rebuild doesn't re-send every page.
// - What was last accepted is kept in Netlify's build cache. A copy, /indexnow-state.json, goes out with the site,
//   so clearing the build cache doesn't re-send everything. If a submission fails, those pages go next time.
// - Previews never send. Their copy of /indexnow-state.json shows the last accepted submission, and any failure since.
// - Nothing in here can fail or delay a deploy going live.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ENDPOINT = 'https://api.indexnow.org/indexnow';
const CACHE_DIR = '.indexnow-state';
const STATE_FILE = 'indexnow-state.json';
const MAX_URLS = 10000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const attr = (tag, name) => ((tag || '').match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')) || []).slice(1).find((v) => v !== undefined) || '';
const findTag = (html, name, key, value) => (html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || []).find((t) => attr(t, key).toLowerCase() === value);
const isNoindex = (html) => /noindex|\bnone\b/i.test(attr(findTag(html, 'meta', 'name', 'robots'), 'content'));

function fingerprint(html) {
  const main = (html.match(/<main\b[\s\S]*<\/main>/i) || html.match(/<body\b[\s\S]*<\/body>/i) || [html])[0]
    .replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|nav|footer|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
  const tags = (name, key) => (main.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || []).map((t) => attr(t, key));
  const parts = [
    (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '',
    attr(findTag(html, 'meta', 'name', 'description'), 'content'),
    attr(findTag(html, 'link', 'rel', 'canonical'), 'href'),
    main.replace(/<[^>]+>/g, ' '), tags('a', 'href').join(' '), tags('img', 'alt').join(' ')
  ].map((s) => s.replace(/\s+/g, ' ').trim());
  return crypto.createHash('sha256').update(parts.join('\n')).digest('hex').slice(0, 16);
}

function sitemapEntries(pub, host, file) {
  const xml = fs.readFileSync(path.join(pub, file), 'utf8');
  if (/<sitemapindex\b/i.test(xml)) {
    return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].flatMap((m) => sitemapEntries(pub, host, new URL(m[1]).pathname.slice(1)));
  }
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
    url: ((m[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1] || '').replace(/&amp;/g, '&'),
    lastmod: ((m[1].match(/<lastmod>\s*([^<\s]+)/) || [])[1] || '').slice(0, 10)
  }));
}

function collectPages(pub, host) {
  const index = ['sitemap-index.xml', 'sitemap.xml'].find((f) => fs.existsSync(path.join(pub, f)));
  if (!index) throw new Error('no sitemap found in the published folder');
  const pages = {}; const lastmods = {}; const skipped = [];
  for (const { url, lastmod } of sitemapEntries(pub, host, index)) {
    let u; try { u = new URL(url); } catch { skipped.push(`${url} (not a valid address)`); continue; }
    if (u.origin !== `https://${host}`) { skipped.push(`${url} (not on https://${host})`); continue; }
    const p = decodeURIComponent(u.pathname);
    const file = (p.endsWith('/') ? [`${p}index.html`] : [p, `${p}.html`, `${p}/index.html`])
      .map((f) => path.join(pub, f)).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { skipped.push(`${url} (no page found)`); continue; }
    const html = fs.readFileSync(file, 'utf8');
    const canonical = attr(findTag(html, 'link', 'rel', 'canonical'), 'href');
    if (isNoindex(html)) { skipped.push(`${url} (noindex)`); continue; }
    if (canonical && canonical !== url) { skipped.push(`${url} (canonical is ${canonical})`); continue; }
    pages[url] = fingerprint(html); lastmods[url] = lastmod;
  }
  return { pages, lastmods, skipped };
}

function diff(before, now) {
  return {
    added: Object.keys(now).filter((u) => !(u in before)),
    updated: Object.keys(now).filter((u) => u in before && before[u] !== now[u]),
    removed: Object.keys(before).filter((u) => !(u in now))
  };
}

const get = (url) => fetch(url, { redirect: 'manual', headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'indexnow-deploy-check' }, signal: AbortSignal.timeout(10000) });
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const valid = (s) => !!(s && s.pages && typeof s.pages === 'object');

async function previousState(origin, lastmods, pages, utils) {
  await utils.cache.restore(CACHE_DIR);
  const cached = readJson(path.join(CACHE_DIR, STATE_FILE));
  if (valid(cached)) return { ...cached, source: 'build cache' };
  // The live copy is only trusted once a submission has been accepted.
  try {
    const res = await get(`${origin}/${STATE_FILE}`);
    if (res.status === 200) { const live = await res.json(); if (valid(live) && live.lastSubmission) return { ...live, source: 'live site' }; }
  } catch { /* first run, or site unreachable: treat as no history */ }
  // How Much Actually's first plugin stored only the date of its last accepted submission.
  const legacy = readJson(path.join(CACHE_DIR, 'last.json'));
  if (legacy && legacy.date) {
    return { pages: Object.fromEntries(Object.entries(pages).filter(([u]) => lastmods[u] && lastmods[u] <= legacy.date)), lastSubmission: { at: legacy.date, status: 'accepted by the earlier plugin' }, source: `earlier plugin, ${legacy.date}` };
  }
  return { pages: {}, lastSubmission: null, source: 'none (first run)' };
}

// Only announce what is really live: new and changed pages must load, removed pages must be gone, moved or noindex.
async function checkLive(changes) {
  const ok = { send: [], forget: [], problems: [] };
  const jobs = [...changes.added, ...changes.updated].map((u) => [u, false]).concat(changes.removed.map((u) => [u, true]));
  const worker = async () => {
    for (let job; (job = jobs.shift());) {
      const [url, gone] = job;
      try {
        const res = await get(url);
        if (!gone) { if (res.status === 200) ok.send.push(url); else ok.problems.push(`${url} returned ${res.status}`); }
        else if ([301, 302, 307, 308, 404, 410].includes(res.status)) ok.send.push(url);
        else if (res.status === 200) { if (isNoindex(await res.text())) ok.send.push(url); else ok.forget.push(url); }
        else ok.problems.push(`${url} returned ${res.status}`);
      } catch (e) { ok.problems.push(`${url}: ${e.message}`); }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  ok.send.sort();
  return ok;
}

async function keyIsLive(origin, key) {
  for (let i = 0; i < 5; i++) {
    try { const res = await get(`${origin}/${key}.txt`); if (res.status === 200 && (await res.text()).trim() === key) return true; } catch { /* try again */ }
    await wait(Number(process.env.INDEXNOW_RETRY_MS || 3000));
  }
  return false;
}

async function submit(host, key, urlList) {
  let last = '';
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList })
      });
      if (res.status === 200 || res.status === 202) return { ok: true, status: res.status };
      last = `HTTP ${res.status} ${(await res.text()).slice(0, 200)}`.trim();
      if (res.status !== 429 && res.status < 500) break;
    } catch (e) { last = e.message; }
    await wait(Number(process.env.INDEXNOW_RETRY_MS || 3000) * (i + 1));
  }
  return { ok: false, status: last };
}

let run = null;
const report = (utils, summary, text = '') => {
  console.log(`IndexNow: ${summary}${text ? `\n${text}` : ''}`);
  utils.status.show({ title: 'IndexNow', summary, text });
};

module.exports = {
  async onPostBuild({ constants, inputs, utils }) {
    run = null;
    try {
      const { host, key } = inputs;
      const pub = constants.PUBLISH_DIR;
      const origin = `https://${host}`;
      const keyFile = path.join(pub, `${key}.txt`);
      if (!/^[A-Za-z0-9-]{8,128}$/.test(key) || !fs.existsSync(keyFile) || fs.readFileSync(keyFile, 'utf8').trim() !== key) {
        return report(utils, 'off: the key file is missing or does not match the key in netlify.toml');
      }
      const robots = path.join(pub, 'robots.txt');
      if (fs.existsSync(robots) && /^Disallow:\s*\/\s*$/m.test(fs.readFileSync(robots, 'utf8'))) return report(utils, 'off: robots.txt blocks search engines');
      const { pages, lastmods, skipped } = collectPages(pub, host);
      const before = await previousState(origin, lastmods, pages, utils);
      const { source, ...state } = before;
      fs.writeFileSync(path.join(pub, STATE_FILE), JSON.stringify(state));
      if (process.env.CONTEXT !== 'production') {
        return report(utils, `preview only, nothing sent. ${Object.keys(pages).length} public pages found, ${skipped.length} skipped`, [`Last accepted submission (${source}): ${JSON.stringify(state.lastSubmission)}`, ...(state.lastFailure ? [`Last attempt failed: ${JSON.stringify(state.lastFailure)}`] : []), ...skipped].join('\n'));
      }
      run = { host, key, origin, pages, skipped, before };
    } catch (e) { report(utils, `could not prepare (the deploy is unaffected): ${e.message}`); }
  },

  async onSuccess({ utils }) {
    if (!run) return;
    try {
      const { host, key, origin, pages, skipped, before } = run;
      const changes = diff(before.pages, pages);
      const count = changes.added.length + changes.updated.length + changes.removed.length;
      const notes = [`History: ${before.source}`, ...skipped.map((s) => `Not eligible: ${s}`)];
      const save = async (state) => {
        fs.mkdirSync(CACHE_DIR, { recursive: true });
        fs.writeFileSync(path.join(CACHE_DIR, STATE_FILE), JSON.stringify(state));
        await utils.cache.save(CACHE_DIR);
      };
      if (!count) {
        await save({ pages: before.pages, lastSubmission: before.lastSubmission });
        return report(utils, `no public pages changed, nothing sent (${Object.keys(pages).length} checked)`, notes.join('\n'));
      }
      // Failures are kept too, so a refusal can't go unnoticed: they show in the next deploy's /indexnow-state.json.
      const fail = async (reason, text) => {
        await save({ pages: before.pages, lastSubmission: before.lastSubmission, lastFailure: { at: new Date().toISOString(), reason } });
        return report(utils, `${reason}. Will retry on the next deploy`, text);
      };
      if (!(await keyIsLive(origin, key))) return fail('nothing sent: the key file is not live');
      const live = await checkLive(changes);
      const after = { ...before.pages };
      live.forget.forEach((u) => delete after[u]);
      const urls = live.send.slice(0, MAX_URLS);
      let lastSubmission = before.lastSubmission; let summary = 'nothing sent: no changed page passed the live check';
      if (urls.length) {
        const result = await submit(host, key, urls);
        if (!result.ok) return fail(`submission failed: ${result.status}`, urls.join('\n'));
        urls.forEach((u) => { if (u in pages) after[u] = pages[u]; else delete after[u]; });
        lastSubmission = { at: new Date().toISOString(), status: result.status, urls: urls.length };
        const n = (list) => list.filter((u) => urls.includes(u)).length;
        summary = `HTTP ${result.status} accepted for ${urls.length} URL(s): ${n(changes.added)} new, ${n(changes.updated)} updated, ${n(changes.removed)} removed`;
      }
      await save({ pages: after, lastSubmission });
      report(utils, summary, [...notes, ...live.problems.map((p) => `Held back: ${p}`), ...urls].join('\n'));
    } catch (e) { report(utils, `failed (the deploy is live and unaffected): ${e.message}`); }
  }
};
