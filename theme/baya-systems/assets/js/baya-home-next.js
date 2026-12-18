/* Baya Systems 4.0 · home-next (16 Dec 2026). Loaded on that page only (inc/home-next.php). No dependencies; every part also
 * works under reduced motion (the film cuts instead of easing, the iso drawings hold one still frame).
 *  1 Film: the sticky stage scrubs the chip film (all-intra video, fetched whole so seeks never wait) with the scroll. The
 *    hero holds frame 18 while it leaves, then the film runs to frame 358 and holds there while the light section slides
 *    over it (the curtain). Stage captions show over their frame ranges. Same easing as baya-chipfilm.js. No progress UI.
 *  2 Header: .hn-on-light on .c-header while a light section is under it (frosted light glass, colour logo).
 *  3 Tabs: ARIA tabs, switched by click and keys only (arrows, Home, End). No autoplay, no timer.
 *  6 Carousel: previous / next buttons, arrow keys on the focused carousel, native swipe (scroll snap).
 *  7 Iso micro-animations: SMIL packets run only while their drawing is on screen; reduced motion holds a still frame. */
(() => {
	const root = document.querySelector('[data-hn]');
	if (!root) return;
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	document.documentElement.classList.add('hn-js');

	// ---------- 1 · film ----------
	const film = root.querySelector('.hn-film');
	const v = film && film.querySelector('.hn-film-media');
	if (film && v) {
		const FPS = 24, F0 = 18, F1 = 358, TAU = 110, HOLD = 0.45; // HOLD: share of a viewport the hero scrolls before the film runs
		const caps = [...film.querySelectorAll('.hn-fcap')];
		let raf = 0, cur = -1, target = 0, t0 = 0, want = F0 / FPS, seekAt = 0, lastCap = null, loaded = false;
		const src = v.dataset.src;
		const direct = () => { v.src = src; v.load(); };
		const load = () => {
			if (loaded) return; loaded = true;
			if (window.fetch && URL.createObjectURL && location.protocol !== 'file:') {
				fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))).then((b) => { v.src = URL.createObjectURL(b); v.load(); }).catch(direct);
			} else direct();
		};
		// the poster is the first paint; the film itself loads once the page has settled (keeps it off the critical path)
		if (document.readyState === 'complete') setTimeout(load, 200); else addEventListener('load', () => setTimeout(load, 200), { once: true });
		addEventListener('scroll', load, { once: true, passive: true });
		const seek = () => {
			if (v.readyState < 1) return;
			const now = performance.now();
			if (v.seeking && now - seekAt < 250) return;
			if (Math.abs(v.currentTime - want) <= 0.5 / FPS) return;
			seekAt = now; v.currentTime = want;
		};
		const read = () => {
			const r = film.getBoundingClientRect(), vh = innerHeight;
			const s = -r.top - HOLD * vh, span = Math.max(1, r.height - 2 * vh - HOLD * vh);
			target = Math.min(1, Math.max(0, s / span));
			film.style.setProperty('--hn-scrim', String(Math.max(0.35, 1 - Math.min(1, -r.top / vh) * 0.65)));
		};
		const frame = (now) => {
			raf = 0; read();
			const dt = t0 ? Math.min(64, now - t0) : 16; t0 = now;
			if (cur < 0 || reduce) cur = target; else cur += (target - cur) * (1 - Math.exp(-dt / TAU));
			if (Math.abs(target - cur) < 0.00005) cur = target;
			const f = F0 + (F1 - F0) * cur;
			want = (Math.round(f) + 0.5) / FPS; seek();
			const on = caps.find((c) => f >= +c.dataset.from && f < +c.dataset.to) || null;
			if (on !== lastCap) { caps.forEach((c) => c.classList.toggle('is-on', c === on)); lastCap = on; }
			if (cur !== target) raf = requestAnimationFrame(frame); else t0 = 0;
		};
		const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
		v.addEventListener('seeked', seek); v.addEventListener('loadedmetadata', go);
		addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
		go();
	}

	// ---------- 2 · header tone ----------
	const hdr = document.querySelector('.c-header');
	if (hdr) {
		const logo = hdr.querySelector('img.b-logo, .b-logo img');
		const white = logo && logo.getAttribute('src');
		const colour = white && white.replace(/baya-logo-white-notagline\.svg/, 'baya-systems-logo-colour.svg');
		const tones = [...root.querySelectorAll('[data-tone]')];
		let lastLight = null, q = 0;
		const tone = () => {
			q = 0;
			const r = hdr.getBoundingClientRect(), y = r.top + r.height / 2;
			let light = false;
			for (const s of tones) { const b = s.getBoundingClientRect(); if (b.top <= y && b.bottom > y) light = s.dataset.tone === 'light'; }
			// the film stage is sticky: once a light section covers the header line, that section wins (it is later in the list)
			if (light === lastLight) return;
			lastLight = light; hdr.classList.toggle('hn-on-light', light);
			if (logo && colour && colour !== white) logo.setAttribute('src', light && hdr.classList.contains('is-solid') ? colour : white);
		};
		const sched = () => { if (!q) q = requestAnimationFrame(tone); };
		addEventListener('scroll', sched, { passive: true }); addEventListener('resize', sched);
		new MutationObserver(() => { lastLight = null; sched(); }).observe(hdr, { attributes: true, attributeFilter: ['class'] });
		tone();
	}

	// ---------- 3 · tabs ----------
	root.querySelectorAll('[role="tablist"]').forEach((list) => {
		const tabs = [...list.querySelectorAll('[role="tab"]')];
		const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
		const select = (i, focus) => {
			tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
				panels[j].classList.toggle('is-on', on); panels[j].inert = !on; panels[j].toggleAttribute('aria-hidden', !on); });
			if (focus) tabs[i].focus();
		};
		tabs.forEach((t, i) => {
			t.addEventListener('click', () => select(i, false));
			t.addEventListener('keydown', (e) => {
				const n = tabs.length, k = e.key;
				const to = k === 'ArrowRight' || k === 'ArrowDown' ? (i + 1) % n : k === 'ArrowLeft' || k === 'ArrowUp' ? (i - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
				if (to < 0) return; e.preventDefault(); select(to, true);
			});
		});
		select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')), false);
	});

	// ---------- 6 · carousel ----------
	root.querySelectorAll('.hn-car').forEach((car) => {
		const track = car.querySelector('.hn-car-track');
		const slides = [...track.children];
		const sec = car.closest('section');
		const btns = [...sec.querySelectorAll('.hn-car-btn')];
		const count = sec.querySelector('.hn-car-count span');
		const step = () => slides[0].getBoundingClientRect().width;
		const idx = () => Math.round(track.scrollLeft / Math.max(1, step()));
		const max = () => Math.max(0, Math.round((track.scrollWidth - track.clientWidth) / Math.max(1, step())));
		const update = () => {
			const i = idx();
			if (count) count.textContent = String(Math.min(slides.length, i + 1)).padStart(2, '0');
			btns.forEach((b) => b.setAttribute('aria-disabled', String(+b.dataset.dir < 0 ? i <= 0 : i >= max())));
			slides.forEach((s, j) => { const vis = j >= i && j < i + Math.round(track.clientWidth / step()); s.toggleAttribute('aria-hidden', !vis);
				s.querySelectorAll('a').forEach((a) => { a.tabIndex = vis ? 0 : -1; }); });
		};
		const go = (d) => {
			const i = Math.min(max(), Math.max(0, idx() + d));
			track.scrollTo({ left: i * step(), behavior: reduce ? 'auto' : 'smooth' });
		};
		btns.forEach((b) => b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') !== 'true') go(+b.dataset.dir); }));
		car.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
		let t = 0; track.addEventListener('scroll', () => { cancelAnimationFrame(t); t = requestAnimationFrame(update); }, { passive: true });
		addEventListener('resize', update);
		update();
	});

	// ---------- 7 · iso micro-animations: only on screen; still under reduced motion ----------
	const anims = [...root.querySelectorAll('.hn-anim svg')];
	anims.forEach((s) => { try { s.pauseAnimations(); s.setCurrentTime(2.4); } catch (e) { /* no SMIL */ } });
	if (!reduce && 'IntersectionObserver' in window) {
		const io = new IntersectionObserver((es) => es.forEach((en) => { try { en.isIntersecting ? en.target.unpauseAnimations() : en.target.pauseAnimations(); } catch (e) { /* no SMIL */ } }), { rootMargin: '0px 0px -10% 0px' });
		anims.forEach((s) => io.observe(s));
		document.addEventListener('visibilitychange', () => anims.forEach((s) => { try { if (document.hidden) s.pauseAnimations(); } catch (e) { /* no SMIL */ } }));
	}
})();
