/*!
 * BayaPortfolio: mounts the benefits radar (baya-radar.js) with the numbers in data.js into an element.
 * Redesigned 25 Nov 2026: no carousel, no idle auto-cycle and no page-wide arrow keys; the design chips choose the view.
 * BayaPortfolio.mount(target, { data }) → { show(index | null) }
 */
(function (g) {
  'use strict';
  function mount(target, opts) {
    var root = typeof target === 'string' ? document.querySelector(target) : target;
    var data = (opts && opts.data) || g.BAYA_PORTFOLIO;
    if (!root || !g.BayaRadar || !data) return null;
    return g.BayaRadar.mount(root, data);
  }
  g.BayaPortfolio = { mount: mount };
})(window);
