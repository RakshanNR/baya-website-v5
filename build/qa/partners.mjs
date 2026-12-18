// Partner ecosystem walls (change 16): shot the wall on Home and Company, check logo heights/centring, alt text, overflow.
// node qa/partners.mjs <tag> [base=http://127.0.0.1:9401] [widths=360,390,768,1024,1280,1440,1920]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const TAG = process.argv[2] || 'after', BASE = (process.argv[3] || 'http://127.0.0.1:9401').replace(/\/$/, '');
const W = (process.argv[4] || '360,390,768,1024,1280,1440,1920').split(',').map(Number);
const b = await chromium.launch(); const ctx = await b.newContext(); if (!BASE.startsWith('file')) await ctx.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: BASE }]);
let fail = 0;
for (const pg of ['', 'company']) for (const w of W) {
  const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: 900 }); await p.goto(BASE.startsWith('file') ? BASE + '/' + (pg || 'index') + '.html' : BASE + '/' + (pg ? pg + '/' : ''), { waitUntil: 'load' });
  const wall = await p.evaluateHandle(() => [...document.querySelectorAll('.eyebrow')].find(e => /Partner ecosystem/.test(e.textContent)).closest('section').querySelector('.logo-wall'));
  await wall.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
  const r = await p.evaluate(wl => {
    const imgs = [...wl.querySelectorAll('img')].map(i => { const a = i.getBoundingClientRect(), c = i.closest('.logo-wall>div').getBoundingClientRect();
      return { alt: i.alt, h: Math.round(a.height), w: Math.round(a.width), ok: i.complete && i.naturalWidth > 0, dx: Math.round((a.left + a.width / 2) - (c.left + c.width / 2)), fit: a.left >= c.left && a.right <= c.right } });
    return { imgs, sx: document.documentElement.scrollWidth > innerWidth };
  }, wall);
  const bad = r.imgs.filter(i => !i.ok || !i.alt || Math.abs(i.dx) > 1 || !i.fit);
  if (bad.length || r.sx) { fail++; console.log('FAIL', pg || 'home', w, JSON.stringify(bad), 'sx', r.sx); }
  if (w === 1440 || w === 390) console.log(pg || 'home', w, r.imgs.map(i => `${i.alt} ${i.w}x${i.h}`).join(', '));
  if ([390, 1024, 1440].includes(w)) await wall.screenshot({ path: `${HERE}qa/shots/2026-12-18/partners-${TAG}-${pg || 'home'}-${w}.png` });
  await p.close();
}
console.log(fail ? 'FAILS ' + fail : 'partners: all ok'); await b.close();
