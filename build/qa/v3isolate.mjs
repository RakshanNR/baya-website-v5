// v3 radar (WordPress/.tmp/why-baya): what a corner click, a design step and a legend click do. Shots + panel text.
import { createRequire } from 'module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const S = 'qa/shots/2026-12-18/';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
await p.goto('file://' + process.env.HOME + '/DevSandbox/Projects/Baya Systems 4.0/WordPress/.tmp/why-baya/index.html');
await p.waitForTimeout(2000);
const txt = () => p.$eval('.bp-side', e => e.innerText.replace(/\n+/g, ' | '));
console.log('ALL:', await txt());
await p.click('.bp-arrow[aria-label="Next design"]'); await p.click('.bp-arrow[aria-label="Next design"]'); await p.waitForTimeout(1200);
console.log('DESIGN 2:', await txt());
await p.screenshot({ path: S + 'v3-radar-design.png' });
// corner of axis 0 (the axis label is role=button; the transparent corner circle sits on the vertex)
const hits = await p.$$eval('svg.bradar-chart > circle.bradar-hit', h => h.map(c => { const r = c.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }));
console.log('corner hits', JSON.stringify(hits));
await p.mouse.click(hits[1][0], hits[1][1]); await p.waitForTimeout(1200);
console.log('CORNER 1:', await txt());
await p.screenshot({ path: S + 'v3-radar-corner-isolated.png' });
await p.mouse.click(hits[1][0], hits[1][1]); await p.waitForTimeout(800);
console.log('CORNER again:', await txt());
await b.close();
