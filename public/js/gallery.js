// Project gallery (X-KOYTA-GAL-1): filter chips + full-size lightbox. A FILE, no inline script (the CSP allows none). Works as plain links without it.
(function () {
  var groups = [].slice.call(document.querySelectorAll('.gallery-project'));
  var chips = [].slice.call(document.querySelectorAll('.g-chip'));
  function filter(key) {
    groups.forEach(function (g) { g.hidden = key !== 'all' && g.getAttribute('data-group') !== key; });
    chips.forEach(function (c) { c.classList.toggle('is-on', c.getAttribute('data-filter') === key); c.setAttribute('aria-current', c.getAttribute('data-filter') === key ? 'true' : 'false'); });
  }
  chips.forEach(function (c) { c.addEventListener('click', function (e) { e.preventDefault(); var k = c.getAttribute('data-filter'); filter(k); try { history.replaceState(null, '', '#' + (k === 'all' ? 'all' : 'g-' + k)); } catch (x) {} }); });
  var h = (location.hash || '').replace(/^#(g-)?/, ''); if (h && h !== 'all' && groups.some(function (g) { return g.getAttribute('data-group') === h; })) filter(h);

  var tiles = [].slice.call(document.querySelectorAll('.g-tile'));
  if (!tiles.length || !window.HTMLDialogElement) return;
  var dlg = document.createElement('dialog'); dlg.className = 'g-lightbox'; dlg.setAttribute('aria-label', 'Picture viewer');
  dlg.innerHTML = '<button type="button" class="g-close" aria-label="Close">&times;</button><button type="button" class="g-prev" aria-label="Previous picture">&#8249;</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="g-next" aria-label="Next picture">&#8250;</button>';
  document.body.appendChild(dlg);
  var img = dlg.querySelector('img'), cap = dlg.querySelector('figcaption'), cur = 0, list = [];
  function visible() { return tiles.filter(function (t) { return !t.closest('[hidden]'); }); }
  function show(i) {
    cur = (i + list.length) % list.length; var t = list[cur], src = t.querySelector('img.pic-blur-fg, img:not(.pic-blur-bg)');
    img.src = t.getAttribute('data-large') || t.getAttribute('href'); img.alt = src ? src.alt : ''; cap.textContent = [t.getAttribute('data-cap'), t.getAttribute('data-tag')].filter(Boolean).join(' · ');
  }
  function open(t) { list = visible(); show(list.indexOf(t)); if (!dlg.open) dlg.showModal(); }
  tiles.forEach(function (t) { t.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(t); }); });
  dlg.querySelector('.g-close').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.g-prev').addEventListener('click', function () { show(cur - 1); });
  dlg.querySelector('.g-next').addEventListener('click', function () { show(cur + 1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.tagName === 'FIGURE') dlg.close(); });   // a click on the dark area (the dialog or the full-height figure around the picture) closes; a click on the picture or caption does not
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { show(cur - 1); } else if (e.key === 'ArrowRight') { show(cur + 1); } });   // Esc closes natively
  var x0 = null;                                                                                   // swipe on a phone
  dlg.addEventListener('touchstart', function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
})();
