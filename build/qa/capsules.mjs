// Capsules holding text/logos (sub-nav links, tabs, pills, switchers, chips): the content must sit inside the capsule with >= 12 px
// clearance left and right, and be vertically centred (within 1 px). Usage: node qa/capsules.mjs [label] [widths]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const L = process.argv[2] || 'after';
const W = (process.argv[3] || '360,768,1024,1440,1920').split(',').map(Number);
const P = 'index,technology,products,markets,resources,news,company,careers,customer-support,contact'.split(',');
const SEL = '.subnav a,.tabs .tab,.pills button,.ns-steps button,.shot-nav button,.filter button,.chip,.c-radar-chip';
const b = await chromium.launch(); let bad = 0, n = 0;
for (const w of W) for (const pg of P) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(SEL => {
    const out = []; let n = 0;
    for (const a of document.querySelectorAll(SEL)) {
      const cs = getComputedStyle(a); if (cs.display === 'none' || !a.offsetWidth) continue;
      const box = a.getBoundingClientRect();
      // content box: union of child element rects and text-node rects
      let l = 1e9, rr = -1e9, t = 1e9, bt = -1e9;
      for (const c of a.childNodes) {
        let rs = [];
        if (c.nodeType === 1) { if (getComputedStyle(c).display === 'none' || getComputedStyle(c).position === 'absolute') continue; rs = [c.getBoundingClientRect()] }
        else if (c.nodeType === 3 && c.textContent.trim()) { const g = document.createRange(); g.selectNodeContents(c); rs = [...g.getClientRects()] }
        for (const q of rs) { if (!q.width) continue; l = Math.min(l, q.left); rr = Math.max(rr, q.right); t = Math.min(t, q.top); bt = Math.max(bt, q.bottom) }
      }
      if (l > 1e8) continue; n++;
      const cl = Math.round(l - box.left), cr = Math.round(box.right - rr), dv = Math.abs((t - box.top) - (box.bottom - bt));
      const hasImg = !!a.querySelector('img,svg');
      if (cl < 12 || cr < 12 || dv > 2) out.push(`${a.className || a.tagName} "${a.textContent.trim().slice(0, 18)}"${hasImg ? ' [logo]' : ''} L${cl} R${cr} v${dv.toFixed(1)} w${Math.round(box.width)}`);
    }
    return { n, out };
  }, SEL);
  n += r.n; bad += r.out.length;
  if (r.out.length) console.log(L, w, pg, r.out.slice(0, 8).join(' | '), r.out.length > 8 ? `(+${r.out.length - 8})` : '');
  if (pg === 'products' && [360, 1024, 1440].includes(w)) {      // shot of the products sub-nav with WeaverPro active
    await p.evaluate(() => { const s = document.querySelector('.subnav'); s.style.position = 'relative'; s.style.top = '0'; s.scrollIntoView(); document.querySelectorAll('.subnav a').forEach(a => a.classList.toggle('on', /weaverpro/.test(a.getAttribute('href')))); const on = document.querySelector('.subnav a.on'); on.parentElement.scrollLeft = on.offsetLeft - 120 });
    await p.addStyleTag({ content: '.nav{visibility:hidden!important}' });
    await (await p.$('.subnav')).screenshot({ path: `${HERE}qa/shots/2026-12-18/${L}-products-subnav-${w}.png` });
  }
  await p.close();
}
console.log(L, 'capsules checked', n, 'failing', bad);
await b.close();
