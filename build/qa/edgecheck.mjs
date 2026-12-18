// (1) doubled lines: a child's border edge sitting on (within 1.5 px of) its ancestor card/section border edge on the same side
// (2) text outside the page content edges (wrap padding) where no scroller clips it. Usage: node qa/edgecheck.mjs [widths] [pages]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const W = (process.argv[2] || '390,768,1024,1440').split(',').map(Number);
const P = (process.argv[3] || 'index,technology,products,markets,resources,news,company,careers,customer-support,contact').split(',');
const b = await chromium.launch();
for (const pg of P) for (const w of W) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const hid = e => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0 || n.matches('.mega,header.nav')) return true } return false };
    const bw = (c, s) => parseFloat(c['border' + s + 'Width']) > 0 && c['border' + s + 'Style'] !== 'none' && !/, 0\)$/.test(c['border' + s + 'Color']);
    const nm = e => e.tagName.toLowerCase() + '.' + (e.className || '').toString().split(' ').slice(0, 2).join('.') + ' "' + e.textContent.trim().slice(0, 20) + '"';
    const dbl = [], out = [];
    const els = [...document.querySelectorAll('main *, footer *')].filter(e => !e.closest('svg'));
    for (const e of els) {
      const c = getComputedStyle(e); const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue;
      for (const [s, k] of [['Right', 'right'], ['Left', 'left'], ['Bottom', 'bottom'], ['Top', 'top']]) {
        if (!bw(c, s)) continue;
        for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (!bw(ac, s)) continue; const aq = a.getBoundingClientRect();
          if (Math.abs(aq[k] - q[k]) < 1.6 && !hid(e)) dbl.push(s + ' ' + nm(e) + ' on ' + nm(a)); break }
      }
    }
    const wrap = document.querySelector('main .wrap'); const wc = getComputedStyle(wrap); const wr = wrap.getBoundingClientRect();
    const L = wr.left + parseFloat(wc.paddingLeft) - 1, R = wr.right - parseFloat(wc.paddingRight) + 1;
    for (const e of els) { if (hid(e)) continue;
      for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { let clipped = false; for (let a = e; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (ac.overflowX !== 'visible' && a.getBoundingClientRect().width < innerWidth - 1 || ac.position === 'fixed') { clipped = true; break } } if (clipped) break;
        const rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect(); if (t.width && (t.left < L - 0.5 || t.right > R + 0.5)) out.push(nm(e) + ` [${Math.round(t.left)}-${Math.round(t.right)} vs ${Math.round(L)}-${Math.round(R)}]`); }
    }
    return { dbl: [...new Set(dbl)].slice(0, 8), out: [...new Set(out)].slice(0, 8) };
  });
  if (r.dbl.length || r.out.length) console.log(pg, w, JSON.stringify(r)); else console.log(pg, w, 'ok');
  await p.close();
}
await b.close();
