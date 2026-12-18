// Open the burger sheet at 390 and shoot it.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('file://' + encodeURI(HERE + 'dist/index.html')); await p.waitForTimeout(800);
await p.click('.burger'); await p.waitForTimeout(1500);
await p.screenshot({ path: HERE + 'qa/shots/nav-mobile-open.png' }); await b.close();
