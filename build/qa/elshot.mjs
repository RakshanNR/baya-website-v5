// Screenshot the nearest section around a selector. Usage: node qa/elshot.mjs page width selector out [distDir]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const [pg, w, sel, out, dist = HERE + 'dist/'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 900 }, reducedMotion: 'reduce' });
await p.goto('file://' + encodeURI(dist + pg + '.html')); await p.waitForTimeout(500);
await p.addStyleTag({ content: '.nav{position:absolute!important}' });
const el = p.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
console.log(await el.evaluate(e => { const c = getComputedStyle(e); return { ox: c.overflowX, ws: c.whiteSpace, w: e.getBoundingClientRect().width } }));
await el.screenshot({ path: HERE + 'qa/shots/' + out + '.png' }); await b.close();
