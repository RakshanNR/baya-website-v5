/* Baya Systems 4.0: Chip film (Home option, 8 Dec 2026), markup from inc/chipfilm.php. Same engine as UP4_ChipFilm.tsx (Framer).
 * The sticky stage scrubs an all-intra video with the scroll. Each beat holds (copy on, frame = data-from) for the first 35% of
 * its scroll, then travels (copy off, frames from → to). Reduced motion: no in-between frames, the stage cuts hold to hold.
 * Mouse wheels jump ~100px a notch, so the film eases toward the scroll position (time constant TAU) instead of jumping:
 * every notch plays as a short run of frames, and each seek stays small. The video is fetched whole into memory (blob URL)
 * so seeks never wait on the network; a stalled seek is retried. No progress indicator. */
(() => {
	const el = document.querySelector('.c-chipfilm');
	const v = el && el.querySelector('.cf-media');
	if (!el || !v) return;
	const beats = [...el.querySelectorAll('.cf-beat')];
	const n = beats.length, FPS = 24, HOLD = 0.35, TAU = 110; // ms
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	let raf = 0, want = 0, last = 0, target = 0, cur = -1, t0 = 0, seekAt = 0;

	const src = v.dataset.src;
	const direct = () => { v.src = src; v.load(); };
	if (window.fetch && window.URL && URL.createObjectURL) {
		fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
			.then((b) => { v.src = URL.createObjectURL(b); v.load(); })
			.catch(direct);
	} else direct();

	const seek = () => {
		if (v.readyState < 1) return;
		const now = performance.now();
		if (v.seeking && now - seekAt < 250) return; // one pending seek at a time; retry if it stalls
		if (Math.abs(v.currentTime - want) <= 0.5 / FPS) return;
		seekAt = now;
		v.currentTime = want;
	};
	const show = (on) => beats.forEach((b, i) => {
		const yes = i === on;
		b.classList.toggle('on', yes);
		b.toggleAttribute('aria-hidden', !yes);
		b.querySelectorAll('a').forEach((a) => { if (yes) a.removeAttribute('tabindex'); else a.setAttribute('tabindex', '-1'); });
	});
	const read = () => {
		const r = el.getBoundingClientRect();
		const span = Math.max(1, r.height - innerHeight);
		target = Math.min(0.99999, Math.max(0, -r.top / span));
	};
	const frame = (now) => {
		raf = 0;
		read();
		const dt = t0 ? Math.min(64, now - t0) : 16; t0 = now;
		if (cur < 0 || reduce) cur = target;
		else cur += (target - cur) * (1 - Math.exp(-dt / TAU));
		if (Math.abs(target - cur) < 0.00005) cur = target;
		const i = Math.floor(cur * n), t = cur * n - i, b = beats[i];
		const from = +b.dataset.from, to = +b.dataset.to;
		const f = reduce || t < HOLD || i === n - 1 ? from : from + (to - from) * ((t - HOLD) / (1 - HOLD));
		want = (Math.round(f) + 0.5) / FPS;
		seek();
		const on = t < HOLD + 0.12 || i === n - 1 ? i : -1;
		if (on !== last) { last = on; show(on); }
		if (cur !== target) raf = requestAnimationFrame(frame); else t0 = 0; // keep easing until settled
	};
	const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
	v.addEventListener('seeked', seek);
	v.addEventListener('loadedmetadata', go);
	addEventListener('scroll', go, { passive: true });
	addEventListener('resize', go);
	go();
})();
