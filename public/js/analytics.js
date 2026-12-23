/* Google Analytics 4, privacy-first, shared across the How Much Actually portfolio (version 2).
   This copy is for Models for Business (measurement ID G-EQEY7TMWNW). gtag.js loads asynchronously in <head>;
   this file is loaded straight after it and must never break the page: every call is wrapped and
   becomes a no-op if analytics is blocked, offline or turned off.

   EVENTS (explicit: sent from the site's own code at the moment the thing happens)
     calculator_start      visitor first changes an input in a calculator      tool_id | calculator_id, tool_category
     calculation_complete  calculator produced a valid result                   tool_id | calculator_id, tool_category
     tool_open             an interactive tool is opened                        tool_id, tool_category
     tool_action           a named action inside a tool (fixed list)            tool_id | calculator_id, action
     analysis_start        data processing starts                               tool_id, analysis_source
     analysis_complete     data processing finished successfully                tool_id, analysis_source
     report_export         a report was generated for export                    tool_id | calculator_id, report_type
     share_result          a result-sharing feature was used                    tool_id | calculator_id, method
     generate_lead         an enquiry was accepted by the form service          form_id
     sign_up               a subscription was accepted                          form_id
   EVENTS (from links, by what the link is, not by guessing)
     file_download         link to an existing file (pdf, xlsx, docx...)        file_extension, link_type
     contact_click         email, phone or contact-page link, or [data-ga-contact]   link_type
     outbound_link         link to another website                              link_domain, social, link_type
     internal_link         link from one tool to another on this site           link_type, tool_id | calculator_id

   Only the event names and parameters listed above can be sent. Every value must be a short fixed
   identifier (lower case letters, numbers, _ . -); anything else is dropped before it leaves the page.
   Never sent: inputs, results, meter data, file names, form contents, emails, phone numbers, the # part
   of addresses, or any query parameter except recognised utm_ campaign tags with safe values.

   Links to sister websites carry utm_source=<this site>, utm_medium=referral, utm_campaign=portfolio
   and utm_content=<header|footer|body>, so each property can see which site sent the visit. No
   cross-domain linking of visitor identities. Advertising storage, Google Signals and ad
   personalisation are always off. Opt-out: the privacy page button stores mfb-analytics-off = 1 locally and
   GA is then disabled in that browser, so nothing is sent and links are left untouched. */
