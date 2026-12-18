/* Baya Systems 4.0: live fields (Technology page). The 2D data language (dots → streaks → bands) drawn on canvas:
 * the inner-page hero light field, nine mini visuals and the Unified Fabric sticky diagram. Plain rAF + IntersectionObserver
 * + a scroll listener (no GSAP dependency). Every canvas is paused while off screen; with reduced motion on, each canvas
 * draws one still and the diagram simply switches state per step. Pairs with assets/css/baya-fields.css. */
(() => {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
	const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
	const lerp = (a, b, t) => a + (b - a) * t;
	const eo = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;                 // ease out hard: fast start, long settle, nothing bounces
	const win = (t, a, b) => eo((t - a) / (b - a));                   // 0 before a, eased to 1 by b, 1 after
	const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); // repeatable: ordered, never scattered
	const BLUE = [0, 134, 255], WHITE = [255, 255, 255], ORANGE = [238, 80, 35];
	const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp(a, 0, 1).toFixed(3)})`;
	const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
	const LINE = 'rgba(255,255,255,.15)', DOTTED = 'rgba(255,255,255,.22)', NODE = 'rgba(255,255,255,.5)', FILL = 'rgba(255,255,255,.03)';

	// ---------- Drawing helpers bound to a context and its DPR: hairlines are exactly one device pixel, dots sit on device pixels ----------
	const gfx = (ctx, d) => {
		const pr = (v) => Math.round(v * d) / d, h = 1 / d;
		const g = {
			ctx, d, h,
			hline: (x1, x2, y, c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(pr(Math.min(x1, x2)), pr(y), Math.abs(pr(x2) - pr(x1)), h); ctx.globalAlpha = 1; },
			vline: (x, y1, y2, c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(pr(x), pr(Math.min(y1, y2)), h, Math.abs(pr(y2) - pr(y1))); ctx.globalAlpha = 1; },
			seg: (p, q, c, a) => (p[0] === q[0] ? g.vline(p[0], p[1], q[1], c, a) : g.hline(p[0], q[0], p[1], c, a)), // axis-aligned only
			dotline: (p, q, c, a = 1) => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(n / 3)); for (let i = 0; i <= k; i++) g.dot(lerp(p[0], q[0], i / k), lerp(p[1], q[1], i / k), h, c, a); },
			dot: (x, y, s, c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; const S = Math.max(h, pr(s)); ctx.fillRect(pr(x - s / 2), pr(y - s / 2), S, S); ctx.globalAlpha = 1; },
			rrect: (x, y, w, ht, r) => { r = Math.min(r, w / 2, ht / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + ht, r); ctx.arcTo(x + w, y + ht, x, y + ht, r); ctx.arcTo(x, y + ht, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); },
			// A die: rounded rect, optional fill, Tier 2 dotted (or Tier 1 solid) border, one device pixel wide.
			die: (x, y, w, ht, r, fill, stroke, dotted = true, a = 1) => {
				ctx.globalAlpha = a; g.rrect(pr(x) + h / 2, pr(y) + h / 2, pr(w), pr(ht), r);
				if (fill) { ctx.fillStyle = fill; ctx.fill(); }
				if (stroke) { ctx.setLineDash(dotted ? [h, 2.5] : []); ctx.lineWidth = h; ctx.strokeStyle = stroke; ctx.stroke(); ctx.setLineDash([]); }
				ctx.globalAlpha = 1;
			},
			// A streak along a polyline: deep blue leaving, white head arriving, brightest at the front. s = head distance, L = length.
			streak: (pts, s, L, a, w = 1.25, head = true) => {
				const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
				const total = cum[cum.length - 1], u0 = Math.max(0, s - L), u1 = Math.min(total, s); if (u1 <= u0) return;
				const at = (u) => { let i = 1; while (i < cum.length - 1 && cum[i] < u) i++; const k = (u - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; };
				const col = (t) => (t < .72 ? rgba(BLUE, a * (t / .72) ** 1.6) : rgba(mixc(BLUE, WHITE, (t - .72) / .28), a + .25 * (t - .72) / .28));
				ctx.lineWidth = w; ctx.lineCap = 'butt';
				for (let i = 1; i < cum.length; i++) {
					const v0 = Math.max(u0, cum[i - 1]), v1 = Math.min(u1, cum[i]); if (v1 <= v0) continue;
					const p0 = at(v0), p1 = at(v1), t0 = (v0 - (s - L)) / L, t1 = (v1 - (s - L)) / L;
					const gr = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
					gr.addColorStop(0, col(t0)); if (t0 < .72 && t1 > .72) gr.addColorStop((.72 - t0) / (t1 - t0), col(.72)); gr.addColorStop(1, col(t1));
					ctx.strokeStyle = gr; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
				}
				if (head && s <= total) { const p = at(s); g.dot(p[0], p[1], w + .75, rgba(WHITE, a + .25)); }
			},
			// A band: one vertical column of the ramp, dark tail at the top → blue body → white head → short fall back to dark.
			// head ∈ (0,1] is where the white head sits down the column; columns further right get a larger head (the staircase).
			band: (x, y, w, ht, head, a = 1) => {
				head = clamp(head, .25, 1); const gr = ctx.createLinearGradient(0, y, 0, y + ht);
				gr.addColorStop(0, 'rgba(0,134,255,0)'); gr.addColorStop(head * .5, 'rgba(0,134,255,.85)'); gr.addColorStop(head * .88, '#FFFFFF'); gr.addColorStop(head, '#FFFFFF');
				gr.addColorStop(Math.min(1, head + .05), 'rgba(0,134,255,0)'); if (head + .05 < 1) gr.addColorStop(1, 'rgba(0,134,255,0)');
				ctx.globalAlpha = a; ctx.fillStyle = gr; ctx.fillRect(pr(x), pr(y), pr(w), pr(ht)); ctx.globalAlpha = 1;
			},
			// Band as traffic: a short horizontal ramp running along a channel (carbon tail → blue → white head at the front).
			hband: (x, y, len, ht, a = 1, dir = 1) => {
				const gr = ctx.createLinearGradient(x - len * dir, 0, x, 0);
				gr.addColorStop(0, 'rgba(0,134,255,0)'); gr.addColorStop(.6, rgba(BLUE, .85 * a)); gr.addColorStop(.86, rgba(WHITE, a)); gr.addColorStop(1, rgba(WHITE, a));
				ctx.fillStyle = gr; ctx.fillRect(Math.min(x, x - len * dir), pr(y - ht / 2), len, pr(ht));
			},
		};
		return g;
	};

	// ---------- A canvas inside a host: sized to it (DPR ≤ 1.5), runs only while on screen, one still under reduced motion ----------
	const field = (host, cls, scene, still = 3.2) => {
		const cv = document.createElement('canvas'); cv.className = cls; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
		const ctx = cv.getContext('2d'); let W = 0, H = 0, d = 1, g = null, raf = 0, last = 0, time = reduced ? still : 0;
		const draw = (dt) => { if (!g) return; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H); scene.draw(g, W, H, time, dt); };
		const size = () => {
			const r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
			d = Math.min(devicePixelRatio || 1, 1.5); W = Math.round(r.width); H = Math.round(r.height);
			cv.width = Math.round(W * d); cv.height = Math.round(H * d); g = gfx(ctx, d); scene.size?.(g, W, H); draw(0);
		};
		const frame = (now) => { const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; time += dt; draw(dt); raf = requestAnimationFrame(frame); };
		const start = () => { if (!raf && !reduced) { last = 0; raf = requestAnimationFrame(frame); } };
		const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
		new ResizeObserver(size).observe(host);
		new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '12%' }).observe(host);
		return { cv, redraw: () => draw(0) };
	};

	// ================= 1. Hero light field =================
	// Light bars in Baya's language: clusters of thin vertical columns made of dots that never move. The columns are bands
	// (dark tail at the top → blue → white head at the bottom) arranged as a diagonal staircase, dim and short at the top-left,
	// long and bright toward the bottom-right. Motion is light only: streaks run along the fixed columns, two flare columns drift
	// and the whole field breathes. The bottom-left stays dark for the headline (masked in-canvas).
	$$('.c-pagehero').forEach((sec) => {
		let cols = [], layer = null, mask = null, flares = [], packets = [], narrow = false, tick = 0;
		const ramp = (v) => ({ // v = 0 at the tail (top) … 1 at the end of the head fall
			a: v < .6 ? .06 + .5 * (v / .6) ** 1.7 : v < .86 ? .56 + .44 * ((v - .6) / .26) : v < .94 ? 1 : 1 - (v - .94) / .06,
			c: v < .6 ? BLUE : v < .86 ? mixc(BLUE, WHITE, (v - .6) / .26) : WHITE });
		const scene = {
			size(g, W, H) {
				narrow = W < 768; const pitch = narrow ? 9 : 10, vp = narrow ? 6 : 7, r = seeded(11); cols = [];
				for (let x = pitch * 2; x < W - pitch;) {
					const n = 3 + Math.floor(r() * 8), gap = 1 + Math.floor(r() * (narrow ? 5 : 7)), u = x / W;
					const top = H * (.05 + .3 * u) + (r() - .5) * H * .12, len = H * (.2 + .55 * u) * (.85 + r() * .3), str = .35 + .65 * u;
					for (let i = 0; i < n && x < W - pitch; i++, x += pitch) cols.push({ x, y0: top + i * vp * .6, y1: Math.min(H * .93, top + len + i * vp * 1.4), str, vp });
					x += gap * pitch;
				}
				// The dot columns, drawn once (device-pixel aligned): the still structure of the field.
				const d = g.d; layer = document.createElement('canvas'); layer.width = Math.round(W * d); layer.height = Math.round(H * d);
				const lc = layer.getContext('2d'); lc.setTransform(d, 0, 0, d, 0, 0); const lg = gfx(lc, d), s = narrow ? 1.25 : 1.5;
				cols.forEach((c) => { for (let y = Math.ceil(c.y0 / vp) * vp; y <= c.y1; y += vp) { const k = ramp((y - c.y0) / (c.y1 - c.y0)); lg.dot(c.x, y, s, rgba(k.c, .04 + k.a * c.str)); } });
				// The quiet zone: an in-canvas fade over the headline area (bottom-left on desktop, the lower half on narrow screens).
				mask = document.createElement('canvas'); mask.width = layer.width; mask.height = layer.height;
				const mc = mask.getContext('2d'); mc.setTransform(d, 0, 0, d, 0, 0); mc.fillStyle = '#fff'; mc.fillRect(0, 0, W, H); mc.globalCompositeOperation = 'destination-out';
				if (narrow) { const gr = mc.createLinearGradient(0, H * .4, 0, H * .78); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.96)'); mc.fillStyle = gr; mc.fillRect(0, 0, W, H); }
				else { mc.save(); mc.translate(W * .16, H * 1.02); mc.scale(W * .66, H * .6); const gr = mc.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(0,0,0,.97)'); gr.addColorStop(.55, 'rgba(0,0,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); mc.fillStyle = gr; mc.fillRect(-1, -1, 2, 2); mc.restore(); }
				// Flares: two brighter columns in the right half that drift slowly. Packets: streaks that light along fixed columns.
				const right = cols.filter((c) => c.x > W * .55); const pick = (i) => right[Math.floor(right.length * (.35 + .5 * ((i * .618) % 1)))] || cols[cols.length - 1];
				flares = [0, 1].map((i) => ({ c: pick(i), ph: i * 2.1, per: 14 + i * 5, amp: pitch * 1.5 }));
				const pr = seeded(23), n = narrow ? 6 : 14; packets = Array.from({ length: n }, () => ({ wait: pr() * 3 }));
				packets.forEach((p) => this.spawn(p, pr, true));
			},
			spawn(p, r, fresh) {
				const c = cols[Math.floor(cols.length * clamp(.2 + r() * .8, 0, .999))]; // weighted to the right, where the light is
				p.c = c; p.dir = r() < .78 ? 1 : -1; p.len = 40 + r() * 90; p.speed = 140 + r() * 260; p.a = (.3 + r() * .5) * c.str;
				p.s = fresh ? r() * (c.y1 - c.y0) : 0; p.wait = fresh ? 0 : .3 + r() * 2;
			},
			draw(g, W, H, t, dt) {
				const { ctx } = g, r = Math.random;
				ctx.globalAlpha = .86 + .14 * Math.sin(t * 2 * Math.PI / 9); ctx.drawImage(layer, 0, 0, W, H); ctx.globalAlpha = 1; // slow breathing
				flares.forEach((f) => { // a soft vertical light over one column, drifting a column or two either way
					const x = f.c.x + Math.sin((t + f.ph) * 2 * Math.PI / f.per) * f.amp, b = .7 + .3 * Math.sin((t + f.ph) * 2 * Math.PI / 7), y0 = f.c.y0, y1 = f.c.y1, L = y1 - y0;
					ctx.save(); ctx.translate(x, y0 + L * .62); ctx.scale(narrow ? 10 : 14, L * .62);
					const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, rgba(BLUE, .22 * b)); gr.addColorStop(1, 'rgba(0,134,255,0)'); ctx.fillStyle = gr; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
					const lg = ctx.createLinearGradient(0, y0, 0, y1); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.55, rgba(BLUE, .5 * b)); lg.addColorStop(.86, rgba(WHITE, .7 * b)); lg.addColorStop(1, 'rgba(255,255,255,0)');
					ctx.fillStyle = lg; ctx.fillRect(Math.round(x * g.d) / g.d - g.h, y0, g.h * 2, L);
				});
				packets.forEach((p) => { // streaks: light moving along a fixed column, blue tail to white head
					if (p.wait > 0) { p.wait -= dt; return; }
					p.s += p.speed * dt; const c = p.c, L = c.y1 - c.y0;
					if (p.s - p.len > L) { this.spawn(p, r, false); return; }
					g.streak(p.dir > 0 ? [[c.x, c.y0], [c.x, c.y1]] : [[c.x, c.y1], [c.x, c.y0]], p.s, p.len, p.a);
				});
				ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mask, 0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
			},
		};
		const { cv } = field(sec, 'baya-herofield', scene, 4);
		// As the hero scrolls away the field drifts up a little and dims (transform/opacity on the canvas only).
		const onScroll = () => { tick = 0; const rc = sec.getBoundingClientRect(), p = clamp(-rc.top / rc.height, 0, 1); cv.style.transform = `translate3d(0,${(-p * 90).toFixed(1)}px,0)`; cv.style.opacity = (1 - p * .9).toFixed(3); };
		addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(onScroll); }, { passive: true });
	});

	// ================= 2. Nine mini visuals =================
	// Each is a small, looping, calm scene that shows one property. Every scene is a factory returning { draw(g, W, H, t, dt) }.
	const minis = {
		// 1 Performance & Scale: a staircase of bands inside one package; the stream starts as a single narrow column and widens
		// as more columns join (cluster → multi-chiplet), then settles and loops.
		1: () => ({ draw(g, W, H, t) {
			const P = 10, lt = t % P, m = W * .12, x0 = m, x1 = W - m, y0 = H * .15, y1 = H * .85, N = 6, cw = (x1 - x0) / N, out = 1 - win(lt, 8.8, 9.8);
			g.die(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20, 8, FILL, DOTTED, true, out);
			for (let i = 0; i < N; i++) {
				const k = win(lt, .4 + i * 1.1, 1.3 + i * 1.1) * out; if (k <= 0) continue;
				const w = cw * .72 * k; g.band(x0 + i * cw + (cw - w) / 2, y0, w, y1 - y0, .48 + i * .1, k * (.92 + .08 * Math.sin(t * 2 * Math.PI / 6 + i)));
			}
		} }),
		// 2 Topology Flexibility: nine routers on a grid; the link set rewires mesh → ring → tree, links easing in and out, with two
		// packets walking the links that exist.
		2: () => {
			const links = [], walkers = [], r = seeded(3);
			for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (i < 2) links.push([[i, j], [i + 1, j]]); if (j < 2) links.push([[i, j], [i, j + 1]]); }
			const sets = [
				() => true,                                                                                              // mesh
				([a, b]) => (a[1] === b[1] && (a[1] === 0 || a[1] === 2)) || (a[0] === b[0] && (a[0] === 0 || a[0] === 2)), // ring (perimeter)
				([a, b]) => (a[0] === 1 && a[1] === 1) || (b[0] === 1 && b[1] === 1) || (a[1] !== b[1] && (a[0] === 0 || a[0] === 2)), // tree from the centre
			];
			let alpha = links.map(() => 1), prev = 0;
			return { draw(g, W, H, t, dt) {
				const m = W * .22, sx = (W - 2 * m) / 2, sy = (H * .64) / 2, oy = H * .18, P = ([i, j]) => [m + i * sx, oy + j * sy];
				const k = Math.floor(t / 3.2) % 3, ph = win(t % 3.2, 0, 1.1); if (k !== prev) prev = k;
				const on = links.map((l) => sets[k](l) ? 1 : 0), was = links.map((l) => sets[(k + 2) % 3](l) ? 1 : 0);
				alpha = on.map((v, i) => lerp(was[i], v, ph));
				links.forEach((l, i) => { g.seg(P(l[0]), P(l[1]), LINE); if (alpha[i] > .01) g.seg(P(l[0]), P(l[1]), rgba(BLUE, .85), alpha[i]); });
				for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
					const lit = Math.max(...links.map((l, n) => (l[0][0] === i && l[0][1] === j) || (l[1][0] === i && l[1][1] === j) ? alpha[n] : 0));
					const p = P([i, j]); g.dot(p[0], p[1], 4, NODE); g.dot(p[0], p[1], 4, rgba(BLUE, 1), lit);
				}
				while (walkers.length < 2) walkers.push({ l: -1, s: 0, dir: 1 });
				walkers.forEach((w) => {
					if (w.l < 0 || alpha[w.l] < .5) { const act = links.map((_, i) => i).filter((i) => on[i]); w.l = act[Math.floor(r() * act.length)]; w.s = 0; w.dir = r() < .5 ? 1 : -1; }
					const a = P(links[w.l][0]), b = P(links[w.l][1]), len = Math.hypot(b[0] - a[0], b[1] - a[1]); w.s += 70 * dt;
					if (w.s > len + 30) { // continue onto a link that shares the end node
						const end = w.dir > 0 ? links[w.l][1] : links[w.l][0];
						const next = links.map((l, i) => ({ l, i })).filter(({ l, i }) => on[i] && i !== w.l && ((l[0][0] === end[0] && l[0][1] === end[1]) || (l[1][0] === end[0] && l[1][1] === end[1])));
						if (!next.length) { w.l = -1; return; } const n = next[Math.floor(r() * next.length)]; w.l = n.i; w.s = 0; w.dir = n.l[0][0] === end[0] && n.l[0][1] === end[1] ? 1 : -1;
					}
					g.streak(w.dir > 0 ? [a, b] : [b, a], w.s, 26, .8 * alpha[w.l]);
				});
			} };
		},
		// 3 Optimized Chiplet Interface: two dies with a gap; three thin wires cross it (few wires: transport separate from protocol).
		// Packets leave one die's resting dots as streaks and arrive as a dot that lights on the other side.
		3: () => ({ draw(g, W, H, t) {
			const m = W * .07, gl = W * .4, gr = W * .6, y0 = H * .2, y1 = H * .8, ext = W * .06, r = seeded(9);
			g.die(m, y0, gl - m, y1 - y0, 8, FILL, DOTTED); g.die(gr, y0, W - m - gr, y1 - y0, 8, FILL, DOTTED);
			[m, gr].forEach((dx) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g.dot(dx + (gl - m) * (.22 + i * .19), y0 + (y1 - y0) * (.3 + j * .2), 1.5, rgba(WHITE, .12 + r() * .14)); });
			[H * .4, H * .5, H * .6].forEach((y, i) => {
				g.hline(gl - ext, gr + ext, y, LINE); const a = gl - ext, b = gr + ext, L = b - a, dir = i === 2 ? -1 : 1;
				const ph = (t + i * .75) % 2.3, s = ph / .95 * L, flash = ph > .95 ? Math.exp(-(ph - .95) * 5) : 0;
				g.dot(a, y, 3, NODE); g.dot(b, y, 3, NODE); if (ph < .95) g.streak(dir > 0 ? [[a, y], [b, y]] : [[b, y], [a, y]], s, L * .38, .85);
				const px = dir > 0 ? b : a; g.dot(px, y, 3, rgba(WHITE, 1), flash);
				g.dot(dir > 0 ? gr + (W - m - gr) * .22 : gl - (gl - m) * .22, y, 2, rgba(BLUE, 1), flash * .9);
			});
		} }),
		// 4 Data-Driven Design Flow: a dot lattice samples a workload (dots light column by column), then the dots settle into one
		// optimized curve, blue to white toward the best point; then back to the lattice to sample again.
		4: () => { const r = seeded(17), base = Array.from({ length: 11 * 7 }, () => .15 + r() * .85); return { draw(g, W, H, t) {
			const P = 9, lt = t % P, cols = 11, rows = 7, m = W * .12, x0 = m, x1 = W - m, y0 = H * .14, y1 = H * .86, dx = (x1 - x0) / (cols - 1), dy = (y1 - y0) / (rows - 1), back = 1 - win(lt, 7.6, 8.6);
			g.die(x0 - 14, y0 - 12, x1 - x0 + 28, y1 - y0 + 24, 8, null, DOTTED);
			for (let i = 0; i < cols; i++) {
				const u = i / (cols - 1), ki = win(lt, .2 + i * .1, .8 + i * .1), s = win(lt, 2.6 + i * .09, 3.8 + i * .09) * back, cy = y1 - (y1 - y0) * (.1 + .8 * (1 - (1 - u) ** 2.4));
				for (let j = 0; j < rows; j++) {
					const b = base[i * rows + j], gy = y0 + j * dy, ty = cy + (j - (rows - 1) / 2) * dy * .1, y = lerp(gy, ty, s);
					const a = lerp(.06 + b * .6 * ki, .55 + .45 * u, s), c = s < .5 ? WHITE : mixc(BLUE, WHITE, u);
					g.dot(x0 + i * dx, y, 1.75, rgba(c, a));
				}
			}
		} }; },
		// 5 Formally Correct Design: four packets circle a square of channels and wait on each other until the ring stalls (orange,
		// the warning); a centre router opens an escape channel, the cycle is broken and the flow resumes clean.
		5: () => { const s = [0, 0, 0, 0]; let pl = 0; return { draw(g, W, H, t, dt) {
			const P = 10, lt = t % P; if (lt < pl) s.fill(0); pl = lt;
			const m = W * .24, x0 = m, x1 = W - m, y0 = H * .2, y1 = H * .8, cx = W / 2, cy = H / 2, n = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ring = [...n, n[0]];
			const w = x1 - x0, h = y1 - y0, total = 2 * (w + h), out = 1 - win(lt, 8.8, 9.8);
			const stall = win(lt, .6, 2.9), warn = win(lt, 2.7, 3.3) * (1 - win(lt, 4.2, 5)), open = win(lt, 3.9, 5), flow = win(lt, 4.8, 5.6) * out;
			const mids = [[cx, y0], [x1, cy], [cx, y1], [x0, cy]];
			for (let i = 0; i < 4; i++) { g.seg(ring[i], ring[i + 1], LINE, i === 3 ? 1 - open * .8 : 1); if (warn > 0) g.seg(ring[i], ring[i + 1], rgba(ORANGE, 1), warn * (i === 3 ? 1 - open : 1)); }
			mids.forEach((p) => { g.seg(p, [cx, cy], LINE, open); g.seg(p, [cx, cy], rgba(BLUE, .8), open * (1 - win(lt, 6, 7.5))); });
			n.forEach((p) => g.dot(p[0], p[1], 4, NODE)); g.dot(cx, cy, 4, rgba(WHITE, .7), open); mids.forEach((p) => g.dot(p[0], p[1], 3, NODE, open));
			if (flow < 1) { // the cycle: packets slow to a halt and pile up (dense dots = stalled)
				const speed = 62 * (1 - stall), L = lerp(26, 10, stall), a = (1 - flow) * (1 - warn * .4);
				s.forEach((v, i) => { s[i] = (v + speed * dt) % total; const start = [0, w, w + h, 2 * w + h][i] + total * .35; const u = (start + s[i]) % total;
					g.streak(ring, u, Math.min(L, u), .85 * a); if (warn > 0) { const at = pt(ring, u); g.dot(at[0], at[1], 2.5, rgba(ORANGE, 1), warn * a); }
					for (let k = 1; k <= Math.round(5 * stall); k++) { const at = pt(ring, Math.max(0, u - L - k * 4.5)); g.dot(at[0], at[1], 1.75, warn > 0 ? rgba(ORANGE, .8) : rgba(WHITE, .7), a); } });
			}
			if (flow > 0) { // clean flow through the centre router, corner → centre → opposite corner, no cycle
				const paths = [[n[0], mids[0], [cx, cy], mids[2], n[2]], [n[1], mids[1], [cx, cy], mids[3], n[3]], [n[2], mids[2], [cx, cy], mids[0], n[0]], [n[3], mids[3], [cx, cy], mids[1], n[1]]];
				paths.forEach((p, i) => { const len = w + h, ph = ((t - 4.8) * 80 + i * len * .55) % (len + 60); if (ph < len + 24) g.streak(p, ph, 24, .85 * flow); });
			}
			function pt(pts, u) { for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (u <= l) return [lerp(pts[i - 1][0], pts[i][0], u / l), lerp(pts[i - 1][1], pts[i][1], u / l)]; u -= l; } return pts[pts.length - 1]; }
		} }; },
		// 6 Modular Physical Implementation: a floorplan grid with routers at the crossings; tiles place one by one, each easing
		// onto its cells (slightly larger and above, settling into place), until the floorplan is complete.
		6: () => ({ draw(g, W, H, t) {
			const P = 10, lt = t % P, m = W * .1, x0 = m, x1 = W - m, y0 = H * .12, y1 = H * .88, C = 4, R = 3, cw = (x1 - x0) / C, ch = (y1 - y0) / R, out = 1 - win(lt, 8.8, 9.8);
			for (let i = 0; i <= C; i++) g.vline(x0 + i * cw, y0, y1, LINE); for (let j = 0; j <= R; j++) g.hline(x0, x1, y0 + j * ch, LINE);
			for (let i = 0; i <= C; i++) for (let j = 0; j <= R; j++) g.dot(x0 + i * cw, y0 + j * ch, 3, NODE);
			const tiles = [[0, 0, 1, 1], [1, 0, 2, 1], [3, 0, 1, 2], [0, 1, 1, 2], [1, 1, 2, 1], [1, 2, 2, 1], [3, 2, 1, 1]], r = seeded(5);
			tiles.forEach(([c, rw, sw, sh], i) => {
				const k = win(lt, .5 + i * .75, 1.3 + i * .75) * out; if (k <= 0) return;
				const ins = 4, x = x0 + c * cw + ins, y = y0 + rw * ch + ins, w = sw * cw - ins * 2, h = sh * ch - ins * 2;
				g.ctx.save(); g.ctx.translate(x + w / 2, y + h / 2 - (1 - k) * 8); g.ctx.scale(1 + (1 - k) * .05, 1 + (1 - k) * .05); g.ctx.translate(-(x + w / 2), -(y + h / 2));
				g.die(x, y, w, h, 6, 'rgba(255,255,255,.045)', DOTTED, true, k);
				for (let q = 0; q < 3; q++) g.dot(x + w * (.25 + q * .25), y + h * .5, 1.5, rgba(BLUE, .8), k * (.5 + r() * .5));
				g.ctx.restore();
			});
		} }),
		// 7 Multi Chiplet Network: four dies with a protocol-level ring running around them; packets keep circling while one die
		// backs up (dense dots, a brief warning on its border) and then drains. The congestion never reaches the ring.
		7: () => { const pk = Array.from({ length: 5 }, (_, i) => ({ s: i * 97, v: 55 + (i % 3) * 9, L: 18 + (i % 2) * 10 })), r = seeded(29), order = Array.from({ length: 20 }, () => r()); return { draw(g, W, H, t, dt) {
			const m = W * .1, x0 = m, x1 = W - m, y0 = H * .12, y1 = H * .88, ring = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], total = 2 * (x1 - x0 + y1 - y0);
			const in0 = W * .06, gap = W * .035, dw = (x1 - x0 - 2 * in0 - gap) / 2, dh = (y1 - y0 - 2 * in0 - gap) / 2, lt = t % 9, cong = win(lt, 1.4, 3.6) * (1 - win(lt, 5.4, 7.6));
			for (let i = 0; i < 4; i++) g.seg(ring[i], ring[i + 1], LINE);
			[[x0, y0], [W / 2, y0], [x1, y0], [x1, H / 2], [x1, y1], [W / 2, y1], [x0, y1], [x0, H / 2]].forEach((p) => g.dot(p[0], p[1], 3, NODE));
			for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
				const x = x0 + in0 + i * (dw + gap), y = y0 + in0 + j * (dh + gap), hot = i === 1 && j === 0 ? cong : 0, warn = Math.max(0, (hot - .8) / .2);
				g.die(x, y, dw, dh, 6, FILL, DOTTED); if (warn > 0) g.die(x, y, dw, dh, 6, null, rgba(ORANGE, 1), true, warn * .9);
				for (let q = 0; q < 20; q++) { const k = order[q], lit = k < .15 + .85 * hot; g.dot(x + dw * (.18 + (q % 5) * .16), y + dh * (.25 + Math.floor(q / 5) * .17), 1.5, lit ? rgba(WHITE, .25 + .65 * hot) : rgba(WHITE, .08)); }
			}
			pk.forEach((p) => { p.s = (p.s + p.v * dt) % total; g.streak(ring, p.s, Math.min(p.L, p.s), .8); });
		} }; },
		// 8 Multi Chiplet Cache Coherency: a directory in the centre breathes; on each pulse a dot runs out along orthogonal routes
		// to six cached copies, and each copy lights white as it syncs. One copy at a time goes stale until the next pulse.
		8: () => ({ draw(g, W, H, t) {
			const cx = W / 2, cy = H / 2, per = 2.8, ph = (t % per) / per, cyc = Math.floor(t / per), copies = [[.17, .2], [.5, .2], [.83, .2], [.17, .8], [.5, .8], [.83, .8]].map(([a, b]) => [W * a, H * b]), S = W * .07;
			copies.forEach((c) => { const path = c[0] === cx ? [[cx, cy], c] : [[cx, cy], [c[0], cy], c]; for (let i = 1; i < path.length; i++) g.seg(path[i - 1], path[i], LINE); if (c[0] !== cx) g.dot(c[0], cy, 2.5, NODE); });
			copies.forEach((c, i) => {
				const path = c[0] === cx ? [[cx, cy], c] : [[cx, cy], [c[0], cy], c], len = Math.abs(c[0] - cx) + Math.abs(c[1] - cy), u = ph / .5;
				g.die(c[0] - S / 2, c[1] - S / 2, S, S, 4, FILL, DOTTED);
				const stale = (cyc % 6) === i ? 1 - win(ph, .5, .6) : 0, flash = ph > .5 ? Math.exp(-(ph - .5) * 7) : 0;
				g.dot(c[0], c[1], 3, stale ? rgba(WHITE, .18) : rgba(mixc(BLUE, WHITE, flash), .55 + .45 * flash));
				if (u < 1) { const d = u * len, p = d < Math.abs(c[0] - cx) ? [cx + Math.sign(c[0] - cx) * d, cy] : [c[0], cy + Math.sign(c[1] - cy) * (d - Math.abs(c[0] - cx))]; g.dot(p[0], p[1], 2.5, rgba(mixc(BLUE, WHITE, u), .95)); }
			});
			const b = .5 - .5 * Math.cos(ph * 2 * Math.PI); g.dot(cx, cy, 6 + 3 * b, rgba(WHITE, .55 + .45 * b)); g.die(cx - 9, cy - 9, 18, 18, 3, null, rgba(WHITE, .3 + .3 * b));
		} }),
		// 9 Unified Design Platform: three stacked layers (cache / memory / IO) each carrying a band staircase; the layers start
		// out of step and co-optimise into one aligned staircase, linked by hairlines when they agree, then relax and repeat.
		9: () => ({ draw(g, W, H, t) {
			const P = 9, lt = t % P, m = W * .1, x0 = m, x1 = W - m, top = H * .1, gh = H * .8, gapY = H * .05, lh = (gh - 2 * gapY) / 3, N = 5, cw = (x1 - x0) / N;
			const al = win(lt, 1.4, 3.4) * (1 - win(lt, 7, 8.2)), shift = [0, -.24, .22];
			for (let l = 0; l < 3; l++) {
				const y = top + l * (lh + gapY); g.die(x0 - 10, y, x1 - x0 + 20, lh, 6, FILL, DOTTED);
				for (let i = 0; i < N; i++) { const w = cw * .66; g.band(x0 + i * cw + (cw - w) / 2, y + 4, w, lh - 8, .5 + i * .1 + shift[l] * (1 - al), .92 + .08 * Math.sin(t * 2 * Math.PI / 7 + i)); }
				if (l < 2) for (let i = 0; i < N; i++) g.vline(x0 + i * cw + cw / 2, y + lh, y + lh + gapY, rgba(BLUE, .8), al);
			}
		} }),
	};
	$$('.c-mini').forEach((box) => {
		const n = +((box.className.match(/c-mini-(\d)/) || [])[1]); const make = minis[n]; if (!make) return;
		field(box, 'baya-mini', make(), [0, 6.2, 1.6, .6, 5, 6.4, 4, 2.9, 1.2, 5][n]);
	});

	// ================= 3. Unified Fabric sticky diagram =================
	// One floorplan (4×3 dies, channels, routers) that redraws per step; the step comes from the quarter of .c-sticky's scroll
	// distance the pin is in. Steps cross-fade (1 s, ease out), never a hard cut.
	$$('.c-sticky').forEach((sticky) => {
		const pin = sticky.querySelector('.c-sticky-pin') || sticky, items = $$('.c-index-item', sticky), box = sticky.querySelector('.c-diagram'), label = sticky.querySelector('.c-diagram-label');
		if (!box) return;
		const mixes = [1, 0, 0, 0]; let from = [...mixes], to = [...mixes], t0 = -9, step = 0, now = 0;
		const r = seeded(41), rr = seeded(43);
		// Packets for step 0 (QoS/RAS): straight runs along channel rows/columns; row 1 is the priority lane.
		const qos = Array.from({ length: 22 }, (_, i) => ({ hor: i % 3 !== 2, lane: 1 + (i % 3 === 2 ? i % 2 : (i >> 1) % 2 + (i % 5 === 0 ? 1 : 0)), dir: i % 4 < 2 ? 1 : -1, s: r() * 600, v: 70 + r() * 60, L: 30 + r() * 40, a: .3 + r() * .25 }));
		qos.forEach((p) => { p.lane = p.hor ? 1 + (p.lane % 3) : 1 + (p.lane % 3); if (p.hor && p.lane === 1) { p.a = .95; p.v *= 2.2; p.L = 96; } else p.L += 16; });
		// Walkers for step 1 (topologies) on the interior routers of the grown 6×4 grid (i 1..5, j 1..3).
		const T = []; for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) { if (i < 5) T.push([[i, j], [i + 1, j]]); if (j < 3) T.push([[i, j], [i, j + 1]]); }
		const topo = [() => true, ([a, b]) => (a[1] === b[1] && (a[1] === 1 || a[1] === 3)) || (a[0] === b[0] && (a[0] === 1 || a[0] === 5)), ([a, b]) => (a[1] === 2 && b[1] === 2) || a[0] === b[0]];
		const walkers = Array.from({ length: 7 }, () => ({ l: -1, s: 0, dir: 1 }));
		// Step 2 (deadlock) and step 3 (common transport) state.
		const cyc = { s: [0, 0, 0, 0], exit: null, last: 0 }, clean = Array.from({ length: 12 }, (_, i) => ({ hor: i % 2 === 0, lane: 1 + (i % 3), dir: i % 4 < 2 ? 1 : -1, s: rr() * 500, v: 60 + rr() * 50, L: 48 + rr() * 32 }));
		const lanes = { dots: Array.from({ length: 7 }, (_, i) => i / 7), streaks: [0, .33, .66], bands: [.1, .6] };
		const scene = {
			draw(g, W, H, t, dt) {
				now = t; const k = eo((t - t0) / 1);
				for (let i = 0; i < 4; i++) mixes[i] = lerp(from[i], to[i], k);
				const [m0, m1, m2, m3] = mixes, mg = W * .06, mt = m3 * win(t % 9, 2.2, 3.6) * (1 - win(t % 9, 7.3, 8.5));
				const C = 4 + 2 * m1, R = 3 + m1, iw = W - 2 * mg, ih = H - 2 * mg, cw = iw / C, chh = ih / R, gap = W * .032 * (1 - .6 * mt);
				const X = (i) => mg + i * cw, Y = (j) => mg + j * chh, nC = Math.ceil(C - .001), nR = Math.ceil(R - .001);
				// Base floorplan: dies, channel hairlines, solid router squares at every crossing.
				for (let i = 0; i < nC; i++) for (let j = 0; j < nR; j++) g.die(X(i) + gap / 2, Y(j) + gap / 2, cw - gap, chh - gap, 6, FILL, DOTTED, true, i < 4 && j < 3 ? 1 : m1);
				for (let i = 0; i <= nC; i++) g.vline(X(i), mg, H - mg, LINE); for (let j = 0; j <= nR; j++) g.hline(mg, W - mg, Y(j), LINE);
				for (let i = 0; i <= nC; i++) for (let j = 0; j <= nR; j++) g.dot(X(i), Y(j), 3, NODE, i <= 4 && j <= 3 ? 1 : m1);
				const run = (p, len) => (p.s = (p.s + p.v * dt) % (len + 80));
				// Step 0: QoS and RAS. Many streaks; the priority lane is bright and fast, the rest yield; a fault on one link is
				// marked (orange, the warning) and the traffic on that row detours around it.
				if (m0 > .01) {
					const lt = t % 8, fault = win(lt, 2.4, 2.8) * (1 - win(lt, 5.6, 6.2)), fi = 2, fj = 2;
					qos.forEach((p) => {
						let pts; if (p.hor) { pts = [[X(0), Y(p.lane)], [X(4), Y(p.lane)]]; if (p.lane === fj && fault > .5) pts = [[X(0), Y(fj)], [X(fi), Y(fj)], [X(fi), Y(3)], [X(fi + 1), Y(3)], [X(fi + 1), Y(fj)], [X(4), Y(fj)]]; }
						else pts = [[X(p.lane), Y(0)], [X(p.lane), Y(3)]];
						if (p.dir < 0) pts = pts.slice().reverse();
						const len = pts.reduce((s, q, i) => i ? s + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0, 0); run(p, len);
						if (p.hor && p.lane === fj && fault > .5 && fault < 1 && p.s > (p.dir > 0 ? X(fi) - mg : X(4) - X(fi + 1)) && p.s < (p.dir > 0 ? X(fi + 1) - mg : X(4) - X(fi))) p.s = 0; // dropped on the faulty link
						g.streak(pts, p.s, p.L, p.a * m0, p.lane === 1 && p.hor ? 1.5 : 1.25);
					});
					if (fault > 0) { g.dotline([X(fi), Y(fj)], [X(fi + 1), Y(fj)], rgba(ORANGE, 1), fault * m0); g.dot(X(fi), Y(fj), 3.5, rgba(ORANGE, 1), fault * m0); g.dot(X(fi + 1), Y(fj), 3.5, rgba(ORANGE, 1), fault * m0); }
				}
				// Step 1: topologies. The link set between routers rewires mesh → ring → tree while the floorplan grows to 6×4.
				if (m1 > .01) {
					const ki = Math.floor(t / 3.4) % 3, ph = win(t % 3.4, 0, 1.1), on = T.map((l) => topo[ki](l) ? 1 : 0), was = T.map((l) => topo[(ki + 2) % 3](l) ? 1 : 0), al = on.map((v, i) => lerp(was[i], v, ph));
					const P = ([i, j]) => [X(i), Y(j)];
					T.forEach((l, i) => al[i] > .01 && g.seg(P(l[0]), P(l[1]), rgba(BLUE, .85), al[i] * m1));
					for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) { const lit = Math.max(...T.map((l, n) => (l[0][0] === i && l[0][1] === j) || (l[1][0] === i && l[1][1] === j) ? al[n] : 0)); g.dot(X(i), Y(j), 3.5, rgba(BLUE, 1), lit * m1); }
					walkers.forEach((w) => {
						if (w.l < 0 || al[w.l] < .5) { const act = T.map((_, i) => i).filter((i) => on[i]); w.l = act[Math.floor(r() * act.length)]; w.s = 0; w.dir = r() < .5 ? 1 : -1; }
						const a = P(T[w.l][0]), b = P(T[w.l][1]), len = Math.hypot(b[0] - a[0], b[1] - a[1]); w.s += 90 * dt;
						if (w.s > len + 36) { const end = w.dir > 0 ? T[w.l][1] : T[w.l][0]; const next = T.map((l, i) => ({ l, i })).filter(({ l, i }) => on[i] && i !== w.l && ((l[0][0] === end[0] && l[0][1] === end[1]) || (l[1][0] === end[0] && l[1][1] === end[1])));
							if (!next.length) { w.l = -1; return; } const n = next[Math.floor(r() * next.length)]; w.l = n.i; w.s = 0; w.dir = n.l[0][0] === end[0] && n.l[0][1] === end[1] ? 1 : -1; }
						g.streak(w.dir > 0 ? [a, b] : [b, a], w.s, 30, .85 * al[w.l] * m1);
					});
				}
				// Step 2: correct by construction. Four packets circle the channels around one die and wait on each other until the
				// cycle stalls (orange); the cycle is broken, each packet exits straight, and clean dimension-ordered flow takes over.
				if (m2 > .01) {
					const P = 9, lt = t % P; if (lt < cyc.last) { cyc.s.fill(0); cyc.exit = null; } cyc.last = lt;
					const ring = [[X(1), Y(1)], [X(2), Y(1)], [X(2), Y(2)], [X(1), Y(2)], [X(1), Y(1)]], total = 2 * (cw + chh);
					const stall = win(lt, .5, 2.8), warn = win(lt, 2.6, 3.2) * (1 - win(lt, 4.2, 5)), brk = win(lt, 3.9, 4.6), flow = win(lt, 4.8, 5.8) * (1 - win(lt, 8, 8.9));
					for (let i = 0; i < 4; i++) { g.seg(ring[i], ring[i + 1], rgba(BLUE, .5), (1 - brk) * m2 * (1 - warn)); if (warn > 0) g.seg(ring[i], ring[i + 1], rgba(ORANGE, 1), warn * m2 * (i === 3 ? 1 - brk : 1)); }
					if (brk < 1) {
						const speed = 60 * (1 - stall), L = lerp(64, 22, stall), a = (1 - brk) * m2;
						cyc.s.forEach((v, i) => { cyc.s[i] = (v + speed * dt) % total; const u = ([0, cw, cw + chh, 2 * cw + chh][i] + total * .4 + cyc.s[i]) % total;
							g.streak(ring, u, Math.min(L, u), .9 * a, 1.5); const hp = pt(ring, u); if (warn > 0) g.dot(hp[0], hp[1], 3, rgba(ORANGE, 1), warn * a);
							for (let q = 1; q <= Math.round(5 * stall); q++) { const dp = pt(ring, Math.max(0, u - L - q * 7)); g.dot(dp[0], dp[1], 2, warn > 0 ? rgba(ORANGE, .8) : rgba(WHITE, .7), a); } });
					}
					if (brk > 0 && brk < 1) { // the broken turn: the bottom-left corner router no longer turns up; packets leave straight
						g.dotline([X(1), Y(2)], [X(1), Y(1)], rgba(WHITE, .5), brk * m2);
						[[X(1), Y(2)], [X(0), Y(2)]].forEach((p, i, arr) => i && g.seg(arr[i - 1], p, rgba(BLUE, .8), brk * m2));
					}
					if (flow > 0) clean.forEach((p) => { let pts = p.hor ? [[X(0), Y(p.lane)], [X(4), Y(p.lane)]] : [[X(p.lane), Y(0)], [X(p.lane), Y(3)]]; if (p.dir < 0) pts = pts.slice().reverse(); run(p, p.hor ? iw : ih); g.streak(pts, p.s, p.L, .6 * flow * m2); });
				}
				// Step 3: common transport. Dots, streaks and bands each have their own channel, then merge onto one shared transport
				// channel; the channels (the gap between dies) shrink as they do.
				if (m3 > .01) {
					const yD = lerp(Y(1), Y(2), mt), yS = Y(2), yB = lerp(Y(3), Y(2), mt), x0 = X(0), x1 = X(4), L = x1 - x0;
					g.hline(x0, x1, yS, rgba(BLUE, .6), mt * m3);
					lanes.dots.forEach((o) => { const u = (o + t * .035) % 1; g.dot(x0 + u * L, yD + (mt > .5 ? -3 : 0), 2, rgba(WHITE, .7 * m3)); });
					lanes.streaks.forEach((o) => { const s = ((o + t * .3) % 1.15) * L; g.streak([[x0, yS], [x1, yS]], s, 44, .85 * m3); });
					lanes.bands.forEach((o) => { const u = (o + t * .13) % 1.2, x = x0 + u * L; if (x - 70 < x1) { g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(x0, 0, L, H); g.ctx.clip(); g.hband(x, yB + (mt > .5 ? 4 : 0), 70, lerp(5, 3, mt), m3); g.ctx.restore(); } });
				}
				function pt(pts, u) { for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (u <= l) return [lerp(pts[i - 1][0], pts[i][0], u / l), lerp(pts[i - 1][1], pts[i][1], u / l)]; u -= l; } return pts[pts.length - 1]; }
			},
		};
		const f = field(box, 'baya-diagram', scene, 3.1);
		const setStep = (s) => {
			if (s === step) return; step = s; from = [...mixes]; to = mixes.map((_, i) => (i === s ? 1 : 0)); t0 = reduced ? -9 : now;
			items.forEach((it, i) => it.classList.toggle('is-active', i === s));
			if (label && items[s]) { label.classList.add('is-swap'); setTimeout(() => { label.textContent = items[s].textContent.trim(); label.classList.remove('is-swap'); }, reduced ? 0 : 220); }
			if (reduced) f.redraw();
		};
		const topOf = () => parseFloat(getComputedStyle(pin).top) || 0;
		const travel = () => Math.max(1, sticky.offsetHeight - pin.offsetHeight);
		const onScroll = () => { const p = clamp((topOf() - sticky.getBoundingClientRect().top) / travel(), 0, 1); setStep(Math.min(3, Math.floor(p * 4))); };
		items.forEach((it, i) => it.addEventListener('click', () => {
			const y = scrollY + sticky.getBoundingClientRect().top - topOf() + ((i + .5) / 4) * travel();
			if (window.bayaMotion?.lenis) window.bayaMotion.lenis.scrollTo(y); else scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
		}));
		items.forEach((it, i) => it.classList.toggle('is-active', i === 0)); if (label && items[0]) label.textContent = items[0].textContent.trim();
		addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
	});
})();
