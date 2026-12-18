// Sticky sub-nav vs header: after scrolling, the sub-nav must start exactly at the header's bottom edge. Usage: node qa/subnav.mjs [distDir]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const dist = process.argv[2] || HERE + 'dist/';
const b = await chromium.launch();
for (const pg of ['technology', 'products', 'markets', 'resources', 'news', 'company']) for (const w of [390, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(dist + pg + '.html')); await p.waitForTimeout(300);
  await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 3000) }); await p.waitForTimeout(500);
  const m = await p.evaluate(() => { const n = document.querySelector('header.nav').getBoundingClientRect(), s = document.querySelector('.subnav')?.getBoundingClientRect(), l = document.querySelector('.subnav .lbl')?.getBoundingClientRect(), wr = document.querySelector('main .wrap'); const cl = wr.getBoundingClientRect().left + parseFloat(getComputedStyle(wr).paddingLeft);
    return s ? { navBottom: Math.round(n.bottom), subTop: Math.round(s.top), lblLeft: Math.round(l.left), contentLeft: Math.round(cl) } : null });
  console.log(pg, w, JSON.stringify(m));
  if (w === 1440 && pg === 'products') await p.screenshot({ path: HERE + 'qa/shots/subnav-' + (process.argv[3] || 'after') + '-1440.png', clip: { x: 0, y: 0, width: w, height: 150 } });
  await p.close();
}
await b.close();
