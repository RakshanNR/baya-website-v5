/*!
 * BayaRadar: the Technology benefits radar (Baya against the alternatives, design by design).
 * Redesigned 25 Nov 2026 in the 4.0 web language: one blue (#0086FF) for Baya, the alternatives in greys (solid, dashed,
 * dotted outlines), 1px hairlines line to line on the floorplan, Plex Mono only for axis labels and figures, chips for the
 * design selector. Styles live in assets/css/baya-pages.css (".c-radar"), shared with the no-JS fallback that the theme
 * prints into .c-radar (assets/js/radar/fallback.html, written by setup/pages/technology.py from data.js).
 *
 * Motion: the polygons grow in once when the radar enters the screen; switching design morphs every polygon to its new
 * shape. prefers-reduced-motion: final state, no tweens. Numbers come from data.js only (BAYA_PORTFOLIO); the panel's
 * point differences use rawValues exactly as before (Baya's matched raw % minus the alternatives' average raw %).
 *
 * API: BayaRadar.mount(element, data) → { show(index | null), select(axis | null) }   (null = all designs / all metrics)
 *
 * v5 copy (WordPress/v5/radar, 18 Dec 2026, change 15): brings back the v3 "isolate" interaction (v3 staging BayaRadar,
 * .tmp/why-baya) in this 4.0 look. A bubble sits on every corner of the chart; clicking it (or the axis label, or a metric row
 * in the panel; Enter/Space on the focused bubble) shows that metric alone: its spoke and corner turn blue, a flat blue tint
 * marks its slice, and the panel lists the selected design's numbers company by company (Baya's lead in points over each
 * alternative, as v3 did). Clicking the same corner again, or "All metrics", goes back. The design chips still isolate one
 * design; with a metric open, switching design keeps the metric and shows that design's numbers. Edit this copy, not the 4.0 file.
 */
