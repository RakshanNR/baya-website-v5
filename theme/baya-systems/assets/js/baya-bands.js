/* Baya Systems 4.0: band lanes (no dependencies). Draws the band field into every .c-lanes element: equal horizontal lanes,
 * each one band of data on the one ramp (carbon → Cyber Blue → white). Every lane travels the same way (left to right), so
 * the bright end leads: dark tail, body ramp, white head, a short fall back to dark where the data has not arrived yet. Heads
 * sit at staggered positions (never in one line) and drift on at slightly different speeds, then re-enter from the left, so
 * the data never stops. Paused off screen; with reduced motion on, one still frame. */
(() => {
	const els = [...document.querySelectorAll('.c-lanes')];
	if (!els.length) return;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const CARBON = '#0A0A0B', BLUE = '#0086FF', WHITE = '#FFFFFF';
	// Per lane: head start (fraction of the width), ramp length (fraction; longer = faster) and drift speed (widths per second).
	// Long ramps (most of the width) so each lane reads as one band, not a blob; slow drift (minutes per pass).
	const LANES = [[1.10, 1.25, 0.0045], [0.62, 1.00, 0.0060], [1.02, 1.10, 0.0050], [0.42, 1.05, 0.0040], [0.94, 1.00, 0.0055], [0.30, 1.00, 0.0048],
		[0.84, 1.05, 0.0052], [0.52, 0.95, 0.0044]];

	els.forEach((host) => {
		const cv = document.createElement('canvas');
		cv.setAttribute('aria-hidden', 'true');
		host.prepend(cv);
		const ctx = cv.getContext('2d');
		let w = 0, h = 0, d = 1, raf = 0, last = 0, t = 0, on = false;

		const size = () => {
			d = Math.min(devicePixelRatio || 1, 2);
			w = host.clientWidth; h = host.clientHeight;
			cv.width = Math.round(w * d); cv.height = Math.round(h * d);
			ctx.setTransform(d, 0, 0, d, 0, 0);
			draw();
		};

		const draw = () => {
			const n = w < 768 ? 8 : 6, lh = h / n, fall = 0.12;
			ctx.fillStyle = CARBON; ctx.fillRect(0, 0, w, h);
			for (let i = 0; i < n; i++) {
				const [h0, len, v] = LANES[i % LANES.length];
				const span = 1 + len + fall;                                  // a head travels from -fall back to 1 + len, then wraps
				const head = ((h0 + t * v + len) % span) - len;               // fraction of the width
				const x1 = (head + fall) * w, x0 = (head - len) * w;
				const g = ctx.createLinearGradient(x0, 0, x1, 0), k = (f) => Math.min(1, Math.max(0, f));
				const L = len + fall;
				g.addColorStop(0, CARBON);                                     // the dark tail: where the data has been
				g.addColorStop(k(len * 0.62 / L), BLUE);                       // body ramp
				g.addColorStop(k(len * 0.95 / L), WHITE);                      // the white head plateau leads
				g.addColorStop(k(len / L), WHITE);
				g.addColorStop(1, CARBON);                                     // short fall: data not arrived yet
				ctx.fillStyle = g;
				// lanes meet on whole device pixels so their edges stay crisp
				const y0 = Math.round(i * lh * d) / d, y1 = Math.round((i + 1) * lh * d) / d;
				ctx.fillRect(0, y0, w, y1 - y0);
			}
		};

		const tick = (now) => {
			if (last) t += Math.min(0.05, (now - last) / 1000);
			last = now; draw();
			raf = on ? requestAnimationFrame(tick) : 0;
		};

		new ResizeObserver(size).observe(host);
		size();
		if (reduced) return;
		new IntersectionObserver(([e]) => {
			on = e.isIntersecting;
			if (on && !raf) { last = 0; raf = requestAnimationFrame(tick); }
		}).observe(host);
	});
})();
