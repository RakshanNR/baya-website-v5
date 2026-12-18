/* Baya Systems 4.0: video player and the hero's Play video cursor (no dependencies).
 * A .c-play link to a video file opens it in a full-screen player (<dialog>) instead of leaving the page. On the home hero
 * (.c-hero) a text-only "Play video" label follows beside the pointer and a click anywhere on the video opens the same player.
 * Also gives .c-ecosystem the #ecosystem anchor that the trusted-by strip links to. */
(() => {
	const eco = document.querySelector('.c-ecosystem');
	if (eco && !document.getElementById('ecosystem')) eco.id = 'ecosystem';

	// Lazy background videos (inc/pages.php parks the source in data-src, live fix A1): load when near the screen, pause when off it.
	// Phones, reduced motion and Save-Data keep the poster still; a click on the film's Play control still loads it.
	const lazy = [...document.querySelectorAll('video[data-baya-lazy]')];
	if (lazy.length) {
		const still = matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
		const load = (v) => {
			if (v.dataset.bayaLoaded) return;
			v.dataset.bayaLoaded = '1';
			v.querySelectorAll('source[data-src]').forEach((s) => { s.src = s.dataset.src; });
			v.load();
		};
		lazy.forEach((v) => v.closest('.e-background-video')?.querySelector('.e-background-video-play, [class*="background-video-play"]')
			?.addEventListener('click', () => { load(v); v.play().catch(() => {}); }));
		if (!still && 'IntersectionObserver' in window) {
			const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
				if (isIntersecting) { load(v); v.play().catch(() => {}); } else if (v.dataset.bayaLoaded) v.pause();
			}), { rootMargin: '200px 0px' });
			lazy.forEach((v) => io.observe(v));
		}
	}

	const NOT_VIDEO = 'a, button, [class*="background-video-control"]';
	const hrefOf = (el) => (el.matches('a[href]') ? el : el.querySelector('a[href]'))?.getAttribute('href');
	let dlg, vid, back;
	const open = (src, title) => {
		if (!src) return;
		if (!dlg) {
			dlg = document.createElement('dialog');
			dlg.className = 'baya-player';
			dlg.innerHTML = '<button class="baya-player__close" type="button">Close</button><video controls playsinline preload="none"></video>';
			document.body.append(dlg);
			vid = dlg.querySelector('video');
			dlg.querySelector('button').addEventListener('click', () => dlg.close());
			dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // click on the backdrop
			dlg.addEventListener('close', () => {
				vid.pause(); vid.removeAttribute('src'); vid.load();
				document.documentElement.classList.remove('baya-player-open');
				back?.focus();
			});
		}
		back = document.activeElement;
		dlg.setAttribute('aria-label', title || 'Video');
		vid.src = src;
		document.documentElement.classList.add('baya-player-open');
		dlg.showModal();
		vid.play().catch(() => {});
	};

	document.querySelectorAll('.c-play').forEach((el) => el.addEventListener('click', (e) => {
		e.preventDefault();
		open(hrefOf(el), el.textContent.replace(/\s+/g, ' ').replace('▶', '').trim());
	}));

	const hero = document.querySelector('.c-hero');
	const heroPlay = hero?.querySelector('.c-play');
	if (!heroPlay) return;
	const stage = hero.querySelector('.c-stage') || hero;
	stage.addEventListener('click', (e) => { if (!e.target.closest(NOT_VIDEO)) open(hrefOf(heroPlay), 'Watch the Overview'); });

	// The following label is a mouse nicety: not on touch screens, and not when reduced motion is on.
	if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	const cur = document.createElement('div');
	cur.className = 'baya-cursor';
	cur.setAttribute('aria-hidden', 'true');
	cur.innerHTML = '<span>Play video</span>';
	document.body.append(cur);
	hero.classList.add('has-cursor');
	let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
	const follow = () => {
		x += (tx - x) * 0.22; y += (ty - y) * 0.22;
		cur.style.transform = `translate3d(${x}px, ${y}px, 0)`;
		raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(follow) : 0;
	};
	stage.addEventListener('pointermove', (e) => {
		if (!cur.classList.contains('is-on')) { x = tx = e.clientX; y = ty = e.clientY; }
		tx = e.clientX; ty = e.clientY;
		cur.classList.toggle('is-on', !e.target.closest(NOT_VIDEO));
		if (!raf) raf = requestAnimationFrame(follow);
	});
	stage.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
	window.addEventListener('scroll', () => cur.classList.remove('is-on'), { passive: true });
})();
