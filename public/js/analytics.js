/* Google Analytics 4 for this site: measurement ID G-EQEY7TMWNW, loaded directly with gtag.js (no Tag Manager).
   Loaded straight after the gtag.js tag in <head>, so these rules apply from the first hit.

   What is sent: page views (with traffic source, referrer and utm_ campaign tags) and these events:
     calculator_start      first time someone changes an input in a tool on this page   {tool_id}
     tool_use              a file is chosen or dropped into a tool                       {tool_id, action}
     calculation_complete  a tool produces a result                                      {tool_id}
     file_download         a report, PDF, spreadsheet or document is downloaded/printed  {tool_id, file_extension, method}
     contact_click         an email, phone or contact/enquiry link or button is used     {link_type, link_text}
     generate_lead         an enquiry form is sent successfully                          {form_id}
     sign_up               a newsletter or updates sign-up is sent successfully          {form_id}
     outbound_link         a link to another website is followed                         {link_domain, link_url, social}
   Never sent: anything typed into a form or calculator, results, file names or contents, email addresses,
   the # part of addresses, or any query parameter other than utm_ campaign tags.
   Advertising storage, Google Signals and ad personalisation are always off.
   Opt-out: "Turn off analytics" on the privacy page stores mfb-analytics-off = 1 in local storage; GA is then disabled
   in this browser (ga-disable flag), so nothing is sent at all. */
