// Type check against Website/docs/Typography Rules.md (dist, file://): families in use, text under 13 px (12 allowed in the footer bar),
// H1 count, distinct H2 sizes, Mono used on words. Usage: node qa/typecheck.mjs [widths] [pages]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const W = (process.argv[2] || '390,1440').split(',').map(Number);
const P = (process.argv[3] || 'index,technology,products,markets,resources,news,company,careers,customer-support,contact').split(',');
const b = await chromium.launch();
for (const w of W) for (const pg of P) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const fam = {}, small = [], monoWords = [], h2 = new Set();
    const vis = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden') return false } return true };
    for (const e of document.querySelectorAll('body *')) {
      if (e.closest('svg,canvas,.film,.mega,script,style,noscript')) continue;
      const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
      if (!own || !vis(e)) continue;
      const c = getComputedStyle(e), f = c.fontFamily.split(',')[0].replace(/"/g, ''), fs = parseFloat(c.fontSize);
      fam[f] = (fam[f] || 0) + 1;
      if (fs < 13 && !(fs >= 12 && e.closest('.foot-b'))) small.push(`${e.tagName.toLowerCase()}.${e.className} ${fs}px "${own.slice(0, 24)}"`);
      if (/Plex/.test(f) && /[a-z]{4,}/i.test(own) && !/\d/.test(own) && !e.closest('.code')) monoWords.push(`${e.tagName.toLowerCase()}.${e.className} "${own.slice(0, 24)}"`);
    }
    document.querySelectorAll('main h2').forEach(h => vis(h) && h2.add(getComputedStyle(h).fontSize));
    return { fam, h1: document.querySelectorAll('h1').length, h2: [...h2], small: [...new Set(small)].slice(0, 12), monoWords: [...new Set(monoWords)].slice(0, 10) };
  });
  console.log(w, pg, JSON.stringify(r));
  await p.close();
}
await b.close();
