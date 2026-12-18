
/* ===================== v5 changes.js (appended to site.js by brand.py after the radar) ===================== */

/* change A (18 Dec 2026, user): the Technology benefits radar moves on its own.
   The 4.0 radar (assets/js/radar) has no autoplay option (its 25 Nov redesign removed the idle cycle), so this drives its own design
   chips: while the chart is on screen it selects the next design every 3.5 s, with the radar's own 700 ms shape tween.
   - Pauses while the pointer is over the radar or focus is inside it (tooltip, chips), and while the tab is hidden.
   - Stops for good after any real click/tap or key press on it (the visitor has taken over).
   - Does nothing under prefers-reduced-motion. No progress bar, timer, ring or rail is drawn (brand rule): only the data moves. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var STEP = 3500;
  document.querySelectorAll('.c-radar').forEach(function (root) {
    var seen = false, hover = false, focus = false, stopped = false, timer = 0;
    function chips() { return root.querySelectorAll('.c-radar-chip'); }
    function tick() {
      timer = 0;
      if (stopped) return;
      if (seen && !hover && !focus && !document.hidden) {
        var c = chips(); if (c.length < 2) return;
        var on = 0;
        c.forEach(function (b, i) { if (b.getAttribute('aria-pressed') === 'true') on = i; });
        c[(on + 1) % c.length].click();   // a synthetic click (isTrusted false): the radar's own show() + tween
      }
      timer = setTimeout(tick, STEP);
    }
    function arm() { if (!timer && !stopped) timer = setTimeout(tick, STEP); }
    function stop() { stopped = true; clearTimeout(timer); timer = 0; }
    // a real click/tap or key on the radar = the visitor chose; stop cycling
    root.addEventListener('click', function (e) { if (e.isTrusted) stop(); }, true);
    root.addEventListener('keydown', stop, true);
    root.addEventListener('pointerenter', function () { hover = true; });
    root.addEventListener('pointerleave', function () { hover = false; });
    root.addEventListener('focusin', function () { focus = true; });
    root.addEventListener('focusout', function () { focus = root.contains(document.activeElement); });
    new IntersectionObserver(function (es) {
      seen = es.some(function (e) { return e.isIntersecting; });
      if (seen) arm();
    }, { threshold: .35 }).observe(root);
  });
})();
