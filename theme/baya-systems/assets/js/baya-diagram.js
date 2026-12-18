/* Baya Systems: live diagrams (c-diagram).
 *
 * Mount: any element with class `c-diagram` plus a variant class.
 *   c-diagram c-diagram-fabric   → unified fabric architecture (workload → SoC with the Baya NoC)
 * Add a variant: write `variants.<name> = function (host, ctx) {...}` and give the host `c-diagram-<name>`.
 *
 * Inline SVG only, no dependencies (GSAP is not needed). Ambient loop, paused off screen, static under
 * prefers-reduced-motion. Animates opacity, transform and stroke-dashoffset only.
 * Namespace: window.bayaDiagram (init, variants, stats).
 */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var BLUE = '#0086FF', WHITE = '#FFFFFF', YELLOW = WHITE, TEAL = 'rgba(255,255,255,0.56)'; // one blue only (audit 2026-12-14): the old yellow figure and teal software link are white and grey
  var LINE = 'rgba(255,255,255,0.15)', DOTB = 'rgba(255,255,255,0.22)', BODY = 'rgba(255,255,255,0.74)',
    MUTED = 'rgba(255,255,255,0.56)', NODE = 'rgba(255,255,255,0.34)', BLOCK = '#0E0F13';
  var FD = 'Poppins, ui-sans-serif, system-ui, sans-serif',
    FB = 'Manrope, ui-sans-serif, system-ui, sans-serif',
    FM = "'IBM Plex Mono', ui-monospace, Menlo, monospace";
  var uid = 0;
  var BREAK = 960; // below this host width the wide layout would scale mono labels under ~9px, so switch to compact

  /* ---------- helpers ---------- */
  function el(tag, a, parent) {
    var n = document.createElementNS(NS, tag);
    if (a) for (var k in a) if (a[k] != null) n.setAttribute(k, a[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function text(parent, x, y, str, o) {
    o = o || {};
    // mono: IBM Plex Mono, technical marks only (protocols, figures). label: Manrope caps for every other small label.
    var mono = o.mono, label = o.label, caps = mono || label, size = o.size || (caps ? 11 : 14);
    var t = el('text', {
      x: x, y: y, 'font-family': mono ? FM : (o.display ? FD : FB), 'font-size': size,
      'font-weight': o.weight || (mono ? 500 : label ? 600 : o.display ? 600 : 500), fill: o.fill || (caps ? MUTED : WHITE),
      'text-anchor': o.anchor || 'start'
    }, parent);
    if (caps) t.style.letterSpacing = '0.06em';
    else if (o.display) t.style.letterSpacing = '-0.01em';
    t.textContent = caps ? str.toUpperCase() : str;
    return t;
  }
  // IBM Plex Mono advance is 0.6em; tracking 0.06em between glyphs.
  function monoW(str, size) { var n = str.length; return n * size * 0.6 + Math.max(0, n - 1) * size * 0.06; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }
  function easeTravel(u) { return 0.55 * u + 0.45 * (0.5 - 0.5 * Math.cos(Math.PI * u)); }

  // Router v4: eight solid rounded squares in four pairs around an empty centre (routerTiles in Proposal Deck/deck.js).
  var TILE = 1.68, TGAP = 0.84;
  function routerHalf(s) { return (2 * TILE + TGAP / 2) * s; }
  function router(parent, x, y, fill, s) {
    s = s || 1;
    var t = TILE * s, g = TGAP * s, a = g / 2 + t / 2, b = g / 2 + 1.5 * t, r = 0.22 * t;
    var grp = el('g', { fill: fill }, parent);
    [[-a, -b], [a, -b], [b, -a], [b, a], [a, b], [-a, b], [-b, a], [-b, -a]].forEach(function (p) {
      el('rect', { x: (x + p[0] - t / 2).toFixed(2), y: (y + p[1] - t / 2).toFixed(2), width: t.toFixed(2), height: t.toFixed(2), rx: r.toFixed(2) }, grp);
    });
    return grp;
  }
  function pill(parent, x, cy, str, o) {
    o = o || {};
    var size = o.size || 11, h = o.h || 22, pad = o.pad || 8, w = monoW(str, size) + pad * 2;
    var x0 = o.anchor === 'end' ? x - w : o.anchor === 'middle' ? x - w / 2 : x;
    var g = el('g', null, parent);
    el('rect', { x: x0 + 0.5, y: cy - h / 2 + 0.5, width: w - 1, height: h - 1, rx: 4, fill: o.bg || 'none', stroke: o.stroke || LINE }, g);
    text(g, x0 + pad, cy + size * 0.36, str, { mono: true, size: size, fill: o.color || MUTED });
    g.w = w;
    return g;
  }
  function chip(parent, x, cy, st, o) {
    o = o || {};
    var size = o.size || 11, h = 28, pad = 12, w = monoW(statStr(st), size) + pad * 2;
    var g = el('g', null, parent);
    el('rect', { x: x + 0.5, y: cy - h / 2 + 0.5, width: w - 1, height: h - 1, rx: 4, fill: 'none', stroke: LINE }, g);
    var t = text(g, x + pad, cy + size * 0.36, '', { mono: true, size: size });
    if (st[0]) el('tspan', { fill: MUTED }, t).textContent = st[0].toUpperCase() + ' ';
    el('tspan', { fill: o.valueFill || WHITE }, t).textContent = st[1].toUpperCase();
    if (st[2]) el('tspan', { fill: MUTED }, t).textContent = ' ' + st[2].toUpperCase();
    g.w = w;
    return g;
  }

  /* ---------- fabric variant: layouts ---------- */
  // [prefix, value, label]: only Baya's published figures
  var STATS = [
    ['', '4 TB/s', 'single cluster'],
    ['Up to', '32 PB/s', 'bisection bandwidth'],
    ['Up to', '3 GHz', ''],
    ['Up to', '8', 'virtual channels'],
    ['', '8b–2048b', 'channel width']
  ];
  function statStr(s) { return [s[0], s[1], s[2]].filter(Boolean).join(' '); }

  // Wide: 1200 × 520 user units, laid out on an 8 px grid.
  function wideLayout() {
    var xs = [608, 696, 784, 872], ys = [208, 296, 384], bh = 56;
    function blk(id, side, row, title, tag) {
      var x = side === 'L' ? 336 : 960, w = 184, cy = ys[row];
      return {
        id: id, x: x, y: cy - bh / 2, w: w, h: bh, lines: [title], tag: tag,
        router: [side === 'L' ? 0 : 3, row],
        port: [side === 'L' ? x + w : x, cy], inner: [side === 'L' ? x + w - 32 : x + 32, cy], axis: 'x'
      };
    }
    return {
      name: 'wide', W: 1200, H: 520, mono: 11, rs: 1.2,
      xs: xs, ys: ys,
      boundary: { x: 288, y: 8, w: 904, h: 448 },
      sysLabel: [336, 46], legend: [1144, 42],
      fabric: { x: 544, y: 72, w: 392, h: 360, title: [568, 112], titleSize: 20, weave: [912, 105], pills: [568, 144] },
      blocks: [
        blk('io', 'L', 0, 'I/O', 'AXI'),
        blk('cpu', 'L', 1, 'CPU cluster', 'CHI'),
        blk('cache', 'L', 2, 'Cache', 'CHI'),
        blk('acc1', 'R', 0, 'AI accelerator', 'AXI'),
        blk('acc2', 'R', 1, 'AI accelerator', 'AXI'),
        blk('hbm', 'R', 2, 'Memory · HBM', 'AXI')
      ],
      blockTitle: 15, blockTags: true,
      work: { x: 0, y: 128, w: 216, h: 160, label: [16, 28], title: [16, 52], titleSize: 15, dots: { x: 16, y: 76, cols: 23, rows: 8 } },
      entry: { pts: [[196, 208], [360, 208]], port: [288, 208], arrive: 336 },
      design: { x: 0, y: 344, w: 216, h: 112, link: [[216, 400], [288, 400]] },
      stats: { x: 0, y: 504, maxW: 1192, justify: true, list: STATS }
    };
  }

  // Compact: 336 wide, vertical floorplan for phones.
  function compactLayout() {
    var xs = [62, 168, 274], ys = [280, 344, 408], bw = 92, bh = 56;
    function blk(id, side, col, lines) {
      var cx = xs[col], top = side === 'T', y = top ? 168 : 464;
      return {
        id: id, x: cx - bw / 2, y: y, w: bw, h: bh, lines: lines, center: true,
        router: [col, top ? 0 : 2],
        port: [cx, top ? y + bh : y], inner: [cx, top ? y + bh - 28 : y + 28], axis: 'y'
      };
    }
    return {
      name: 'compact', W: 336, H: 0, mono: 11, rs: 1.2,
      xs: xs, ys: ys,
      boundary: { x: 0, y: 128, w: 336, h: 520 },
      sysLabel: [16, 632],
      fabric: { x: 16, y: 248, w: 304, h: 192, title: [16, 568], titleSize: 17, weave: [320, 562], pills: [16, 596], pillPad: 6, pillGap: 6 },
      blocks: [
        blk('io', 'T', 0, ['I/O']),
        blk('cpu', 'T', 1, ['CPU cluster']),
        blk('cache', 'T', 2, ['Cache']),
        blk('acc1', 'B', 0, ['AI', 'accelerator']),
        blk('acc2', 'B', 1, ['AI', 'accelerator']),
        blk('hbm', 'B', 2, ['Memory', 'HBM'])
      ],
      blockTitle: 13, blockTags: false,
      work: { x: 0, y: 0, w: 336, h: 96, label: [16, 32], title: [16, 58], titleSize: 14, dots: { x: 200, y: 24, cols: 16, rows: 7 } },
      entry: { pts: [[62, 80], [62, 192]], port: [62, 128], arrive: 168 },
      design: { x: 0, y: 672, w: 336, h: 104, link: [[168, 672], [168, 648]] },
      stats: { x: 0, y: 814, maxW: 336, list: [STATS[0], STATS[2], STATS[1]] }
    };
  }

  /* ---------- fabric variant: renderer ---------- */
  function fabric(host, ctx) {
    var reduced = ctx.reduced;
    var L, svg, S;            // layout, svg, scene state
    var clock = 0, last = 0, raf = 0, running = false, started = false, startAt = 0;
    var stats = { frames: 0, total: 0, max: 0 };

    function build(animate) {
      if (svg) svg.remove();
      L = host.clientWidth && host.clientWidth < BREAK ? compactLayout() : wideLayout();
      host.classList.toggle('is-compact', L.name === 'compact');
      var id = 'bd' + (++uid);
      svg = el('svg', {
        class: 'c-diagram__svg', viewBox: '0 0 ' + L.W + ' ' + L.H, role: 'img', preserveAspectRatio: 'xMidYMid meet',
        'aria-label': 'Diagram: an AI workload enters a chiplet system through I/O, and the Baya unified fabric, designed in WeaverPro and delivered as WeaveIP, routes data between CPU, AI accelerator, cache and HBM memory chiplets.'
      });
      var defs = el('defs', null, svg);
      var pat = el('pattern', { id: id + 'lat', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, defs);
      el('rect', { x: 3.5, y: 3.5, width: 1, height: 1, fill: 'rgba(255,255,255,0.07)' }, pat);

      S = { anims: [], packets: [], routers: {}, blocks: {}, routes: {}, flows: [], dots: [], introDone: !animate };
      var rs = L.rs, gapR = routerHalf(rs) + 2.5;

      function intro(node, t0, dur, kind, extra) {
        if (!animate) return;
        var a = { el: node, t0: t0, d: dur, kind: kind, len: extra || 0 };
        if (kind === 'draw') { node.style.strokeDasharray = a.len + ' ' + (a.len + 2); node.style.strokeDashoffset = a.len; }
        else node.style.opacity = 0;
        if (kind === 'rise') node.style.transform = 'translate(0px, 8px)';
        S.anims.push(a);
      }

      var gBack = el('g', null, svg), gLines = el('g', { stroke: LINE, 'stroke-width': 1, fill: 'none', 'shape-rendering': 'crispEdges' }, svg);
      var gPackets = el('g', { 'stroke-linecap': 'butt', fill: 'none' }, svg);
      var gNodes = el('g', null, svg), gBlocks = el('g', null, svg), gFront = el('g', null, svg);

      /* boundary (tier 2, dotted) */
      var B = L.boundary;
      var bnd = el('rect', { x: B.x + 0.5, y: B.y + 0.5, width: B.w - 1, height: B.h - 1, rx: 14, fill: 'rgba(10,10,11,0.35)', stroke: DOTB, 'stroke-dasharray': '1 3' }, gBack);
      intro(bnd, 0, 700, 'fade');
      var sl = text(gBack, L.sysLabel[0], L.sysLabel[1], 'SoC / chiplet system', { label: true, size: L.mono });
      intro(sl, 350, 600, 'fade');

      /* legend (wide only) */
      if (L.legend) {
        var lg = el('g', null, gBack), lx = L.legend[0], ly = L.legend[1];
        var rw = monoW('ROUTER', L.mono);
        text(lg, lx, ly + 4, 'Router', { label: true, size: L.mono, anchor: 'end' });
        router(lg, lx - rw - 14, ly, NODE, rs);
        var fx = lx - rw - 40, dw = monoW('DATA IN FLIGHT', L.mono);
        text(lg, fx, ly + 4, 'Data in flight', { label: true, size: L.mono, anchor: 'end' });
        el('rect', { x: fx - dw - 40, y: ly - 0.75, width: 18, height: 1.5, fill: BLUE, opacity: 0.55 }, lg);
        el('rect', { x: fx - dw - 26, y: ly - 0.75, width: 10, height: 1.5, fill: BLUE }, lg);
        el('rect', { x: fx - dw - 18, y: ly - 0.75, width: 6, height: 1.5, fill: WHITE }, lg);
        intro(lg, 500, 600, 'fade');
      }

      /* fabric field */
      var Fb = L.fabric;
      var fg = el('g', null, gBack);
      el('rect', { x: Fb.x, y: Fb.y, width: Fb.w, height: Fb.h, rx: 8, fill: 'url(#' + id + 'lat)' }, fg);
      el('rect', { x: Fb.x + 0.5, y: Fb.y + 0.5, width: Fb.w - 1, height: Fb.h - 1, rx: 8, fill: 'rgba(0,134,255,0.025)', stroke: LINE }, fg);
      intro(fg, 150, 700, 'fade');
      var fl = el('g', null, gFront);
      text(fl, Fb.title[0], Fb.title[1], 'Unified fabric', { display: true, size: Fb.titleSize });
      pill(fl, Fb.weave[0], Fb.weave[1], 'WeaveIP', { anchor: 'end', stroke: 'rgba(0,134,255,0.6)', color: BLUE, size: L.mono });
      var px = Fb.pills[0];
      ['Coherent', 'Non-coherent', 'CHI', 'AXI'].forEach(function (s) {
        var p = pill(fl, px, Fb.pills[1], s, { size: L.mono, pad: Fb.pillPad || 8 });
        px += p.w + (Fb.pillGap || 8);
      });
      intro(fl, 900, 700, 'rise');

      /* channels */
      var xs = L.xs, ys = L.ys, segs = [];
      function seg(x1, y1, x2, y2) { segs.push([x1, y1, x2, y2]); }
      ys.forEach(function (y) { for (var c = 0; c < xs.length - 1; c++) seg(xs[c] + gapR, y, xs[c + 1] - gapR, y); });
      xs.forEach(function (x) { for (var r = 0; r < ys.length - 1; r++) seg(x, ys[r] + gapR, x, ys[r + 1] - gapR); });
      L.blocks.forEach(function (b) {
        var R = [xs[b.router[0]], ys[b.router[1]]];
        if (b.axis === 'x') seg(b.port[0], b.port[1], R[0] + (b.port[0] < R[0] ? -gapR : gapR), R[1]);
        else seg(b.port[0], b.port[1], R[0], R[1] + (b.port[1] < R[1] ? -gapR : gapR));
      });
      // entry channel, broken by the boundary port router
      var E = L.entry, ep = E.port, horiz = E.pts[0][1] === E.pts[1][1];
      if (horiz) { seg(L.work.x + L.work.w, ep[1], ep[0] - gapR, ep[1]); seg(ep[0] + gapR, ep[1], E.arrive, ep[1]); }
      else { seg(ep[0], L.work.y + L.work.h, ep[0], ep[1] - gapR); seg(ep[0], ep[1] + gapR, ep[0], E.arrive); }
      var cx0 = L.W / 2;
      segs.forEach(function (s) {
        var len = Math.abs(s[2] - s[0]) + Math.abs(s[3] - s[1]);
        var ln = el('line', { x1: s[0], y1: s[1], x2: s[2], y2: s[3] }, gLines);
        var d = L.name === 'wide' ? Math.abs((s[0] + s[2]) / 2 - cx0) / cx0 : Math.abs((s[1] + s[3]) / 2 - 400) / 420;
        intro(ln, 350 + d * 650, 650, 'draw', len);
      });

      /* routers (+ a lit copy each) */
      xs.forEach(function (x, c) {
        ys.forEach(function (y, r) {
          var g = el('g', null, gNodes);
          router(g, x, y, NODE, rs);
          var lit = router(g, x, y, BLUE, rs); lit.setAttribute('opacity', 0);
          var hot = router(g, x, y, WHITE, rs); hot.setAttribute('opacity', 0);
          S.routers[c + ',' + r] = { lit: lit, hot: hot, t: -1e9, op: -1 };
          intro(g, 700 + (L.name === 'wide' ? Math.abs(x - cx0) / cx0 : Math.abs(y - 440) / 100) * 300 + r * 40, 500, 'fade');
        });
      });
      var portG = el('g', null, gNodes);
      router(portG, ep[0], ep[1], NODE, rs);
      var dl = L.design.link;
      router(portG, dl[1][0], dl[1][1], NODE, rs);
      intro(portG, 600, 500, 'fade');

      /* blocks */
      L.blocks.forEach(function (b, i) {
        var g = el('g', null, gBlocks);
        el('rect', { x: b.x + 0.5, y: b.y + 0.5, width: b.w - 1, height: b.h - 1, rx: 8, fill: BLOCK, stroke: LINE }, g);
        var glow = el('rect', { x: b.x - 1.5, y: b.y - 1.5, width: b.w + 3, height: b.h + 3, rx: 10, fill: 'none', stroke: BLUE, 'stroke-opacity': 0, 'stroke-width': 3, opacity: 0 }, g);
        var hi = el('rect', { x: b.x + 0.5, y: b.y + 0.5, width: b.w - 1, height: b.h - 1, rx: 8, fill: 'rgba(0,134,255,0.07)', stroke: BLUE, opacity: 0 }, g);
        var fs = L.blockTitle, n = b.lines.length;
        b.lines.forEach(function (s, k) {
          var ty = b.y + b.h / 2 + fs * 0.36 + (k - (n - 1) / 2) * (fs + 3);
          text(g, b.center ? b.x + b.w / 2 : b.x + 16, ty, s, { display: true, size: fs, anchor: b.center ? 'middle' : 'start' });
        });
        if (L.blockTags && b.tag) pill(g, b.x + b.w - 12, b.y + b.h / 2, b.tag, { anchor: 'end', size: L.mono, h: 20, pad: 6 });
        S.blocks[b.id] = { hi: hi, glow: glow, t: -1e9, op: -1, b: b };
        intro(g, 650 + i * 90, 750, 'rise');
      });

      /* workload card */
      var W = L.work, wg = el('g', null, gBlocks);
      el('rect', { x: W.x + 0.5, y: W.y + 0.5, width: W.w - 1, height: W.h - 1, rx: 8, fill: BLOCK, stroke: LINE }, wg);
      text(wg, W.x + W.label[0], W.y + W.label[1], 'Your workload', { label: true, size: L.mono });
      text(wg, W.x + W.title[0], W.y + W.title[1], 'Training & inference', { display: true, size: W.titleSize });
      var D = W.dots;
      for (var c = 0; c < D.cols; c++) {
        var col = [];
        for (var r = 0; r < D.rows; r++) {
          col.push(el('rect', { x: W.x + D.x + c * 8, y: W.y + D.y + (D.rows - 1 - r) * 8, width: 3, height: 3, fill: WHITE, opacity: 0.08 }, wg));
        }
        S.dots.push({ els: col, n: -1 });
      }
      intro(wg, 100, 700, 'rise');

      /* WeaverPro card + teal link */
      var Dz = L.design, dg = el('g', null, gBlocks);
      el('rect', { x: Dz.x + 0.5, y: Dz.y + 0.5, width: Dz.w - 1, height: Dz.h - 1, rx: 8, fill: BLOCK, stroke: LINE }, dg);
      text(dg, Dz.x + 16, Dz.y + 28, 'Design software', { label: true, size: L.mono });
      text(dg, Dz.x + 16, Dz.y + 52, 'WeaverPro', { display: true, size: 15 });
      text(dg, Dz.x + 16, Dz.y + 76, 'Designs the fabric', { size: 13, fill: BODY });
      text(dg, Dz.x + 16, Dz.y + 94, 'in software', { size: 13, fill: BODY });
      var lv = Dz.link[0][0] === Dz.link[1][0];
      var lnk = el('line', {
        x1: Dz.link[0][0], y1: Dz.link[0][1],
        x2: Dz.link[1][0] - (lv ? 0 : gapR), y2: Dz.link[1][1] + (lv ? gapR : 0),
        stroke: TEAL, 'stroke-opacity': 0.55, 'stroke-dasharray': '1 3'
      }, gLines);
      var tdot = el('rect', { x: -1.5, y: -1.5, width: 3, height: 3, fill: TEAL, opacity: 0 }, gNodes);
      S.teal = { el: tdot, a: Dz.link[0], b: [Dz.link[1][0] - (lv ? 0 : gapR), Dz.link[1][1] + (lv ? gapR : 0)] };
      intro(dg, 250, 700, 'rise');
      intro(lnk, 900, 600, 'fade');

      /* stat chips (wrap) */
      var St = L.stats, sg = el('g', null, gFront), sx = St.x, sy = St.y, gap = 8;
      var ws = St.list.map(function (s) { return monoW(statStr(s), L.mono) + 24; });
      var tot = ws.reduce(function (m, n) { return m + n; }, 0);
      if (St.justify && tot + gap * (ws.length - 1) <= St.maxW - St.x) gap = (St.maxW - St.x - tot) / (ws.length - 1);
      St.list.forEach(function (s, i) {
        var w = ws[i];
        if (sx > St.x && sx + w > St.maxW) { sx = St.x; sy += 36; }
        var g = chip(sg, sx, sy, s, { size: L.mono, valueFill: i === 0 ? YELLOW : WHITE });
        intro(g, 1400 + i * 90, 700, 'rise');
        sx += w + gap;
      });
      if (!L.H) { L.H = sy + 16; svg.setAttribute('viewBox', '0 0 ' + L.W + ' ' + L.H); }

      host.appendChild(svg);

      /* packet pool: three stacked dashes per packet = deep-blue tail, blue body, white head */
      for (var p = 0; p < 18; p++) {
        var pg = el('g', { opacity: 0 }, gPackets);
        var layers = [
          el('path', { stroke: BLUE, 'stroke-opacity': 0.35, 'stroke-width': 2 }, pg),
          el('path', { stroke: BLUE, 'stroke-width': 2 }, pg),
          el('path', { stroke: WHITE, 'stroke-width': 2 }, pg)
        ];
        S.packets.push({ g: pg, layers: layers, on: false });
      }

      buildRoutes();
      if (!animate) finishIntro();
      if (reduced) staticFrame();
    }

    /* routes: inner → port → routers (Manhattan) → port → inner */
    function routerPt(cr) { return [L.xs[cr[0]], L.ys[cr[1]]]; }
    function mkRoute(pts) {
      var d = 'M' + pts[0][0] + ' ' + pts[0][1], arcs = [0], len = 0;
      for (var i = 1; i < pts.length; i++) {
        len += Math.abs(pts[i][0] - pts[i - 1][0]) + Math.abs(pts[i][1] - pts[i - 1][1]);
        arcs.push(len); d += 'L' + pts[i][0] + ' ' + pts[i][1];
      }
      var marks = [];
      for (var k in S.routers) {
        var cr = k.split(',').map(Number), R = routerPt(cr);
        for (var j = 1; j < pts.length; j++) {
          var a = pts[j - 1], b = pts[j];
          var onX = a[1] === b[1] && R[1] === a[1] && R[0] >= Math.min(a[0], b[0]) && R[0] <= Math.max(a[0], b[0]);
          var onY = a[0] === b[0] && R[0] === a[0] && R[1] >= Math.min(a[1], b[1]) && R[1] <= Math.max(a[1], b[1]);
          if (onX || onY) { marks.push({ arc: arcs[j - 1] + Math.abs(R[0] - a[0]) + Math.abs(R[1] - a[1]), key: k }); break; }
        }
      }
      marks.sort(function (m, n) { return m.arc - n.arc; });
      return { d: d, len: len, marks: marks };
    }
    function blockRoutes(A, B) {
      var ra = A.router, rb = B.router, out = [], nc = L.xs.length, nr = L.ys.length;
      function path(corners) {
        var pts = [A.inner, A.port];
        corners.forEach(function (cr) { pts.push(routerPt(cr)); });
        pts.push(B.port, B.inner);
        // drop duplicate consecutive points
        var clean = [pts[0]];
        for (var i = 1; i < pts.length; i++) { var q = clean[clean.length - 1]; if (q[0] !== pts[i][0] || q[1] !== pts[i][1]) clean.push(pts[i]); }
        var r = mkRoute(clean); r.arrive = r.len - (A.axis === 'x' ? Math.abs(B.inner[0] - B.port[0]) : Math.abs(B.inner[1] - B.port[1])); r.to = B.id;
        return r;
      }
      if (ra[0] === rb[0] && ra[1] !== rb[1]) {           // same column: straight, or detour through an inner column
        out.push(path([ra, rb]));
        for (var m = 1; m < nc - 1 && nc > 2; m++) if (Math.abs(m - ra[0]) <= 2) out.push(path([ra, [m, ra[1]], [m, rb[1]], rb]));
      } else if (ra[1] === rb[1] && ra[0] !== rb[0]) {    // same row
        out.push(path([ra, rb]));
        for (var q = 1; q < nr - 1; q++) out.push(path([ra, [ra[0], q], [rb[0], q], rb]));
        if (nr === 3 && L.name === 'wide') out.push(path([ra, [ra[0] + (ra[0] < rb[0] ? 1 : -1), ra[1]], [ra[0] + (ra[0] < rb[0] ? 1 : -1), ra[1] === 0 ? 1 : ra[1] - 1], [rb[0] + (rb[0] < ra[0] ? 1 : -1), ra[1] === 0 ? 1 : ra[1] - 1], [rb[0] + (rb[0] < ra[0] ? 1 : -1), rb[1]], rb]));
      } else {
        out.push(path([ra, [rb[0], ra[1]], rb]));           // XY
        out.push(path([ra, [ra[0], rb[1]], rb]));           // YX
        for (var c2 = 1; c2 < nc - 1; c2++) out.push(path([ra, [c2, ra[1]], [c2, rb[1]], rb]));
      }
      return out;
    }
    function buildRoutes() {
      var by = {};
      L.blocks.forEach(function (b) { by[b.id] = b; });
      function pair(a, b) {
        S.routes[a + '>' + b] = blockRoutes(by[a], by[b]);
        S.routes[b + '>' + a] = blockRoutes(by[b], by[a]);
      }
      [['io', 'acc1'], ['io', 'acc2'], ['io', 'cpu'], ['io', 'hbm'], ['acc1', 'hbm'], ['acc2', 'hbm'], ['cpu', 'cache'],
        ['cpu', 'hbm'], ['acc1', 'acc2'], ['cache', 'hbm'], ['cpu', 'acc1']].forEach(function (p) { pair(p[0], p[1]); });
      var E = L.entry;
      var inR = mkRoute(E.pts);
      inR.arrive = E.pts[0][1] === E.pts[1][1] ? E.arrive - E.pts[0][0] : E.arrive - E.pts[0][1];
      inR.to = 'io'; inR.chain = true;
      var outR = mkRoute([E.pts[1], E.pts[0]]); outR.arrive = outR.len - 20; outR.to = null;
      S.routes['in'] = [inR]; S.routes['out'] = [outR];
      // flows: [route key, packets per second, base speed px/s]
      S.flows = [
        ['in', 1.1, 380], ['out', 0.35, 380],
        ['acc1>hbm', 0.9, 560], ['hbm>acc1', 0.9, 560], ['acc2>hbm', 0.8, 540], ['hbm>acc2', 0.8, 540],
        ['cpu>cache', 0.7, 460], ['cache>cpu', 0.7, 460],
        ['cpu>hbm', 0.25, 480], ['hbm>cpu', 0.2, 480], ['acc1>acc2', 0.25, 500], ['acc2>acc1', 0.2, 500],
        ['cache>hbm', 0.2, 460], ['acc1>io', 0.18, 420], ['acc2>io', 0.15, 420], ['cpu>acc1', 0.15, 460]
      ].map(function (f, i) { return { key: f[0], rate: f[1], speed: f[2], next: 600 + ((i * 337) % 1700) }; });
    }

    function spawn(key, speed, at) {
      var list = S.routes[key]; if (!list) return;
      var pk = null;
      for (var i = 0; i < S.packets.length; i++) if (!S.packets[i].on) { pk = S.packets[i]; break; }
      if (!pk) return;
      var route = list[(Math.random() * list.length) | 0];
      var v = speed * (0.82 + Math.random() * 0.36), len = clamp(v * 0.09, 26, 58), lens = [len, len * 0.6, len * 0.22];
      pk.on = true; pk.route = route; pk.t0 = at; pk.dur = (route.len + len) / v * 1000; pk.lens = lens; pk.mi = 0; pk.arrived = false; pk.span = route.len + len;
      for (var k = 0; k < 3; k++) {
        var ly = pk.layers[k];
        ly.setAttribute('d', route.d);
        ly.setAttribute('stroke-dasharray', lens[k].toFixed(1) + ' ' + (route.len + 80).toFixed(0));
        ly.setAttribute('stroke-dashoffset', lens[k].toFixed(1));
      }
      pk.g.setAttribute('opacity', 1);
    }
    function place(pk, s) {
      for (var k = 0; k < 3; k++) pk.layers[k].setAttribute('stroke-dashoffset', (pk.lens[k] - s).toFixed(1));
    }

    function finishIntro() {
      S.anims.forEach(function (a) {
        a.el.style.opacity = ''; a.el.style.transform = '';
        if (a.kind === 'draw') { a.el.style.strokeDasharray = ''; a.el.style.strokeDashoffset = ''; }
      });
      S.anims = []; S.introDone = true;
    }

    function staticFrame() {
      // reduced motion: a few streaks frozen in flight, one lit block; no loop
      [['in', 0.8], ['acc1>hbm', 0.45], ['cpu>cache', 0.6], ['hbm>acc2', 0.3]].forEach(function (f) {
        spawn(f[0], 420, 0);
        var pk = S.packets.filter(function (p) { return p.on; }).pop();
        if (pk) place(pk, pk.span * f[1]);
      });
      var b = S.blocks.hbm; if (b) { b.hi.setAttribute('opacity', 0.6); b.glow.setAttribute('opacity', 0.5); }
      for (var c = 0; c < S.dots.length; c++) setBar(c, 3 + Math.round(2 * Math.sin(c * 0.9) + 1.5 * Math.sin(c * 2.3)));
    }

    function setBar(c, n) {
      var col = S.dots[c]; n = clamp(n, 1, col.els.length);
      if (col.n === n) return;
      col.n = n;
      for (var r = 0; r < col.els.length; r++) {
        var e = col.els[r];
        if (r < n - 1) { e.setAttribute('fill', BLUE); e.setAttribute('opacity', 0.85); }
        else if (r === n - 1) { e.setAttribute('fill', WHITE); e.setAttribute('opacity', 1); }
        else { e.setAttribute('fill', WHITE); e.setAttribute('opacity', 0.08); }
      }
    }

    function tick() {
      var t = clock;
      /* intro */
      if (!S.introDone) {
        var el0 = t - startAt, live = 0;
        for (var i = 0; i < S.anims.length; i++) {
          var a = S.anims[i], k = clamp((el0 - a.t0) / a.d, 0, 1), e = easeOut(k);
          if (k < 1) live++;
          if (a.kind === 'draw') a.el.style.strokeDashoffset = (a.len * (1 - e)).toFixed(1);
          else {
            a.el.style.opacity = e.toFixed(3);
            if (a.kind === 'rise') a.el.style.transform = 'translate(0px,' + (8 * (1 - e)).toFixed(2) + 'px)';
          }
        }
        if (!live) finishIntro();
      }
      var flowing = t - startAt > 1500;

      /* flows */
      if (flowing) {
        for (var f = 0; f < S.flows.length; f++) {
          var fl = S.flows[f];
          if (fl.next < startAt + 1500) fl.next = startAt + 1500 + fl.next;
          if (t >= fl.next) {
            spawn(fl.key, fl.speed, t);
            fl.next = t + (1000 / fl.rate) * (0.45 + Math.random() * 1.1);
          }
        }
      }

      /* packets */
      for (var p = 0; p < S.packets.length; p++) {
        var pk = S.packets[p];
        if (!pk.on) continue;
        var u = (t - pk.t0) / pk.dur;
        if (u >= 1) { pk.on = false; pk.g.setAttribute('opacity', 0); continue; }
        var s = easeTravel(u) * pk.span;
        place(pk, s);
        var m = pk.route.marks;
        while (pk.mi < m.length && s >= m[pk.mi].arc) { S.routers[m[pk.mi].key].t = t; pk.mi++; }
        if (!pk.arrived && s >= pk.route.arrive) {
          pk.arrived = true;
          if (pk.route.to && S.blocks[pk.route.to]) S.blocks[pk.route.to].t = t;
          if (pk.route.chain) {
            var tg = ['acc1', 'acc2', 'acc1', 'acc2', 'cpu', 'hbm'][(Math.random() * 6) | 0];
            spawn('io>' + tg, 500, t);
          }
        }
      }

      /* routers flick, blocks glow */
      for (var key in S.routers) {
        var R = S.routers[key], k2 = clamp(1 - (t - R.t) / 520, 0, 1), op = Math.round(k2 * k2 * 100) / 100;
        if (op !== R.op) { R.op = op; R.lit.setAttribute('opacity', op); R.hot.setAttribute('opacity', (op * 0.55).toFixed(2)); }
      }
      for (var id in S.blocks) {
        var Bk = S.blocks[id], age = t - Bk.t, k3 = age < 120 ? age / 120 : clamp(1 - (age - 120) / 650, 0, 1);
        var ob = Math.round(k3 * k3 * 100) / 100;
        if (ob !== Bk.op) { Bk.op = ob; Bk.hi.setAttribute('opacity', ob); Bk.glow.setAttribute('opacity', (ob * 0.7).toFixed(2)); }
      }

      /* workload bars (10 Hz), WeaverPro link dot */
      if (!S.barT || t - S.barT > 110) {
        S.barT = t;
        var rows = S.dots.length ? S.dots[0].els.length : 0;
        for (var c = 0; c < S.dots.length; c++) {
          var lv = 0.5 + 0.28 * Math.sin(t * 0.0011 + c * 0.55) + 0.18 * Math.sin(t * 0.0029 + c * 1.9) + 0.08 * Math.sin(t * 0.0071 + c * 3.1);
          setBar(c, Math.round(lv * rows));
        }
      }
      var T = S.teal, ph = ((t - startAt) % 3600) / 3600;
      if (flowing && ph < 0.5) {
        var q = easeTravel(ph / 0.5);
        T.el.setAttribute('transform', 'translate(' + (T.a[0] + (T.b[0] - T.a[0]) * q).toFixed(1) + ' ' + (T.a[1] + (T.b[1] - T.a[1]) * q).toFixed(1) + ')');
        T.el.setAttribute('opacity', Math.sin(Math.PI * q).toFixed(2));
      } else if (T.el.getAttribute('opacity') !== '0') T.el.setAttribute('opacity', 0);
    }

    function frame(now) {
      raf = 0;
      if (!running) return;
      var dt = last ? Math.min(now - last, 50) : 16.7; last = now; clock += dt;
      var a = performance.now();
      tick();
      var c = performance.now() - a;
      stats.frames++; stats.total += c; if (c > stats.max) stats.max = c;
      raf = requestAnimationFrame(frame);
    }
    function play() {
      if (reduced || running) return;
      if (!started) { started = true; startAt = clock; }
      running = true; last = 0;
      raf = requestAnimationFrame(frame);
    }
    function pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

    build(!reduced);
    var mode = L.name, onScreen = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        onScreen = es[es.length - 1].isIntersecting;
        if (onScreen && !document.hidden) play(); else pause();
      }, { threshold: 0.2 }).observe(host);
    } else { onScreen = true; play(); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else if (onScreen) play(); });
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        var want = host.clientWidth < BREAK ? 'compact' : 'wide';
        if (want === mode) return;
        mode = want;
        var wasRunning = running; pause();
        build(!started && !reduced);
        if (wasRunning || (onScreen && !reduced)) play();
      }).observe(host);
    }
    return { stats: stats, pause: pause, play: play };
  }

  /* ---------- registry ---------- */
  var variants = { fabric: fabric };
  var instances = [];

  function init(root) {
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    (root || document).querySelectorAll('.c-diagram').forEach(function (host) {
      if (host.__bayaDiagram) return;
      var name = null;
      host.classList.forEach(function (c) { var m = /^c-diagram-(.+)$/.exec(c); if (m && variants[m[1]]) name = m[1]; });
      if (!name) return;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      var inst = variants[name](host, { reduced: reduced });
      host.__bayaDiagram = inst;
      instances.push(inst);
    });
  }
  function readyFonts(cb) {
    // geometry uses mono metrics, so wait for fonts (max 1.5 s) to avoid a reflow of labels
    var done = false, go = function () { if (!done) { done = true; cb(); } };
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 1500); } else go();
  }

  window.bayaDiagram = {
    variants: variants, init: init, instances: instances,
    stats: function () {
      return instances.map(function (i) { var s = i.stats; return { frames: s.frames, avgMs: s.frames ? +(s.total / s.frames).toFixed(3) : 0, maxMs: +s.max.toFixed(3) }; });
    }
  };
  function boot() { readyFonts(function () { init(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