(function (g) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var W = 640, H = 560, CX = 320, CY = 290, R = 200;
  var KINDS = ['is-baya', 'is-alt-a', 'is-alt-b', 'is-inhouse'];

  function el(tag, cls, parent, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function sv(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function mean(a) {
    var v = a.filter(function (x) { return x != null; });
    return v.length ? v.reduce(function (s, x) { return s + x; }, 0) / v.length : null;
  }
  function sign(x) {
    var r = Math.round(x * 10) / 10;
    return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toFixed(1);
  }
  var ease = function (t) { return 1 - Math.pow(1 - t, 4); };

  function mount(root, data) {
    var axes = data.axes, cos = data.companies, prods = data.products, MAX = data.maxValue || 100;
    var N = axes.length, sel = null, metric = null;
    var reduced = g.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function ang(i) { return (-90 + i * 360 / N) * Math.PI / 180; }
    function pt(i, v) { var r = R * v / MAX; return [CX + r * Math.cos(ang(i)), CY + r * Math.sin(ang(i))]; }
    function f(n) { return Math.round(n * 10) / 10; }
    function path(row, mask) {
      var d = '', first = true;
      row.forEach(function (v, i) {
        if (mask && mask[i] == null) return;
        var p = pt(i, v || 0);
        d += (first ? 'M' : 'L') + f(p[0]) + ' ' + f(p[1]);
        first = false;
      });
      return d ? d + 'Z' : '';
    }

    // ---------- the numbers for a view (pi = design index, or null for all designs) ----------
    function rows(pi, key) { // per company: the design's row, or the per-axis mean across designs with data
      return cos.map(function (_, si) {
        if (pi != null) return prods[pi][key][si];
        return axes.map(function (_, ai) { return mean(prods.map(function (p) { return p[key][si][ai]; })); });
      });
    }
    function bayaRaw(pi, si, ai) { // Baya's raw value on the same designs company si has data for
      if (pi != null) return prods[pi].rawValues[0][ai];
      return mean(prods.map(function (p) { return p.rawValues[si][ai] == null ? null : p.rawValues[0][ai]; }));
    }
    function benefit(pi) {
      var raw = rows(pi, 'rawValues'), out = [];
      axes.forEach(function (ax, ai) {
        var alt = 0, bay = 0, n = 0;
        for (var si = 1; si < cos.length; si++) {
          var v = raw[si][ai], b = bayaRaw(pi, si, ai);
          if (v == null || b == null) continue;
          alt += v; bay += b; n++;
        }
        if (n) out.push({ ai: ai, label: ax.label, pct: bay / n - alt / n });
      });
      return out;
    }

    // ---------- the (i) explainer beside "Design": hover, focus or tap opens it, Esc closes it ----------
    function tip(parent) {
      var wrap = el('span', 'c-radar-tip', parent);
      el('span', 'c-radar-cap', wrap, 'Design');
      var btn = el('button', 'c-radar-info', wrap, 'i');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'How to read this radar');
      btn.setAttribute('aria-expanded', 'false');
      var pop = el('div', 'c-radar-pop', wrap);
      pop.id = 'c-radar-pop-' + Math.random().toString(36).slice(2, 8);
      pop.setAttribute('role', 'tooltip');
      btn.setAttribute('aria-describedby', pop.id);
      el('p', '', pop, 'Each axis is one measure, turned so that higher is better:');
      var ul = el('ul', '', pop);
      axes.forEach(function (a) { el('li', '', ul, (a.short || a.label) + ': ' + a.benefit + '.'); });
      el('p', '', pop, 'Scores run 0 to ' + MAX + ', against the best result on each axis across every design (' + MAX + ' = best in class).');
      el('p', '', pop, 'All shows the average shape across the designs; a number shows that one design as measured.');
      el('p', '', pop, 'Blue is Baya Systems. Grey lines are the alternatives: solid A, dashed B, dotted in-house, drawn only where measured.');
      function set(on) { wrap.classList.toggle('is-open', on); wrap.classList.toggle('is-shut', !on); btn.setAttribute('aria-expanded', String(on)); }
      wrap.addEventListener('mouseenter', function () { set(true); });
      wrap.addEventListener('mouseleave', function () { if (document.activeElement !== btn) set(false); });
      btn.addEventListener('focus', function () { set(true); });
      btn.addEventListener('blur', function () { set(false); });
      btn.addEventListener('click', function () { set(true); }); // tap opens; Esc, blur, leave or a tap outside closes
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap.classList.contains('is-open')) set(false); });
      document.addEventListener('pointerdown', function (e) { if (!wrap.contains(e.target)) set(false); });
    }

    // ---------- markup ----------
    root.textContent = '';
    root.classList.add('is-live');
    var bar = el('div', 'c-radar-bar', root);
    tip(bar);
    var chips = el('div', 'c-radar-chips', bar);
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Choose a design');
    var buttons = [null].concat(prods.map(function (_, i) { return i; })).map(function (pi) {
      var b = el('button', 'c-radar-chip', chips, pi == null ? 'All' : String(pi + 1).padStart(2, '0'));
      b.type = 'button';
      b.setAttribute('aria-label', pi == null ? 'All designs' : prods[pi].name);
      b.addEventListener('click', function () { show(pi); });
      b.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!k) return;
        e.preventDefault();
        var all = buttons, j = (all.indexOf(b) + k + all.length) % all.length;
        all[j].focus(); all[j].click();
      });
      return b;
    });

    var plot = el('div', 'c-radar-plot', root);
    var svg = sv('svg', { viewBox: '-40 0 ' + (W + 80) + ' ' + H, 'class': 'c-radar-svg', role: 'img' }, plot);
    var title = sv('title', {}, svg);
    var grid = sv('g', { 'class': 'c-radar-grid' }, svg);
    [20, 40, 60, 80, 100].forEach(function (v) {
      sv('path', { d: path(axes.map(function () { return v * MAX / 100; })), 'class': v === 100 ? 'is-outer' : '' }, grid);
    });
    var wedge = sv('path', { 'class': 'c-radar-wedge', d: '' }, grid);
    var spokes = axes.map(function (_, i) { var p = pt(i, MAX); return sv('line', { x1: CX, y1: CY, x2: f(p[0]), y2: f(p[1]), 'class': 'c-radar-spoke' }, grid); });
    var labels = axes.map(function (ax, i) {
      var p = pt(i, MAX * 1.12), c = Math.cos(ang(i));
      var t = sv('text', { x: f(p[0]), y: f(p[1] + (Math.sin(ang(i)) > 0.5 ? 12 : 4)), 'class': 'c-radar-axis',
        'text-anchor': Math.abs(c) < 0.2 ? 'middle' : c > 0 ? 'start' : 'end' }, svg);
      t.textContent = ax.short || ax.label;
      t.addEventListener('click', function () { select(i); });
      return t;
    });
    var shapes = sv('g', { 'class': 'c-radar-shapes' }, svg);
    var polys = cos.map(function (_, si) { return sv('path', { 'class': 'c-radar-line ' + KINDS[si] }, null); });
    for (var si = cos.length - 1; si >= 0; si--) shapes.appendChild(polys[si]);
    var dots = axes.map(function () { return sv('circle', { r: 3.5, 'class': 'c-radar-dot' }, shapes); });
    var ticks = sv('g', { 'class': 'c-radar-ticks', 'aria-hidden': 'true' }, svg);
    [20, 40, 60, 80].forEach(function (v) {
      var t = sv('text', { x: CX + 6, y: f(CY - R * v / 100 + 4), 'class': 'c-radar-tick' }, ticks); t.textContent = v;
    });
    // corner bubbles (v3 ".bradar-hit"): a visible ring on each vertex, a larger transparent hit area (>= 24 px on screen, set in
    // CSS per width), and a focus ring that only shows on keyboard focus
    var corners = axes.map(function (ax, i) {
      var p = pt(i, MAX);
      var c = sv('g', { 'class': 'c-radar-corner', tabindex: '0', role: 'button', 'aria-pressed': 'false',
        'aria-label': ax.label + ': show this metric alone, company by company' }, svg);
      sv('circle', { cx: f(p[0]), cy: f(p[1]), r: 22, 'class': 'c-radar-hit' }, c);
      sv('circle', { cx: f(p[0]), cy: f(p[1]), r: 12, 'class': 'c-radar-focus' }, c);
      sv('circle', { cx: f(p[0]), cy: f(p[1]), r: 5.5, 'class': 'c-radar-bubble' }, c);
      c.addEventListener('click', function () { select(i); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } });
      c.addEventListener('mouseenter', function () { labels[i].classList.add('is-on'); });
      c.addEventListener('mouseleave', function () { if (metric !== i) labels[i].classList.remove('is-on'); });
      return c;
    });

    var side = el('div', 'c-radar-side', root);
    var key = el('ul', 'c-radar-key', side);
    var keys = cos.map(function (c, si) {
      var li = el('li', 'c-radar-key-item ' + KINDS[si], key);
      el('span', 'c-radar-swatch', li).setAttribute('aria-hidden', 'true');
      el('span', '', li, c.name);
      return li;
    });
    var view = el('p', 'c-radar-view', side);
    var panel = el('div', 'c-radar-panel', side);
    var ph = el('div', 'c-radar-panel-head', panel);
    var phName = el('span', 'c-radar-cap', ph, 'Baya benefit by metric');
    el('span', 'c-radar-cap', ph, 'pts');
    var mDesc = el('p', 'c-radar-mdesc', panel);
    var mList = el('ul', 'c-radar-rows c-radar-mrows', panel);
    var back = el('button', 'c-radar-back', panel, '← All metrics');
    back.type = 'button';
    back.addEventListener('click', function () { select(null); });
    var list = el('ul', 'c-radar-rows', panel);
    var rowEls = axes.map(function (ax, ai) {
      var li = el('li', 'c-radar-row', list);
      var top = el('div', 'c-radar-row-top', li);
      el('span', 'c-radar-row-name', top, ax.label);
      var val = el('span', 'c-radar-row-val', top);
      li.addEventListener('mouseenter', function () { labels[ai].classList.add('is-on'); });
      li.addEventListener('mouseleave', function () { if (metric !== ai) labels[ai].classList.remove('is-on'); });
      // a metric row opens that metric too (v3: the benefit rows drilled down)
      li.tabIndex = 0; li.setAttribute('role', 'button');
      li.setAttribute('aria-label', ax.label + ': show this metric alone, company by company');
      li.addEventListener('click', function () { select(ai); });
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(ai); } });
      return { li: li, val: val };
    });
    var avg = el('div', 'c-radar-avg', side);
    el('span', 'c-radar-cap', avg, 'Average Baya benefit');
    var avgVal = el('span', 'c-radar-kpi', avg);
    el('p', 'c-radar-note', root, 'Figures shown are internal benchmark results from Baya Systems’ internal audit, provided for illustrative comparison only.');

    // ---------- state → screen ----------
    var disp = cos.map(function () { return axes.map(function () { return 0; }); });
    var target = rows(null, 'values'), raf = 0, started = false;

    function paint() {
      polys.forEach(function (pEl, si) {
        var has = target[si].some(function (v) { return v != null; });
        pEl.setAttribute('d', path(disp[si], has ? target[si] : null));
        pEl.classList.toggle('is-empty', !has);
      });
      dots.forEach(function (d, ai) {
        var p = pt(ai, disp[0][ai] || 0);
        d.setAttribute('cx', f(p[0])); d.setAttribute('cy', f(p[1]));
      });
    }
    function tween(ms) {
      cancelAnimationFrame(raf);
      var from = disp.map(function (r) { return r.slice(); });
      var to = target.map(function (r) { return r.map(function (v) { return v || 0; }); });
      if (reduced || !ms) { disp = to; paint(); return; }
      var t0 = performance.now();
      (function step(now) {
        var k = ease(Math.min(1, (now - t0) / ms));
        disp = from.map(function (r, si) { return r.map(function (v, ai) { return v + (to[si][ai] - v) * k; }); });
        paint();
        if (k < 1) raf = requestAnimationFrame(step);
      })(t0);
    }
    function panelFor(pi) {
      var b = benefit(pi);
      rowEls.forEach(function (r, ai) {
        var row = b.filter(function (x) { return x.ai === ai; })[0];
        r.li.classList.toggle('is-empty', !row);
        if (!row) { r.val.textContent = '—'; return; }
        r.val.textContent = sign(row.pct);
        r.li.classList.toggle('is-neg', row.pct < 0);
      });
      avg.hidden = !b.length;
      if (b.length) avgVal.textContent = sign(b.reduce(function (s, r) { return s + r.pct; }, 0) / b.length);
    }
    function show(pi) {
      sel = pi == null ? null : pi;
      buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === (sel == null ? 0 : sel + 1))); });
      target = rows(sel, 'values');
      keys.forEach(function (li, si) { li.classList.toggle('is-off', !target[si].some(function (v) { return v != null; })); });
      root.classList.toggle('is-all', sel == null);
      var name = sel == null ? 'All designs' : prods[sel].name;
      view.textContent = sel == null ? 'All designs: the average shape across every design measured.'
        : (prods[sel].note || name + ': Baya against the alternatives measured on this design.');
      title.textContent = 'Benefits radar, ' + name + ': ' + cos.map(function (c, si) {
        return target[si].some(function (v) { return v != null; }) ? c.name : null; }).filter(Boolean).join(', ');
      panelFor(sel);
      metricView();
      if (started) tween(700);
    }

    // ---------- one metric alone (v3 select(ai)): the selected design's numbers, company by company ----------
    function select(ai) {
      metric = ai == null || ai === metric ? null : ai;   // the same corner again = back to all metrics
      metricView();
    }
    function metricView() {
      var on = metric != null;
      root.classList.toggle('is-metric', on);
      corners.forEach(function (c, i) { c.setAttribute('aria-pressed', String(i === metric)); c.classList.toggle('is-sel', i === metric); });
      spokes.forEach(function (s, i) { s.classList.toggle('is-sel', i === metric); });
      labels.forEach(function (t, i) { t.classList.toggle('is-on', i === metric); });
      mList.hidden = mDesc.hidden = back.hidden = !on; list.hidden = on;
      avg.hidden = on || !benefit(sel).length;
      phName.textContent = on ? axes[metric].label + ': Baya lead' : 'Baya benefit by metric';
      if (!on) { wedge.setAttribute('d', ''); return; }
      // the slice: centre -> mid-edge before -> corner -> mid-edge after, so it stays inside the pentagon frame
      var v = pt(metric, MAX), v0 = pt((metric + N - 1) % N, MAX), v1 = pt((metric + 1) % N, MAX);
      wedge.setAttribute('d', 'M' + CX + ' ' + CY + 'L' + f((v[0] + v0[0]) / 2) + ' ' + f((v[1] + v0[1]) / 2) + 'L' + f(v[0]) + ' ' + f(v[1]) +
        'L' + f((v[0] + v1[0]) / 2) + ' ' + f((v[1] + v1[1]) / 2) + 'Z');
      var raw = rows(sel, 'rawValues'), out = [];
      for (var si = 1; si < cos.length; si++) {
        var v = raw[si][metric], b = bayaRaw(sel, si, metric);
        if (v != null && b != null) out.push({ si: si, pct: b - v });
      }
      mList.textContent = '';
      out.forEach(function (r) {
        var li = el('li', 'c-radar-row' + (r.pct < 0 ? ' is-neg' : ''), mList);
        var top = el('div', 'c-radar-row-top', li);
        var nm = el('span', 'c-radar-row-name c-radar-co ' + KINDS[r.si], top);
        el('span', 'c-radar-swatch', nm).setAttribute('aria-hidden', 'true');
        el('span', '', nm, 'vs ' + cos[r.si].name);
        el('span', 'c-radar-row-val', top, sign(r.pct));
      });
      var name = sel == null ? 'Across all designs' : prods[sel].name;
      if (!out.length) { mDesc.textContent = name + ': no alternative was measured on ' + axes[metric].label + '.'; return; }
      var best = out.reduce(function (x, y) { return y.pct < x.pct ? y : x; }), d = Math.round(best.pct * 10) / 10;
      mDesc.textContent = name + ': ' + (d > 0 ? 'Baya leads the best alternative by ' + d.toFixed(1) + ' pts'
        : d < 0 ? 'Baya trails the best alternative by ' + Math.abs(d).toFixed(1) + ' pts' : 'Baya is level with the best alternative') +
        ' on ' + axes[metric].label + '.';
    }
    show(null);
    paint();

    function start() { if (started) return; started = true; root.classList.add('is-in'); tween(1200); }
    if (reduced || !('IntersectionObserver' in g)) start();
    else {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
      }, { rootMargin: '0px 0px -20% 0px' });
      io.observe(plot);
    }
    return { show: show, select: select };
  }

  g.BayaRadar = { mount: mount };
})(window);
