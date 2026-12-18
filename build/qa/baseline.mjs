import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const D = decodeURIComponent(new URL('../dist/', import.meta.url).pathname);
const b = await chromium.launch();
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(D + 'index.html')); await p.waitForTimeout(400);
  console.log(w, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.hero-brands small')].map(s => {
    const m = document.createElement('i'); m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; s.appendChild(m);
    const img = s.previousElementSibling?.tagName === 'IMG' ? s.previousElementSibling : s.parentElement.querySelector('img');
    const r = img.getBoundingClientRect(); // logo baseline = 21.9/24 of its box (17 Dec measurement)
    return { cap: +(m.getBoundingClientRect().top).toFixed(1), logoBase: +(r.top + r.height * 21.9 / 24).toFixed(1) } }))));
  await p.close();
}
await b.close();
