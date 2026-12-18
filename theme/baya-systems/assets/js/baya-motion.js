/* Baya Systems 4.0: motion layer. Animates the c- hook classes from the Elementor build (docs/Design Tokens.md).
 * GSAP + ScrollTrigger + SplitText and Lenis (assets/js/vendor). Uplift 24 Nov 2026 (audit A12, A13, B5, B6, B11): the
 * Framer reveal family, one per element type, replaying as Framer does:
 *   blocks       opacity 0, y 28 → 0, 0.9s, ease cubic-bezier(.16,1,.3,1), when 25% in view; grid cells y 24, 0.08s apart
 *   H1           word by word: opacity 0, y 18, blur 8px → clear, 1.0s, 0.05s per word, after 0.25s
 *   statements   word by word: opacity 0, y 10, blur 8px, 0.9s, 0.04s per word
 *   hero exit    the hero copy goes to opacity 0, y −80, scale .97 as the hero scrolls away
 * Replay: a block resets when it drops back below the fold (scrolling up) and plays again on the way down.
 * With reduced motion on, nothing is smoothed, scrubbed or pinned and every element stays in its final state. */
(() => {
	const { gsap, ScrollTrigger, SplitText, Lenis } = window;
	if (!gsap || !ScrollTrigger || !Lenis) return;
	gsap.registerPlugin(ScrollTrigger, SplitText);

	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	document.documentElement.classList.add(reduced ? 'baya-motion-reduced' : 'baya-motion');

	const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

	if (reduced) return;

	// Framer's ease, exactly: cubic-bezier(0.16, 1, 0.3, 1), solved for x → y.
	const bezier = (x1, y1, x2, y2) => {
		const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
		const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t, dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
		return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 6; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; } return Y(Math.min(1, Math.max(0, t))); };
	};
	const EASE = bezier(0.16, 1, 0.3, 1);

	// A12: smooth scroll exactly as Framer's site code, on GSAP's ticker so ScrollTrigger and Lenis share one clock.
	const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
	lenis.on('scroll', ScrollTrigger.update);
	gsap.ticker.add((t) => lenis.raf(t * 1000));
	gsap.ticker.lagSmoothing(0);
	// In-page anchors glide: 1.2s, 1 − (1 − x)^4, 80px above the target (the header).
	document.addEventListener('click', (e) => {
		const a = e.target.closest && e.target.closest('a[href*="#"]');
		if (!a || e.defaultPrevented) return;
		const url = new URL(a.href, location.href);
		if (url.pathname !== location.pathname || !url.hash) return;
		const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
		if (!el) return;
		e.preventDefault();
		lenis.scrollTo(el, { offset: -80, duration: 1.2, easing: (x) => 1 - Math.pow(1 - x, 4) });
		history.replaceState(null, '', url.hash);
	}, true);
	addEventListener('load', () => ScrollTrigger.refresh());

	// The mobile menu locks the page while open (baya-chrome.js toggles .baya-menu-open on <html>).
	new MutationObserver(() => (document.documentElement.classList.contains('baya-menu-open') ? lenis.stop() : lenis.start()))
		.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

	// ---------- word reveals (H1 and statements) ----------
	const words = (el, from, opts) => {
		const split = SplitText.create(el, { type: 'words' });
		gsap.set(split.words, { willChange: 'transform, opacity, filter' });
		return { split, play: () => gsap.fromTo(split.words, from, { opacity: 1, y: 0, ease: EASE, overwrite: true, clearProps: 'willChange', ...opts }) };
	};

	// ---------- Home hero: pinned (sticky) while the logo strip slides over it; the video sinks back and dims ----------
	const hero = document.querySelector('.c-hero');
	if (hero) {
		const stage = hero.querySelector('.c-stage') || hero;
		const copy = hero.querySelector('.c-home-bottom, .b-container');
		const title = hero.querySelector('.c-hero-title');
		const card = hero.querySelector('.c-watch, .b-play-card');
		const enter = gsap.timeline({ defaults: { ease: EASE } });
		enter.from(hero.querySelector('.c-hero-eyebrow'), { opacity: 0, y: 24, duration: 0.9 }, 0.15);
		if (title) { const w = words(title, { opacity: 0, y: 18 }, { duration: 1, stagger: 0.05 }); gsap.set(w.split.words, { opacity: 0 }); enter.add(w.play(), 0.25); }
		enter.from(hero.querySelectorAll('.c-hero-buttons'), { opacity: 0, y: 28, duration: 0.9 }, 0.7);
		if (card) enter.from(card, { opacity: 0, y: 32, duration: 0.9 }, 1.0);
		gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } })
			.to(stage, { scale: 0.94, borderRadius: 14, opacity: 0.4, ease: 'none' }, 0)
			.to(copy, { y: -80, scale: 0.97, opacity: 0, ease: 'none' }, 0);
	}

	// ---------- Inner heroes (B9): words rise and un-blur, the eyebrow, Lead, buttons and visual follow; the copy leaves
	// (opacity 0, y −80, scale .97) as the hero scrolls away ----------
	$$('.c-hero-panel').forEach((panel) => {
		const h1 = panel.querySelector('h1');
		const tl = gsap.timeline({ defaults: { ease: EASE } });
		tl.from(panel.querySelector('.c-hero-tag'), { opacity: 0, y: 24, duration: 0.9 }, 0.15);
		if (h1) { const w = words(h1, { opacity: 0, y: 18 }, { duration: 1, stagger: 0.05 }); gsap.set(w.split.words, { opacity: 0 }); tl.add(w.play(), 0.25); }
		tl.from(panel.querySelectorAll('.c-hero-lede, .c-hero-buttons'), { opacity: 0, y: 28, duration: 0.9, stagger: 0.08 }, 0.6);
		const vis = panel.querySelector('.c-hero-visual');
		if (vis) tl.from(vis, { opacity: 0, y: 32, duration: 0.9 }, 1.0);
		const chips = $$('.c-chip-cell > *', panel);
		if (chips.length) tl.from(chips, { opacity: 0, y: 24, duration: 0.9, stagger: 0.08 }, 1.0);
		const row = panel.querySelector('.c-hero-row');
		gsap.to(panel.querySelector('.c-hero-copy'), { y: -80, scale: 0.97, opacity: 0, ease: 'none', transformOrigin: '0% 100%',
			scrollTrigger: { trigger: row, start: 'top top', end: 'bottom top', scrub: true } });
	});

	// Partner marquee: one endless loop, always moving the same way. The logo set is cloned until the track is more than
	// one set wider than its window, then it slides exactly one set's width (measured from the first clone) and wraps, so
	// the restart is invisible: no seam, no jump back. Steady 80 px a second on every screen, hover or not.
	document.querySelectorAll('.c-marquee-track').forEach((track) => {
		const items = [...track.children];
		const clone = () => items.forEach((el) => {
			const c = el.cloneNode(true);
			c.setAttribute('aria-hidden', 'true');
			c.querySelectorAll('img').forEach((i) => { i.alt = ''; });
			if (c.tagName === 'IMG') c.alt = '';
			track.append(c);
		});
		clone();
		const setWidth = () => track.children[items.length].offsetLeft - items[0].offsetLeft;
		const fill = () => { while (track.scrollWidth < setWidth() + (track.parentElement.clientWidth || innerWidth) && track.children.length < items.length * 8) clone(); };
		fill();
		const loop = gsap.to(track, { x: () => -setWidth(), duration: () => setWidth() / 80, ease: 'none', repeat: -1, invalidateOnRefresh: true,
			modifiers: { x: gsap.utils.unitize((x) => parseFloat(x) % setWidth()) } });
		window.addEventListener('resize', () => { fill(); loop.invalidate(); });
	});


	// ---------- Reveal engine (batch C1/C2, 25 Nov): IntersectionObserver instead of ScrollTrigger positions, so a reveal
	// can never be stranded by a layout shift (lazy images, pins measured late, fonts). An element plays when its top passes
	// 82% of the viewport (Framer's "25% in view") and resets only once it is wholly below the viewport again, so scrolling
	// back up a little never blanks what is on screen. Without IO or JS nothing is ever hidden. ----------
	const inView = (els, onIn, onOut, margin = '0px 0px -18% 0px') => {
		const below = new Set();
		const io = new IntersectionObserver((es) => {
			const ins = es.filter((e) => e.isIntersecting && below.has(e.target)).map((e) => e.target);
			ins.forEach((el) => below.delete(el));
			if (ins.length) onIn(ins);
		}, { rootMargin: margin });
		const reset = new IntersectionObserver((es) => es.forEach((e) => {
			if (!e.isIntersecting && e.boundingClientRect.top >= (e.rootBounds ? e.rootBounds.bottom : innerHeight) && !below.has(e.target)) { below.add(e.target); onOut && onOut(e.target); }
		}));
		els.forEach((el) => { below.add(el); io.observe(el); if (onOut) reset.observe(el); });
	};

	// ---------- Statements: words blur in as the statement arrives (replays) ----------
	const wordEls = $$('.c-words').filter((el) => !el.closest('.c-story, .c-hero, .c-hero-panel'));
	const wordSets = new Map();
	wordEls.forEach((el) => { const w = words(el, { opacity: 0, y: 10 }, { duration: 0.9, stagger: 0.04 }); gsap.set(w.split.words, { opacity: 0, y: 10 }); wordSets.set(el, w); });
	inView(wordEls, (els) => els.forEach((el) => wordSets.get(el).play()),
		(el) => gsap.set(wordSets.get(el).split.words, { opacity: 0, y: 10, overwrite: true }), '0px 0px -20% 0px');

	// ---------- Blocks: every part arrives (opacity 0, y 28 → 0, 0.9s, Framer's ease), grid cells 24px, 0.08s apart ----------
	const sel = '.c-reveal, .c-head-l, .c-head-r > h2, .c-bento-cell, .c-chip-cell, .c-btable-row, .c-btable-head, .c-faq-item, .c-list-row, .c-step-tab, .c-person, .c-cap, .c-case > *, .c-grid .b-head > p, .c-grid .b-head h2, .c-grid .b-lede, .c-grid :is(.b-cell, .b-cell-light)';
	const pool = $$(sel).filter((el) => !el.closest('.c-story, .c-stack, .c-hero-panel, .c-hero, .c-form-up .b-card-white, .c-sreveal, .c-carousel-stage'));
	// a bento / chip / case cell sits in a 1px-gap hairline grid: hiding the cell would show the hairline fill as a grey
	// slab, so its content arrives instead
	for (let i = pool.length - 1; i >= 0; i--) if (pool[i].matches('.c-bento-cell, .c-chip-cell, .c-case > *')) pool.splice(i, 1, ...pool[i].children);
	const inPool = new Set(pool);
	const blocks = pool.filter((el) => { if (el.matches('.c-words')) return false; for (let p = el.parentElement; p; p = p.parentElement) if (inPool.has(p)) return false; return true; });
	const cell = (el) => el.matches('.c-btable-row, .c-faq-item, .c-list-row, .c-step-tab, .c-cap') || !!(el.parentElement && el.parentElement.matches('.c-bento-cell, .c-chip-cell'));
	const hide = (el) => gsap.set(el, { opacity: 0, y: cell(el) ? 24 : 28, overwrite: true });
	blocks.forEach(hide);
	inView(blocks, (els) => {
		const r = (el) => el.getBoundingClientRect();
		els.sort((a, b) => r(a).top - r(b).top || r(a).left - r(b).left);
		gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: EASE, stagger: 0.08, overwrite: true });
	}, hide);
	// last guard: anything still hidden that already sits above the reveal line after load is shown
	addEventListener('load', () => setTimeout(() => blocks.forEach((el) => {
		if (+gsap.getProperty(el, 'opacity') < 0.01 && el.getBoundingClientRect().top < innerHeight * 0.82) gsap.to(el, { opacity: 1, y: 0, duration: 0.6, ease: EASE });
	}), 1500));
	// lazy images and late fonts change the page height: re-measure the pins (debounced)
	let lastH = document.documentElement.scrollHeight, rh = 0;
	new ResizeObserver(() => { const h = document.documentElement.scrollHeight; if (Math.abs(h - lastH) < 4) return; lastH = h; clearTimeout(rh); rh = setTimeout(() => ScrollTrigger.refresh(), 300); }).observe(document.body);
	$$('.c-img-reveal').filter((f) => !f.closest('.c-hero-panel')).forEach((frame) => {
		const img = frame.querySelector('img');
		gsap.timeline({ scrollTrigger: { trigger: frame, start: 'top 85%', once: true } })
			.fromTo(frame, { clipPath: 'inset(8% 8% 8% 8% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.2, ease: EASE }, 0)
			.fromTo(img, { scale: 1.1 }, { scale: 1, duration: 1.4, ease: EASE, clearProps: 'transform' }, 0);
	});

	// ---------- KPIs count up once (tabular figures; the unit and any prefix stay) ----------
	$$('.c-count').filter((el) => !el.closest('.c-form-up')).forEach((el) => {
		const m = el.textContent.match(/^(\D*?)(\d+(?:[.,]\d+)?)(.*)$/s);
		if (!m) return;
		const end = parseFloat(m[2].replace(',', '.')), dec = (m[2].split(/[.,]/)[1] || '').length;
		const show = (v) => { el.textContent = m[1] + v.toFixed(dec) + m[3]; };
		show(0);
		inView([el], () => { const o = { v: 0 }; gsap.to(o, { v: end, duration: 1.6, ease: EASE, onUpdate: () => show(o.v) }); }, null, '0px 0px -15% 0px');
	});

	// ---------- 3D film behind a story stage, played by the scroll: frames load as you approach and draw onto a canvas ----------
	const sequence = (stage, dir, count) => {
		const cv = document.createElement('canvas');
		cv.className = 'baya-seq'; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv);
		const ctx = cv.getContext('2d');
		const set = matchMedia('(max-width: 767px)').matches ? 'm' : 'd';
		const frames = new Array(count); let want = 0, started = false;
		const draw = () => {
			let i = want; while (i > 0 && !(frames[i] && frames[i].complete && frames[i].naturalWidth)) i--;
			const img = frames[i]; if (!img || !img.complete || !img.naturalWidth) return;
			const d = Math.min(devicePixelRatio, 1.5), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
			if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
			const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k;
			ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
		};
		const load = () => {
			if (started) return; started = true; let next = 0;
			const pump = () => {
				if (next >= count) return; const i = next++, im = new Image();
				im.decoding = 'async'; im.src = `${dir}/${set}/${String(i + 1).padStart(4, '0')}.webp`; frames[i] = im;
				im.onload = () => { if (i <= want) draw(); pump(); }; im.onerror = pump;
			};
			for (let n = 0; n < 4; n++) pump();
		};
		ScrollTrigger.create({ trigger: stage, start: 'top bottom+=100%', once: true, onEnter: load });
		addEventListener('resize', draw);
		return { set: (p) => { want = Math.round(p * (count - 1)); draw(); } };
	};

	// Each pin adds scroll length to everything below it, so pins are measured top to bottom: a pin higher on the page gets a
	// higher refreshPriority (ScrollTrigger refreshes higher priorities first).
	const pins = $$('.c-story, .c-pin, .c-stepper');
	const prio = (el) => pins.length - pins.indexOf(el);
	// ---------- Story stages (home): the screen holds and the lines arrive one at a time ----------
	$$('.c-story').forEach((stage) => {
		const lines = $$('.c-story-line', stage);
		if (!lines.length) return;
		gsap.set(lines, { xPercent: -50, yPercent: -50, opacity: 0, y: 48 });
		const seq = stage.matches('.c-seq-rack') && window.bayaMedia ? sequence(stage, window.bayaMedia.rack, 108) : null;
		const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: `+=${lines.length * 75}%`, pin: true, pinSpacing: true, scrub: 0.6, refreshPriority: prio(stage),
			onUpdate: (st) => seq && seq.set(st.progress) } });
		seq && seq.set(0);
		const bg = stage.querySelector('.c-story-bg');
		if (bg) tl.fromTo(bg, { scale: 1.2, yPercent: 5 }, { scale: 1, yPercent: 0, ease: 'none', duration: lines.length * 2 + 1 }, 0);
		lines.forEach((line, i) => {
			const at = i * 2, last = i === lines.length - 1;
			tl.to(line, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, at);
			if (last && line.matches('.c-words')) {
				const ws = SplitText.create(line, { type: 'words' }).words;
				tl.fromTo(ws, { opacity: 0.16 }, { opacity: 1, stagger: 0.12, duration: 0.3, ease: 'none' }, at + 0.6);
			}
			if (!last) tl.to(line, { opacity: 0, y: -48, duration: 0.7, ease: 'power2.in' }, at + 1.3);
		});
		tl.to({}, { duration: 1 });
	});

	// ---------- 02 What we found: pinned; each challenge takes its turn while the lattice packs with data, then stalls ----------
	// The box fills with an ordered dot lattice that never stops: a few bright dots run along each row (fast data); as the
	// scroll moves on, more rows fill and slow down, and at the end the packed lattice stalls (orange, warnings only).
	const lattice = (box) => {
		if (!box) return null;
		const cv = document.createElement('canvas'); box.prepend(cv);
		const ctx = cv.getContext('2d'); let p = 0, w = 0, h = 0, d = 1, cols = 0, rows = 0, step = 28, on = false, raf = 0, t0 = 0;
		const hash = (i) => ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1; // ordered, repeatable
		const size = () => {
			const r = box.getBoundingClientRect(); d = Math.min(devicePixelRatio, 2); w = r.width; h = r.height;
			cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0);
			step = w < 768 ? 22 : 28; cols = Math.floor(w / step); rows = Math.floor(h / step);
		};
		const draw = (now = 0) => {
			const t = (now - t0) / 1000;
			ctx.clearRect(0, 0, w, h);
			const ox = (w - (cols - 1) * step) / 2, oy = (h - (rows - 1) * step) / 2, s = 2;
			for (let j = 0; j < rows; j++) {
				const k = hash(j + 1), dense = k < 0.15 + p * 0.85;            // more rows carry data as the story moves on
				const speed = dense ? (1 - p * 0.8) * (6 + 6 * k) : 0;         // cells per second: fast early, slowing late
				const head = (t * speed + k * cols) % (cols + 8);
				for (let i = 0; i < cols; i++) {
					const x = ox + i * step, y = oy + j * step, n = hash(j * 131 + i);
					const stalled = p > 0.75 && dense && n < (p - 0.75) * 2.4;
					let a = 0.07, c = '255,255,255';
					if (stalled) { a = 0.9; c = '238,80,35'; }
					else if (dense) {
						const behind = head - i;                                   // a short streak: white head, blue body, then rest
						if (behind >= 0 && behind < 5) { a = 1 - behind * 0.18; c = behind < 1 ? '255,255,255' : '0,134,255'; }
						else if (p > 0.4 && n < (p - 0.4) * 1.4) { a = 0.32; c = '0,134,255'; } // packing up: blue dots that wait
					}
					ctx.fillStyle = `rgba(${c},${a})`; ctx.fillRect(x - s / 2, y - s / 2, s, s);
				}
			}
			raf = on ? requestAnimationFrame(draw) : 0;
		};
		new ResizeObserver(() => { size(); if (!raf) draw(performance.now()); }).observe(box);
		size(); t0 = performance.now(); draw(t0);
		new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); }).observe(box);
		return { set: (v) => { p = v; } };
	};
	// The five challenges arrive one at a time over the dots and stay; pinned on wide screens, in step with the scroll on
	// narrow ones.
	const pin = document.querySelector('.c-pin');
	if (pin) {
		const lat = lattice(pin.querySelector('.c-lattice'));
		const items = $$('.c-chal-item', pin);
		gsap.set(items, { opacity: 0, y: 24 });
		gsap.matchMedia().add({ wide: '(min-width: 1025px)', narrow: '(max-width: 1024px)' }, (c) => {
			if (c.conditions.narrow) {
				items.forEach((it) => gsap.to(it, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: it, start: 'top 82%', once: true } }));
				ScrollTrigger.create({ trigger: pin, start: 'top 70%', end: 'bottom 30%', onUpdate: (st) => lat?.set(st.progress) });
				return;
			}
			const box = pin.querySelector('.c-chal-box') || pin;
			const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: 'center center', end: `+=${items.length * 60}%`, pin: pin, scrub: 0.5, refreshPriority: prio(pin),
				onUpdate: (st) => lat?.set(st.progress) } });
			items.forEach((it, i) => tl.to(it, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, i));
			tl.to({}, { duration: 0.6 });
		});
	}

	// ---------- How we solve it: the cards stick under the header; as the next one slides over, the last settles back ----------
	const cards = $$('.c-stack-card');
	cards.slice(0, -1).forEach((card, i) => {
		gsap.to(card, { scale: 0.94, opacity: 0.45, ease: 'none', transformOrigin: '50% 0%',
			scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 25%', scrub: true } });
	});


	// ---------- What you gain: the results layout forms. The card rises, the numbers count up once, and the film frame
	// opens from a narrow slot to full width as it comes into view ----------
	$$('.c-form-up').forEach((zone) => {
		const card = zone.querySelector('.b-card-white');
		if (card) {
			const nums = $$('.c-count', card).map((el) => ({ el, end: parseFloat(el.textContent), unit: el.textContent.replace(/[\d.]/g, '') }));
			nums.forEach((n) => { n.el.textContent = '0' + n.unit; });
			gsap.from(card, { opacity: 0, y: 64, scale: 0.97, duration: 1.1, ease: 'power3.out',
				scrollTrigger: { trigger: card, start: 'top 85%', once: true,
					onEnter: () => nums.forEach((n, i) => { const o = { v: 0 }; gsap.to(o, { v: n.end, duration: 1.6, delay: 0.25 + i * 0.18, ease: 'power2.out', onUpdate: () => { n.el.textContent = Math.round(o.v) + n.unit; } }); }) } });
		}
		const film = zone.querySelector('.c-film');
		if (film) gsap.fromTo(film, { clipPath: 'inset(0% 24% 0% 24% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', ease: 'none',
			scrollTrigger: { trigger: film, start: 'top 92%', end: 'top 30%', scrub: true } });
	});


	// ---------- B5 pinned stepper: the list holds for 100vh while the scroll steps through the points; the stage cross-fades.
	// Wide screens only; phones read the panels stacked. Clicking a point glides to it. ----------
	$$('.c-stepper').forEach((st) => {
		const tabs = $$('.c-step-tab', st), panels = $$('.c-step-panel', st), n = panels.length;
		if (!n) return;
		const set = (i) => { tabs.forEach((t, j) => t.classList.toggle('is-active', i === j)); panels.forEach((p, j) => p.classList.toggle('is-active', i === j)); };
		set(0);
		gsap.matchMedia().add('(min-width: 1024px)', () => {
			const trig = ScrollTrigger.create({ trigger: st, start: () => `top top+=${parseFloat(st.closest('section')?.style.getPropertyValue('--pin-top')) || (document.querySelector('.c-header')?.offsetHeight || 80) + 16}`, end: `+=${n * 55}%`, pin: true, pinSpacing: true,
				refreshPriority: prio(st), onUpdate: (s) => set(Math.min(n - 1, Math.floor(s.progress * n * 0.999))) });
			tabs.forEach((t, i) => { t.setAttribute('role', 'button'); t.tabIndex = 0;
				const go = () => lenis.scrollTo(trig.start + (trig.end - trig.start) * ((i + 0.5) / n), { duration: 1.2, easing: (x) => 1 - Math.pow(1 - x, 4) });
				t.onclick = go; t.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
			return () => { panels.forEach((p) => p.classList.add('is-active')); };
		});
	});

	// ---------- B6 ScrollReveal: letters colour in reading order up to 75% of the scroll, behind a 10-letter #0086FF leading
	// edge; colour pools drift with the reading (scroll-driven, never on a timer) ----------
	$$('.c-sreveal').forEach((sec) => {
		const chars = [];
		$$('.c-sreveal-text', sec).forEach((p) => SplitText.create(p, { type: 'chars,words' }).chars.forEach((c) => chars.push(c)));
		const unread = [10, 10, 11, 0.14], edge = [0, 134, 255, 1];
		const fin = chars.map((c) => (c.closest('em') ? [0, 134, 255, 1] : [10, 10, 11, 1]));
		const mix = (a, b, t) => { const e = 1 - Math.pow(1 - t, 2); return `rgba(${[0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * e)).join(',')},${(a[3] + (b[3] - a[3]) * e).toFixed(3)})`; };
		const pools = $$('.c-sreveal-pool', sec), drift = [[20, -18], [-16, 16], [14, 10], [-14, -12], [0, -6]];
		const F = 10, n = chars.length; let last = -1;
		const paint = (p) => {
			pools.forEach((b, k) => { b.style.translate = `${(drift[k][0] * p).toFixed(2)}% ${(drift[k][1] * p).toFixed(2)}%`; });
			const q = Math.min(1, p / 0.75) * (n + F);
			if (Math.abs(q - last) < 0.25) return; last = q;
			for (let i = 0; i < n; i++) { const d = q - i; chars[i].style.color = d <= 0 ? `rgba(${unread.join(',')})` : d >= F ? `rgba(${fin[i].join(',')})` : mix(edge, fin[i], d / F); }
		};
		paint(0);
		ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: (s) => paint(s.progress), onRefresh: (s) => paint(s.progress) });
	});

	// ---------- B6 CenterFocus: an item is in focus while it crosses the centre line; the rest drop to 35% and greyscale ----------
	$$('.c-focus').forEach((el) => {
		el.classList.add('is-off');
		ScrollTrigger.create({ trigger: el, start: 'top center', end: 'bottom center', onToggle: (s) => el.classList.toggle('is-off', !s.isActive) });
	});

	// ---------- B11 photo strip: drag with inertia (pointer events, no plugin), photos drift ±12px with the page ----------
	$$('.c-strip').forEach((strip) => {
		const track = strip.querySelector('.c-strip-track');
		if (!track) return;
		let x = 0, v = 0, down = false, sx = 0, lx = 0, lt = 0, glide = null;
		const min = () => Math.min(0, strip.clientWidth - track.scrollWidth);
		const put = (nx) => { x = Math.max(min() - 60, Math.min(60, nx)); gsap.set(track, { x }); };
		strip.addEventListener('pointerdown', (e) => { if (e.button) return; down = true; sx = e.clientX - x; lx = e.clientX; lt = performance.now(); v = 0; glide && glide.kill(); strip.classList.add('is-dragging'); strip.setPointerCapture(e.pointerId); });
		strip.addEventListener('pointermove', (e) => { if (!down) return; const t = performance.now(); v = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t; put(e.clientX - sx); });
		const up = () => { if (!down) return; down = false; strip.classList.remove('is-dragging');
			glide = gsap.to(track, { x: Math.max(min(), Math.min(0, x + v * 420)), duration: 1.1, ease: EASE, onUpdate: () => { x = gsap.getProperty(track, 'x'); } }); };
		strip.addEventListener('pointerup', up); strip.addEventListener('pointercancel', up);
		$$('.c-strip-frame img', strip).forEach((img, i) => gsap.fromTo(img, { yPercent: 0, y: i % 2 ? 12 : -12 }, { y: i % 2 ? -12 : 12, ease: 'none',
			scrollTrigger: { trigger: strip, start: 'top bottom', end: 'bottom top', scrub: true } }));
	});

	// ---------- Inner-page media ----------
	// Hero image: opens from the centre on arrival, then pushes in slowly as the hero scrolls away.
	$$('.c-hero-media').forEach((frame) => {
		const img = frame.querySelector('img');
		gsap.fromTo(frame, { clipPath: 'inset(8% 8% 8% 8% round 14px)' }, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 1.4, ease: 'power3.out', delay: 0.15 });
		if (img) gsap.fromTo(img, { scale: 1 }, { scale: 1.14, ease: 'none', scrollTrigger: { trigger: frame, start: 'top top+=80', end: 'bottom top', scrub: true } });
	});
	// Floorplan dies light up in sequence, like a chip powering on, then settle.
	ScrollTrigger.batch($$('.c-die'), { start: 'top 85%', once: true,
		onEnter: (els) => els.forEach((el, i) => setTimeout(() => { el.classList.add('is-lit'); setTimeout(() => el.classList.remove('is-lit'), 900); }, 120 * i)) });

	// ---------- Careers C2 data dot: a 6px blue square travels once along the line above the three cells, when it arrives ----------
	$$('.c-datadot').forEach((row) => {
		const dot = document.createElement('span'); dot.className = 'baya-dot'; dot.setAttribute('aria-hidden', 'true'); row.prepend(dot);
		inView([row], () => {
			gsap.timeline()
				.set(dot, { x: 0, opacity: 0 })
				.to(dot, { opacity: 1, duration: 0.2 })
				.to(dot, { x: () => row.clientWidth - 6, duration: 2.4, ease: 'power1.inOut' }, 0)
				.to(dot, { opacity: 0, duration: 0.4 }, 2.2)
				.set(dot, { x: 0 }); // park it again, so a hidden dot never widens the page after a resize (audit 2026-12-10)
		}, null, '0px 0px -30% 0px');
	});

	// Triggers above were made before the pins that push later sections down; refresh them in page order.
	ScrollTrigger.sort();
	ScrollTrigger.refresh();

	window.bayaMotion = { lenis, ease: EASE };
})();
