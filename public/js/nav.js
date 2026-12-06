// Menu groups (native <details>): opening one closes the others; a click outside or Escape closes all. No inline script (CSP).
(function () {
  var groups = Array.prototype.slice.call(document.querySelectorAll('.nav-group'));
  function closeAll(except) { groups.forEach(function (g) { if (g !== except) g.removeAttribute('open'); }); }
  groups.forEach(function (g) { g.addEventListener('toggle', function () { if (g.open) closeAll(g); }); });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.nav-group')) closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
})();
