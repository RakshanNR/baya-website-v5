// Frame/inset audit: text or cards closer than the inset to a frame line, sideways scroll, JS errors.
// Usage: node qa/align.mjs [pages] ; env W=390,810,1280,1440,1920 WHICH=dist
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['index','technology','products','markets','resources','news','company','careers','customer-support','contact'];
const widths = (process.env.W || '390,810,1280,1440,1920').split(',').map(Number);
const b = await chromium.launch();
for (const w of widths) {
  const p = await b.newPage({ viewport: { width: w, height: w < 800 ? 844 : 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  for (const pg of pages) {
    await p.goto('file://' + encodeURI(HERE + (process.env.WHICH || 'dist') + '/' + pg + '.html')); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('in')));
    await p.waitForTimeout(900);
    const r = await p.evaluate(() => {
      const W = document.documentElement.clientWidth, edge = W < 810 ? 16 : W < 1200 ? 32 : 40, ins = W < 810 ? 20 : W < 1200 ? 32 : 48;
      const fl = Math.max(edge, (W - 1840) / 2), fr = W - fl, out = [];
      const skip = '.kpis,.logo-wall,.marquee,.subnav,.nav,footer,.modal,.mega,[aria-hidden="true"],svg,.film,.mq,.reel,.gal,.shots,.cx-tl,.hscroll';
      for (const el of document.querySelectorAll('main h1,main h2,main h3,main h4,main p,main .eyebrow,main .btn,main .card,main img,main .chip,main .lead,main li')) {
        if (el.closest(skip)) continue; const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.opacity === '0') continue;
        let bad = '';
        if (r.left < fl + ins - 1.5) bad = 'L' + Math.round(r.left - fl); else if (r.right > fr - ins + 1.5) bad = 'R' + Math.round(fr - r.right);
        if (bad) out.push(bad + ' ' + el.tagName.toLowerCase() + '.' + [...el.classList].slice(0, 2).join('.') + ' "' + (el.textContent || el.alt || '').trim().slice(0, 28) + '" @' + Math.round(r.top + scrollY));
      }
      return { ox: document.documentElement.scrollWidth - W, n: out.length, s: out.slice(0, 6) };
    });
    console.log(w, pg, 'overflow', r.ox, 'touch', r.n, r.s.join(' | '));
  }
  if (errs.length) console.log('ERR', w, [...new Set(errs)].slice(0, 4));
  await p.close();
}
await b.close();
