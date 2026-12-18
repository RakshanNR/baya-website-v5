// Shoot the v5 WP pages (port 9401) full-page at desktop/phone; report JS errors and failed requests. Usage: node qa/wpshot.mjs [slug ...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['index','technology','products','markets','resources','news','company','careers','customer-support','contact'];
const vps = (process.env.VP || 'd').split(',').map(t => t === 'm' ? [390,844,'m'] : [1440,900,'d']);
const b = await chromium.launch();
const ctx = await b.newContext();
await ctx.addCookies([{ name:'playground_auto_login_already_happened', value:'1', url:'http://127.0.0.1:9401' }]);
for (const [w,h,tag] of vps) {
  const p = await ctx.newPage(); await p.setViewportSize({width:w,height:h});
  for (const pg of pages) {
    const errs = [], bad = [];
    p.removeAllListeners('pageerror'); p.removeAllListeners('response');
    p.on('pageerror', e => errs.push(e.message.slice(0,140)));
    p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url().replace('http://127.0.0.1:9401','')); });
    await p.goto('http://127.0.0.1:9401/' + (pg === 'index' ? '' : pg + '/'), { timeout: 120000 }); await p.waitForTimeout(1000);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += h * .6) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(90); }
    await p.evaluate(() => { document.querySelectorAll('.rv').forEach(e => e.classList.add('in')); scrollTo(0, 0); });
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${HERE}qa/shots/${pg}-${tag}-wp.png`, fullPage: true });
    const xs = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(tag, pg, 'H', H, 'sideways', xs, errs.length ? 'JS: ' + errs.join(' | ') : '', bad.length ? 'FAIL: ' + bad.join(' | ') : '');
  }
  await p.close();
}
await b.close();
