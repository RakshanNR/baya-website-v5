// Consistency scan at one width: type tokens per tag/class across the 10 pages, section paddings, and wrap edges.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const w = +(process.argv[2] || 1440);
const P = 'index,technology,products,markets,resources,news,company,careers,customer-support,contact'.split(',');
const b = await chromium.launch(); const type = {}, secs = [];
for (const pg of P) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  await p.goto('file://' + encodeURI(HERE + 'dist/' + pg + '.html')); await p.waitForTimeout(300);
  const r = await p.evaluate(() => {
    const t = [];
    for (const e of document.querySelectorAll('main h1,main h2,main h3,main h4,main h5,main .eyebrow,main .lead,main section > .wrap > p, main .tag')) {
      const c = getComputedStyle(e); if (c.display === 'none') continue;
      const key = e.tagName.toLowerCase() + (e.classList.length ? '.' + [...e.classList].filter(x => !/^(rv|d\d|in|grad|center|on)$/.test(x)).join('.') : '');
      const inl = e.getAttribute('style') ? ' [inline]' : '';
      t.push([key, `${c.fontFamily.split(',')[0]} ${c.fontSize}/${c.lineHeight} w${c.fontWeight} ls${c.letterSpacing}${inl}`, (e.textContent || '').trim().slice(0, 24)]);
    }
    const s = [...document.querySelectorAll('main > section, main > header, main > div')].map(e => { const c = getComputedStyle(e); return [e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className ? '.' + e.className.split(' ')[0] : ''), c.paddingTop, c.paddingBottom] });
    return { t, s };
  });
  for (const [k, v, txt] of r.t) { type[k] ??= {}; type[k][v] ??= []; type[k][v].push(pg + ':' + txt) }
  secs.push([pg, r.s.map(x => x.join(' ')).join(' | ')]);
  await p.close();
}
for (const [k, vs] of Object.entries(type)) if (Object.keys(vs).length > 1) { console.log('\n' + k); for (const [v, l] of Object.entries(vs)) console.log('  ', v, '×' + l.length, l.slice(0, 3).join(' ; ')) }
console.log('\nSECTIONS'); for (const s of secs) console.log(s[0], s[1].slice(0, 600));
await b.close();
