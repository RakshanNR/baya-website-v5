// One WP hero shot (sequential, one page). Usage: node qa/wphero.mjs [width] [height]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const [w, h] = [+(process.argv[2] || 1440), +(process.argv[3] || 900)];
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: h } });
await c.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: 'http://127.0.0.1:9401' }]);
const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://127.0.0.1:9401/', { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(1500);
await p.screenshot({ path: `${HERE}qa/shots/wp-hero-${w}.png` }); console.log('errors', errs.length ? errs : 'none'); await b.close();
