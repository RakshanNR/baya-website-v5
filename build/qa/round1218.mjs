// 18 Dec round (type, colour, eyebrow dot, radar autoplay, audit decisions): before/after shots from dist/ (file://).
// Usage: node qa/round1218.mjs before|after
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const L = process.argv[2] || 'after';
const OUT = HERE + 'qa/shots/2026-12-18/'; mkdirSync(OUT, { recursive: true });
const url = p => 'file://' + encodeURI(HERE + 'dist/' + p + '.html');
const b = await chromium.launch();
async function page(w, h, p) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await pg.goto(url(p)); await pg.waitForTimeout(600);
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 25)) } scrollTo(0, 0) });
  await pg.waitForTimeout(300); return pg;
}
async function el(pg, sel, name, pad = 0) {
  const e = await pg.$(sel); if (!e) { console.log('missing', sel); return }
  await e.scrollIntoViewIfNeeded(); await pg.waitForTimeout(400);
  await pg.addStyleTag({ content: '.nav,.subnav{visibility:hidden!important}' });
  await e.screenshot({ path: OUT + `${L}-${name}.png` });
  await pg.addStyleTag({ content: '.nav,.subnav{visibility:visible!important}' });
}
let p = await page(1440, 800, 'index');
await p.screenshot({ path: OUT + `${L}-home-hero-1440.png` });
await el(p, 'section:has(.g4 .feat)', 'eyebrow-section-1440');
await el(p, '.riskv', 'risk-chart-1440');
await el(p, 'footer', 'footer-1440');
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(200);
await p.hover('.nav .menu>li:has(.mega.cols2)'); await p.waitForTimeout(700);
await p.screenshot({ path: OUT + `${L}-products-dropdown-1440.png`, clip: { x: 0, y: 0, width: 1440, height: 520 } });
await p.close();
for (const w of [1024, 1440, 1920]) { p = await page(w, 800, 'index'); await p.screenshot({ path: OUT + `${L}-header-${w}.png`, clip: { x: 0, y: 0, width: w, height: 260 } }); await p.close(); }
p = await page(1024, 800, 'products'); await el(p, '#cachestudio .tablewrap', 'cachestudio-table-1024'); await p.close();
p = await page(1440, 900, 'technology'); await el(p, '.c-radar', 'radar-1440'); await p.close();
p = await page(390, 844, 'index'); await p.screenshot({ path: OUT + `${L}-home-hero-390.png` }); await p.close();
await b.close(); console.log('shots ->', OUT);
