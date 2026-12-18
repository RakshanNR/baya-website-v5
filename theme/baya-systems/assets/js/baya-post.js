/* Baya Systems 4.0: editorial pages (no dependencies). Draws the single's floorplan (hairlines, plain crossings), steps the
 * side rails aside while a wide figure passes, marks the section being read in the contents list, and copies links and the
 * media-kit boilerplate with a small "Copied" toast. Works with or without the smooth-scroll layer (both scroll the window). */
(() => {
	// ---------- floorplan: outer lines the full height (from 768px), a line under every band, and the reading column's two
	// lines in the body band only (from 1200px, where the side rails sit). Plain crossings; light hairline tone. ----------
	const frame = document.querySelector('.c-post-frame');
	if (frame) {
		const NS = 'http://www.w3.org/2000/svg';
		const svg = document.createElementNS(NS, 'svg');
		svg.setAttribute('class', 'c-post-fp'); svg.setAttribute('aria-hidden', 'true');
		frame.prepend(svg);
		const draw = () => {
			const w = frame.clientWidth, h = frame.offsetHeight, wide = innerWidth >= 1200, edges = innerWidth >= 768;
			const bands = [...frame.querySelectorAll(':scope > .c-post-band, :scope > * > .c-post-band')].filter((b) => b.offsetHeight);
			const body = frame.querySelector('.c-post-band-body'), art = frame.querySelector('.c-post-article');
			const v = (x, a, b) => `<rect x="${Math.round(x)}" y="${a}" width="1" height="${b - a}"/>`;
			const ys = bands.slice(1).map((b) => Math.round(b.offsetTop)).concat(Math.round(h) - 1);
			let lines = '';
			if (edges) [0, w - 1].forEach((x) => { lines += v(x, 0, h); });
			if (wide && body && art) {
				const top = Math.round(body.offsetTop), bot = Math.round(body.offsetTop + body.offsetHeight);
				[art.offsetLeft, art.offsetLeft + art.offsetWidth - 1].forEach((x) => { lines += v(body.offsetLeft + x, top, bot); });
			}
			ys.forEach((y) => { lines += `<rect x="0" y="${y}" width="${w}" height="1"/>`; });
			const tone = getComputedStyle(frame).getPropertyValue('--rule').trim() || 'rgba(10,10,11,.14)';
			svg.setAttribute('width', w); svg.setAttribute('height', h); svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
			svg.innerHTML = `<g fill="${tone}">${lines}</g>`;
		};
		new ResizeObserver(draw).observe(frame);
		addEventListener('load', draw);
		draw();
	}

	// ---------- wide figures: the sticky side rails step aside while a wide figure passes beside them ----------
	const wides = [...document.querySelectorAll('.c-prose figure.alignwide')];
	const rails = [...document.querySelectorAll('.c-post-rail, .c-post-aside')];
	if (wides.length && rails.length) {
		const step = () => {
			const on = innerWidth >= 1200;
			rails.forEach((r) => {
				const a = r.getBoundingClientRect();
				r.classList.toggle('is-aside', on && wides.some((f) => { const b = f.getBoundingClientRect(); return b.bottom > a.top - 24 && b.top < a.bottom + 24; }));
			});
		};
		addEventListener('scroll', step, { passive: true });
		addEventListener('resize', step);
		step();
	}

	// ---------- contents: the section being read (rail list and the folded list below 1200px) ----------
	const lists = [...document.querySelectorAll('.c-post-toc')];
	const first = lists[0] ? [...lists[0].querySelectorAll('a')] : [];
	const heads = first.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
	if (heads.length) {
		const mark = () => {
			const line = innerHeight / 3; // the last heading above a third of the screen is the current section
			let cur = 0;
			heads.forEach((h, i) => { if (h.getBoundingClientRect().top <= line) cur = i; });
			lists.forEach((l) => [...l.querySelectorAll('a')].forEach((a, i) => {
				a.classList.toggle('is-active', i === cur);
				if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
			}));
		};
		addEventListener('scroll', mark, { passive: true });
		addEventListener('resize', mark);
		mark();
	}
	document.querySelectorAll('.c-post-fold a').forEach((a) => a.addEventListener('click', () => { a.closest('details').open = false; }));

	// ---------- copy: the post's address (share row) and the media-kit boilerplate; a toast says it worked ----------
	let toast, tt;
	const say = (msg) => {
		if (!toast) {
			toast = document.createElement('div');
			toast.className = 'c-toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
			document.body.append(toast);
		}
		toast.textContent = msg;
		requestAnimationFrame(() => toast.classList.add('is-on'));
		clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('is-on'), 2000);
	};
	const copy = async (text) => {
		try { await navigator.clipboard.writeText(text); return true; } catch {
			const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
			document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* no clipboard */ }
			t.remove(); return ok;
		}
	};
	document.querySelectorAll('.c-post-copy').forEach((b) => b.addEventListener('click', async () => {
		const ok = await copy(b.dataset.url);
		say(ok ? 'Link copied' : 'Copy failed: ' + b.dataset.url);
		if (ok) { b.classList.add('is-copied'); b.setAttribute('aria-label', 'Link copied'); clearTimeout(b.t); b.t = setTimeout(() => { b.classList.remove('is-copied'); b.setAttribute('aria-label', 'Copy link'); }, 2000); }
	}));
	document.querySelectorAll('.c-copy-text').forEach((b) => b.addEventListener('click', async () => {
		const src = document.querySelector(b.dataset.copy);
		const ok = src && await copy(src.innerText.trim());
		say(ok ? 'Boilerplate copied' : 'Copy failed');
	}));

	// ---------- subscribe: scroll to the newsletter band after the article, then focus its email field ----------
	const newsBand = document.querySelector('.c-post-band-news'); // the template's band has no id field, so it is named here (#newsletter)
	if (newsBand && !newsBand.id) newsBand.id = 'newsletter';
	document.querySelectorAll('[data-sub]').forEach((a) => a.addEventListener('click', (e) => {
		const band = document.getElementById('newsletter') || document.querySelector('.c-post-band-news');
		if (!band) return;
		e.preventDefault();
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const field = () => band.querySelector('input[type=email], input[type=text], input:not([type=hidden])');
		band.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
		const go = () => { const f = field(); if (f) f.focus({ preventScroll: true }); };
		if (calm) go(); else setTimeout(go, 650);
	}));
})();
