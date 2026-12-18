/* Baya v5 (appended to the proposal's site.js by brand.py). r1, 17 Dec 2026.
   1. Smooth scroll as on our 4.0 site (Lenis, lerp .1), only for a mouse/trackpad and never under reduced motion; touch keeps
      native scrolling. Lenis is self-hosted next to this file (assets/.../js/lenis.min.js), loaded after first paint.
   2. Iso Line diagrams: the data packets (SMIL) run only while the drawing is on screen and the tab is visible; under
      reduced motion they hold still mid-loop. */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const here=(document.currentScript&&document.currentScript.src)||'';

/* 2. iso packets */
const anims=[...document.querySelectorAll('svg.emblem, .v5-fig > svg')].filter(s=>s.querySelector('animateMotion'));
anims.forEach(s=>{try{s.pauseAnimations();s.setCurrentTime(2.4)}catch(e){}});
if(!RM&&anims.length){
  const io=new IntersectionObserver(es=>es.forEach(en=>{try{en.isIntersecting&&!document.hidden?en.target.unpauseAnimations():en.target.pauseAnimations()}catch(e){}}),{rootMargin:'0px 0px -10% 0px'});
  anims.forEach(s=>io.observe(s));
  document.addEventListener('visibilitychange',()=>anims.forEach(s=>{try{if(document.hidden)s.pauseAnimations()}catch(e){}}));
}

/* 1. smooth scroll */
if(RM||!matchMedia('(hover: hover) and (pointer: fine)').matches||!here)return;
const sc=document.createElement('script');sc.src=here.replace(/[^/]*$/,'lenis.min.js');sc.defer=true;
sc.onload=()=>{if(!window.Lenis)return;
  const lenis=new Lenis({lerp:.1,wheelMultiplier:1,smoothWheel:true,syncTouch:false,prevent:n=>!!(n.closest&&n.closest('.modal,.mega,.subnav-in'))});
  const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf);
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href*="#"]');if(!a||e.defaultPrevented)return;
    const url=new URL(a.href,location.href);if(url.pathname!==location.pathname||!url.hash)return;
    const el=document.getElementById(decodeURIComponent(url.hash.slice(1)));if(!el)return;
    e.preventDefault();lenis.scrollTo(el,{offset:-96,duration:1.2,easing:x=>1-Math.pow(1-x,4)});history.replaceState(null,'',url.hash)},true);
  const nav=document.querySelector('.nav');
  if(nav)new MutationObserver(()=>nav.classList.contains('mobile-open')?lenis.stop():lenis.start()).observe(nav,{attributes:true,attributeFilter:['class']});
  window.bayaV5={lenis};
};
addEventListener('load',()=>document.head.appendChild(sc));
})();
