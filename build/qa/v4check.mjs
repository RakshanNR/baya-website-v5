// v4 (WP Engine) check: every v5 page in a real browser, JS errors + failed/4xx requests, shots of home + the radar. One page at a time.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const SITE = process.argv[2] || 'https://v4baya.wpenginepowered.com/';
const pages = ['', 'technology/', 'products/', 'markets/', 'resources/', 'news/', 'company/', 'careers/', 'customer-support/', 'contact/'];
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true }); await c.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: 'http://127.0.0.1:9401' }]);
for (const pg of pages) {
  const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('js ' + e.message)); p.on('requestfailed', r => errs.push('failed ' + r.url().slice(-70)));
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().slice(-70)); });
  await p.goto(SITE + pg, { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(2000);
  const m = await p.evaluate(() => ({ nav: !!document.querySelector('.nav-frame'), chips: document.querySelectorAll('.c-radar-chip').length, covers: document.querySelectorAll('img.cover').length, h: document.documentElement.scrollHeight }));
  console.log('/' + pg, JSON.stringify(m), errs.length ? errs : 'ok');
  if (pg === '') await p.screenshot({ path: `${HERE}qa/shots/v4-home.png` });
  if (pg === 'technology/') { await p.addStyleTag({ content: '.nav,.subnav{visibility:hidden!important}' }); await (await p.$('.c-radar')).scrollIntoViewIfNeeded(); await p.waitForTimeout(1500); await p.screenshot({ path: `${HERE}qa/shots/v4-radar.png` }); }
  await p.close();
}
await b.close();
