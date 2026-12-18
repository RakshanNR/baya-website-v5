// Header shots: top strip at several widths + open dropdowns (Products, Technology) at 1440. Usage: node qa/navshot.mjs [page]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const pg = process.argv[2] || 'index';
const b = await chromium.launch(); const errs = [];
for (const w of [1920, 1440, 1280, 1100, 768, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } }); p.on('pageerror', e => errs.push(w + ' ' + e.message));
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(900);
  const m = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.width)] };
    return { frame: r('.nav-frame'), logo: r('.nav-logo'), menu: r('.nav-menu'), cta: r('.nav-cta'), sec: r('main section, main header'), over: (() => { const c = document.querySelector('.nav-menu').getBoundingClientRect(); return [...document.querySelectorAll('.nav .menu>li>a')].some(a => { const r = a.getBoundingClientRect(); return r.width && (r.left < c.left || r.right > c.right) }) })() }  /* top-level links vs the cell; the old ul.scrollWidth test counted the hidden absolute dropdowns */ });
  console.log(w, JSON.stringify(m));
  await p.screenshot({ path: `${HERE}qa/shots/nav-${pg}-${w}.png`, clip: { x: 0, y: 0, width: w, height: 160 } });
  if (w === 1440) for (const t of ['Products', 'Technology']) {
    await p.hover(`.nav .menu>li>a.top:text-is("${t}")`); await p.waitForTimeout(700);
    await p.screenshot({ path: `${HERE}qa/shots/nav-${pg}-open-${t.toLowerCase()}.png`, clip: { x: 0, y: 0, width: w, height: 620 } });
    await p.mouse.move(5, 700); await p.waitForTimeout(400);
  }
  await p.close();
}
console.log(errs.length ? errs : 'no JS errors'); await b.close();
