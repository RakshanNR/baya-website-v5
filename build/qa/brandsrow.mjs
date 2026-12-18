// Home hero brand row (WeaveIP | WeaverPro + labels): measure + zoomed shots. Usage: node qa/brandsrow.mjs [distDir] [tag]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const dist = process.argv[2] || HERE + 'dist/', tag = process.argv[3] || 'after';
const b = await chromium.launch();
for (const w of [390, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(dist + 'index.html')); await p.waitForTimeout(600);
  const m = await p.evaluate(() => { const row = document.querySelector('.hero-brands'); const R = e => { const r = e.getBoundingClientRect(); return { t: +r.top.toFixed(1), l: +r.left.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), cy: +(r.top + r.height / 2).toFixed(1) } };
    return [...row.children].map(e => ({ tag: e.tagName + (e.className ? '.' + e.className : ''), ...R(e) })) });
  console.log(w, JSON.stringify(m));
  const r = await p.locator('.hero-brands').boundingBox();
  await p.screenshot({ path: `${HERE}qa/shots/hero-brands-${tag}-${w}.png`, clip: { x: Math.max(0, r.x - 20), y: r.y - 20, width: Math.min(w - Math.max(0, r.x - 20), r.width + 40), height: r.height + 40 } });
  await p.close();
}
await b.close();
