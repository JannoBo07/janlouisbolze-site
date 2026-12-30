/* Besucherzählung ohne Cookies an den eigenen Server, siehe /datenschutz (Abschnitt 4) */
(function () {
  var h = location.hostname;
  if (h !== 'janlouisbolze.com' && h !== 'www.janlouisbolze.com') return;
  var q = new URLSearchParams(location.search), ref = '';
  try { if (document.referrer) { var r = new URL(document.referrer).hostname; if (r !== h) ref = r; } } catch (e) {}
  function send(k, l) {
    var body = JSON.stringify({ f: 'web', k: k, l: l, r: ref, us: q.get('utm_source'), um: q.get('utm_medium'), uc: q.get('utm_campaign'), ux: q.get('utm_content'), v: q.get('v') });
    try { navigator.sendBeacon('https://app.janlouisbolze.com/api/f', new Blob([body], { type: 'text/plain' })); } catch (e) {}
  }
  send('view');
  function klick(ev) {
    if (ev.type === 'auxclick' && ev.button !== 1) return;
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    if (/^https:\/\/app\.janlouisbolze\.com(\/|$)/.test(a.href)) send('cta', 'app');
    else if (/^https:\/\/(www\.)?youtube\.com\//.test(a.href)) send('cta', 'youtube');
  }
  document.addEventListener('click', klick, true);
  document.addEventListener('auxclick', klick, true);
})();
