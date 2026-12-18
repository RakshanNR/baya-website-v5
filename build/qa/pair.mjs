// Full-page shots of src/ (proposal) and dist/ (Baya v5) for each page, desktop + phone. Usage: node qa/pair.mjs [page ...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['index','technology','products','markets','resources','news','company','careers','customer-support','contact'];
const vps = (process.env.VP || 'd').split(',').map(t => t === 'm' ? [390,844,'m'] : [1440,900,'d']);
const b = await chromium.launch();
for (const [w,h,tag] of vps) for (const which of (process.env.ONLY||'src,dist').split(',')) {
  const p = await b.newPage({ viewport:{width:w,height:h} });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  for (const pg of pages) {
    await p.goto('file://' + encodeURI(HERE + which + '/' + pg + '.html')); await p.waitForTimeout(800);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += h * .6) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(90); }
    await p.evaluate(() => { document.querySelectorAll('.rv').forEach(e => e.classList.add('in')); scrollTo(0, 0); });
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${HERE}qa/shots/${pg}-${tag}-${which}.png`, fullPage: true });
  }
  if (errs.length) console.log(which, tag, errs.slice(0,5));
  await p.close();
}
await b.close();
