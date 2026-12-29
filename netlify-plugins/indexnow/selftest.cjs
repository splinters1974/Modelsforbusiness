// Run: node --test netlify-plugins/indexnow/selftest.cjs   (no network: search engines and the live site are faked)
const test = require('node:test'); const assert = require('node:assert'); const fs = require('fs'); const os = require('os'); const path = require('path');
process.env.INDEXNOW_RETRY_MS = '1';
const plugin = require('./index.js');
const host = 'example.co.uk'; const key = 'abcdef1234567890'; const O = `https://${host}`;
const page = (p, body, head = '') => `<html><head><title>${p}</title><link rel="canonical" href="${O}${p}">${head}</head><body><nav>menu</nav><main>${body}</main><footer>f</footer></body></html>`;
const file = (p) => (p.endsWith('/') ? `${p}index.html` : `${p}.html`);

function site() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ixn-')); process.chdir(dir);
  const s = { dir, pages: {}, posts: [], status: 200, live: {}, cache: null, last: '', cacheOn: true, robots: 'User-agent: *\nAllow: /\n', keyLive: true };
  s.deploy = async (context = 'production') => {
    process.env.CONTEXT = context;
    const pub = path.join(dir, 'pub'); fs.rmSync(pub, { recursive: true, force: true }); fs.rmSync(path.join(dir, '.indexnow-state'), { recursive: true, force: true }); fs.mkdirSync(pub);
    for (const [p, html] of Object.entries(s.pages)) { const f = path.join(pub, file(p)); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); }
    fs.writeFileSync(path.join(pub, 'sitemap.xml'), `<urlset>${Object.keys(s.pages).map((p) => `<url><loc>${O}${p}</loc><lastmod>2026-12-28</lastmod></url>`).join('')}</urlset>`);
    fs.writeFileSync(path.join(pub, 'robots.txt'), s.robots); fs.writeFileSync(path.join(pub, `${key}.txt`), `${key}\n`);
    const utils = { status: { show: (x) => { s.last = x.summary; } }, cache: {
      restore: async () => { if (s.cache) fs.cpSync(s.cache, path.join(dir, '.indexnow-state'), { recursive: true }); },
      save: async () => { s.cache = path.join(dir, 'cache'); fs.rmSync(s.cache, { recursive: true, force: true }); fs.cpSync(path.join(dir, '.indexnow-state'), s.cache, { recursive: true }); } } };
    global.fetch = async (url, o = {}) => {
      if (url === 'https://api.indexnow.org/indexnow') { s.posts.push(JSON.parse(o.body)); return new Response('', { status: s.status }); }
      const p = url.slice(O.length);
      if (p === `/${key}.txt`) return new Response(s.keyLive ? key : 'x', { status: s.keyLive ? 200 : 404 });
      if (p === '/indexnow-state.json') return s.liveState ? new Response(s.liveState) : new Response('', { status: 404 });
      if (p in s.live) return new Response(null, { status: s.live[p] });
      return s.pages[p] ? new Response(s.pages[p]) : new Response('', { status: 404 });
    };
    const before = s.posts.length;
    await plugin.onPostBuild({ constants: { PUBLISH_DIR: pub }, inputs: { host, key }, utils });
    await plugin.onSuccess({ utils });
    const f = path.join(pub, 'indexnow-state.json'); if (context === 'production' && fs.existsSync(f)) s.liveState = fs.readFileSync(f, 'utf8');
    return s.posts.slice(before).flatMap((b) => b.urlList.map((u) => u.slice(O.length))).sort();
  };
  s.pages = { '/': page('/', 'home'), '/a': page('/a', 'alpha'), '/b/': page('/b/', 'beta') };
  return s;
}

test('first deploy sends every page once, with the right key; an identical deploy sends nothing', async () => {
  const s = site(); assert.deepEqual(await s.deploy(), ['/', '/a', '/b/']);
  assert.deepEqual([s.posts[0].host, s.posts[0].key, s.posts[0].keyLocation], [host, key, `${O}/${key}.txt`]);
  assert.deepEqual(await s.deploy(), []); assert.deepEqual(await s.deploy(), []);
});
test('new, changed and deleted pages are sent; others are not', async () => {
  const s = site(); await s.deploy(); delete s.pages['/b/']; s.pages['/a'] = page('/a', 'alpha two'); s.pages['/c'] = page('/c', 'new');
  assert.deepEqual(await s.deploy(), ['/a', '/b/', '/c']); assert.match(s.last, /1 new, 1 updated, 1 removed/); assert.deepEqual(await s.deploy(), []);
});
test('styling, script, menu and footer changes are not material', async () => {
  const s = site(); await s.deploy();
  s.pages['/a'] = page('/a', '<div class="new"> alpha<script>x()</script></div>', '<link rel="stylesheet" href="/v2.css">').replace('menu', 'new menu').replace('>f<', '>2027<');
  assert.deepEqual(await s.deploy(), []);
});
test('noindex pages and pages with another canonical are never announced; turning noindex on is', async () => {
  const s = site(); s.pages['/x'] = page('/x', 'x', '<meta name="robots" content="noindex">'); s.pages['/y'] = page('/y', 'y').replace(`${O}/y`, 'https://other.co.uk/y');
  assert.deepEqual(await s.deploy(), ['/', '/a', '/b/']);
  s.pages['/a'] = page('/a', 'alpha', '<meta name="robots" content="noindex">'); assert.deepEqual(await s.deploy(), ['/a']);
});
test('a failed submission is retried on the next deploy', async () => {
  const s = site(); await s.deploy(); s.pages['/a'] = page('/a', 'v2'); s.status = 403; await s.deploy(); assert.match(s.last, /failed/); await s.deploy('deploy-preview');
  assert.match(fs.readFileSync(path.join(s.dir, 'pub', 'indexnow-state.json'), 'utf8'), /lastFailure.*HTTP 403/);
  s.status = 202; assert.deepEqual(await s.deploy(), ['/a']); assert.deepEqual(await s.deploy(), []);
});
test('clearing the build cache does not re-send pages', async () => {
  const s = site(); await s.deploy(); await s.deploy(); s.cache = null; assert.deepEqual(await s.deploy(), []);
});
test('a page that is not live is held back, then sent when it is', async () => {
  const s = site(); s.live['/a'] = 500; assert.deepEqual(await s.deploy(), ['/', '/b/']); delete s.live['/a']; assert.deepEqual(await s.deploy(), ['/a']);
});
test('previews, blocked robots.txt and a missing live key send nothing', async () => {
  const s = site(); assert.deepEqual(await s.deploy('deploy-preview'), []); assert.match(s.last, /3 public pages/);
  s.robots = 'User-agent: *\nDisallow: /\n'; assert.deepEqual(await s.deploy(), []);
  s.robots = 'User-agent: *\nAllow: /\n'; s.keyLive = false; assert.deepEqual(await s.deploy(), []); s.keyLive = true; assert.equal((await s.deploy()).length, 3);
});
test('history from How Much Actually\'s earlier plugin is carried over', async () => {
  const s = site(); s.cache = path.join(s.dir, 'cache'); fs.mkdirSync(s.cache); fs.writeFileSync(path.join(s.cache, 'last.json'), '{"date":"2026-12-28"}');
  assert.deepEqual(await s.deploy(), []); s.pages['/a'] = page('/a', 'v2'); assert.deepEqual(await s.deploy(), ['/a']);
});
