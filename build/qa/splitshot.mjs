import { createRequire } from 'module';
const require = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/');
const { chromium } = require('playwright-core');
const b = await chromium.launch();
for (const w of [1440, 1024, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
  await ctx.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: 'http://127.0.0.1:9401' }]);
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:9401/', { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '.rv{opacity:1!important;transform:none!important}.nav{display:none!important}' });
  const el = await p.$('#problem .split-head'); await el.scrollIntoViewIfNeeded(); await p.mouse.wheel(0,200); await p.waitForTimeout(2500); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
  const r = await el.evaluate(e => { const a = e.querySelector('.sh-l').getBoundingClientRect(), c = e.querySelector('.sh-r').getBoundingClientRect(); return { l: [a.left, a.right, a.bottom], r: [c.left, c.right, c.bottom], sw: document.documentElement.scrollWidth }; });
  console.log(w, JSON.stringify(r));
  await el.screenshot({ path: `qa/shots/2026-12-18/split-head-${w}.png` });
  await ctx.close();
}
await b.close();
