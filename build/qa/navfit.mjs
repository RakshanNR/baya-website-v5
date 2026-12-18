// Header fit: per width, menu text vs cell edges and dividers. Usage: node qa/navfit.mjs [page]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const pg = process.argv[2] || 'index';
const b = await chromium.launch(); let bad = 0;
for (const w of [360,390,600,601,768,980,981,1024,1100,1199,1200,1280,1366,1439,1440,1600,1920]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } });
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(300);
  const m = await p.evaluate(() => {
    const R = e => e.getBoundingClientRect();
    const cell = document.querySelector('.nav-menu'), cs = getComputedStyle(cell), cr = R(cell);
    const items = [...document.querySelectorAll('.nav .menu>li')].filter(li => getComputedStyle(li).display !== 'none' && R(li).width > 0);
    const desk = getComputedStyle(document.querySelector('.nav .burger')).display === 'none';
    const txt = items.map(li => R(li.firstElementChild));
    const L = txt.length ? Math.min(...txt.map(r => r.left)) : 0, Rr = txt.length ? Math.max(...txt.map(r => r.right)) : 0;
    const logo = R(document.querySelector('.nav .logo img')), wrap = document.querySelector('main .wrap');
    return { desk, cellL: Math.round(cr.left), cellR: Math.round(cr.right), padL: cs.paddingLeft, textL: Math.round(L), textR: Math.round(Rr),
      gapL: Math.round(L - cr.left), gapR: Math.round(cr.right - Rr), logoL: Math.round(logo.left), logoGapR: Math.round(R(document.querySelector('.nav-logo')).right - logo.right), megaOut: [...document.querySelectorAll('.nav .mega')].map(e => { const r = R(e); return Math.round(Math.max(0, r.right - innerWidth, -r.left)) }).filter(x => x > 0).length, contentL: wrap ? Math.round(R(wrap).left + parseFloat(getComputedStyle(wrap).paddingLeft)) : null,
      sx: document.documentElement.scrollWidth > innerWidth };
  });
  const fail = (m.desk && (m.gapL < 16 || m.gapR < 0 || m.megaOut)) || m.logoGapR < 8 || m.sx || Math.abs(m.logoL - m.contentL) > 0;
  if (fail) bad++;
  console.log(w, fail ? 'FAIL' : 'ok  ', JSON.stringify(m));
  await p.close();
}
console.log(bad ? bad + ' widths fail' : 'all ok'); await b.close();
