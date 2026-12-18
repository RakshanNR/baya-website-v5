// Home grid check: text closer than MIN px to a frame or column hairline, frame continuity with nav/footer, tap targets, headings.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const vps = (process.argv[2] || '360x780,390x844,768x1024,1280x720,1440x900,1920x1080').split(',').map(s => s.split('x').map(Number));
const b = await chromium.launch();
for (const [w, h] of vps) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(process.env.URL || 'file://' + encodeURI(HERE + 'dist/index.html')); await p.waitForTimeout(700);
  const r = await p.evaluate(() => {
    document.querySelectorAll('.rv').forEach(e => e.classList.add('in'));
    const out = [], g = document.querySelector('.h-film .h-g').getBoundingClientRect(), n = +getComputedStyle(document.body).getPropertyValue('--n');
    const lines = [...Array(n + 1)].map((_, i) => g.left + g.width * i / n);
    const min = innerWidth < 768 ? 15 : 15;
    const tw = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    const seen = new Set();
    while (tw.nextNode()) { const t = tw.currentNode; if (!t.textContent.trim()) continue; const el = t.parentElement;
      if (el.closest('svg,canvas,.marquee,.film-wrap,[aria-hidden=true],.h-no') || seen.has(el)) continue; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || !el.offsetParent) continue;
      const rg = document.createRange(); rg.selectNodeContents(t);
      for (const q of rg.getClientRects()) { if (q.width < 2) continue;
        for (const x of lines) { const dl = q.left - x, dr = x - q.right;
          if ((dl > -1 && dl < min) || (dr > -1 && dr < 7)) { seen.add(el); out.push(`${el.tagName}.${el.className}|${t.textContent.trim().slice(0, 28)}| L${dl.toFixed(0)} R${dr.toFixed(0)}`) } } } }
    const f = document.querySelector('footer'), nav = document.querySelector('.nav .wrap');
    const small = [...document.querySelectorAll('main a, main button')].filter(e => e.offsetParent).map(e => [e, e.getBoundingClientRect()]).filter(([e, q]) => q.height < 32 || q.width < 32).map(([e, q]) => `${e.tagName}.${e.className} ${Math.round(q.width)}x${Math.round(q.height)} ${e.textContent.trim().slice(0, 20)}`);
    return { frame: [g.left, g.right].map(x => +x.toFixed(1)), n, close: [...new Set(out)].slice(0, 14), nclose: out.length, small: [...new Set(small)].slice(0, 8),
      h: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(e => e.closest('main')).map(e => e.tagName[1]).join(''), imgsNoSize: [...document.querySelectorAll('main img')].filter(i => !i.getAttribute('width')).length,
      sideways: document.documentElement.scrollWidth - innerWidth };
  });
  console.log(w, JSON.stringify(r)); await p.close();
}
await b.close();
