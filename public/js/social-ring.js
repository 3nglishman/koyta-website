// Social tiles as a turning 3D ring (same behaviour Rolly chose for the Nexus home carousel):
// arrows, swipe/drag, wheel, arrow keys, click a side tile to bring it to the front, hover the left/right side to spin,
// slow auto-turn that stops on hover/focus/touch and never runs with reduced motion. No JS = the plain grid stays.
(function () {
  var root = document.querySelector('[data-social-ring]');
  if (!root) return;
  var cards = Array.prototype.slice.call(root.querySelectorAll('.k-social-card'));
  var N = cards.length;
  if (N < 3) return;
  var stage = root.querySelector('.k-ring-stage');
  var ring = root.querySelector('.k-ring');
  var step = 360 / N, angle = 0, target = 0, velocity = 0, hoverDir = 0, dragging = false, paused = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cw = 0, pitch = 254;
  // Cover-flow style: the front tile in the middle, two tiles each side (the outer pair fades), turned toward the middle; the rest fade out.
  // Each tile has its own transform (no shared 3D context), so every browser draws it the same way.
  function layout() {
    cw = cards[0].offsetWidth || 230;
    pitch = cw + (window.innerWidth <= 860 ? 6 : 24);
    draw();
  }
  function front() { return ((Math.round(angle / step) % N) + N) % N; }
  function mark() {
    var f = front();
    cards.forEach(function (c, i) {
      var on = i === f;
      c.setAttribute('aria-hidden', on ? 'false' : 'true');
      c.tabIndex = on ? 0 : -1;
      c.classList.toggle('is-front', on);
    });
  }
  function draw() {
    var pos = angle / step;
    cards.forEach(function (c, i) {
      var k = i - pos; k = k - Math.round(k / N) * N;
      var a = Math.abs(k), kc = Math.max(-1.4, Math.min(1.4, k));
      c.style.transform = 'translateX(' + (k * pitch).toFixed(1) + 'px) translateZ(' + (-Math.min(a, 2) * 110).toFixed(1) + 'px) rotateY(' + (kc * 32).toFixed(1) + 'deg)';
      c.style.zIndex = String(100 - Math.round(a * 10));
      c.style.opacity = a > 1.6 ? String(Math.max(0, (2.3 - a) / 0.7).toFixed(2)) : '1';
      c.style.visibility = a > 2.3 ? 'hidden' : 'visible';
    });
  }
  function go(k) { target = Math.round(target / step) * step + k * step; }
  function tick() {
    if (!dragging) {
      if (hoverDir) { target += hoverDir * 0.9; angle += (target - angle) * 0.12; }
      else if (!paused && !reduce && !root.matches(':hover, :focus-within')) { target += 0.09; angle += (target - angle) * 0.12; }
      else {
        if (!hoverDir && Math.abs(target - Math.round(target / step) * step) > 0.01 && !root.dataset.ptr) target = Math.round(target / step) * step;
        angle += (target - angle) * (reduce ? 1 : 0.12);
      }
    }
    draw(); mark();
    requestAnimationFrame(tick);
  }
  root.querySelector('[data-ring-prev]').addEventListener('click', function () { go(-1); });
  root.querySelector('[data-ring-next]').addEventListener('click', function () { go(1); });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } else if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
  });
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { target += e.deltaX * 0.25; e.preventDefault(); }
  }, { passive: false });
  // Hover: left third spins left, right third spins right, the middle stops; it always settles on a tile.
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || dragging) return;
    var b = stage.getBoundingClientRect(), x = (e.clientX - b.left) / b.width;
    hoverDir = x < 0.28 ? -1 : x > 0.72 ? 1 : 0;
  });
  stage.addEventListener('pointerleave', function () { hoverDir = 0; });
  // Drag / swipe.
  var startX = 0, startAngle = 0, moved = 0;
  stage.addEventListener('pointerdown', function (e) {
    if (e.target.closest('[data-ring-prev],[data-ring-next]')) return;
    dragging = true; moved = 0; startX = e.clientX; startAngle = angle; root.dataset.ptr = '1'; hoverDir = 0;
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
    angle = target = startAngle - dx * (step / pitch);
  });
  window.addEventListener('pointerup', function () {
    if (!dragging) return;
    dragging = false; delete root.dataset.ptr;
    target = Math.round(target / step) * step;
  });
  // A tile that is not at the front comes to the front instead of opening; a drag never opens a link.
  cards.forEach(function (c, i) {
    c.addEventListener('click', function (e) {
      if (moved > 6) { e.preventDefault(); moved = 0; return; }
      if (i !== front()) {
        e.preventDefault();
        var d = ((i - front() + N) % N); if (d > N / 2) d -= N;
        go(d);
      }
    });
    c.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });
  var pause = root.querySelector('[data-ring-pause]');
  if (pause) pause.addEventListener('click', function () { paused = !paused; pause.setAttribute('aria-pressed', String(paused)); pause.textContent = paused ? 'Turn automatically' : 'Stop turning'; });
  root.classList.add('is-ring');
  layout(); mark();
  window.addEventListener('resize', layout);
  requestAnimationFrame(tick);
})();