(function () {
  if (window.siteAnalytics) return;               // never load twice
  var SITE = {"id": "G-EQEY7TMWNW", "key": "mfb-analytics-off", "domain": "modelsforbusiness.co.uk", "contactPath": "^/contact/?$", "toolPath": "^/business-tools/[a-z0-9-]+/([a-z0-9-]+)/?$", "groups": [["^/business-tools/[a-z0-9-]+/[a-z0-9-]+", "tools"], ["^/business-tools", "tool_index"], ["^/solutions", "solutions"], ["^/guides", "guides"], ["^/(contact|thank-you)", "contact"], ["^/(bespoke-solutions|spreadsheet-transformation|commercial-model-review|pricing)", "services"], ["^/$", "home"], [".", "about"]], "sisters": ["howmuchactually.com", "hhinsights.co.uk", "uksolarcalculator.co.uk", "hospitalenergy.co.uk", "cityenergypartnerships.co.uk", "kinetic-energy.co.uk"]};
  var ID = SITE.id, KEY = SITE.key;
  var off = false;
  try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (off) window['ga-disable-' + ID] = true;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  // ---- Addresses: only recognised campaign tags with safe values survive ----
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id'];
  var SAFE_UTM = /^[A-Za-z0-9 ._+|:()\/-]{1,100}$/;
  function personal(v) { return v.indexOf('@') > -1 || /\d[\d ()+-]{7,}\d/.test(v); }
  function clean(href) {
    try {
      var u = new URL(href, location.href), keep = new URLSearchParams();
      u.searchParams.forEach(function (v, k) {
        k = k.toLowerCase();
        if (UTM.indexOf(k) > -1 && SAFE_UTM.test(v) && !personal(v)) keep.append(k, v);
      });
      var q = keep.toString();
      return u.origin + u.pathname + (q ? '?' + q : '');
    } catch (e) { return ''; }
  }
  var ref = '';
  try { if (document.referrer) { var r = new URL(document.referrer); ref = r.origin + r.pathname; } } catch (e) {}
  var path = location.pathname;
  function group() { for (var i = 0; i < (SITE.groups || []).length; i++) if (new RegExp(SITE.groups[i][0]).test(path)) return SITE.groups[i][1]; return 'other'; }

  var cfg = { page_location: clean(location.href), page_referrer: ref, content_group: group(), allow_google_signals: false, allow_ad_personalization_signals: false };
  if (SITE.edition) cfg.site_edition = SITE.edition;
  try {
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: off ? 'denied' : 'granted' });
    gtag('js', new Date());
    gtag('config', ID, cfg);
  } catch (e) {}

  // ---- The one way events are sent ----
  var EVENTS = {
    calculator_start: ['tool_id', 'calculator_id', 'tool_category'],
    calculation_complete: ['tool_id', 'calculator_id', 'tool_category'],
    tool_open: ['tool_id', 'tool_category'],
    tool_action: ['tool_id', 'calculator_id', 'action'],
    analysis_start: ['tool_id', 'analysis_source'],
    analysis_complete: ['tool_id', 'analysis_source'],
    report_export: ['tool_id', 'calculator_id', 'report_type'],
    share_result: ['tool_id', 'calculator_id', 'method'],
    generate_lead: ['form_id'],
    sign_up: ['form_id'],
    file_download: ['file_extension', 'link_type'],
    contact_click: ['link_type'],
    outbound_link: ['link_domain', 'social', 'link_type'],
    internal_link: ['link_type', 'tool_id', 'calculator_id']
  };
  var FIXED = /^[a-z0-9_.-]{1,60}$/;
  var HOST = /^[a-z0-9.-]{1,100}$/;
  var once = {};
  function loaded() { return !!(window.google_tag_manager || window.google_tag_data); }

  /* track(name, params, opts)
       opts.once  key: send at most once per page view for this key
       opts.then  function to run after the hit is handed over (or straight away when analytics is
                  off or blocked), used before navigating away so the hit isn't lost */
  function track(name, params, opts) {
    opts = opts || {};
    var done = false;
    function go() { if (done) return; done = true; if (typeof opts.then === 'function') { try { opts.then(); } catch (e) { setTimeout(function () { throw e; }); } } }
    try {
      var allowed = EVENTS[name];
      if (!allowed || off) return go();
      if (opts.once) { var k = name + '|' + opts.once; if (once[k]) return go(); once[k] = 1; }
      var p = {};
      for (var key in (params || {})) {
        if (allowed.indexOf(key) < 0) continue;
        var v = String(params[key]).toLowerCase();
        if (key === 'link_domain' ? HOST.test(v) : FIXED.test(v)) p[key] = v;
      }
      if (typeof opts.then === 'function') {
        if (!loaded()) { gtag('event', name, p); return go(); }
        p.transport_type = 'beacon';
        p.event_callback = go;
        p.event_timeout = 800;
        setTimeout(go, 900);
      }
      gtag('event', name, p);
      if (typeof opts.then !== 'function') go();
    } catch (e) { go(); }
  }
  window.siteAnalytics = { track: track, enabled: function () { return !off; } };

  // ---- Calculators declared in the page: <div data-ga-tool="id" data-ga-category="..."> ----
  // calculator_start is sent on the first real change inside a declared calculator. Completion is
  // always sent by the calculator's own code (it alone knows when a result is valid).
  function onFirstInput(e) {
    try {
      if (!e.isTrusted) return;
      var el = e.target; if (!el || !el.closest || !/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || el.type === 'file') return;
      var t = el.closest('[data-ga-tool]'); if (!t || t.getAttribute('data-ga-start') === 'off') return;
      var id = t.getAttribute('data-ga-tool'), cat = t.getAttribute('data-ga-category');
      track('calculator_start', cat ? { tool_id: id, tool_category: cat } : { tool_id: id }, { once: id });
    } catch (err) {}
  }
  document.addEventListener('input', onFirstInput, true);
  document.addEventListener('change', onFirstInput, true);

  // ---- Forms that confirm success by loading a thank-you page (Netlify forms) ----
  // <form data-ga-form="enquiry" data-ga-event="generate_lead" data-ga-success="page">
  var PENDING = 'ga-pending-form';
  document.addEventListener('submit', function (e) {
    try {
      var f = e.target;
      if (!e.isTrusted || !f.getAttribute || f.getAttribute('data-ga-success') !== 'page') return;
      var to = new URL(f.getAttribute('action') || location.href, location.href).pathname;
      sessionStorage.setItem(PENDING, JSON.stringify({ ev: f.getAttribute('data-ga-event') || 'generate_lead', id: f.getAttribute('data-ga-form') || 'enquiry', to: to.replace(/(index)?\.html$/, '').replace(/\/$/, ''), at: Date.now() }));
    } catch (err) {}
  }, true);
  try {
    var pend = JSON.parse(sessionStorage.getItem(PENDING) || 'null');
    if (pend) {
      sessionStorage.removeItem(PENDING);
      var here = path.replace(/(index)?\.html$/, '').replace(/\/$/, '');
      if (Date.now() - pend.at < 60000 && here === pend.to) track(pend.ev, { form_id: pend.id });
    }
  } catch (e) {}

  // ---- Links ----
  var SOCIAL = /(^|\.)(facebook|fb|instagram|x|twitter|t|linkedin|lnkd|tiktok|youtube|youtu|reddit|whatsapp|wa|threads|bsky|pinterest)\.(com|be|me|net|app|co)$/;
  var FILE = /\.(pdf|csv|xlsx?|docx?|pptx?|zip|ics)$/i;
  var SISTERS = SITE.sisters || [];
  function sister(host) { host = host.replace(/^www\./, ''); for (var i = 0; i < SISTERS.length; i++) if (host === SISTERS[i]) return true; return false; }
  function placement(a) { return a.closest('header,nav') ? 'header' : a.closest('footer') ? 'footer' : 'body'; }
  function tag(a, u) {
    // Campaign tags on links between the sites, added at the moment of the click
    if (off || u.searchParams.has('utm_source')) return;
    u.searchParams.set('utm_source', SITE.domain);
    u.searchParams.set('utm_medium', 'referral');
    u.searchParams.set('utm_campaign', 'portfolio');
    u.searchParams.set('utm_content', placement(a));
    a.href = u.toString();
  }
  function toolOf(p) { var m = SITE.toolPath ? p.match(new RegExp(SITE.toolPath)) : null; return m ? m[1] : null; }
  function onLink(e) {
    try {
      var a = e.target.closest && e.target.closest('a[href],[data-ga-contact]');
      if (!a) return;
      if (a.hasAttribute('data-ga-contact')) { track('contact_click', { link_type: a.getAttribute('data-ga-contact') || 'button' }); return; }
      var href = a.getAttribute('href') || '';
      if (/^mailto:/i.test(href)) { track('contact_click', { link_type: 'email' }); return; }
      if (/^tel:/i.test(href)) { track('contact_click', { link_type: 'phone' }); return; }
      var u = new URL(a.href, location.href);
      if (!/^https?:$/.test(u.protocol)) return;
      var m = u.pathname.match(FILE);
      if (m && !a.hasAttribute('data-ga-skip')) { track('file_download', { file_extension: m[1].toLowerCase(), link_type: u.hostname === location.hostname ? 'resource' : 'external' }); return; }
      if (u.hostname === location.hostname) {
        if (SITE.contactPath && new RegExp(SITE.contactPath).test(u.pathname)) { track('contact_click', { link_type: 'contact_page' }); return; }
        var from = toolOf(path), to = toolOf(u.pathname);
        if (to && (from ? from !== to : a.hasAttribute('data-ga-link'))) {
          var lt = a.getAttribute('data-ga-link') || (a.closest('[data-ga-related]') ? 'related' : 'tool_to_tool');
          track('internal_link', SITE.calculatorIds ? { link_type: lt, calculator_id: to } : { link_type: lt, tool_id: to });
        }
        return;
      }
      if (sister(u.hostname)) { tag(a, u); track('outbound_link', { link_domain: u.hostname.replace(/^www\./, ''), social: 'no', link_type: 'sister_site' }); return; }
      var soc = SOCIAL.test(u.hostname);
      track('outbound_link', { link_domain: u.hostname.replace(/^www\./, ''), social: soc ? 'yes' : 'no', link_type: soc ? 'social' : (a.getAttribute('data-ga-link') || 'external') });
    } catch (err) {}
  }
  document.addEventListener('click', onLink, true);
  // Middle-click and "open in new tab" don't fire click; tag sister links before they open
  document.addEventListener('mousedown', function (e) {
    try {
      if (e.button !== 1) return;
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var u = new URL(a.href, location.href); if (sister(u.hostname)) tag(a, u);
    } catch (err) {}
  }, true);

  // ---- Privacy page switch ----
  function wire() {
    try {
      var btn = document.querySelector('[data-analytics-toggle]'), state = document.querySelector('[data-analytics-state]');
      if (!btn) return;
      var show = function () {
        var isOff = false; try { isOff = localStorage.getItem(KEY) === '1'; } catch (e) {}
        btn.textContent = isOff ? 'Turn analytics back on' : 'Turn off analytics';
        if (state) state.textContent = isOff ? 'Analytics is off on this device.' : 'Analytics is on on this device.';
      };
      btn.hidden = false;
      btn.addEventListener('click', function () {
        try { if (localStorage.getItem(KEY) === '1') localStorage.removeItem(KEY); else localStorage.setItem(KEY, '1'); } catch (e) {}
        show();
      });
      show();
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
