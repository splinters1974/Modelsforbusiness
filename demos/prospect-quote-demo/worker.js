// Models for Business: password-protected prospect demo (Quote approval tool).
// Change CONFIG per prospect. Secrets: DEMO_PASSWORD, COOKIE_SECRET.
const CONFIG = {
  client: 'Northbridge Facilities Ltd',
  clientShort: 'Northbridge',
  example: true, // shows the "fictional example" banner
  brand: '#1e5aa8', brandDark: '#143f78', brandTint: '#e8f0fb',
  dayRates: { 'Engineer': 450, 'Supervisor': 520, 'Apprentice': 240 },
  overheadPct: 12,
  contingency: { 'Low risk': 3, 'Medium risk': 5, 'High risk': 10 },
  targetMargin: 28,
  marginFloor: 22,
  managerDiscountLimit: 5,
  directorValue: 100000,
};
const COOKIE = 'mfb_demo';
const DAYS = 7;

const enc = new TextEncoder();
async function sign(value, secret) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' }[c]));
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function validCookie(req, env) {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await sign(exp, env.COOKIE_SECRET));
}
const HEAD = { 'x-robots-tag': 'noindex, nofollow', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', 'cache-control': 'no-store' };
const html = (body, status = 200, extra = {}) => new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', ...HEAD, ...extra } });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CSS = `:root{--b:${CONFIG.brand};--bd:${CONFIG.brandDark};--bt:${CONFIG.brandTint};--navy:#14283f;--ink:#24313d;--ink2:#4e5d6a;--rule:#dfe5ea;--good:#24834a;--warn:#b7791f;--bad:#c44040}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:radial-gradient(50% 60% at 90% 0%,var(--bt) 0%,transparent 70%),#f7f9fa}
header{background:var(--bd);color:#fff;padding:14px 24px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
header b{font-size:1.05rem}header span,header a{font-size:.85rem;color:#d6e2f2}
.ex{background:#fbf3e3;color:#85570a;text-align:center;font-size:.82rem;padding:6px 12px}
main{max-width:1080px;margin:0 auto;padding:30px 20px 56px}h1{font-family:Georgia,serif;color:var(--navy);font-size:clamp(1.7rem,1.2rem + 2vw,2.4rem);margin:0 0 6px}
.lede{color:var(--ink2);max-width:62ch;margin:0 0 24px;line-height:1.55}
.grid{display:grid;gap:20px}@media(min-width:860px){.grid{grid-template-columns:1fr 1.1fr}}
.card{background:#fff;border:1px solid var(--rule);border-radius:14px;padding:22px;box-shadow:0 18px 36px -28px rgba(20,40,63,.45)}
h2{font-size:1rem;margin:0 0 6px;color:var(--navy)}label{display:block;font-weight:600;font-size:.9rem;margin:12px 0 5px}
input,select{width:100%;border:1px solid #c9d3db;border-radius:8px;padding:10px;font:inherit;background:#fff}
input:focus,select:focus{outline:none;border-color:var(--b);box-shadow:0 0 0 3px var(--bt)}
.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.k{font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--b);margin:0 0 6px}
.big{font-size:2.3rem;font-weight:800;color:var(--navy);margin:0;font-variant-numeric:tabular-nums}
ul.r{list-style:none;padding:0;margin:14px 0 0}ul.r li{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--rule);font-variant-numeric:tabular-nums}ul.r li:last-child{border:0}
.st{margin-top:16px;border-radius:10px;padding:14px 16px;border-left:5px solid;line-height:1.45}.st b{display:block;font-size:1.05rem}
.ok{background:#e9f5ee;border-color:var(--good)}.mg{background:#fbf3e3;border-color:var(--warn)}.dr{background:#fbeeee;border-color:var(--bad)}
.rules{font-size:.85rem;color:var(--ink2);margin:14px 0 0;padding-left:18px}.btn{display:inline-block;background:var(--b);color:#fff;border:0;border-radius:8px;padding:11px 18px;font:inherit;font-weight:700;cursor:pointer}
.note{font-size:.8rem;color:var(--ink2);margin-top:22px}@media print{header a,.btn,.ex{display:none}body{background:#fff}}`;

function loginPage(error = false) {
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(CONFIG.clientShort)} demo · sign in</title><style>${CSS}
.login{max-width:420px;margin:8vh auto 0}</style></head><body>
<header><b>${esc(CONFIG.client)}</b><span>Prepared by Models for Business</span></header>
${CONFIG.example ? '<div class="ex">Fictional example client, for demonstration</div>' : ''}
<main><form class="card login" method="post" action="/login">
<p class="k">Private demo</p><h1>Quote approval tool</h1>
<p class="lede">This demo was prepared for ${esc(CONFIG.client)}. Enter the password you were sent to continue.</p>
<label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" required autofocus>
${error ? '<p style="color:var(--bad);font-size:.9rem;margin:10px 0 0">That password didn\'t work. Please try again.</p>' : ''}
<p style="margin:18px 0 0"><button class="btn" type="submit">Open the demo</button></p>
</form></main></body></html>`;
}

function appPage() {
  const C = JSON.stringify(CONFIG);
  const opts = (o) => Object.keys(o).map((k) => `<option>${esc(k)}</option>`).join('');
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(CONFIG.clientShort)} · Quote approval tool</title><style>${CSS}</style></head><body>
<header><b>${esc(CONFIG.client)}</b><span>Quote approval tool · <a href="/logout">Sign out</a></span></header>
${CONFIG.example ? '<div class="ex">Fictional example client. Rates and rules are made up for this demo.</div>' : ''}
<main><h1>Price a job and check it against policy</h1>
<p class="lede">Built around ${esc(CONFIG.clientShort)}'s own day rates, overhead recovery and approval rules. Every quote is priced the same way, and anything outside policy is flagged before it goes out.</p>
<div class="grid"><form class="card" id="f" autocomplete="off">
<h2>Job details</h2>
<label for="job">Job reference</label><input id="job" value="NB-2481 Plant room refurbishment">
<div class="row"><div><label for="role">Labour grade</label><select id="role">${opts(CONFIG.dayRates)}</select></div><div><label for="days">Labour days</label><input id="days" inputmode="decimal" value="24"></div></div>
<div class="row"><div><label for="mat">Materials (£)</label><input id="mat" inputmode="decimal" value="18500"></div><div><label for="sub">Subcontract (£)</label><input id="sub" inputmode="decimal" value="6200"></div></div>
<div class="row"><div><label for="risk">Job risk</label><select id="risk">${opts(CONFIG.contingency)}</select></div><div><label for="disc">Discount (%)</label><input id="disc" inputmode="decimal" value="0"></div></div>
</form>
<section class="card" aria-live="polite"><p class="k">Price to quote</p><p class="big" id="price"></p>
<ul class="r"><li><span>Labour</span><b id="lab"></b></li><li><span>Direct costs</span><b id="dir"></b></li><li><span>Overheads (${CONFIG.overheadPct}%)</span><b id="oh"></b></li><li><span>Contingency</span><b id="ct"></b></li><li><span>Total cost</span><b id="tc"></b></li><li><span>Margin achieved</span><b id="ma"></b></li></ul>
<div class="st" id="st"></div>
<ol class="rules"><li>Price is set for a ${CONFIG.targetMargin}% gross margin.</li><li>A manager approves discounts up to ${CONFIG.managerDiscountLimit}%, or any margin below ${CONFIG.targetMargin}%.</li><li>A director approves margins below ${CONFIG.marginFloor}%, or quotes over £${CONFIG.directorValue.toLocaleString('en-GB')}.</li></ol>
<p style="margin:16px 0 0"><button class="btn" type="button" id="pr">Print or save as PDF</button></p></section></div>
<p class="note">A demonstration prepared by Models for Business. Nothing you enter is stored. Figures are estimates.</p></main>
<script>const C=${C};const g=(i)=>document.getElementById(i);const n=(i)=>{const x=parseFloat(String(g(i).value).replace(/[£,%\\s]/g,''));return isFinite(x)?x:0};const f=(x)=>'£'+Math.round(x).toLocaleString('en-GB');
function run(){const lab=C.dayRates[g('role').value]*n('days');const dir=lab+n('mat')+n('sub');const oh=dir*C.overheadPct/100;const ct=(dir+oh)*C.contingency[g('risk').value]/100;const tc=dir+oh+ct;
const list=tc/(1-C.targetMargin/100);const d=Math.max(0,n('disc'));const price=list*(1-d/100);const m=price>0?(price-tc)/price*100:0;
g('lab').textContent=f(lab);g('dir').textContent=f(dir);g('oh').textContent=f(oh);g('ct').textContent=f(ct);g('tc').textContent=f(tc);g('price').textContent=f(price);g('ma').textContent=m.toFixed(1)+'%';
const why=[];let lvl='ok';if(m<C.marginFloor||price>C.directorValue){lvl='dr';if(m<C.marginFloor)why.push('margin is below the '+C.marginFloor+'% floor');if(price>C.directorValue)why.push('value is over '+f(C.directorValue))}
else if(d>C.managerDiscountLimit||m<C.targetMargin-0.05){lvl='mg';if(d>C.managerDiscountLimit)why.push('discount is over '+C.managerDiscountLimit+'%');if(m<C.targetMargin-0.05)why.push('margin is below the '+C.targetMargin+'% target')}
const t={ok:['Within policy','Ready to send.'],mg:['Needs manager approval','Because the '+why.join(' and the ')+'.'],dr:['Needs director approval','Because the '+why.join(' and the ')+'.']}[lvl];
const s=g('st');s.className='st '+lvl;s.innerHTML='<b>'+t[0]+'</b>'+t[1]}
g('f').addEventListener('input',run);g('f').addEventListener('change',run);g('pr').addEventListener('click',()=>print());run();</script></body></html>`;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/login' && req.method === 'POST') {
      const form = await req.formData();
      const pw = String(form.get('password') || '');
      if (!env.DEMO_PASSWORD || !safeEqual(pw, env.DEMO_PASSWORD)) {
        await new Promise((r) => setTimeout(r, 800));
        return html(loginPage(true), 401);
      }
      const exp = String(Date.now() + DAYS * 864e5);
      const val = encodeURIComponent(`${exp}.${await sign(exp, env.COOKIE_SECRET)}`);
      return new Response(null, { status: 303, headers: { ...HEAD, location: '/', 'set-cookie': `${COOKIE}=${val}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax` } });
    }
    if (url.pathname === '/logout') {
      return new Response(null, { status: 303, headers: { ...HEAD, location: '/', 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` } });
    }
    if (url.pathname !== '/') return new Response('Not found', { status: 404, headers: HEAD });
    return (await validCookie(req, env)) ? html(appPage()) : html(loginPage());
  },
};
