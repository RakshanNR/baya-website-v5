// Footer shot + which font faces actually loaded. node qa/footfonts.mjs <tag> [base] [widths]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const TAG = process.argv[2] || 'x', BASE = (process.argv[3] || 'http://127.0.0.1:9401').replace(/\/$/, '');
const W = (process.argv[4] || '390,1024,1440').split(',').map(Number);
const b = await chromium.launch(); const ctx = await b.newContext(); await ctx.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: BASE }]);
for (const w of W) {
  const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: 900 });
  await p.goto(BASE + '/technology/', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  const f = await p.evaluate(() => [...document.fonts].filter(x => x.status === 'loaded').map(x => x.family.replace(/"/g, '') + ' ' + x.weight).join(', '));
  console.log(w, 'loaded:', f);
  const el = await p.$('footer'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await el.screenshot({ path: `${HERE}qa/shots/2026-12-18/footer-type-${TAG}-${w}.png` });
  await p.close();
}
await b.close();
