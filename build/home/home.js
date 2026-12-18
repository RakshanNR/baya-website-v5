/* Baya v5 home r2 (appended to site.js by brand.py; runs only on the home page).
   1. Products: the nine product panels become one tabbed canvas on desktop (click, hover, arrow keys). All panels stay in the
      HTML; without this script, and under 1024 px, they are a grouped card grid.
   2. Why Baya: on desktop the section pins and the Chip Assembly render moves with scroll, one hold per step. The frames load
      only when the section is near. No pin on touch widths, short windows or under reduced motion (numbered rows instead). */
(()=>{
if(document.body.dataset.page!=='index')return;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

/* 1. product tabs */
const pv=$('[data-hpv]');
if(pv){
  const tabs=$$('[role=tab]',pv),panels=$$('.h-prod',pv),mq=matchMedia('(min-width:1024px)');
  const pick=(t,focus)=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1});
    panels.forEach(p=>p.classList.toggle('on',p.dataset.tab===t.id));if(focus)t.focus()};
  const mode=()=>{const on=mq.matches;pv.classList.toggle('is-tabs',on);
    panels.forEach(p=>{if(on){p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',p.dataset.tab)}else{p.removeAttribute('role');p.removeAttribute('aria-labelledby')}})};
  let hov=0;
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>pick(t));
    t.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;clearTimeout(hov);hov=setTimeout(()=>pick(t),90)});
    t.addEventListener('pointerleave',()=>clearTimeout(hov));
    t.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
      if(d){e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length],true)}
      else if(e.key==='Home'){e.preventDefault();pick(tabs[0],true)}else if(e.key==='End'){e.preventDefault();pick(tabs[tabs.length-1],true)}})});
  mode();mq.addEventListener('change',mode);
}

/* 2. pinned step sequence */
const why=$('.h-why'),cv=why&&$('.h-why-art canvas',why);
if(why&&cv&&!RM){
  const track=$('.h-why-track',why),steps=$$('.h-steps li',why),ctx=cv.getContext('2d');
  const N=+cv.dataset.n,stops=cv.dataset.stops.split(',').map(Number),base=cv.dataset.img;
  const mq=matchMedia('(min-width:1024px) and (min-height:600px)');
  const imgs=new Array(N);let loading=false,cur=-1,step=-1,near=false,queued=false,pinned=false;
  const load=i=>new Promise(res=>{if(imgs[i])return res();const im=new Image();im.decoding='async';
    im.onload=()=>{(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{imgs[i]=im;res()})};im.onerror=()=>res();
    im.src=base+'frame-'+String(i).padStart(2,'0')+'.webp'});
  async function loadAll(){if(loading)return;loading=true;
    for(const i of stops){await load(i);cur=-1;draw()}                       /* the four holds first */
    const rest=[...Array(N).keys()].filter(i=>!stops.includes(i));
    for(let i=0;i<rest.length;i+=4){await Promise.all(rest.slice(i,i+4).map(load))}
    cur=-1;draw()}
  /* progress 0..1 -> frame: each step holds for a while, then the camera travels to the next stop */
  function frameAt(p){const n=stops.length,seg=1/n,i=Math.min(n-1,Math.floor(p/seg)),t=(p-i*seg)/seg,hold=.55;
    if(i===n-1||t<hold)return[stops[i],i];
    const e=(t-hold)/(1-hold);return[Math.round(stops[i]+(stops[i+1]-stops[i])*e),i]}
  function nearest(f){if(imgs[f])return f;for(let d=1;d<N;d++){if(imgs[f-d])return f-d;if(imgs[f+d])return f+d}return -1}
  function draw(){queued=false;if(!pinned)return;
    const r=track.getBoundingClientRect(),top=parseFloat(getComputedStyle(why.querySelector('.h-why-stage')).top)||0;
    const span=r.height-(innerHeight-top),p=Math.max(0,Math.min(.9999,(top-r.top)/Math.max(1,span)));
    const [f,s]=frameAt(p);
    if(s!==step){step=s;steps.forEach((li,k)=>li.classList.toggle('on',k===s))}
    const g=nearest(f);if(g<0||g===cur)return;cur=g;ctx.drawImage(imgs[g],0,0,cv.width,cv.height)}
  const ask=()=>{if(near&&!queued){queued=true;requestAnimationFrame(draw)}};
  function mode(){pinned=mq.matches;why.classList.toggle('is-pin',pinned);
    if(!pinned){steps.forEach(li=>li.classList.remove('on'));step=-1}else{cur=-1;step=-1;ask();if(near)loadAll()}}
  new IntersectionObserver(es=>{near=es[0].isIntersecting;if(near&&pinned){loadAll();ask()}},{rootMargin:'120% 0px 120% 0px'}).observe(why);
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
  mq.addEventListener('change',mode);mode();
  /* a step is also a shortcut to its hold */
  steps.forEach((li,k)=>li.addEventListener('click',()=>{if(!pinned)return;
    const r=track.getBoundingClientRect(),top=parseFloat(getComputedStyle(why.querySelector('.h-why-stage')).top)||0,span=r.height-(innerHeight-top);
    const y=scrollY+r.top-top+span*((k+.2)/steps.length);
    if(window.bayaV5&&window.bayaV5.lenis)window.bayaV5.lenis.scrollTo(y,{duration:.9});else scrollTo({top:y,behavior:'smooth'})}));
}
})();
