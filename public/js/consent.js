// Analytics consent (Rolly 11-15: no analytics on the Give page; privacy page promises a notice with a refuse option).
// A FILE, no inline script (the CSP allows none). Loaded only in release builds. Nothing from Google loads until the visitor says yes.
// Choice is kept in this browser only (localStorage key koyta-analytics = yes|no); if storage is blocked the notice shows each visit and nothing loads.
(function () {
  var me = document.currentScript;
  var id = me && me.getAttribute('data-ga4');
  if (!id) return;
  if (location.pathname.indexOf('/give') === 0) return; // never on Give (or its thank-you page)
  var KEY = 'koyta-analytics';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* choice not kept */ } }
  function load() {
    var g = document.createElement('script');
    g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(g);
    var a = document.createElement('script');
    a.src = '/js/ga.js'; a.setAttribute('data-ga4', id);
    document.head.appendChild(a);
  }
  var saved = get();
  if (saved === 'yes') { load(); return; }
  if (saved === 'no') return;
  var bar = document.createElement('div');
  bar.className = 'consent-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Visitor counting');
  var p = document.createElement('p');
  p.textContent = 'May we count visits with Google Analytics? It sets a cookie; nothing loads unless you say yes. ';
  var more = document.createElement('a'); more.href = '/privacy'; more.textContent = 'Privacy';
  p.appendChild(more);
  var yes = document.createElement('button'); yes.type = 'button'; yes.className = 'btn btn-quiet'; yes.textContent = 'Yes, count my visit';
  var no = document.createElement('button'); no.type = 'button'; no.className = 'btn btn-quiet'; no.textContent = 'No thanks';
  function done(v) { set(v); bar.remove(); if (v === 'yes') load(); }
  yes.addEventListener('click', function () { done('yes'); });
  no.addEventListener('click', function () { done('no'); });
  bar.appendChild(p); bar.appendChild(no); bar.appendChild(yes);   // decline first, same weight as accept (Rolly/Kip 12-06)
  document.body.appendChild(bar);
})();
