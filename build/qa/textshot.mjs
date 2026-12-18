// Screenshot around the first element whose text contains a string. Usage: node qa/textshot.mjs page width "text" out [distDir] [h]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.HOME + '/DevSandbox/Tools/screenshot/')('playwright-core');
const HERE = decodeURIComponent(new URL('..', import.meta.url).pathname);
const [pg, w, txt, out, dist = HERE + 'dist/', H = '700'] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +H }, reducedMotion: 'reduce' });
await p.goto('file://' + encodeURI(dist + pg + '.html')); await p.waitForTimeout(400);
await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}.nav{position:absolute!important}' });
const y = await p.evaluate(t => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while (n = w.nextNode()) if (n.textContent.includes(t)) return n.parentElement.getBoundingClientRect().top + scrollY; return -1 }, txt);
await p.evaluate(y => { window.lenis?.stop?.(); document.documentElement.scrollTop = y - 200; window.scrollTo({ top: y - 200, behavior: 'instant' }) }, y); await p.waitForTimeout(700);
await p.screenshot({ path: HERE + 'qa/shots/' + out + '.png' }); console.log('y', Math.round(y)); await b.close();
