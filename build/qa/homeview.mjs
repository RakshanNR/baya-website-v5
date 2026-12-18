// Viewport shots of the dist home at given scroll targets: node qa/homeview.mjs <w>x<h> <prefix> sel[:offset][@frac] ...
// sel = CSS selector scrolled to the top (minus offset px); "@f" scrolls a further f * (element height - viewport).
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const [w, h] = process.argv[2].split('x').map(Number), pre = process.argv[3];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: w, height: h } });
const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 200)));
if (process.env.RM) await p.emulateMedia({ reducedMotion: 'reduce' });
await p.goto((process.env.URL) || 'file://' + encodeURI(HERE + 'dist/index.html')); await p.waitForTimeout(800);
let i = 0;
for (const t of process.argv.slice(4)) {
  const [selo, frac] = t.split('@'); const [sel, off] = selo.split(':');
  await p.evaluate(([sel, off, frac]) => { const e = document.querySelector(sel), r = e.getBoundingClientRect();
    scrollTo(0, scrollY + r.top - (+off || 0) + (frac ? +frac * (r.height - innerHeight) : 0)) }, [sel, off, frac]);
  await p.waitForTimeout(1600);
  await p.evaluate(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('in'))); await p.waitForTimeout(500);
  await p.screenshot({ path: `${HERE}qa/shots/${pre}-${i++}.png` });
}
if (errs.length) console.log('JS', errs); await b.close();
