// Baseline check: the zip (src/, file://) vs a WP site, top viewport of every page, one page at a time. Usage: node qa/basecheck.mjs [wp|local]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const site = process.argv[2] === 'local' ? 'https://baya-systems-40.local/' : 'http://127.0.0.1:9401/';
const pages = ['index','technology','products','markets','resources','news','company','careers','customer-support','contact'];
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true, reducedMotion: 'reduce' });
await c.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: 'http://127.0.0.1:9401' }]);
for (const pg of pages) {
  for (const [tag, url] of [['zip', 'file://' + encodeURI(HERE + 'src/' + pg + '.html')], ['wp', site + (pg === 'index' ? '' : pg + '/')]]) {
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('failed ' + r.url().slice(-60)));
    p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().slice(-60)); });
    await p.goto(url, { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(2500);
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.screenshot({ path: `${HERE}qa/shots/base-${pg}-${tag}.png` }); console.log(pg, tag, 'height', h, errs.length ? errs : 'ok'); await p.close();
  }
}
await b.close();
