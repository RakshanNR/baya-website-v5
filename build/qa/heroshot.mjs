// Hero shots: first viewport at several sizes + metrics. Usage: node qa/heroshot.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(); const errs = [];
for (const [w, h] of [[1920, 1080], [1440, 900], [1280, 720], [1024, 768], [768, 1024], [390, 844], [360, 640]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(w + ' ' + e.message));
  await p.goto('file://' + encodeURI(HERE + 'dist/index.html')); await p.waitForTimeout(1600);
  const m = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)] };
    const h1 = document.querySelector('.h-hero h1'); const cs = getComputedStyle(h1);
    return { hero: r('.h-hero'), h1: r('.h-hero h1'), fs: cs.fontSize, lines: Math.round(h1.getBoundingClientRect().height / parseFloat(cs.lineHeight)), ctas: r('.h-hero .h-ctas'), bar: r('.h-brands'), art: r('.h-hero-art'), sx: document.documentElement.scrollWidth > innerWidth } });
  console.log(w + 'x' + h, JSON.stringify(m));
  await p.screenshot({ path: `${HERE}qa/shots/hero-${w}x${h}.png` });
  await p.close();
}
console.log('errors', errs.length ? errs : 'none'); await b.close();
