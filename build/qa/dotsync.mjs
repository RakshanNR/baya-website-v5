// Animated diagram dots (SMIL animateMotion): at 40 frames per dot, the dot's rendered centre must sit within 1 px of a drawn connector
// (line / path / polyline stroke) or inside a node box. Freezes each SVG's clock (pauseAnimations + setCurrentTime), so it is exact.
// Usage: node qa/dotsync.mjs [label] [widths] [distDir]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const L = process.argv[2] || 'after';
const W = (process.argv[3] || '360,768,1024,1440,1920').split(',').map(Number);
const DIR = process.argv[4] || HERE + 'dist/';
const P = 'index,technology,products,markets,resources,news,company,careers,customer-support,contact'.split(',');
const b = await chromium.launch(); let total = 0, bad = 0; const worstBy = {};
for (const w of W) for (const pg of P) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto('file://' + encodeURI(DIR + pg + '.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const out = [];
    for (const svg of document.querySelectorAll('svg')) {
      const am = [...svg.querySelectorAll('animateMotion')]; if (!am.length) continue;
      // diagrams in closed tab panels: open their hidden ancestors while measuring
      const opened = []; for (let n = svg; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).display === 'none') { opened.push([n, n.style.display]); n.style.display = 'block' }
      svg.scrollIntoView({ block: 'center' });
      const sr = svg.getBoundingClientRect(); if (!sr.width) { opened.forEach(([n, d]) => n.style.display = d); continue }
      const lab = (svg.querySelector('text')?.textContent || svg.closest('[id]')?.id || '?').slice(0, 26);
      const drawn = [...svg.querySelectorAll('path,line,polyline')].filter(e => !e.closest('defs') && (e.getAttribute('stroke') || getComputedStyle(e).stroke !== 'none') && getComputedStyle(e).stroke !== 'none');
      const boxes = [...svg.querySelectorAll('rect')].filter(e => !e.closest('defs') && +e.getAttribute('width') < 380 && +e.getAttribute('height') < 280);
      svg.pauseAnimations();
      for (const a of am) {
        const dot = a.parentElement, dur = parseFloat(a.getAttribute('dur')), beg = parseFloat(a.getAttribute('begin') || 0);
        let worst = 0;
        for (let k = 0; k < 40; k++) {   // 40 frames: 10 can step over a short gap (the switch link is 16 of 280 units)
          svg.setCurrentTime(beg + dur * (k + .5) / 40);
          const q = dot.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
          const inBox = boxes.some(e => { const m = e.getScreenCTM().inverse(); const pt = new DOMPoint(cx, cy).matrixTransform(m); return e.isPointInFill(pt) });
          if (inBox) continue;
          // distance to the nearest stroke, in px: grow a test stroke until the point is on it (0.25 px steps up to 12 px)
          let d = 99;
          for (const e of drawn) {
            const m = e.getScreenCTM(), sc = Math.hypot(m.a, m.b), pt = new DOMPoint(cx, cy).matrixTransform(m.inverse());
            const old = e.style.strokeWidth, oldDash = e.style.strokeDasharray; e.style.strokeDasharray = 'none';   // dashed links: measure the line, not its dashes
            for (let px = .25; px <= Math.min(12, d); px += .25) { e.style.strokeWidth = (2 * px / sc) + 'px'; if (e.isPointInStroke(pt)) { d = Math.min(d, px); break } }
            e.style.strokeWidth = old; e.style.strokeDasharray = oldDash;
          }
          worst = Math.max(worst, d);
        }
        out.push({ lab, fill: dot.getAttribute('fill'), worst: +worst.toFixed(2) });
      }
      svg.unpauseAnimations(); opened.forEach(([n, d]) => n.style.display = d);
    }
    return out;
  });
  for (const d of r) { total++; const k = `${pg} | ${d.lab} | ${d.fill}`; worstBy[k] = Math.max(worstBy[k] || 0, d.worst); if (d.worst > 1) bad++ }
  await p.close();
}
for (const [k, v] of Object.entries(worstBy)) if (v > 1) console.log(L, 'OFF', v + 'px', k);
console.log(L, 'dot-frames checked (dots x widths):', total, 'over 1px:', bad, '| distinct dots:', Object.keys(worstBy).length);
await b.close();
