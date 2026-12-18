// News + resources post cards (zip + real graphics). Usage: node qa/newsshot.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(); const errs = [];
for (const [pg, w] of [['news', 1440], ['resources', 1440], ['news', 390]]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }); p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(800);
  const y = await p.evaluate(() => { const e = document.querySelector('img.cover'); e.scrollIntoView({ block: 'start' }); return scrollY; }); await p.waitForTimeout(1200);
  await p.screenshot({ path: `${HERE}qa/shots/posts-${pg}-${w}.png` }); await p.close();
}
console.log('errors', errs.length ? errs : 'none'); await b.close();
