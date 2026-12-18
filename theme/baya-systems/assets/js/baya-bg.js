/* Baya Systems 4.0: live Background (B12, uplift 24 Nov 2026). A port of the Framer Background: a liquid gradient in
 * #0A0A0B / #0086FF / #FFFFFF (speed 0.18, scale 0.55) under the CSS vignette and pattern layer; 'bands' is the band
 * field as the brand staircase of equal vertical columns (carbon top-left → #0086FF → white bottom-right), each column
 * breathing slightly out of phase so the data never stops; no stripes.
 * Light by design: nothing runs before first paint. Each .c-bg starts as its static CSS gradient; the WebGL canvas is made
 * only when the block is on screen and the browser is idle, drawn at half resolution, paused off screen and in hidden tabs.
 * It never starts under reduced motion, Save-Data, on low-memory or low-core devices, or without WebGL. */
(() => {
	const els = [...document.querySelectorAll('.c-bg')];
	if (!els.length || !('IntersectionObserver' in window)) return;
	const nav = navigator, conn = nav.connection || {};
	const lowPower = conn.saveData || /2g/.test(conn.effectiveType || '') || (nav.deviceMemory && nav.deviceMemory < 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4);
	if (matchMedia('(prefers-reduced-motion: reduce)').matches || lowPower) return;
	const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));

	const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
	const FRAG = `precision mediump float;
uniform vec2 R;uniform float T;uniform float M;
const vec3 K=vec3(0.039,0.039,0.043);const vec3 B=vec3(0.,0.525,1.);const vec3 W=vec3(1.);
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/R;vec3 c;
if(M<.5){vec2 p=vec2(uv.x*R.x/R.y,uv.y)*(1.8*.55);float t=T*.18;
 vec2 q=vec2(fbm(p+vec2(0.,t*.6)),fbm(p+vec2(5.2,1.3)-t*.4));float r=fbm(p+2.2*q+vec2(t*.3,-t*.2));
 float v=smoothstep(.42,.86,r);c=mix(K,B,v*.82);c=mix(c,W,smoothstep(.8,.98,r)*.28);
}else{float C=8.,k=floor(uv.x*C),y=1.-uv.y;
 float r=clamp(y*.78+k/C*.62-.22+.035*sin(T*.22+k*.9),0.,1.);
 c=r<.5?mix(K,B,smoothstep(.0,.5,r)):mix(B,W,smoothstep(.5,1.,r)*.9);}
gl_FragColor=vec4(c,1.);}`;

	const start = (el) => {
		const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
		const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
		if (!gl) return;
		const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
		const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
		if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
		gl.useProgram(pr);
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
		const uR = gl.getUniformLocation(pr, 'R'), uT = gl.getUniformLocation(pr, 'T'), uM = gl.getUniformLocation(pr, 'M');
		gl.uniform1f(uM, el.classList.contains('c-bg-bands') ? 1 : 0);
		el.prepend(cv);
		const size = () => { const r = el.getBoundingClientRect(), k = 0.5; cv.width = Math.max(2, Math.round(r.width * k)); cv.height = Math.max(2, Math.round(r.height * k)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); };
		size(); new ResizeObserver(size).observe(el);
		let on = true, raf = 0; const t0 = performance.now() - 20000 * Math.random();
		const frame = (now) => { gl.uniform1f(uT, (now - t0) / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); raf = on && !document.hidden ? requestAnimationFrame(frame) : 0; };
		const go = () => { if (!raf && on && !document.hidden) raf = requestAnimationFrame(frame); };
		new IntersectionObserver(([e]) => { on = e.isIntersecting; go(); }, { rootMargin: '100px' }).observe(el);
		document.addEventListener('visibilitychange', go);
		requestAnimationFrame((now) => { frame(now); el.classList.add('is-live'); });
	};

	const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); idle(() => start(e.target), { timeout: 1500 }); } }), { rootMargin: '200px' });
	// Phones: wait until after the first view has settled, so the hero paints first.
	const begin = () => els.forEach((el) => io.observe(el));
	if (innerWidth < 810) addEventListener('load', () => setTimeout(begin, 1200), { once: true }); else begin();
})();
