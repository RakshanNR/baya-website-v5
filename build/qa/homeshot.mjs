// Home shots at the QA widths (static dist): node qa/homeshot.mjs <prefix> [widths]   e.g. r2-home-after 1440x900,390x844
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const pre = process.argv[2] || 'r2-home';
const vps = (process.argv[3] || '360x780,390x844,768x1024,1280x720,1440x900,1920x1080').split(',').map(s => s.split('x').map(Number));
const b = await chromium.launch();
for (const [w, h] of vps) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await p.goto('file://' + encodeURI(HERE + 'dist/index.html')); await p.waitForTimeout(900);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h * .6) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(70); }
  await p.evaluate(() => { document.querySelectorAll('.rv').forEach(e => e.classList.add('in')); scrollTo(0, 0); });
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${HERE}qa/shots/${pre}-${w}.png`, fullPage: true });
  const xs = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(w, 'H', H, 'sideways', xs, errs.length ? 'JS: ' + errs.join(' | ') : '');
  await p.close();
}
await b.close();
