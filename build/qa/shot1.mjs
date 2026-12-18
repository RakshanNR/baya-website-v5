// One shot of a local file: node qa/shot1.mjs file.html out.png [w] [h] [full]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const [f, out, w = 1440, h = 900, full = '1'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('file://' + encodeURI(f)); await p.waitForTimeout(1500);
await p.screenshot({ path: out, fullPage: full === '1' }); if (errs.length) console.log(errs); await b.close();
