import { createRequire } from 'module';
const require = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/');
const { chromium } = require('playwright-core');
const b = await chromium.launch();
for (const w of [1440, 1024, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
  await ctx.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: 'http://127.0.0.1:9401' }]);
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:9401/', { waitUntil: 'networkidle' });
  const s = await p.$('#problem');
  for (let y = 0; y < 6; y++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(300); }
  await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
  await p.evaluate(() => { const el = document.querySelector('#problem'); for (let y = el.offsetTop; y < el.offsetTop + el.offsetHeight; y += 300) window.scrollTo(0, y); });
  await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '.nav{display:none!important}' });
  console.log(w, await p.evaluate(() => document.documentElement.scrollWidth));
  await s.screenshot({ path: `qa/shots/2026-12-18/floorplan-problem-${w}.png` });
  await ctx.close();
}
await b.close();
