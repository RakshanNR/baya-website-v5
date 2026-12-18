/* Baya Systems 4.0: site header and FAQ behaviour (no dependencies; also runs with reduced motion).
 * .c-header gets .is-solid (the glass capsule) after 24px of scroll; the .c-menu-toggle button opens the menu below 1025px
 * (.is-open). FAQ rows (.c-faq-item, patterns.faq) become real disclosure buttons. */
(() => {
	// FAQ (B3): each question (an h3) gets a button inside it with aria-expanded / aria-controls; the answer's height eases
	// (CSS, 0.45s) and a chevron turns. Without this script every answer simply shows.
	const items = [...document.querySelectorAll('.c-faq-item')];
	if (!items.length) return;
	document.documentElement.classList.add('baya-faq');
	items.forEach((item, i) => {
		const q = item.querySelector('.c-faq-q'), a = item.querySelector('.c-faq-a');
		if (!q || !a) return;
		const b = document.createElement('button');
		b.type = 'button'; a.id = a.id || `faq-a-${i + 1}`; b.id = `faq-q-${i + 1}`;
		b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', a.id);
		b.innerHTML = `<span>${q.innerHTML}</span><span class="c-faq-icon" aria-hidden="true"></span>`;
		q.replaceChildren(b);
		a.setAttribute('role', 'region'); a.setAttribute('aria-labelledby', b.id);
		b.addEventListener('click', () => { const open = !item.classList.contains('is-open'); item.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open)); });
	});
})();

(() => {
	const hdr = document.querySelector('.c-header');
	if (!hdr) return;
	const nav = hdr.querySelector('.c-nav');
	const btn = hdr.querySelector('.c-menu-toggle');
	const wide = window.matchMedia('(min-width: 1025px)');

	const solid = () => hdr.classList.toggle('is-solid', window.scrollY > 24);
	solid();
	window.addEventListener('scroll', solid, { passive: true });

	if (!nav || !btn) return;
	nav.id = nav.id || 'site-menu';
	nav.setAttribute('aria-label', 'Main');
	btn.setAttribute('aria-controls', nav.id);
	btn.setAttribute('aria-expanded', 'false');
	const label = btn.querySelector('.e-button-text, span') || btn;

	const set = (open) => {
		hdr.classList.toggle('is-open', open);
		document.documentElement.classList.toggle('baya-menu-open', open);
		btn.setAttribute('aria-expanded', String(open));
		label.textContent = open ? 'Close' : 'Menu';
	};
	btn.addEventListener('click', (e) => { e.preventDefault(); set(!hdr.classList.contains('is-open')); });
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && hdr.classList.contains('is-open')) { set(false); btn.focus(); }
	});
	nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
	wide.addEventListener('change', () => wide.matches && set(false));
})();

/* Batch C1/C2 (25 Nov 2026): behaviour that must also work with reduced motion.
 * - .c-carousel (Careers C7): one quote at a time, index 01 / 04, previous / next buttons; auto-advances every 7s only while
 *   on screen, paused on hover and focus, never under reduced motion. Without this script all quotes simply stack.
 * - .c-fs (Home challenge, CenterFocus): on wide screens a pinned stage steps through the items as you scroll, one card at a
 *   time, its list row Eyebrow · active; clicking a row glides to its step. Elsewhere the cards stack (audit 26 Nov). */
