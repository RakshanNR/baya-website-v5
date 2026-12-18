// Divider lines vs text: any visible 1-2 px border edge (or 1-2 px thin element) that crosses text it does not contain.
// Usage: node qa/linecheck.mjs [widths] [pages]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const W = (process.argv[2] || '360,390,768,1024,1280,1440,1920').split(',').map(Number);
const P = (process.argv[3] || 'index,technology,products,markets,resources,news,company,careers,customer-support,contact').split(',');
const b = await chromium.launch();
for (const pg of P) for (const w of W) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const hidden = e => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return true; if (n.matches('.mega')) return true; if (n.matches('.nav .menu') && getComputedStyle(document.querySelector('.nav .burger')).display !== 'none') return true } return false };
    const lines = [];
    for (const e of document.querySelectorAll('body *')) {
      if (e.closest('svg')) continue; const c = getComputedStyle(e); const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue;
      const vis = s => parseFloat(c['border' + s + 'Width']) > 0 && c['border' + s + 'Style'] !== 'none' && !/rgba\(.*, 0\)$/.test(c['border' + s + 'Color']);
      const add = (x1, y1, x2, y2) => lines.push({ e, x1, y1, x2, y2 });
      if (vis('Left')) add(q.left, q.top, q.left + 1, q.bottom); if (vis('Right')) add(q.right - 1, q.top, q.right, q.bottom);
      if (vis('Top')) add(q.left, q.top, q.right, q.top + 1); if (vis('Bottom')) add(q.left, q.bottom - 1, q.right, q.bottom);
      if ((q.width <= 2 && q.height > 8 || q.height <= 2 && q.width > 8) && c.backgroundColor !== 'rgba(0, 0, 0, 0)') add(q.left, q.top, q.right, q.bottom);
    }
    const L = lines.filter(l => !hidden(l.e));
    const out = [];
    for (const e of document.querySelectorAll('body *')) {
      if (e.closest('svg,canvas')) continue;
      for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) {
        if (hidden(e)) break;
        const rg = document.createRange(); rg.selectNodeContents(n);
        const clipR = (() => { let r = { left: -1e9, right: 1e9, top: -1e9, bottom: 1e9 }; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const q = a.getBoundingClientRect(); r = { left: Math.max(r.left, q.left), right: Math.min(r.right, q.right), top: Math.max(r.top, q.top), bottom: Math.min(r.bottom, q.bottom) } } } return r })();
        for (const t0 of rg.getClientRects()) { const t = { left: Math.max(t0.left, clipR.left), right: Math.min(t0.right, clipR.right), top: Math.max(t0.top, clipR.top), bottom: Math.min(t0.bottom, clipR.bottom) }; t.width = t.right - t.left; t.height = t.bottom - t.top; if (t.width < 3 || t.height < 3) continue;
          const ty1 = t.top + t.height * .2, ty2 = t.bottom - t.height * .2;   // ignore line-box leading
          for (const l of L) { if (l.e.contains(e) && !(l.x2 - l.x1 <= 2 || l.y2 - l.y1 <= 2)) continue; if (l.e === e || l.e.contains(e) && (l.x1 >= t.left - 1 && l.x2 <= t.right + 1 && false)) continue;
            const ox = Math.min(l.x2, t.right - 1) - Math.max(l.x1, t.left + 1), oy = Math.min(l.y2, ty2) - Math.max(l.y1, ty1);
            if (ox > 0 && oy > 0) out.push(`"${n.textContent.trim().slice(0, 28)}" x ${l.e.tagName.toLowerCase()}.${(l.e.className || '').toString().split(' ')[0]} [${Math.round(l.x1)},${Math.round(l.y1 + scrollY)}]`) } }
      }
    }
    return [...new Set(out)].slice(0, 10);
  });
  console.log(pg, w, r.length ? 'LINES ' + JSON.stringify(r) : 'ok');
  await p.close();
}
await b.close();
