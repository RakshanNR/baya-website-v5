// Top-of-page shots for all 10 pages at one width -> contact sheet. Usage: node qa/heroes.mjs width scale out
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const [w, h] = (process.argv[2] || '1440x800').split('x').map(Number);
const P = 'index,technology,products,markets,resources,news,company,careers,customer-support,contact'.split(',');
const b = await chromium.launch();
for (const pg of P) { const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(900);
  await p.screenshot({ path: `${HERE}qa/shots/_tmp/top-${pg}-${w}.png` }); await p.close() }
await b.close();