(function () {
  var ID = 'G-EQEY7TMWNW';
  var KEY = 'mfb-analytics-off';
  var off = false;
  try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (off) window['ga-disable-' + ID] = true;

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  // Addresses: keep utm_ campaign tags, drop every other parameter and the # part
  function clean(href) {
    try {
      var u = new URL(href, location.href), keep = new URLSearchParams();
      u.searchParams.forEach(function (v, k) { if (/^utm_/i.test(k)) keep.append(k, v); });
      var q = keep.toString();
      return u.origin + u.pathname + (q ? '?' + q : '');
    } catch (e) { return ''; }
  }
  var ref = '';
  try { if (document.referrer) { var r = new URL(document.referrer); ref = r.origin + r.pathname; } } catch (e) {}

  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: off ? 'denied' : 'granted' });
  gtag('js', new Date());
  gtag('config', ID, { page_location: clean(location.href), page_referrer: ref, allow_google_signals: false, allow_ad_personalization_signals: false });

  function send(name, params) { if (!off) gtag('event', name, params || {}); }
  window.gaEvent = send;

  var page = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/';
  function toolId(el) {
    var t = el && el.closest && el.closest('[data-ga-tool],[data-tool],form[id],[id$="calculator"],[id$="Calculator"]');
    var id = t && (t.getAttribute('data-ga-tool') || t.getAttribute('data-tool') || t.id);
    return (id || page).slice(0, 80);
  }
  function txt(el) { return (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); }

  // ---- Forms: enquiry and sign-up forms are never treated as tools, and their contents are never read ----
  function isLeadForm(f) {
    if (!f || f.tagName !== 'FORM') return false;
    var a = (f.getAttribute('action') || '').toLowerCase();
    return /formspree|netlify|thank|thanks/.test(a) || f.hasAttribute('data-netlify') || f.hasAttribute('data-formspree') ||
      /enquir|contact|signup|sign-up|updates|newsletter/i.test((f.id || '') + ' ' + (f.getAttribute('name') || '') + ' ' + (f.className || '')) ||
      !!(f.querySelector('input[type=email]') && f.querySelector('textarea'));
  }
  function formKind(f) { return /signup|sign-up|updates|newsletter/i.test((f.id || '') + ' ' + (f.getAttribute('name') || '') + ' ' + (f.className || '')) ? 'sign_up' : 'generate_lead'; }
  function formName(f) { return (f.getAttribute('name') || f.id || 'enquiry').slice(0, 40); }

  // Netlify forms (and any form that posts to a thank-you page): count it when the thank-you page loads,
  // which only happens when the submission was accepted.
  var PENDING = 'ga-pending-form';
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!e.isTrusted || !isLeadForm(f)) return;
    var a = f.getAttribute('action') || '';
    if (f.hasAttribute('data-netlify') || (/thank/i.test(a) && !/formspree/.test(a)) || (a && a.charAt(0) === '/' && !/formspree/.test(a))) {
      try { sessionStorage.setItem(PENDING, JSON.stringify({ kind: formKind(f), id: formName(f), to: a })); } catch (err) {}
    } else if (/formspree\.io/.test(a) && !f.hasAttribute('data-formspree') && !f.hasAttribute('data-ga-ajax')) {
      // A plain post to Formspree leaves the site, so success can't be seen here; record the attempt.
      send('form_submit', { form_id: formName(f) });
    }
  }, true);
  try {
    var pend = JSON.parse(sessionStorage.getItem(PENDING) || 'null');
    if (pend) {
      sessionStorage.removeItem(PENDING);
      var landed = location.pathname.replace(/\/$/, '');
      var target = String(pend.to || '').replace(/^\.?\//, '/').replace(/\/$/, '');
      if (!target || landed.indexOf(target.replace(/\.html$/, '')) > -1 || /thank/i.test(landed)) send(pend.kind, { form_id: pend.id });
    }
  } catch (e) {}

  // Forms sent in the background (Formspree with fetch, EmailJS report emails): count only a successful reply
  if (window.fetch) {
    var _fetch = window.fetch;
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var p = _fetch.apply(this, arguments);
      if (/formspree\.io|api\.emailjs\.com/.test(url)) {
        var f = document.activeElement && document.activeElement.closest ? document.activeElement.closest('form') : null;
        p.then(function (res) {
          if (res && res.ok) {
            if (/emailjs/.test(url)) send('generate_lead', { form_id: 'report_email' });
            else send(f ? formKind(f) : 'generate_lead', { form_id: f ? formName(f) : 'enquiry' });
          }
        }).catch(function () {});
      }
      return p;
    };
  }

  // Older EmailJS and Formspree libraries use XMLHttpRequest rather than fetch
  if (window.XMLHttpRequest) {
    var _open = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m, url) {
      try {
        if (/formspree\.io|api\.emailjs\.com/.test(String(url))) {
          var isEmail = /emailjs/.test(String(url));
          this.addEventListener('load', function () { if (this.status >= 200 && this.status < 300) send('generate_lead', { form_id: isEmail ? 'report_email' : 'enquiry' }); });
        }
      } catch (e) {}
      return _open.apply(this, arguments);
    };
  }

  // ---- Tools and calculators ----
  var started = {}, completed = {}, timers = {}, uploads = {};
  function complete(id) { if (completed[id]) return; completed[id] = 1; send('calculation_complete', { tool_id: id }); }
  window.gaComplete = function (id) { complete(id || page); };
  var CALC_BUTTON = /calculat|see (my |the )?results|show (my |the )?results|get (my |the |an )?(results|estimate|quote)|analys|work (it )?out|run (the )?(model|analysis)/i;
  var hasButton = {};

  function onInput(e) {
    if (!e.isTrusted) return;
    var el = e.target;
    if (!el || !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) return;
    if (el.type === 'search' || el.closest('[role=search],[data-search]')) return;
    var f = el.closest('form');
    if (isLeadForm(f)) return;
    var id = toolId(el);
    if (el.type === 'file') {
      if (e.type === 'change' && el.files && el.files.length) { uploads[id] = 1; send('tool_use', { tool_id: id, action: 'file_upload' }); watchResults(id); }
      return;
    }
    if (!started[id]) { started[id] = 1; send('calculator_start', { tool_id: id }); }
    // Only a visible Calculate button counts: some tools show one on phones and update as you type on desktop
    var root = el.closest('[data-ga-tool],[data-tool],form,main') || document.body;
    hasButton[id] = Array.prototype.some.call(root.querySelectorAll('button,input[type=submit],input[type=button]'), function (bt) { return bt.offsetParent !== null && CALC_BUTTON.test(txt(bt) || bt.value || ''); });
    // Tools that update as you type: a result is "complete" two seconds after the last change
    if (!hasButton[id]) { clearTimeout(timers[id]); timers[id] = setTimeout(function () { complete(id); }, 2000); }
  }
  document.addEventListener('input', onInput, true);
  document.addEventListener('change', onInput, true);

  // Tools with a "Calculate" / "See my results" / "Analyse" button
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    var b = e.target.closest && e.target.closest('button,input[type=submit],input[type=button]');
    if (!b || isLeadForm(b.closest('form')) || !CALC_BUTTON.test(txt(b) || b.value || '')) return;
    var id = toolId(b);
    if (!started[id]) { started[id] = 1; send('calculator_start', { tool_id: id }); }
    setTimeout(function () {
      var err = document.querySelector('[role=alert]:not(:empty),.error:not(:empty),.field-error:not(:empty)');
      if (!err || !err.offsetParent) complete(id);
    }, 800);
  }, true);

  // Dropped files (the half-hourly analysers): only the fact of an upload is sent, never the file
  document.addEventListener('drop', function (e) {
    if (!e.isTrusted || !e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
    var id = toolId(e.target); uploads[id] = 1; send('tool_use', { tool_id: id, action: 'file_upload' }); watchResults(id);
  }, true);

  // After an upload, the analysis is complete when new result sections (headings or charts) appear and settle
  function watchResults(id) {
    if (!window.MutationObserver || completed[id]) return;
    var before = document.querySelectorAll('main h2, main h3, main canvas, main svg').length, t;
    var mo = new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var now = document.querySelectorAll('main h2, main h3, main canvas, main svg').length;
        if (now > before + 1) { mo.disconnect(); complete(id); }
      }, 1200);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 120000);
  }

  // ---- Downloads: links to files, generated reports (PDF, CSV, Excel) and Print / Save as PDF ----
  var FILE = /\.(pdf|csv|xlsx?|docx?|pptx?|zip|txt|json|ics)$/i;
  function extOf(a) {
    var d = a.getAttribute('download') || '', h = a.getAttribute('href') || '';
    var m = (d.match(FILE) || (h.indexOf('blob:') === 0 || h.indexOf('data:') === 0 ? null : h.split(/[?#]/)[0].match(FILE)));
    if (m) return m[1].toLowerCase();
    var dm = h.match(/^data:([a-z]+\/[a-z0-9.+-]+)/i);
    if (dm) return /pdf/.test(dm[1]) ? 'pdf' : /csv/.test(dm[1]) ? 'csv' : /sheet|excel/.test(dm[1]) ? 'xlsx' : 'file';
    return a.hasAttribute('download') ? 'file' : '';
  }
  var lastDl = 0;
  function download(a, how) {
    var ext = extOf(a); if (!ext) return false;
    var now = Date.now(); if (now - lastDl < 700) return true; lastDl = now;
    send('file_download', { tool_id: toolId(a), file_extension: ext, method: how });
    return true;
  }
  // Reports made in the browser click a temporary link that may never be on the page
  var _click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { try { if (this.hasAttribute('download')) download(this, 'generated'); } catch (e) {} return _click.apply(this, arguments); };
  var _dispatch = EventTarget.prototype.dispatchEvent;
  EventTarget.prototype.dispatchEvent = function (ev) {
    try { if (this instanceof HTMLAnchorElement && ev && ev.type === 'click' && this.hasAttribute('download') && !document.contains(this)) download(this, 'generated'); } catch (e) {}
    return _dispatch.apply(this, arguments);
  };
  if (window.print) {
    var _print = window.print;
    window.print = function () { var n = Date.now(); if (n - lastDl > 700) { lastDl = n; send('file_download', { tool_id: page, file_extension: 'pdf', method: 'print' }); } return _print.apply(this, arguments); };
  }

  // ---- Link clicks: downloads, contact, outbound ----
  var SOCIAL = /(^|\.)(facebook|fb|instagram|x|twitter|t|linkedin|lnkd|tiktok|youtube|youtu|reddit|whatsapp|wa|threads|bsky|pinterest)\.(com|be|me|net|app|co)$/;
  var CONTACT_TEXT = /contact|enquir|get in touch|talk to us|request a call|book a call|speak to|email us|call us/i;
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a[href],button');
    if (!el) return;
    if (el.tagName === 'BUTTON') {
      if (e.isTrusted && !el.closest('form') && CONTACT_TEXT.test(txt(el))) send('contact_click', { link_type: 'button', link_text: txt(el) });
      return;
    }
    var href = el.getAttribute('href') || '';
    if (/^mailto:/i.test(href)) { send('contact_click', { link_type: 'email', link_text: 'email' }); return; }
    if (/^tel:/i.test(href)) { send('contact_click', { link_type: 'phone', link_text: 'phone' }); return; }
    if (download(el, 'link')) return;
    var u; try { u = new URL(el.href, location.href); } catch (err) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    if (u.hostname === location.hostname) {
      if (/contact|enquir/i.test(u.pathname) || CONTACT_TEXT.test(txt(el))) send('contact_click', { link_type: 'contact_page', link_text: txt(el) });
      return;
    }
    send('outbound_link', { link_domain: u.hostname, link_url: u.origin + u.pathname, social: SOCIAL.test(u.hostname) ? 'yes' : 'no' });
  }, true);

  // ---- Privacy page switch ----
  function wire() {
    var btn = document.querySelector('[data-analytics-toggle]'), state = document.querySelector('[data-analytics-state]');
    if (!btn) return;
    function show() {
      var isOff = false; try { isOff = localStorage.getItem(KEY) === '1'; } catch (e) {}
      btn.textContent = isOff ? 'Turn analytics back on' : 'Turn off analytics';
      if (state) state.textContent = isOff ? 'Analytics is off on this device.' : 'Analytics is on on this device.';
    }
    btn.hidden = false;
    btn.addEventListener('click', function () {
      try { if (localStorage.getItem(KEY) === '1') localStorage.removeItem(KEY); else localStorage.setItem(KEY, '1'); } catch (e) {}
      show();
    });
    show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
