// Footer typography audit (Typography Rules.md): every footer text element, grouped by role, at the given widths on all 10 pages.
// Usage: node qa/foottype.mjs [base=http://127.0.0.1:9401] [widths=390,1024,1440]. Prints one line per distinct role style; flags mismatches.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:9401').replace(/\/$/, '');
const W = (process.argv[3] || '390,1024,1440').split(',').map(Number);
const P = ['', 'technology', 'products', 'markets', 'resources', 'news', 'company', 'careers', 'customer-support', 'contact'];
// expected per role: [family, weight, size, lineHeight(ratio), tracking(em), transform]
const EXP = {
  title: ['Manrope', 700, 13, 1.4, .06, 'uppercase'], link: ['Manrope', 600, 15, 1.2, 0, 'none'], blurb: ['Manrope', 500, null, 1.55, 0, 'none'],
  tag: ['Manrope', 700, 13, 1.4, .06, 'uppercase'], award: ['Manrope', 500, 14, 1.5, 0, 'none'], legal: ['Manrope', 500, 12, 1.5, 0, 'none'],
  input: ['Manrope', 500, null, null, 0, 'none'], button: ['Manrope', 600, 15, 1.2, 0, 'none'] };
const BODY = { 390: 15, 1024: 16, 1440: 17 };
const b = await chromium.launch(); const ctx = await b.newContext(); await ctx.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: BASE }]);
let bad = 0; const seen = new Map();
for (const w of W) for (const pg of P) {
  const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: 900 });
  await p.goto(BASE + '/' + (pg ? pg + '/' : ''), { waitUntil: 'load' }); await p.waitForTimeout(300);
  const rows = await p.evaluate(() => {
    const out = [], role = e => e.closest('.foot-b') ? 'legal' : e.matches('.foot h5') ? 'title' : e.closest('.newsletter') ? (e.matches('input') ? 'input' : 'button')
      : e.matches('.recog .tag') ? 'tag' : e.closest('.recog-item') ? 'award' : e.closest('.foot .brand') && e.matches('p') ? 'blurb' : e.matches('.foot a') ? 'link' : 'other';
    for (const e of document.querySelectorAll('footer *')) {
      const own = e.matches('input') ? e.placeholder : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
      if (!own || e.closest('svg')) continue;
      const c = getComputedStyle(e), fs = parseFloat(c.fontSize);
      out.push({ r: role(e), t: own.slice(0, 22), f: c.fontFamily.split(',')[0].replace(/"/g, ''), wt: +c.fontWeight, fs, lh: c.lineHeight === 'normal' ? 'normal' : +(parseFloat(c.lineHeight) / fs).toFixed(2),
        ls: c.letterSpacing === 'normal' ? 0 : +(parseFloat(c.letterSpacing) / fs).toFixed(3), tt: c.textTransform, col: c.color });
    }
    return out;
  });
  for (const x of rows) {
    const e = EXP[x.r]; let miss = [];
    if (!e) miss.push('role?'); else {
      const size = e[2] ?? (x.r === 'blurb' ? null : null);
      if (x.f !== e[0]) miss.push('family'); if (x.wt !== e[1]) miss.push('weight');
      if (e[2] != null && Math.abs(x.fs - e[2]) > .1) miss.push('size'); if (x.r === 'blurb' && x.fs !== BODY[w > 1199 ? 1440 : w > 809 ? 1024 : 390]) miss.push('size');
      if (e[3] != null && x.lh !== e[3]) miss.push('lh'); if (Math.abs(x.ls - e[4]) > .005) miss.push('track'); if (x.tt !== e[5]) miss.push('case');
    }
    const k = `${w} ${x.r} ${x.f} ${x.wt} ${x.fs}px lh${x.lh} ls${x.ls} ${x.tt} ${x.col}${miss.length ? '  MISMATCH:' + miss.join(',') : ''}`;
    if (!seen.has(k)) { seen.set(k, [x.t]); if (miss.length) bad++; } else if (seen.get(k).length < 3 && !seen.get(k).includes(x.t)) seen.get(k).push(x.t);
  }
  await p.close();
}
for (const [k, v] of seen) console.log(k, '|', v.join(' / '));
console.log('mismatched styles:', bad); await b.close();
