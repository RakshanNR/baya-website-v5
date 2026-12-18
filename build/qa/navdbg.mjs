import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('file://' + encodeURI(HERE + 'dist/index.html')); await p.waitForTimeout(800);
await p.click('.burger'); await p.waitForTimeout(900);
console.log(await p.evaluate(() => { const e = document.elementFromPoint(100, 400); console.log; window.__hit = e.tagName + '.' + e.className; const m = document.querySelector('.nav .menu'), c = getComputedStyle(m), a = document.querySelector('.nav-m-cta a'), ca = getComputedStyle(a);
  return { bg: c.backgroundColor, op: c.opacity, pos: c.position, top: c.top, z: c.zIndex, filter: c.filter, bf: c.backdropFilter, h: m.getBoundingClientRect().height, ctaBg: ca.backgroundColor, ctaDisp: ca.display, navZ: getComputedStyle(document.querySelector('.nav')).zIndex, hit: window.__hit, menuOp: [...document.querySelectorAll('.nav .menu>li')].map(l=>getComputedStyle(l).opacity).join(','), navFilter: getComputedStyle(document.querySelector('.nav')).filter } }));
await b.close();
