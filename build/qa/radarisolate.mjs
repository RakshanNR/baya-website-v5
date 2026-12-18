// Radar isolate check (change 15). node qa/radarisolate.mjs <before|after> [widths=390,768,1024,1440] [base: file dist | http://127.0.0.1:9401]
// Shots the radar block; on "after" also: design chip 03 -> corner click (metric alone, per-company numbers) -> click again (back),
// keyboard Enter on a corner, hit-target size, auto-cycle stopped, overflow, clipped axis labels, JS errors.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const TAG = process.argv[2] || 'after', W = (process.argv[3] || '390,768,1024,1440').split(',').map(Number), BASE = process.argv[4];
const URL_ = BASE ? BASE.replace(/\/$/, '') + '/technology/' : 'file://' + encodeURI(HERE + 'dist/technology.html');
const S = HERE + 'qa/shots/2026-12-18/'; const b = await chromium.launch(); let fail = 0;
const ctx = await b.newContext(); if (BASE) await ctx.addCookies([{ name: 'playground_auto_login_already_happened', value: '1', url: BASE }]);
const ok = (c, m) => { if (!c) { fail++; console.log('  FAIL', m) } };
for (const w of W) {
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.setViewportSize({ width: w, height: 900 }); await p.goto(URL_); await p.waitForTimeout(600);
  await p.addStyleTag({ content: '.nav,.subnav,header.nav-frame{visibility:hidden!important}' });
  const el = await p.$('#benefits .c-radar'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(1600);
  const shot = async n => { const r = await p.evaluate(() => { const r = document.querySelector('#benefits .c-radar').getBoundingClientRect(); return { y: r.top + scrollY, h: r.height } });
    await p.screenshot({ path: `${S}radar-${TAG}-${n}-${w}.png`, fullPage: true, clip: { x: 0, y: r.y - 10, width: w, height: r.h + 20 } }); };
  const geo = () => p.evaluate(() => { const svg = document.querySelector('.c-radar-svg').getBoundingClientRect(), root = document.querySelector('.c-radar').getBoundingClientRect();
    const clip = [...document.querySelectorAll('.c-radar-axis')].filter(t => { const r = t.getBoundingClientRect(); return r.left < root.left - 1 || r.right > root.right + 1 }).map(t => t.textContent);
    return { sx: document.documentElement.scrollWidth > innerWidth, clip } });
  await shot('default'); let g = await geo(); ok(!g.sx, w + ' overflow'); ok(!g.clip.length, w + ' clipped labels ' + g.clip);
  if (TAG !== 'before') {
    const H = () => p.$$eval('.c-radar-corner', cs => cs.map(c => { const r = c.querySelector('.c-radar-hit').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, Math.round(r.width)] }));
    let hits = await H();
    ok(hits.length === 5, w + ' corners ' + hits.length); ok(hits.every(h => h[2] >= 24), w + ' hit size ' + hits.map(h => h[2]));
    await p.click('.c-radar-chip >> nth=3'); await p.waitForTimeout(900);
    const designTxt = await p.$eval('.c-radar-side', e => e.innerText.replace(/\n+/g, ' | '));
    await (await p.$$('.c-radar-corner'))[1].scrollIntoViewIfNeeded(); hits = await H();
    await p.mouse.click(hits[1][0], hits[1][1]); await p.waitForTimeout(900);
    const st = await p.evaluate(() => ({ sel: document.querySelector('.c-radar').classList.contains('is-metric'), side: document.querySelector('.c-radar-side').innerText.replace(/\n+/g, ' | '),
      pressed: [...document.querySelectorAll('.c-radar-corner')].map(c => c.getAttribute('aria-pressed')).join(''), chip: document.querySelector('.c-radar-chip[aria-pressed=true]').textContent }));
    ok(st.sel && st.pressed === 'falsetruefalsefalsefalse', w + ' corner select ' + st.pressed);
    if (w === 1440) console.log('  design 03:', designTxt, '\n  corner:', st.side);
    await shot('corner');
    await p.waitForTimeout(4000); ok((await p.$eval('.c-radar-chip[aria-pressed=true]', e => e.textContent)) === st.chip, w + ' auto-cycle did not stop');
    hits = await H(); await p.mouse.click(hits[1][0], hits[1][1]); await p.waitForTimeout(600);
    ok(!(await p.$eval('.c-radar', e => e.classList.contains('is-metric'))), w + ' second click did not go back');
    await p.focus('.c-radar-corner >> nth=2'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(600);
    const kb = await p.evaluate(() => ({ m: document.querySelector('.c-radar').classList.contains('is-metric'), f: getComputedStyle(document.querySelector('.c-radar-corner:focus-visible .c-radar-focus') || document.body).opacity }));
    ok(kb.m, w + ' Enter on corner'); ok(kb.f === '1', w + ' focus ring not visible');
    await shot('keyboard'); await p.keyboard.press(' '); await p.waitForTimeout(400);
    ok(!(await p.$eval('.c-radar', e => e.classList.contains('is-metric'))), w + ' Space did not go back');
    g = await geo(); ok(!g.sx, w + ' overflow after'); ok(!g.clip.length, w + ' clipped after');
  }
  ok(!errs.length, w + ' JS errors ' + errs); console.log(w, 'done'); await p.close();
}
console.log(fail ? 'FAILS: ' + fail : 'radar isolate: all ok'); await b.close();
