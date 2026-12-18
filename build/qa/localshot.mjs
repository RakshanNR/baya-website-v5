// Screenshot pages on the Local app site (https://baya-systems-40.local). Usage: node qa/localshot.mjs [path] [width] [height]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const [path, w, h] = [process.argv[2] || '', +(process.argv[3] || 1440), +(process.argv[4] || 900)];
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true });
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('failed ' + r.url()));
await p.goto('https://baya-systems-40.local/' + path, { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(1500);
await p.screenshot({ path: `${HERE}qa/shots/local-${path.replace(/\W/g, '') || 'home'}-${w}.png` }); console.log('errors', errs.length ? errs : 'none'); await b.close();
