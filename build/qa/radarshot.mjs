// Benefits radar on technology: screenshot the block at several widths, click a design chip. Usage: node qa/radarshot.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(); const errs = [];
for (const w of [1440, 1024, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } }); p.on('pageerror', e => errs.push(w + ' ' + e.message));
  await p.goto('file://' + encodeURI(HERE + 'dist/technology.html')); await p.waitForTimeout(800); await p.addStyleTag({ content: '.nav,.subnav{visibility:hidden!important}' });
  const el = await p.$('#benefits .c-radar'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1800);
  const box = await p.evaluate(() => { const r = document.querySelector('#benefits .mt-s.rv').getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height, chips: document.querySelectorAll('.c-radar-chip').length, sx: document.documentElement.scrollWidth > innerWidth } });
  console.log(w, JSON.stringify(box));
  await p.screenshot({ path: `${HERE}qa/shots/radar-${w}.png`, fullPage: true, clip: { x: 0, y: box.y - 20, width: w, height: box.h + 40 } });
  if (w === 1440 && box.chips > 2) { await p.click('.c-radar-chip >> nth=2'); await p.waitForTimeout(1200);
    await p.screenshot({ path: `${HERE}qa/shots/radar-${w}-design.png`, fullPage: true, clip: { x: 0, y: box.y - 20, width: w, height: box.h + 40 } }); }
  await p.close();
}
console.log('errors', errs.length ? errs : 'none'); await b.close();
