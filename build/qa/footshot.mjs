// Footer recognition row: shots + measures. Usage: node qa/footshot.mjs [distDir] [tag]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const dist = process.argv[2] || HERE + 'dist/', tag = process.argv[3] || 'after';
const b = await chromium.launch();
for (const w of [390, 768, 1024, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(dist + 'index.html')); await p.waitForTimeout(500);
  const f = p.locator('footer').last(); await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  const m = await p.evaluate(() => { const r = document.querySelector('.recog'); const items = [...r.children].map(e => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)] });
    return { sx: document.documentElement.scrollWidth > innerWidth, items, imgs: [...r.querySelectorAll('img')].map(i => i.complete && i.naturalWidth > 0) } });
  console.log(w, JSON.stringify(m));
  await f.screenshot({ path: `${HERE}qa/shots/footer-${tag}-${w}.png` });
  await p.close();
}
await b.close();
