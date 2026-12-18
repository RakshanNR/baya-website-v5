import { createRequire } from 'module';
const require = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/');
const { chromium } = require('playwright-core');
const b = await chromium.launch(); 
for (const w of [1440,1920,390]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.goto(process.argv[2], { waitUntil: 'networkidle', timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const h = document.querySelector('h1'); if (!h) return null; const s = getComputedStyle(h); const bb=h.getBoundingClientRect(); return { fs: s.fontSize, lh: s.lineHeight, ff: s.fontFamily, fw: s.fontWeight, ls: s.letterSpacing, w: Math.round(bb.width), h: Math.round(bb.height), t: h.innerText.slice(0,80) }; });
  console.log(w, JSON.stringify(r)); await p.close();
}
await b.close();
