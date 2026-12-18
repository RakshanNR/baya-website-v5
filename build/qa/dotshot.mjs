// Frozen-frame shots of the two fixed dot diagrams at the moment the dot was off its line (cache: under the left Home node;
// switch: crossing between the switch blocks). Usage: node qa/dotshot.mjs label distDir
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const [L, DIR] = [process.argv[2], process.argv[3] || HERE + 'dist/'];
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await p.goto('file://' + encodeURI(DIR + 'products.html')); await p.waitForTimeout(500);
for (const [key, t, name] of [['CACHE-COHERENT FABRIC', 3.0, 'dot-cache'], ['SCALE-UP/OUT SWITCH', 1.115, 'dot-switch']]) {
  const h = await p.evaluateHandle(([key, t]) => {
    const svg = [...document.querySelectorAll('svg')].find(s => s.querySelector('animateMotion') && s.querySelector('text')?.textContent === key);
    for (let n = svg; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).display === 'none') n.style.display = 'block';
    svg.scrollIntoView({ block: 'center' }); svg.pauseAnimations(); svg.setCurrentTime(t); return svg;
  }, [key, t]);
  await p.addStyleTag({ content: '.nav,.subnav{visibility:hidden!important}' }); await p.waitForTimeout(200);
  await h.asElement().screenshot({ path: `${HERE}qa/shots/2026-12-18/${L}-${name}.png` });
}
await b.close();
