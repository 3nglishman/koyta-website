// GA4 bootstrap as a FILE (the CSP allows no inline script). Loaded only in release builds.
// Events (PHASE2 s4): give_click (menu_item_key, frequency; no amount, no personal data) signup and story_read (once per page view when the reader reaches the end of the story text; slug only, no personal data).
(function () {
  var s = document.currentScript;
  var id = s && s.getAttribute('data-ga4');
  if (!id) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id, { anonymize_ip: true });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-give]');
    if (a) gtag('event', 'give_click', { placement: a.getAttribute('data-give'), menu_item_key: a.getAttribute('data-fund') || 'general', frequency: a.getAttribute('data-give') === 'give-monthly' ? 'monthly' : 'once' });
  });
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-signup')) gtag('event', 'signup', { method: 'email' }); // PHASE2 s4 event name
  });
  var end = document.querySelector('[data-story-end]');
  if (end && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (x) { return x.isIntersecting; })) {
        gtag('event', 'story_read', { story: end.getAttribute('data-story') });
        io.disconnect();
      }
    });
    io.observe(end);
  }
})();
