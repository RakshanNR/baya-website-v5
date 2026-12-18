import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const D = decodeURIComponent(new URL('../dist/', import.meta.url).pathname);
const b = await chromium.launch();
for (const w of [768, 981, 1024, 1100, 1199, 1280, 1440, 1920, 2560]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(D + 'index.html')); await p.waitForTimeout(300);
  console.log(w, JSON.stringify(await p.evaluate(() => {
    const wrap = document.querySelector('main section .wrap'), cs = getComputedStyle(wrap), r = wrap.getBoundingClientRect();
    const cl = r.left + parseFloat(cs.paddingLeft), cr = r.right - parseFloat(cs.paddingRight);
    const logo = document.querySelector('.nav .logo img').getBoundingClientRect(), cta = document.querySelector('.nav-cta').getBoundingClientRect();
    const menu = document.querySelector('.nav-menu'), items = [...document.querySelectorAll('.nav .menu>li:not(.nav-m-cta)>a')].filter(a => a.offsetWidth);
    const mr = menu.getBoundingClientRect(), first = items[0]?.getBoundingClientRect();
    return { left: Math.round(logo.left - cl), right: cta.width ? Math.round(cta.right - cr) : 'no cta', menuFits: items.length ? (menu.scrollWidth <= menu.clientWidth + 1 && first.left >= mr.left) : 'burger', oneLine: items.every(a => a.getBoundingClientRect().height < 40) };
  })));
  await p.close();
}
await b.close();
