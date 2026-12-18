/* ResourceFilter (messaging rebuild 14 Dec 2026, SPEC §3.27): chip rows (.c-rf-chip, classes c-rf-type-<key> / c-rf-product-<key>)
   above a set of cards (classes c-rf-t-<type>, c-rf-p-<product>). Every card stays in the HTML (crawlable); with JS the chips
   hide cards that do not match, hide sections left empty, and keep ?type=&product= in the URL. No layout change elsewhere. */
(function () {
  var chips = document.querySelectorAll('.c-rf-chip'); if (!chips.length) return;
  var q = new URLSearchParams(location.search), state = { type: q.get('type') || 'all', product: q.get('product') || 'all' };
  function key(el, kind) { var m = el.className.match(new RegExp('\\bc-rf-' + kind + '-([a-z0-9-]+)')); return m ? m[1] : null; }
  chips.forEach(function (c) { c.setAttribute('role', 'button'); c.tabIndex = 0; });
  function apply() {
    chips.forEach(function (c) { var t = key(c, 'type'), p = key(c, 'product'); var on = (t && t === state.type) || (p && p === state.product); c.classList.toggle('is-on', !!on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    document.querySelectorAll('[class*="c-rf-t-"]').forEach(function (card) {
      var t = key(card, 't'), ps = (card.className.match(/\bc-rf-p-([a-z0-9-]+)/g) || []).map(function (s) { return s.slice(7); });
      card.hidden = !((state.type === 'all' || t === state.type) && (state.product === 'all' || ps.indexOf(state.product) > -1));
    });
    document.querySelectorAll('.c-rf-group').forEach(function (g) { g.hidden = !g.querySelector('[class*="c-rf-t-"]:not([hidden])'); });
    var u = new URL(location.href); ['type', 'product'].forEach(function (k) { state[k] === 'all' ? u.searchParams.delete(k) : u.searchParams.set(k, state[k]); });
    history.replaceState(null, '', u);
  }
  function pick(c) { var t = key(c, 'type'), p = key(c, 'product'); if (t) state.type = t; if (p) state.product = p; apply(); }
  chips.forEach(function (c) { c.addEventListener('click', function () { pick(c); }); c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } }); });
  apply();
})();