(() => {
	const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const carousels = [...document.querySelectorAll('.c-carousel')];
	if (carousels.length) document.documentElement.classList.add('baya-carousel');
	const arrow = (d) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
	carousels.forEach((car) => {
		const slides = [...car.querySelectorAll('.c-slide')], count = car.querySelector('.c-carousel-count'), nav = car.querySelector('.c-carousel-nav'), stage = car.querySelector('.c-carousel-stage');
		if (!slides.length || !nav) return;
		let i = 0, timer = 0, visible = false, held = false;
		const pad = (n) => String(n).padStart(2, '0');
		stage.setAttribute('aria-live', 'polite');
		slides.forEach((s, n) => { s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `${n + 1} of ${slides.length}`); });
		const show = (n, user) => {
			i = (n + slides.length) % slides.length;
			slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.toggleAttribute('inert', k !== i); });
			if (count) count.textContent = `${pad(i + 1)} / ${pad(slides.length)}`;
			const g = window.gsap, t = slides[i].querySelector('.c-quote-text');
			if (g && t && !reduced && user !== 'init') {
				t.querySelectorAll('.c-w').length || (t.innerHTML = t.textContent.split(/(\s+)/).map((w) => (/\s+/.test(w) ? w : `<span class="c-w" style="display:inline-block">${w}</span>`)).join(''));
				g.fromTo(t.querySelectorAll('.c-w'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.015, ease: 'power3.out', overwrite: true });
			}
		};
		const mk = (label, d, step) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = arrow(d); b.addEventListener('click', () => { show(i + step); restart(); }); return b; };
		nav.replaceChildren(mk('Previous quote', 'M10 3L5 8l5 5', -1), mk('Next quote', 'M6 3l5 5-5 5', 1));
		const tick = () => { if (visible && !held && !document.hidden) show(i + 1); };
		const restart = () => { clearInterval(timer); if (!reduced) timer = setInterval(tick, 7000); };
		car.addEventListener('mouseenter', () => { held = true; }); car.addEventListener('mouseleave', () => { held = false; });
		car.addEventListener('focusin', () => { held = true; }); car.addEventListener('focusout', () => { held = false; });
		new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 }).observe(car);
		show(0, 'init'); restart();
	});

	// .c-fs (Home challenge), audit 26 Nov: stepped on wide screens where the stage fits (see focus_split in setup/patterns.py).
	const wideFs = matchMedia('(min-width: 1200px) and (min-height: 600px)');
	document.querySelectorAll('.c-fs').forEach((fs) => {
		const stage = fs.querySelector('.c-fs-stage'), cards = [...fs.querySelectorAll('.c-fs-card')], tabs = [...fs.querySelectorAll('.c-fs-tab')];
		if (!stage || !cards.length) return;
		const N = cards.length; let cur = -1, step = 0, top = 0, stageH = 0, raf = 0;
		const set = (n) => { if (n === cur) return; cur = n;
			cards.forEach((c, k) => c.classList.toggle('is-active', k === n));
			tabs.forEach((t, k) => { t.classList.toggle('is-active', k === n); k === n ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current'); }); };
		const update = () => { raf = 0; if (!fs.classList.contains('is-stepped')) return;
			const p = (top - fs.getBoundingClientRect().top) / (fs.offsetHeight - stageH);
			set(Math.max(0, Math.min(N - 1, Math.floor(p * N)))); };
		const measure = () => {
			fs.classList.remove('is-stepped'); ['--fs-track', '--fs-stage', '--fs-top'].forEach((v) => fs.style.removeProperty(v));
			if (!wideFs.matches) return;
			top = (document.body.classList.contains('admin-bar') ? 32 : 0) + 72 + 16; // the solid header capsule: top 8 + 64, then 16
			stageH = Math.min(innerHeight - top - 16, 960); step = Math.round(innerHeight * 0.5);
			fs.style.setProperty('--fs-top', `${top}px`); fs.style.setProperty('--fs-stage', `${stageH}px`); fs.style.setProperty('--fs-track', `${stageH + N * step}px`);
			fs.classList.add('is-stepped');
			const head = fs.querySelector('.c-fs-head');
			const fits = head.scrollHeight <= head.clientHeight + 1 && cards.every((c) => c.scrollHeight <= c.clientHeight + 1);
			if (!fits) { fs.classList.remove('is-stepped'); ['--fs-track', '--fs-stage', '--fs-top'].forEach((v) => fs.style.removeProperty(v)); return; }
			cur = -1; update();
		};
		addEventListener('scroll', () => { raf = raf || requestAnimationFrame(update); }, { passive: true });
		tabs.forEach((t, k) => { t.setAttribute('role', 'button'); t.tabIndex = 0;
			const go = () => { if (!fs.classList.contains('is-stepped')) { cards[k].scrollIntoView({ block: 'center' }); return; }
				const y = fs.getBoundingClientRect().top + scrollY - top + (k + 0.5) * step;
				if (window.bayaMotion && window.bayaMotion.lenis) window.bayaMotion.lenis.scrollTo(y, { duration: 1.2, easing: (x) => 1 - Math.pow(1 - x, 4) }); else scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' }); };
			t.addEventListener('click', go); t.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
		set(0); measure();
		let t; const again = () => { clearTimeout(t); t = setTimeout(() => { measure(); window.ScrollTrigger && window.ScrollTrigger.refresh(); }, 150); };
		addEventListener('load', again); addEventListener('resize', again); document.fonts && document.fonts.ready.then(again);
	});
})();

// Fix round 1 (26 Nov): sticky headings. While a block is pinned (CenterFocus list, Unified Fabric stage, stepper, Awards ledger
// years) its section heading stays on screen: the section head sticks under the fixed header, showing only its eyebrow and H2
// band (the pinned block, on the section colour, slides over the lede), and the pin starts below that band. --pin-top is read by
// the CSS and by the stepper's ScrollTrigger (baya-motion.js). Wide, not-too-short screens only; phones read everything stacked.
(() => {
	const PINS = '.c-ufab .c-sticky-pin, .c-stepper, .c-ledger-side';
	const secs = [...new Set([...document.querySelectorAll(PINS)].map((p) => p.closest('section')).filter(Boolean))];
	if (!secs.length) return;
	const wide = window.matchMedia('(min-width: 1024px) and (min-height: 540px)');
	const measure = () => {
		const hb = (document.body.classList.contains('admin-bar') && window.innerWidth > 782 ? 32 : 0) + 72; // the solid capsule: top 8 + 64
		secs.forEach((sec) => {
			const head = sec.querySelector('.c-fs-head, .c-head'), h2 = head && head.querySelector('h2');
			if (!head || !h2 || !wide.matches) { sec.classList.remove('c-pinhead'); ['--pin-top', '--pin-head-top', '--pin-bg', '--pin-tail', '--pin-band'].forEach((v) => sec.style.removeProperty(v)); return; }
			sec.classList.add('c-pinhead'); // the head is now sticky (positioned), so layout offsets below are measured from it
			// layout offsets, not getBoundingClientRect: the entrance reveal (.c-reveal) may still be translating the type
			const off = (e) => { let y = 0; for (let x = e; x && x !== head; x = x.offsetParent) y += x.offsetTop; return y; };
			const first = Math.min(...[...head.querySelectorAll('.b-tag, .b-tag-light, h2')].map(off));
			const band = off(h2) + h2.offsetHeight - first;
			sec.style.setProperty('--pin-head-top', `${Math.round(hb + 16 - first)}px`);
			sec.style.setProperty('--pin-top', `${Math.round(hb + 16 + band + 24)}px`);
			sec.style.setProperty('--pin-bg', getComputedStyle(sec).backgroundColor);
			sec.style.setProperty('--pin-band', `${Math.round(first + band + 24)}px`); // 16 Dec RC8: the stuck head's filled band
			// a long list of sticky rows (Awards ledger) runs to the end of the section: a tail as tall as the head's lede keeps the
			// heading stuck until the last row lets go
			if (sec.querySelector('.c-ledger-side')) sec.style.setProperty('--pin-tail', `${Math.max(0, head.offsetHeight - first - band)}px`);
		});
	};
	measure();
	// UI/UX QA 10 Dec: a ledger year sits above the stuck head (z 4, it covers the lede band); once its year group ends and it
	// starts to rise past --pin-top, it drops under the head so it never runs over the eyebrow and H2
	const years = [...document.querySelectorAll('.c-ledger-side')];
	if (years.length) { let raf = 0; const lift = () => { raf = 0; years.forEach((y) => { const sec = y.closest('.c-pinhead'); const top = sec ? parseFloat(sec.style.getPropertyValue('--pin-top')) : NaN; y.classList.toggle('is-leaving', !!sec && y.getBoundingClientRect().top < top - 2); }); }; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(lift); }, { passive: true }); lift(); }
	// Audit fix 16 Dec (RC8): once stuck, a head shows only its eyebrow + H2 band (.is-stuck fades the lede and links), and it
	// leaves with its pinned block: when that block's end rises past --pin-top the head travels up with it, so it never sits over
	// the cards or rows that follow.
	const ties = secs.map((sec) => { const head = sec.querySelector('.c-fs-head, .c-head'), pin = sec.querySelector(PINS); if (!head || !pin) return null;
		let blk = pin; while (blk.parentElement && !blk.parentElement.contains(head)) blk = blk.parentElement; if (blk.contains(head)) return null; // the block whose end releases the head: the stepper's pin spacer or the fabric stage; the ledger's whole list
		const end = pin.matches('.c-ledger-side') ? blk : (pin.closest('.pin-spacer') || pin.closest('.c-ufab') || pin); return { sec, head, blk: end }; }).filter(Boolean);
	if (ties.length) { let raf = 0; const follow = () => { raf = 0; ties.forEach(({ sec, head, blk }) => {
		if (!sec.classList.contains('c-pinhead')) { head.classList.remove('is-stuck'); head.style.removeProperty('translate'); head.dataset.shift = 0; return; }
		const ht = parseFloat(sec.style.getPropertyValue('--pin-head-top')), pt = parseFloat(sec.style.getPropertyValue('--pin-top'));
		const top = head.getBoundingClientRect().top - (parseFloat(head.dataset.shift) || 0), shift = Math.min(0, Math.round(blk.getBoundingClientRect().bottom - pt));
		head.dataset.shift = shift; head.style.translate = shift ? `0 ${shift}px` : '';
		head.classList.toggle('is-stuck', top <= ht + 1); }); };
		const ask = () => { if (!raf) raf = requestAnimationFrame(follow); }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); follow(); }
	let t; const again = () => { clearTimeout(t); t = setTimeout(() => { measure(); window.ScrollTrigger && window.ScrollTrigger.refresh(); }, 150); };
	window.addEventListener('load', again); window.addEventListener('resize', again);
	document.fonts && document.fonts.ready.then(again);
})();

// Brand page (fix round 1, 26 Nov): a colour swatch (.c-swatch) copies its value (.c-swatch-value) on click, Enter or Space;
// "Copied" shows for 1.6s and is announced politely.
(() => {
	const sws = [...document.querySelectorAll('.c-swatch')];
	if (!sws.length) return;
	const live = document.createElement('div');
	live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
	live.setAttribute('aria-live', 'polite'); document.body.append(live);
	sws.forEach((sw) => {
		const v = sw.querySelector('.c-swatch-value')?.textContent.trim();
		if (!v) return;
		sw.setAttribute('role', 'button'); sw.tabIndex = 0; sw.setAttribute('aria-label', `Copy ${v}`);
		const copy = () => {
			const done = () => { sw.classList.add('is-copied'); live.textContent = `${v} copied`; setTimeout(() => sw.classList.remove('is-copied'), 1600); };
			if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, () => {}); else done();
		};
		sw.addEventListener('click', copy);
		sw.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copy(); } });
	});
})();
