// Layout audit for the 10 dist pages: sideways scroll, out-of-viewport boxes, clipped text, overlapping text, JS errors, failed requests.
// Usage: node qa/layoutaudit.mjs [widths comma list] [pages comma list]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const W = (process.argv[2] || '360,390,768,1024,1280,1440,1920').split(',').map(Number);
const P = (process.argv[3] || 'index,technology,products,markets,resources,news,company,careers,customer-support,contact').split(',');
const b = await chromium.launch();
for (const pg of P) for (const w of W) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  const errs = [], fails = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  p.on('requestfailed', r => fails.push(r.url().split('/').slice(-2).join('/') + ' ' + r.failure()?.errorText));
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(500);
  // reveal everything (reduced motion already); scroll through to trigger lazy content
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 800) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)) } scrollTo(0, 0) });
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const vis = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; if (n.matches('.mega,.nav .menu') && getComputedStyle(document.querySelector('.nav .burger')).display !== 'none') return false; if (n.matches('.mega')) return false } return true };
    const clippedBy = e => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (/(hidden|clip|auto|scroll)/.test(c.overflowX)) return n } return null };
    const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' "' + (e.textContent || '').trim().slice(0, 30) + '"';
    const out = { sx: document.documentElement.scrollWidth - innerWidth, wide: [], clip: [], overlap: [] };
    const all = [...document.querySelectorAll('body *')].filter(e => !e.closest('svg') || e.tagName === 'svg');
    for (const e of all) {
      const rc = e.getBoundingClientRect(); if (!rc.width || !vis(e)) continue;
      if ((rc.right > innerWidth + 1 || rc.left < -1) && !clippedBy(e) && getComputedStyle(e).position !== 'fixed') out.wide.push(name(e) + ` [${Math.round(rc.left)},${Math.round(rc.right)}]`);
    }
    // text leaves: elements with own non-empty text nodes
    const leaves = all.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && vis(e) && !e.closest('svg,.nav,canvas,script,style,.sr-only'));
    const rects = [];
    for (const e of leaves) {
      const c = getComputedStyle(e);
      if ((c.overflow !== 'visible' || c.textOverflow === 'ellipsis') && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) && c.display !== 'inline') out.clip.push(name(e) + ` sw${e.scrollWidth}/${e.clientWidth} sh${e.scrollHeight}/${e.clientHeight}`);
      const rg = document.createRange(); rg.selectNodeContents(e);
      for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rr = document.createRange(); rr.selectNodeContents(n); for (const q of rr.getClientRects()) if (q.width > 2 && q.height > 2) rects.push({ e, q }) }
    }
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], c = rects[j]; if (a.e === c.e || a.e.contains(c.e) || c.e.contains(a.e)) continue;
      const ox = Math.min(a.q.right, c.q.right) - Math.max(a.q.left, c.q.left), oy = Math.min(a.q.bottom, c.q.bottom) - Math.max(a.q.top, c.q.top);
      if (ox > 2 && oy > 3) out.overlap.push(name(a.e) + ' X ' + name(c.e) + ` (${Math.round(ox)}x${Math.round(oy)})`);
    }
    out.wide = out.wide.slice(0, 6); out.clip = out.clip.slice(0, 8); out.overlap = [...new Set(out.overlap)].slice(0, 8);
    return out;
  });
  const bad = r.sx > 0 || r.wide.length || r.clip.length || r.overlap.length || errs.length || fails.length;
  console.log(`${pg} ${w} ${bad ? 'ISSUES' : 'ok'}` + (bad ? ' ' + JSON.stringify({ ...r, errs, fails }) : ''));
  await p.close();
}
await b.close();
