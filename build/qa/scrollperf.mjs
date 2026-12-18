// Scripted wheel scroll with rAF frame timing + long-animation-frame attribution.
// Usage: ONLY=dist PAGES=index,products VP=d,m node qa/scrollperf.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const pages = (process.env.PAGES || 'index,products').split(',');
const vps = (process.env.VP || 'd,m').split(',').map(t => t === 'm' ? [390, 844, 'm', true] : [1440, 900, 'd', false]);
const b = await chromium.launch({ args: (process.env.ARGS || '--use-angle=metal,--enable-gpu,--enable-gpu-rasterization,--ignore-gpu-blocklist').split(',') });
for (const which of (process.env.ONLY || 'dist').split(',')) for (const [w, h, tag, mob] of vps) for (const pg of pages) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: mob ? 2 : 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  if (process.env.NOLENIS) await p.route('**/lenis.min.js', r => r.abort());
  await p.goto('file://' + encodeURI(HERE + which + '/' + pg + '.html')); if (process.env.HIDE) await p.addStyleTag({ content: process.env.HIDE + '{display:none!important}' }); if (process.env.EVAL) await p.evaluate(process.env.EVAL); await p.waitForTimeout(1200);
  await p.evaluate(() => {
    window.__f = []; window.__loaf = []; let last = performance.now();
    const tick = n => { window.__f.push(n - last); last = n; requestAnimationFrame(tick) }; requestAnimationFrame(tick);
    try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__loaf.push({ d: Math.round(e.duration), blk: Math.round(e.blockingDuration || 0), s: (e.scripts || []).map(s => (s.sourceFunctionName || s.invoker || '') + '@' + (s.sourceCharPosition ?? '') + ':' + Math.round(s.duration)).slice(0, 3) }))).observe({ type: 'long-animation-frame', buffered: false }) } catch (e) {}
  });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const steps = Math.min(220, Math.ceil(H / 100));
  await p.mouse.move(w / 2, h / 2);
  for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(16); }
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const f = window.__f.slice(2); const n = f.length; const s = [...f].sort((a, b) => a - b);
    return { frames: n, mean: +(f.reduce((a, b) => a + b, 0) / n).toFixed(1), p95: +s[Math.floor(n * .95)].toFixed(1), max: +s[n - 1].toFixed(1), over17: f.filter(x => x > 17.5).length, over33: f.filter(x => x > 34).length, over50: f.filter(x => x > 50).length, loaf: window.__loaf.sort((a, b) => b.d - a.d).slice(0, 4) } });
  console.log(which, pg, tag, JSON.stringify(r), errs.length ? 'ERR ' + errs.slice(0, 2).join(' | ') : '');
  await p.close();
}
await b.close();
