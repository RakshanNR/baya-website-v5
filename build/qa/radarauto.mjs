// Radar autoplay (change A): cycles every 3.5 s in view, pauses on hover, stops after a real click, off under reduced motion.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const D = decodeURIComponent(new URL('../dist/', import.meta.url).pathname);
const b = await chromium.launch();
const on = p => p.evaluate(() => [...document.querySelectorAll('.c-radar-chip')].findIndex(x => x.getAttribute('aria-pressed') === 'true'));
for (const rm of ['no-preference', 'reduce']) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: rm });
  await p.goto('file://' + encodeURI(D + 'technology.html')); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('.c-radar').scrollIntoView({ block: 'center' })); await p.mouse.move(5, 5);
  const seq = [await on(p)]; for (let i = 0; i < 3; i++) { await p.waitForTimeout(3600); seq.push(await on(p)) }
  let hover = '', click = '';
  if (rm === 'no-preference') {
    const box = await (await p.$('.c-radar-plot')).boundingBox(); await p.mouse.move(box.x + 50, box.y + 50);
    const h0 = await on(p); await p.waitForTimeout(4000); hover = `hover ${h0}->${await on(p)}`;
    await p.click('.c-radar-chip >> nth=2'); await p.mouse.move(5, 5); const c0 = await on(p); await p.waitForTimeout(4000); click = `after click ${c0}->${await on(p)}`;
  }
  console.log(rm, 'sequence', seq.join(','), hover, click); await p.close();
}
await b.close();
