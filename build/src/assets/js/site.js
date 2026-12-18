/* Baya Systems — site.js */
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

/* ---------- nav ---------- */
const nav=$('.nav');
if(nav){
  const sc=()=>nav.classList.toggle('scrolled',scrollY>20);addEventListener('scroll',sc,{passive:true});sc();
  $('.burger',nav).onclick=()=>{nav.classList.toggle('mobile-open');document.body.style.overflow=nav.classList.contains('mobile-open')?'hidden':''};
  $$('.menu>li.has>a.top',nav).forEach(a=>a.addEventListener('click',e=>{if(innerWidth<=980){e.preventDefault();a.parentElement.classList.toggle('sub-open')}}));
  $$('.menu .mega a, .menu>li:not(.has)>a',nav).forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('mobile-open');document.body.style.overflow=''}));
}

/* ---------- reveal + one-shot hooks ---------- */
const hooks=new Map();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');(hooks.get(e.target)||[]).forEach(f=>f());hooks.delete(e.target);io.unobserve(e.target)}),{threshold:.16});
function onIn(el,fn){const h=el.closest('.rv')||el;if(!hooks.has(h))hooks.set(h,[]);hooks.get(h).push(fn);io.observe(h)}
$$('.rv').forEach(el=>io.observe(el));

/* counters */
$$('[data-count]').forEach(el=>{const t=parseFloat(el.dataset.count),suf=el.dataset.suffix||'',pre=el.dataset.prefix||'',dec=(el.dataset.count.split('.')[1]||'').length;
  const fmt=v=>pre+(dec?v.toFixed(dec):Math.round(v).toLocaleString())+suf;el.textContent=fmt(0);
  onIn(el,()=>{if(RM){el.textContent=fmt(t);return}const s=performance.now(),d=1400;const st=n=>{const p=Math.min((n-s)/d,1);el.textContent=fmt(t*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)})});

/* bar animations */
$$('[data-anim=energy]').forEach(b=>onIn(b,()=>$$('i[data-w]',b).forEach((i,k)=>{const v=+i.dataset.w;setTimeout(()=>i.style.width=(Math.log10(v/0.04)/Math.log10(640/0.04)*100)+'%',k*150)})));
$$('[data-anim=width]').forEach(b=>onIn(b,()=>$$('[data-w]',b).forEach((i,k)=>setTimeout(()=>i.style.width=i.dataset.w+'%',k*160))));
$$('[data-anim=height]').forEach(b=>onIn(b,()=>$$('i[data-h]',b).forEach((i,k)=>setTimeout(()=>i.style.height=i.dataset.h+'%',k*170))));

/* gap chart */
$$('svg.gap-chart').forEach(svg=>{const X0=40,X1=540,Y0=210,H=180,N=60;let a='',b='';
  for(let i=0;i<=N;i++){const t=i/N,x=X0+t*(X1-X0),c=Math.pow(1.6,t*10)/Math.pow(1.6,10);a+=(i?'L':'M')+x.toFixed(1)+' '+(Y0-c*H).toFixed(1);b+=(i?'L':'M')+x.toFixed(1)+' '+(Y0-4-t*14).toFixed(1)}
  $('.lnA',svg).setAttribute('d',a);$('.lnB',svg).setAttribute('d',b);
  const f=$('.fill',svg);f.setAttribute('d',a+'L'+b.slice(1).split('L').reverse().join('L')+'Z');onIn(svg,()=>f.style.opacity=1)});

/* ---------- tabs / pills ---------- */
$$('[data-tabs]').forEach(g=>{const tabs=$$('[data-t]',g),root=g.closest('[data-tabroot]')||document;
  tabs.forEach(t=>t.addEventListener('click',()=>{tabs.forEach(x=>x.classList.toggle('on',x===t));$$('.panel',root).forEach(p=>{if(p.dataset.group===g.dataset.tabs)p.classList.toggle('on',p.dataset.p===t.dataset.t)});
    root.dispatchEvent(new CustomEvent('tab',{detail:t.dataset.t}))}))});

/* PPI flow toggle */
$$('[data-ppi]').forEach(w=>{const data={soft:{n:2,best:'Best for teams with physical-design capacity who want to own implementation.',list:['Configurable, human-readable RTL from the silicon-proven IP library','Integration and verification collateral, with simulation models and scripts','PD collateral: floorplan guidance, placement and DEF','Full control over implementation']},
  ppi:{n:7,best:'Best for fastest time to market and best PPA, with your team focused on differentiating logic.',list:['Everything in soft IP, plus a fully hardened fabric in your node and libraries','Power grid, clock tree and scan inserted; placed, routed and timing-closed','Customized to your process and backend flow, ready to integrate','Hardened by the team that designed the micro-architecture']}};
  let cur='ppi',auto=null,tid=[];
  const set=(m,first)=>{cur=m;const d=data[m];$$('.pills button',w).forEach(b=>{b.classList.toggle('on',b.dataset.m===m);b.classList.remove('tick')});
    tid.forEach(clearTimeout);tid=[];const fbs=$$('.fb',w);
    fbs.forEach((f,i)=>{const b=i<d.n,go=()=>{f.className='fb '+(b?'baya':'you')+' pop';f.textContent=b?'Baya':'Your team'};if(first||RM)go();else{f.classList.add('wipe');tid.push(setTimeout(go,120+i*150))}});
    const best=$('[data-best]',w);if(best)best.textContent=d.best;const ul=$('[data-list]',w);if(ul){ul.classList.remove('fadein');void ul.offsetWidth;ul.innerHTML=d.list.map(x=>`<li>${x}</li>`).join('');ul.classList.add('fadein')}};
  const schedule=()=>{clearTimeout(auto);const on=$('.pills button.on',w);w.style.setProperty('--ud','5200ms');if(on){void on.offsetWidth;on.classList.add('tick')}auto=setTimeout(()=>{if(!w.isConnected)return;set(cur==='ppi'?'soft':'ppi');schedule()},5200)};
  $$('.pills button',w).forEach(b=>b.onclick=()=>{set(b.dataset.m);if(!RM)schedule()});set('soft',true);
  onIn(w,()=>{if(RM){set('ppi',true);return}setTimeout(()=>{set('ppi');schedule()},700)})});

/* screenshot carousels */
$$('[data-shots]').forEach(w=>{const imgs=$$('.shots img',w),btns=$$('.shot-nav button',w),name=$('[data-shotname]',w);let i=0,tm;
  const go=k=>{i=k;imgs.forEach((m,j)=>m.classList.toggle('on',j===k));btns.forEach((b,j)=>b.classList.toggle('on',j===k));if(name)name.textContent=btns[k]?.dataset.name||''};
  btns.forEach((b,k)=>b.onclick=()=>{go(k);clearInterval(tm)});if(!RM&&imgs.length>1)tm=setInterval(()=>go((i+1)%imgs.length),4200)});

/* code typing */
$$('[data-type]').forEach(el=>{const raw=el.innerHTML;if(RM)return;const seq=[];raw.split(/(<[^>]+>)/).forEach(p=>{if(p.startsWith('<'))seq.push({t:p});else{const tx=document.createElement('textarea');tx.innerHTML=p;for(const ch of tx.value)seq.push({c:ch})}});
  el.innerHTML='<span class="caret"></span>';onIn(el,()=>{let i=0,h='';const tick=()=>{let n=0;while(i<seq.length&&n<3){const s=seq[i++];if(s.t)h+=s.t;else{h+=s.c==='<'?'&lt;':s.c==='&'?'&amp;':s.c;n++}}el.innerHTML=h+'<span class="caret"></span>';if(i<seq.length)setTimeout(tick,16)};tick()})});

/* filters */
$$('[data-filter]').forEach(f=>{const tgt=$(f.dataset.filter);$$('button',f).forEach(b=>b.onclick=()=>{$$('button',f).forEach(x=>x.classList.toggle('on',x===b));const c=b.dataset.c;$$('[data-cat]',tgt).forEach(it=>it.style.display=(c==='all'||it.dataset.cat===c)?'':'none')})});

/* marquee duplicate */
$$('.marquee').forEach(m=>m.innerHTML+=m.innerHTML);

/* ---------- modals ---------- */
function modal(html,cls=''){let m=$('#modal');if(!m){m=document.createElement('div');m.id='modal';m.className='modal';document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m)close()})}
  m.innerHTML=`<div class="card box ${cls}"><button class="x" aria-label="Close">✕</button>${html}</div>`;m.classList.add('open');$('.x',m).onclick=close;document.body.style.overflow='hidden';return m}
function close(){const m=$('#modal');if(!m)return;m.classList.remove('open');m.innerHTML='';document.body.style.overflow='';if(window.__film)window.__film.stop()}
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
window.BayaModal={open:modal,close};

/* bios */
$$('[data-bio]').forEach(p=>p.addEventListener('click',()=>{const t=document.getElementById(p.dataset.bio);if(t)modal(t.innerHTML)}));

/* brief / contact forms in modal */
$$('[data-brief]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const name=b.dataset.brief,kind=b.dataset.kind||'Product brief';
  modal(`<div class="eyebrow">${kind}</div><h3 style="font-size:28px">${name}</h3><p style="margin:10px 0 24px">Tell us a little about yourself and we'll send it over.</p>
  <form class="form" data-form><label>First name<input required name="first"></label><label>Last name<input required name="last"></label><label class="full">Work email<input type="email" required name="email"></label><label>Company<input required name="company"></label><label>Role<input name="role"></label><input type="hidden" name="product" value="${name}"><div class="full"><button class="btn btn-primary">Request ${kind.toLowerCase()}</button></div><div class="ok">Thanks. We'll be in touch shortly.</div></form>`);wireForms()}));
function wireForms(){$$('form[data-form]').forEach(f=>{if(f.__w)return;f.__w=1;f.addEventListener('submit',e=>{e.preventDefault();f.classList.add('sent');$$('input,select,textarea,button',f).forEach(x=>x.disabled=true)})})}
wireForms();

/* ---------- paths explorer ---------- */
$$('[data-paths]').forEach(w=>{const sl=$('input',w),cv=$('canvas',w),ctx=cv.getContext('2d'),MIN=4,MAX=64;
  const toN=v=>Math.round(Math.exp(Math.log(MIN)+(Math.log(MAX)-Math.log(MIN))*v/100)),toV=n=>(Math.log(n)-Math.log(MIN))/(Math.log(MAX)-Math.log(MIN))*100;
  function size(){const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.width*d;ctx.setTransform(d,0,0,d,0,0);draw()}
  function draw(){const n=toN(+sl.value),W=cv.getBoundingClientRect().width,c=W/2,R=W*.44;ctx.clearRect(0,0,W,W);
    $('[data-pc]',w).textContent=(n*(n-1)/2).toLocaleString();$('[data-pn]',w).textContent=n.toLocaleString();sl.style.setProperty('--p',sl.value+'%');
    $('[data-ps]',w).innerHTML=n<=6?'A small die: <b>almost any topology works.</b>':n<=14?'<b>Congestion begins.</b> Agents compete for shared links.':n<=24?'<b>Every agent added multiplies the paths.</b> Ordering and deadlock analysis get hard.':n<=40?'<b>Conventional NoCs run out.</b> Paths outgrow ad-hoc fabrics.':'<b>Multi-chiplet scale.</b> One WeaveIP fabric spans up to 256 chiplets.';
    const sh=n,pts=[];for(let i=0;i<sh;i++){const a=i/sh*Math.PI*2-Math.PI/2;pts.push([c+Math.cos(a)*R,c+Math.sin(a)*R])}
    const al=Math.max(.06,Math.min(.55,9/sh));ctx.lineWidth=n>40?.7:1;const g=ctx.createLinearGradient(0,0,W,W);g.addColorStop(0,`rgba(47,140,255,${al})`);g.addColorStop(1,`rgba(46,230,182,${al})`);ctx.strokeStyle=g;ctx.beginPath();
    for(let i=0;i<sh;i++)for(let j=i+1;j<sh;j++){ctx.moveTo(...pts[i]);ctx.lineTo(...pts[j])}ctx.stroke();
    const r=Math.max(2.4,Math.min(7,70/sh));ctx.fillStyle='#e9effc';pts.forEach(q=>{ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill()});
    if(n>sh){ctx.fillStyle='rgba(148,164,198,.9)';ctx.font='12px "JetBrains Mono"';ctx.textAlign='center';ctx.fillText(`showing 160 of ${n.toLocaleString()}`,c,c+4)}}
  sl.addEventListener('input',draw);$$('.rticks button',w).forEach(b=>b.onclick=()=>{sl.value=toV(+b.dataset.n);draw()});sl.value=toV(16);addEventListener('resize',size);size()});

/* ---------- unify: N separate fabrics vs one ---------- */
$$('[data-unify]').forEach(w=>{const svg=$('svg',w),NS='http://www.w3.org/2000/svg';
  const fabrics=[['Non-coherent','#7cc4ff'],['Coherent CPU','#2ee6b6'],['Multi-socket coherent','#2ee6c5'],['IO-coherent + cache','#27d3f5'],['Custom protocol','#9b7dff'],['AI multicast','#b49bff'],['Memory / HBM','#ffc531'],['PCIe / CXL I/O','#ff9e5e'],['Peripheral','#97a7c8'],['Die-to-die','#ff5d7a']];
  const W=1000,H=440;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const el=(t,a,p=svg)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
  // unified mesh coords
  const cols=8,rows=4,ux=W/2-cols*44,uy=H/2-rows*44+10,mesh=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)mesh.push([ux+c*88+44,uy+r*88+20]);
  const meshG=el('g',{opacity:0,style:'transition:opacity 1s .6s'});
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const [x,y]=mesh[r*cols+c];if(c<cols-1)el('line',{x1:x,y1:y,x2:x+88,y2:y,stroke:'url(#ug)','stroke-width':3,'stroke-linecap':'round'},meshG);if(r<rows-1)el('line',{x1:x,y1:y,x2:x,y2:y+88,stroke:'url(#ug)','stroke-width':3,'stroke-linecap':'round'},meshG)}
  const defs=el('defs',{});const lg=el('linearGradient',{id:'ug',x1:0,x2:W,y1:0,y2:0,gradientUnits:'userSpaceOnUse'},defs);el('stop',{offset:0,'stop-color':'#2f8cff'},lg);el('stop',{offset:1,'stop-color':'#2ee6b6'},lg);
  mesh.forEach(([x,y])=>el('rect',{x:x-6,y:y-6,width:12,height:12,rx:3,fill:'#0b1838',stroke:'#7cc4ff','stroke-width':1.5},meshG));
  const label=el('text',{x:W/2,y:H-22,'text-anchor':'middle','font-family':'JetBrains Mono','font-size':13,fill:'#97a7c8',opacity:0,style:'transition:opacity .8s 1s'});label.textContent='ONE UNIFIED TRANSPORT · SHARED WIRES & BUFFERS · ONE INTEGRATION FLOW';
  // separate fabrics: 5x2 grid of small nets
  const groups=fabrics.map((f,i)=>{const gx=30+(i%5)*192,gy=30+Math.floor(i/5)*205;const g=el('g',{style:'transition:transform 1.1s cubic-bezier(.6,.1,.2,1),opacity 1s'});g.dataset.x=gx;g.dataset.y=gy;
    el('rect',{x:gx,y:gy,width:176,height:185,rx:12,fill:'rgba(16,32,66,.55)',stroke:f[1],'stroke-opacity':.45},g);
    const t=el('text',{x:gx+14,y:gy+26,'font-family':'Poppins','font-size':13,'font-weight':500,fill:f[1]},g);t.textContent=f[0];
    const nx=gx+28,ny=gy+56;for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=nx+c*60,y=ny+r*48;if(c<2)el('line',{x1:x,y1:y,x2:x+60,y2:y,stroke:f[1],'stroke-opacity':.6,'stroke-width':2},g);if(r<2)el('line',{x1:x,y1:y,x2:x,y2:y+48,stroke:f[1],'stroke-opacity':.6,'stroke-width':2},g);}
    for(let r=0;r<3;r++)for(let c=0;c<3;c++)el('rect',{x:nx+c*60-5,y:ny+r*48-5,width:10,height:10,rx:2,fill:'#0b1838',stroke:f[1]},g);
    const pk=el('circle',{r:4,fill:f[1]},g);g.__pk=pk;g.__base=[nx,ny];return g});
  // packets on unified mesh
  const upk=[...Array(14)].map((_,i)=>el('circle',{r:4.5,fill:fabrics[i%10][1],opacity:0},meshG));
  let unified=false,t0=performance.now();
  const meters={sep:['Many','Repeated','Many','Duplicated'],uni:['1','Once','1','66%·33%']};
  function setMeters(m){$$('[data-m]',w).forEach((e,i)=>{e.textContent=meters[m][i];e.style.color=m==='uni'?'var(--teal)':'#fff'});$$('[data-ml]',w).forEach((e,i)=>e.textContent=e.dataset[m])}
  function set(u){unified=u;$$('.pills button',w).forEach(b=>b.classList.toggle('on',(b.dataset.u==='1')===u));
    groups.forEach((g,i)=>{if(u){const [mx,my]=mesh[(i*3)%mesh.length];g.style.transform=`translate(${mx-+g.dataset.x-88}px,${my-+g.dataset.y-92}px) scale(.0)`;g.style.transformOrigin=`${+g.dataset.x+88}px ${+g.dataset.y+92}px`;g.style.opacity=0}else{g.style.transform='none';g.style.opacity=1}});
    meshG.setAttribute('opacity',u?1:0);label.setAttribute('opacity',u?1:0);upk.forEach(p=>p.setAttribute('opacity',u?1:0));setMeters(u?'uni':'sep')}
  let auto=null;function schedule(){clearTimeout(auto);const d=unified?6500:4200;w.style.setProperty('--ud',d+'ms');const on=$('.pills button.on',w);if(on){on.classList.remove('tick');void on.offsetWidth;on.classList.add('tick')}
    auto=setTimeout(()=>{if(!svg.isConnected)return;set(!unified);schedule()},d)}
  $$('.pills button',w).forEach(b=>b.onclick=()=>{set(b.dataset.u==='1');$$('.pills button',w).forEach(x=>x.classList.remove('tick'));if(!RM)schedule()});set(false);
  // auto-cycle between separate and unified while on screen
  onIn(w,()=>{if(!RM)schedule()});
  const paths=upk.map((_,i)=>({a:(i*5)%mesh.length,b:(i*11+7)%mesh.length,p:Math.random(),s:.004+Math.random()*.004}));
  function route(a,b){const ra=Math.floor(a/cols),ca=a%cols,rb=Math.floor(b/cols),cb=b%cols,pts=[mesh[a]];let c=ca,r=ra;while(c!==cb){c+=Math.sign(cb-c);pts.push(mesh[r*cols+c])}while(r!==rb){r+=Math.sign(rb-r);pts.push(mesh[r*cols+c])}return pts}
  paths.forEach(p=>p.pts=route(p.a,p.b));
  function frame(n){if(!svg.isConnected)return;const t=Math.max(0,(n-t0)/1000);
    groups.forEach((g,i)=>{const [nx,ny]=g.__base,k=(((t*.6+i*.17)%1)+1)%1,seg=k*4,s=Math.max(0,Math.min(3,Math.floor(seg))),f=seg-s;const P=[[0,0],[2,0],[2,2],[0,2],[0,0]];const a=P[s],b=P[s+1];g.__pk.setAttribute('cx',nx+(a[0]+(b[0]-a[0])*f)*60);g.__pk.setAttribute('cy',ny+(a[1]+(b[1]-a[1])*f)*48)});
    if(unified)paths.forEach((p,i)=>{p.p+=p.s;if(p.p>=1){p.p=0;p.a=p.b;p.b=(p.b*7+3+i)%mesh.length;if(p.b===p.a)p.b=(p.b+5)%mesh.length;p.pts=route(p.a,p.b)}const L=p.pts.length-1;if(L<1)return;const q=p.p*L,s=Math.min(Math.floor(q),L-1),f=q-s,A=p.pts[s],B=p.pts[s+1];upk[i].setAttribute('cx',A[0]+(B[0]-A[0])*f);upk[i].setAttribute('cy',A[1]+(B[1]-A[1])*f)});
    if(!RM)requestAnimationFrame(frame)}
  requestAnimationFrame(frame)});

/* ---------- hero fx canvases ---------- */
const COLORS=['#2f8cff','#27d3f5','#2ee6b6','#ffc531'];
function fx(cv){const ctx=cv.getContext('2d'),mode=cv.dataset.fx||'mesh',host=cv.parentElement;let W,H,d,st={},mouse={x:-999,y:-999},t0=performance.now(),vis=true;
  const fade=x=>(W<980||host.classList.contains('centered'))?1:Math.max(0,Math.min(1,(x-W*.3)/(W*.3)));
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
  host.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top});host.addEventListener('mouseleave',()=>mouse.x=mouse.y=-999);
  function build(){d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);st={};init[mode]&&init[mode]()}
  const init={
    mesh(){const cell=W<700?64:Math.max(70,Math.min(96,W/16));st.cell=cell;st.cols=Math.ceil(W/cell)+1;st.rows=Math.ceil(H/cell)+1;const ox=(W-(st.cols-1)*cell)/2,oy=(H-(st.rows-1)*cell)/2;st.nodes=[];
      for(let r=0;r<st.rows;r++)for(let c=0;c<st.cols;c++)st.nodes.push({c,r,x:ox+c*cell,y:oy+r*cell,heat:0,big:Math.random()<.08});st.pk=[]},
    chiplet(){init.mesh();st.nodes.forEach(n=>n.big=false);st.dies=[];const cs=st.cell*3;for(let x=st.nodes[0].x+st.cell*.5;x<W;x+=cs)for(let y=st.nodes[0].y+st.cell*.5;y<H;y+=cs)st.dies.push([x,y,cs-st.cell])},
    dots(){st.p=[];const n=Math.min(260,Math.floor(W*H/5200));for(let i=0;i<n;i++)st.p.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,c:COLORS[i%4]})},
    switch(){st.ports=[];const n=W<700?18:34;for(let i=0;i<n;i++){st.ports.push({side:0,y:(i+.5)/n},{side:1,y:(i+.5)/n})}st.pk=[]},
    tree(){st.levels=[1,2,4,8,16];st.pk=[]},
    flow(){st.lanes=[...Array(9)].map((_,i)=>({y:(i+1)/10,s:.4+Math.random()*.8,c:COLORS[i%4],o:Math.random()*1000}))}
  };
  function spawnMesh(){const {cols,rows,nodes}=st,N=(c,r)=>nodes[r*cols+c],min=W<980?0:Math.floor(cols*.42);const a=N(min+Math.floor(Math.random()*(cols-min)),Math.floor(Math.random()*rows)),b=N(min+Math.floor(Math.random()*(cols-min)),Math.floor(Math.random()*rows));if(!a||!b||a===b)return;
    const path=[a];let c=a.c,r=a.r;while(c!==b.c){c+=Math.sign(b.c-c);path.push(N(c,r))}while(r!==b.r){r+=Math.sign(b.r-r);path.push(N(c,r))}st.pk.push({path,i:0,p:0,sp:.035+Math.random()*.04,col:COLORS[Math.random()*4|0],trail:[]})}
  function drawMesh(t){const {nodes,cell,cols,rows}=st;ctx.lineWidth=1;
    for(const n of nodes){const f=fade(n.x);if(f<=0)continue;ctx.strokeStyle=`rgba(90,140,255,${.14*f})`;ctx.beginPath();if(n.c<cols-1){ctx.moveTo(n.x,n.y);ctx.lineTo(n.x+cell,n.y)}if(n.r<rows-1){ctx.moveTo(n.x,n.y);ctx.lineTo(n.x,n.y+cell)}ctx.stroke();
      if(n.big){ctx.strokeStyle=`rgba(46,230,182,${.22*f})`;ctx.fillStyle=`rgba(46,230,182,${.035*f})`;ctx.beginPath();ctx.rect(n.x+cell*.16,n.y+cell*.16,cell*.68,cell*.68);ctx.fill();ctx.stroke()}}
    if(st.dies)for(const [x,y,s] of st.dies){const f=fade(x+s/2);if(f<=0)continue;ctx.strokeStyle=`rgba(46,230,182,${.28*f})`;ctx.lineWidth=1.2;ctx.fillStyle=`rgba(46,230,182,${.03*f})`;ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,s,s,10):ctx.rect(x,y,s,s);ctx.fill();ctx.stroke();ctx.fillStyle=`rgba(255,197,49,${.5*f})`;for(let k=0;k<4;k++){ctx.fillRect(x+s+st.cell*.35,y+s*(k+1)/5-2,st.cell*.3,4)}}
    if(!RM&&st.pk.length<(W<700?14:32)&&Math.random()<.5)spawnMesh();
    for(let k=st.pk.length-1;k>=0;k--){const P=st.pk[k],a=P.path[P.i],b=P.path[P.i+1];if(!b){a.heat=1;st.pk.splice(k,1);continue}P.p+=P.sp;if(P.p>=1){P.p=0;P.i++;a.heat=Math.max(a.heat,.6);continue}
      const x=a.x+(b.x-a.x)*P.p,y=a.y+(b.y-a.y)*P.p;P.trail.push([x,y]);if(P.trail.length>14)P.trail.shift();const f=fade(x);if(f<=0)continue;
      ctx.strokeStyle=P.col;ctx.lineWidth=2;for(let i=1;i<P.trail.length;i++){ctx.globalAlpha=i/P.trail.length*.7*f;ctx.beginPath();ctx.moveTo(...P.trail[i-1]);ctx.lineTo(...P.trail[i]);ctx.stroke()}
      ctx.globalAlpha=f;ctx.fillStyle=P.col;ctx.shadowColor=P.col;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(x,y,2.6,0,7);ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=1}
    for(const n of nodes){const f=fade(n.x);if(f<=0)continue;const md=Math.max(0,1-Math.hypot(n.x-mouse.x,n.y-mouse.y)/180);n.heat*=.95;const h=Math.max(n.heat,md*.9),pu=.5+.5*Math.sin(t*1.4+n.c*.6+n.r*.4),s=3.2+h*3;
      ctx.fillStyle=`rgba(${120+h*100|0},${180+h*60|0},255,${(.28+.12*pu+h*.6)*f})`;ctx.fillRect(n.x-s/2,n.y-s/2,s,s);if(h>.15){ctx.strokeStyle=`rgba(39,211,245,${h*.5*f})`;ctx.strokeRect(n.x-s,n.y-s,s*2,s*2)}}}
  const draw={
    mesh:drawMesh,chiplet:drawMesh,
    dots(t){const p=st.p;for(const a of p){a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>W)a.vx*=-1;if(a.y<0||a.y>H)a.vy*=-1}
      for(let i=0;i<p.length;i++){const a=p[i];const fa=fade(a.x);for(let j=i+1;j<p.length;j++){const b=p[j],dx=a.x-b.x,dy=a.y-b.y,dd=dx*dx+dy*dy;if(dd<9000){ctx.strokeStyle=`rgba(90,150,255,${(1-dd/9000)*.22*fa})`;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
        const md=Math.max(0,1-Math.hypot(a.x-mouse.x,a.y-mouse.y)/160);ctx.fillStyle=a.c;ctx.globalAlpha=(.45+md*.55)*fa;ctx.beginPath();ctx.arc(a.x,a.y,1.6+md*2.2,0,7);ctx.fill();ctx.globalAlpha=1}},
    switch(t){const cx=W<980?W/2:W*.7,cy=H/2,cw=Math.min(W*.22,280),ch=Math.min(H*.6,420),x0=cx-cw/2,y0=cy-ch/2,L=W<980?20:W*.42,R=W-20;
      const n=12;ctx.strokeStyle='rgba(46,230,182,.35)';ctx.lineWidth=1;for(let i=0;i<=n;i++){ctx.beginPath();ctx.moveTo(x0+cw*i/n,y0);ctx.lineTo(x0+cw*i/n,y0+ch);ctx.stroke();ctx.beginPath();ctx.moveTo(x0,y0+ch*i/n);ctx.lineTo(x0+cw,y0+ch*i/n);ctx.stroke()}
      for(let r=0;r<n;r++)for(let c=0;c<n;c++){const yel=(r>3&&r<8)||(c>3&&c<8);const pu=.5+.5*Math.sin(t*2+r*.7+c*.5);ctx.fillStyle=yel?`rgba(255,197,49,${.15+.25*pu})`:`rgba(39,211,245,${.1+.2*pu})`;ctx.fillRect(x0+cw*c/n+2,y0+ch*r/n+2,cw/n-4,ch/n-4)}
      ctx.lineWidth=1.2;st.ports.forEach((p,i)=>{const y=y0+ch*p.y,xs=p.side?x0+cw:x0,xe=p.side?R:L;ctx.strokeStyle='rgba(47,140,255,.25)';ctx.beginPath();ctx.moveTo(xs,y);ctx.bezierCurveTo((xs+xe)/2,y,(xs+xe)/2,y+(p.y-.5)*60,xe,y+(p.y-.5)*60);ctx.stroke()});
      if(!RM&&st.pk.length<40&&Math.random()<.6)st.pk.push({a:Math.random()*st.ports.length/2|0,b:Math.random()*st.ports.length/2|0,p:0,c:COLORS[Math.random()*4|0]});
      for(let k=st.pk.length-1;k>=0;k--){const P=st.pk[k];P.p+=.012;if(P.p>1){st.pk.splice(k,1);continue}const ya=y0+ch*((P.a+.5)/(st.ports.length/2)),yb=y0+ch*((P.b+.5)/(st.ports.length/2));let x,y;
        if(P.p<.4){const q=P.p/.4;x=L+(x0-L)*q;y=ya+(1-q)*((ya-y0)/ch-.5)*60}else if(P.p<.6){const q=(P.p-.4)/.2;x=x0+cw*q;y=ya+(yb-ya)*q}else{const q=(P.p-.6)/.4;x=x0+cw+(R-x0-cw)*q;y=yb+q*((yb-y0)/ch-.5)*60}
        ctx.fillStyle=P.c;ctx.shadowColor=P.c;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(x,y,2.4,0,7);ctx.fill();ctx.shadowBlur=0}},
    tree(t){const lv=st.levels,x0=W<980?40:W*.45,x1=W-40,top=H*.14,bot=H*.86,pos=[];
      lv.forEach((n,i)=>{const y=top+(bot-top)*i/(lv.length-1);pos.push([...Array(n)].map((_,j)=>[x0+(x1-x0)*(j+.5)/n,y]))});
      ctx.lineWidth=1.2;for(let i=0;i<pos.length-1;i++)pos[i].forEach((p,j)=>{[pos[i+1][2*j],pos[i+1][2*j+1]].forEach(q=>{ctx.strokeStyle='rgba(46,230,182,.28)';ctx.beginPath();ctx.moveTo(p[0],p[1]+12);ctx.bezierCurveTo(p[0],(p[1]+q[1])/2,q[0],(p[1]+q[1])/2,q[0],q[1]-12);ctx.stroke()})});
      const names=['MEMORY','L3 · SLC','L2','L1','CORE'];pos.forEach((row,i)=>row.forEach(([x,y],j)=>{const w=Math.min(110,(x1-x0)/row.length-10),pu=.5+.5*Math.sin(t*1.6+i+j*.8);ctx.fillStyle=`rgba(46,230,182,${.06+.08*pu})`;ctx.strokeStyle=`rgba(46,230,182,${.35+.3*pu})`;ctx.beginPath();ctx.roundRect?ctx.roundRect(x-w/2,y-12,w,24,6):ctx.rect(x-w/2,y-12,w,24);ctx.fill();ctx.stroke();
        if(w>40){ctx.fillStyle='rgba(200,255,240,.7)';ctx.font='10px "JetBrains Mono"';ctx.textAlign='center';ctx.fillText(names[i],x,y+3.5)}}));
      if(!RM&&st.pk.length<26&&Math.random()<.4){const leaf=Math.random()*16|0,up=Math.random()<.5;st.pk.push({leaf,p:0,up,c:up?'#ffc531':'#27d3f5'})}
      for(let k=st.pk.length-1;k>=0;k--){const P=st.pk[k];P.p+=.01;if(P.p>1){st.pk.splice(k,1);continue}const L=lv.length-1,q=P.up?P.p:1-P.p,lvl=L-q*L,i=Math.floor(lvl),f=lvl-i;const idx=l=>P.leaf>>(L-l);const a=pos[i][idx(i)],b=pos[Math.min(i+1,L)][idx(Math.min(i+1,L))];
        const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;ctx.fillStyle=P.c;ctx.shadowColor=P.c;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(x,y,2.6,0,7);ctx.fill();ctx.shadowBlur=0}},
    flow(t){st.lanes.forEach(l=>{const y=H*l.y,f0=W<980?0:W*.35;const g=ctx.createLinearGradient(f0,0,W,0);g.addColorStop(0,'rgba(47,140,255,0)');g.addColorStop(1,'rgba(47,140,255,.22)');ctx.strokeStyle=g;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(f0,y);ctx.lineTo(W,y);ctx.stroke();
      for(let k=0;k<5;k++){const x=f0+((t*80*l.s+l.o+k*260)%(W-f0+200))-100;const a=fade(x);ctx.fillStyle=l.c;ctx.globalAlpha=a*.85;ctx.fillRect(x,y-2,26,4);ctx.globalAlpha=a*.25;ctx.fillRect(x-40,y-1,40,2);ctx.globalAlpha=1}})}
  };
  function frame(n){if(!cv.isConnected)return;if(vis){ctx.clearRect(0,0,W,H);(draw[mode]||draw.mesh)((n-t0)/1000)}if(!RM)requestAnimationFrame(frame)}
  addEventListener('resize',build);build();if(RM){for(let i=0;i<10;i++)frame(performance.now())}else requestAnimationFrame(frame)}
$$('canvas.fx').forEach(fx);

/* ---------- sticky in-page section nav (scrollspy) ---------- */
$$('.subnav').forEach(sn=>{const links=$$('a',sn),ids=links.map(a=>a.getAttribute('href').split('#')[1]).filter(Boolean);
  const secs=ids.map(id=>document.getElementById(id)).filter(Boolean);
  const spy=()=>{let cur=secs[0];for(const s of secs){if(s.getBoundingClientRect().top<180)cur=s}
    links.forEach(a=>{const on=a.getAttribute('href').endsWith('#'+(cur&&cur.id));a.classList.toggle('on',on);if(on){const r=a.getBoundingClientRect(),pr=sn.getBoundingClientRect();if(r.left<pr.left||r.right>pr.right)sn.querySelector('.subnav-in').scrollTo({left:a.offsetLeft-40,behavior:'smooth'})}})};
  addEventListener('scroll',spy,{passive:true});spy()});

/* ---------- films v3: kinetic canvas engine ---------- */
const TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const eo=t=>1-Math.pow(1-cl(t),3),eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},bk=t=>{t=cl(t);const a=1.70158,b=a+1;return 1+b*Math.pow(t-1,3)+a*Math.pow(t-1,2)};
const HF='Poppins, system-ui, sans-serif',MF='"JetBrains Mono", ui-monospace, monospace';
const imgSrc=n=>(window.__IMGMAP&&window.__IMGMAP[n])||('assets/img/'+n);
const IMGS={};function getImg(n){if(!IMGS[n]){const i=new Image();i.src=imgSrc(n);IMGS[n]=i}return IMGS[n]}
function grad(c,x0,x1,stops){const g=c.createLinearGradient(x0,0,x1,0);(stops||['#fff','#9fd3ff','#2ee6b6']).forEach((s,i,a)=>g.addColorStop(i/(a.length-1),s));return g}
/* kinetic words: *highlight* spans, | = line break */
function kt(c,s,x,y,size,t,o={}){if(t<=0)return;const st=o.st??.055,du=o.du??.42,w=o.w||600,lh=size*1.12;c.font=`${w} ${size}px ${HF}`;c.textBaseline='alphabetic';
  const lines=[[]];let hl=false;s.split(' ').forEach(tok=>{if(tok==='|'){lines.push([]);return}let h=hl;if(tok.startsWith('*')){h=true;hl=true;tok=tok.slice(1)}let end=false;if(tok.endsWith('*')){tok=tok.slice(0,-1);end=true}lines[lines.length-1].push({t:tok,h});if(end)hl=false});
  let sp=c.measureText(' ').width;const mw=o.mw||c.canvas.clientWidth*(o.align==='center'||!o.align?.9:.86);let widest=0;lines.forEach(ln=>{const w2=ln.reduce((a,b)=>a+c.measureText(b.t).width,0)+sp*(ln.length-1);widest=Math.max(widest,w2)});
  if(widest>mw){size*=mw/widest;c.font=`${w} ${size}px ${HF}`;sp=c.measureText(' ').width}const lh2=size*1.12;let idx=0;lines.forEach((ln,li)=>{ln.forEach(wd=>wd.w=c.measureText(wd.t).width);const tw=ln.reduce((a,b)=>a+b.w,0)+sp*(ln.length-1);let xx=o.align==='left'?x:o.align==='right'?x-tw:x-tw/2;const yy=y+li*lh2;let hs=null,he=null,px=xx;ln.forEach(wd=>{if(wd.h){if(hs===null)hs=px;he=px+wd.w}px+=wd.w+sp});
    ln.forEach(wd=>{const p=cl((t-idx*st)/du);idx++;if(p>0){const e=eo(p);c.save();c.globalAlpha*=e;c.translate(0,(1-e)*size*.5);if(c.filter!==undefined&&p<1)c.filter=`blur(${(1-e)*5}px)`;c.fillStyle=wd.h?grad(c,hs,he,o.hc||['#bfe3ff','#7cc4ff','#2ee6b6']):(o.color||'#eef3ff');c.fillText(wd.t,xx,yy);c.restore()}xx+=wd.w+sp})})}
function lab(c,s,x,y,size,col,align='left',a=1){c.save();c.globalAlpha*=a;c.font=`500 ${size}px ${MF}`;c.fillStyle=col;c.textAlign=align;c.fillText(s.toUpperCase().split('').join(String.fromCharCode(8202)),x,y);c.restore()}
function big(c,s,x,y,size,fill,align='left',a=1){c.save();c.globalAlpha*=a;c.font=`700 ${size}px ${HF}`;c.textAlign=align;const w=c.measureText(s).width;const x0=align==='center'?x-w/2:align==='right'?x-w:x;c.fillStyle=fill==='grad'?grad(c,x0,x0+w):fill==='amber'?grad(c,x0,x0+w,['#ffd76a','#ff9e3d']):fill;c.fillText(s,x,y);c.restore()}
function glowDot(c,x,y,r,col,b=16){c.save();c.fillStyle=col;c.shadowColor=col;c.shadowBlur=b;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore()}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function chip(c,x,y,s,T,a=1){c.save();c.globalAlpha*=a;c.fillStyle='#0b1734';c.strokeStyle='rgba(255,158,94,.9)';c.lineWidth=Math.max(1,s*.012);c.shadowColor='rgba(255,158,94,.4)';c.shadowBlur=s*.12;rr(c,x,y,s,s,s*.07);c.fill();c.shadowBlur=0;c.stroke();
  const N=8,p=s*.06,ts=(s-p*2)/N;for(let a2=0;a2<N;a2++)for(let b=0;b<N;b++){const e=a2===0||a2===N-1,d=(b===0||b===N-1)&&!e;c.fillStyle=e?'#27d3f5':d?'#ffc531':'#3a64a8';c.globalAlpha=a*(e||d?.9:.45+.35*Math.sin(T*4+a2*.7+b*.5));c.fillRect(x+p+b*ts+ts*.1,y+p+a2*ts+ts*.1,ts*.8,ts*.8)}c.restore()}
const CODE_LINES=['import fabric_studio_lib as fsl','chi = fsl.define_chi_protocol(addr_w=46)','ha = fsl.define_home_agent("ha", size=(2,2),','      cache_capacity=4*fsl.MB)','core = fsl.define_agent("core", size=(2,2))','core.add_interface("rn", type="rnc_f")','cc = fsl.define_subnoc("cc")','cc.add_instance("core", design=core)','fabric = fsl.elaborate(cc)   # ✓'];
function particlesFrom(img,W,H,maxW){try{const w=Math.round(maxW),h=Math.round(w*img.height/img.width),o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');x.drawImage(img,0,0,w,h);const d=x.getImageData(0,0,w,h).data,pts=[],step=Math.max(2,Math.round(w/150));
  for(let yy=0;yy<h;yy+=step)for(let xx=0;xx<w;xx+=step){const i=(yy*w+xx)*4;if(d[i+3]>140)pts.push({x:xx-w/2,y:yy-h/2,c:`rgb(${d[i]},${d[i+1]},${d[i+2]})`,sx:(Math.random()-.5)*W*1.6,sy:(Math.random()-.5)*H*1.6,dl:Math.random()*.35})}return {pts,w,h}}catch(e){return null}}

const S={ /* scene draw fns: (c,W,H,t,k,st,u) — t local seconds, u = W/1000 scale */
 compute(c,W,H,t,k,st,u){lab(c,'01 · The new bottleneck',W*.07,H*.13,13*u,'#27d3f5');kt(c,'Compute keeps *compounding.*',W*.07,H*.24,56*u,t-.1,{align:'left'});
   const x0=W*.07,x1=W*.96,y0=H*.9,p=eio(cl((t-.2)/2.1)),N=90,pts=[];for(let i=0;i<=N*p;i++){const q=i/N;pts.push([lerp(x0,x1,q),y0-Math.pow(q,3.1)*H*.5])}
   if(pts.length>1){c.save();c.lineWidth=5*u;c.strokeStyle=grad(c,x0,x1,['#2f8cff','#9b7dff','#ff5d7a']);c.shadowColor='#ff5d7a';c.shadowBlur=18*u;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.restore();const e=pts[pts.length-1];glowDot(c,e[0],e[1],7*u,'#fff',26*u);
     if(!st.sp)st.sp=[];if(Math.random()<.9)st.sp.push({x:e[0],y:e[1],vx:-Math.random()*3*u,vy:Math.random()*2*u,l:1});st.sp=st.sp.filter(q=>(q.l-=.03)>0);st.sp.forEach(q=>{q.x+=q.vx;q.y+=q.vy;c.globalAlpha=q.l;glowDot(c,q.x,q.y,2*u,'#ff8aa0',8);c.globalAlpha=1});
     big(c,'+60%',e[0]-80*u,e[1]+4*u,40*u,'#ff8aa0','right',cl((t-1.4)/.3));lab(c,'per year · processors',e[0]-80*u,e[1]+24*u,11*u,'#ff8aa0','right',cl((t-1.5)/.3))}},
 memory(c,W,H,t,k,st,u){const x0=W*.07,x1=W*.96,y0=H*.9;c.save();c.globalAlpha=.55;c.lineWidth=4*u;c.strokeStyle=grad(c,x0,x1,['#2f8cff','#9b7dff','#ff5d7a']);c.beginPath();for(let i=0;i<=90;i++){const q=i/90;const y=y0-Math.pow(q,3.1)*H*.5;i?c.lineTo(lerp(x0,x1,q),y):c.moveTo(x0,y)}c.stroke();c.restore();
   const p=eio(cl(t/1.6));c.save();c.fillStyle=`rgba(255,93,122,${.13+.06*Math.sin(t*8)})`;c.beginPath();for(let i=0;i<=90*p;i++){const q=i/90;c.lineTo(lerp(x0,x1,q),y0-Math.pow(q,3.1)*H*.5)}for(let i=Math.floor(90*p);i>=0;i--){const q=i/90;c.lineTo(lerp(x0,x1,q),y0-q*H*.06)}c.fill();
   c.lineWidth=5*u;c.strokeStyle='#ffc531';c.shadowColor='#ffc531';c.shadowBlur=14*u;c.beginPath();c.moveTo(x0,y0);c.lineTo(lerp(x0,x1,p),y0-p*H*.06);c.stroke();c.restore();
   big(c,'+7%',lerp(x0,x1,p)-10*u,y0-p*H*.06-18*u,34*u,'#ffc531','right',cl((t-.5)/.3));
   kt(c,'Memory crawls. The gap widens *50% a year.*',W*.07,H*.24,46*u,t-.15,{align:'left'});lab(c,'02 · Bandwidth',W*.07,H*.13,13*u,'#27d3f5')},
 energy(c,W,H,t,k,st,u){const cx=W*.64,cy=H*.66,R=eo(cl((t-.35)/1.5))*H*.29;c.save();const g=c.createRadialGradient(cx,cy,0,cx,cy,Math.max(1,R));g.addColorStop(0,'rgba(255,93,122,.5)');g.addColorStop(1,'rgba(255,93,122,.06)');c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill();c.strokeStyle='rgba(255,93,122,.85)';c.lineWidth=2*u;c.shadowColor='#ff5d7a';c.shadowBlur=20*u;c.stroke();c.restore();
   lab(c,'03 · Energy',W*.5,H*.11,13*u,'#27d3f5','center');kt(c,'Moving data costs *more than computing on it.*',W*.5,H*.21,46*u,t-.1);
   glowDot(c,W*.2,cy,4*u,'#2f8cff',14*u);lab(c,'32-bit add · 0.1 pJ',W*.2,cy+34*u,12*u,'#7cc4ff','center',cl(t/.4));
   const n=Math.round(1+6399*eio(cl((t-.4)/1.4)));big(c,n.toLocaleString()+'×',cx,cy+30*u,92*u,'#fff','center',cl((t-.3)/.2));lab(c,'DRAM read · 640 pJ',cx,cy+64*u,12*u,'#ffb3c0','center',cl((t-.6)/.3))},
 paths(c,W,H,t,k,st,u){lab(c,'04 · Chiplets & scale',W*.07,H*.13,13*u,'#27d3f5');kt(c,'Every chiplet *multiplies* the paths.',W*.07,H*.24,46*u,t-.1,{align:'left'});
   const n=Math.round(4*Math.pow(8,eio(cl((t-.2)/2.2)))),sh=n,cx=W*.73,cy=H*.64,R=H*.28,P=[];for(let i=0;i<sh;i++){const a=i/sh*TAU+t*.25;P.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R])}
   c.save();c.globalAlpha=Math.max(.1,Math.min(.55,8/sh));c.strokeStyle=grad(c,cx-R,cx+R,['#2f8cff','#2ee6b6']);c.lineWidth=.8*u;c.beginPath();for(let i=0;i<sh;i++)for(let j=i+1;j<sh;j++){c.moveTo(...P[i]);c.lineTo(...P[j])}c.stroke();c.restore();
   P.forEach(q=>glowDot(c,q[0],q[1],Math.max(2.2,5.5-sh/18)*u,'#e9effc',6));
   big(c,(n*(n-1)/2).toLocaleString(),W*.07,H*.62,92*u,'grad');lab(c,n.toLocaleString()+' agents → paths to keep coherent',W*.07,H*.62+34*u,13*u,'#97a7c8')},
 clock(c,W,H,t,k,st,u){lab(c,'05 · Time & risk',W*.07,H*.13,13*u,'#27d3f5');kt(c,'Less time. *More risk.*',W*.07,H*.24,56*u,t-.1,{align:'left'});
   const x0=W*.07,bw=W*.62,p=eio(cl((t-.4)/1.2));[['Concept to tape-out',lerp(1,.3,p),p<.5?'2–3 years':'9 months','#ffc531'],['First-silicon success',lerp(.33,.05,p),Math.round(lerp(33,5,p))+'%','#ff5d7a']].forEach(([l,f,v,col],i)=>{const y=H*(.47+i*.22);
     lab(c,l,x0,y-12*u,12*u,'#97a7c8');c.fillStyle='rgba(255,255,255,.05)';rr(c,x0,y,bw,40*u,8*u);c.fill();c.save();c.fillStyle=col;c.shadowColor=col;c.shadowBlur=16*u;rr(c,x0,y,Math.max(4,bw*f),40*u,8*u);c.fill();c.restore();big(c,v,x0+bw+20*u,y+32*u,38*u,col)})},
 reveal(c,W,H,t,k,st,u){const img=getImg('logo.webp');if(img.complete&&img.naturalWidth&&!st.lp)st.lp=particlesFrom(img,W,H,Math.min(W*.42,520))||'none';const cx=W*.5,cy=H*.42;
   if(t<.25){c.fillStyle=`rgba(200,240,255,${(1-t/.25)*.35})`;c.fillRect(0,0,W,H)}
   if(st.lp&&st.lp!=='none'){const p0=t;st.lp.pts.forEach(q=>{const e=eio(cl((p0-.1-q.dl)/1.2));const x=cx+lerp(q.sx,q.x,e),y=cy+lerp(q.sy,q.y,e);c.fillStyle=q.c;c.globalAlpha=.35+.65*e;c.fillRect(x-1.2*u,y-1.2*u,2.4*u,2.4*u)});c.globalAlpha=1;
     if(t>1.5){c.globalAlpha=cl((t-1.5)/.4);c.drawImage(img,cx-st.lp.w/2,cy-st.lp.h/2,st.lp.w,st.lp.h);c.globalAlpha=1}}
   else if(img.complete&&img.naturalWidth){const w=Math.min(W*.42,520),h=w*img.height/img.width,s=bk(cl(t/.8));c.save();c.globalAlpha=cl(t/.5);c.translate(cx,cy);c.scale(.6+.4*s,.6+.4*s);c.drawImage(img,-w/2,-h/2,w,h);c.restore()}
   const ring=cl((t-1.4)/.8);if(ring>0&&ring<1){c.strokeStyle=`rgba(39,211,245,${1-ring})`;c.lineWidth=2*u;c.beginPath();c.arc(cx,cy,ring*W*.5,0,TAU);c.stroke()}
   kt(c,'The connectivity platform *for every silicon.*',cx,H*.78,44*u,t-1.1)},
 unify(c,W,H,t,k,st,u){kt(c,'Many fabrics, many protocols. *One unified fabric.*',W*.5,H*.16,44*u,t-.05);const cols=['#7cc4ff','#2ee6b6','#2ee6c5','#27d3f5','#9b7dff','#b49bff','#ffc531','#ff9e5e','#97a7c8','#ff5d7a'],m=eio(cl((t-.7)/.6)),cx=W*.5,cy=H*.56;
   if(m>=1&&!st.sh){st.sh=1;st.shake=10*u}
   for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,rx=W*.36,ry=H*.28,gx=cx+Math.cos(a)*rx,gy=cy+Math.sin(a)*ry,s=lerp(56,10,m)*u,x=lerp(gx,cx,m),y=lerp(gy,cy,m);c.globalAlpha=(1-m*.95)*cl(t/.3);c.strokeStyle=cols[i];c.lineWidth=1.6*u;
     for(let q=0;q<3;q++){c.beginPath();c.moveTo(x-s/2,y-s/2+q*s/2);c.lineTo(x+s/2,y-s/2+q*s/2);c.stroke();c.beginPath();c.moveTo(x-s/2+q*s/2,y-s/2);c.lineTo(x-s/2+q*s/2,y+s/2);c.stroke()}}c.globalAlpha=1;
   const pop=bk(cl((t-1.25)/.45));if(pop>0){const bw=W*.5*pop,bh=H*.36*pop,nx=8,ny=4;c.save();c.strokeStyle=grad(c,cx-bw/2,cx+bw/2,['#2f8cff','#2ee6b6']);c.lineWidth=2.4*u;c.shadowColor='#27d3f5';c.shadowBlur=14*u;
     for(let q=0;q<=ny;q++){c.beginPath();c.moveTo(cx-bw/2,cy-bh/2+q*bh/ny);c.lineTo(cx+bw/2,cy-bh/2+q*bh/ny);c.stroke()}for(let q=0;q<=nx;q++){c.beginPath();c.moveTo(cx-bw/2+q*bw/nx,cy-bh/2);c.lineTo(cx-bw/2+q*bw/nx,cy+bh/2);c.stroke()}c.restore();
     for(let q=0;q<14;q++){const tt=(t*.7+q*.13)%1;glowDot(c,cx-bw/2+tt*bw,cy-bh/2+(q%5)*bh/4,3.2*u,cols[q%10],12*u)}}
   const names=['Calico','Cashmere','Chiffon-AI','NeuraScale','D2D IP','Hardened fabric'],ni=Math.floor(cl((t-1.4)/1.4)*names.length);if(t>1.4){c.font=`600 ${15*u}px ${HF}`;c.textAlign='center';const s=names.join('   ·   ');c.fillStyle='rgba(151,167,200,.6)';c.fillText(s,cx,H*.92);
     let acc=0;const full=c.measureText(s).width;names.forEach((nm,j)=>{const w=c.measureText(nm).width;if(j===Math.min(ni,5)){c.fillStyle='#fff';c.textAlign='left';c.fillText(nm,cx-full/2+acc,H*.92);c.textAlign='center'}acc+=w+c.measureText('   ·   ').width})}},
 scale(c,W,H,t,k,st,u){const steps=[[1,'100 Tb/s'],[2,'200 Tb/s'],[4,'400 Tb/s'],[16,'1.6 Pb/s']],si=Math.min(3,Math.floor(t/.62)),n=steps[si][0],LAY={1:[1,1],2:[2,1],4:[2,2],16:[4,4]},[cols,rows]=LAY[n];
   kt(c,'NeuraScale: *just add chiplets.*',W*.07,H*.17,44*u,t-.05,{align:'left'});big(c,steps[si][1],W*.07,H*.58,64*u,'amber','left');lab(c,n+(n>1?' chiplets':' chiplet')+' · non-blocking',W*.07,H*.58+28*u,13*u,'#ffc9a6','left');
   if(st.si!==si){st.si=si;st.shake=4*u}
   const area={x:W*.47,y:H*.27,w:W*.47,h:H*.66},s=Math.min(area.w/(cols+(cols-1)*.22),area.h/(rows+(rows-1)*.22)),g=s*.22,tw=cols*s+(cols-1)*g,th=rows*s+(rows-1)*g,x0=area.x+(area.w-tw)/2,y0=area.y+(area.h-th)/2;
   if(!st.ch)st.ch=[...Array(16)].map(()=>({x:W/2,y:H*.6,s:0}));st.ch.forEach((q,i)=>{const on=i<n,cq=i%cols,cr=Math.floor(i/cols);const tx=on?x0+cq*(s+g):q.x,ty=on?y0+cr*(s+g):q.y,ts=on?s:0;q.x=lerp(q.x,tx,.3);q.y=lerp(q.y,ty,.3);q.s=lerp(q.s,ts,.3);
     if(q.s>2){chip(c,q.x,q.y,q.s,t);if(on&&cq<cols-1){c.fillStyle='#ffc531';c.fillRect(q.x+q.s,q.y+q.s*.32,g,Math.max(2,q.s*.035));c.fillRect(q.x+q.s,q.y+q.s*.64,g,Math.max(2,q.s*.035))}if(on&&cr<rows-1){c.fillStyle='#ffc531';c.fillRect(q.x+q.s*.32,q.y+q.s,Math.max(2,q.s*.035),g);c.fillRect(q.x+q.s*.64,q.y+q.s,Math.max(2,q.s*.035),g)}}})},
 code(c,W,H,t,k,st,u){kt(c,'WeaverPro: *Python in. Fabric out.*',W*.5,H*.15,44*u,t-.05);const px=W*.06,py=H*.26,pw=W*.42,ph=H*.64;c.fillStyle='rgba(8,18,44,.9)';c.strokeStyle='rgba(126,166,255,.25)';c.lineWidth=1;rr(c,px,py,pw,ph,12*u);c.fill();c.stroke();
   ['#ff5f57','#febc2e','#28c840'].forEach((cc,i)=>glowDot(c,px+18*u+i*16*u,py+16*u,4*u,cc,0));c.font=`${14*u}px ${MF}`;let chars=Math.floor((t-.2)*95);c.textAlign='left';
   CODE_LINES.forEach((ln,i)=>{if(chars<=0)return;const s=ln.slice(0,chars);chars-=ln.length;const y=py+50*u+i*25*u;c.fillStyle=s.includes('fsl.')?'#cfe0ff':'#9fb3d9';c.fillText(s,px+18*u,y);if(chars<0&&Math.floor(t*4)%2){c.fillStyle='#27d3f5';c.fillRect(px+18*u+c.measureText(s).width+2,y-11*u,7*u,14*u)}});
   const gx=W*.56,gy=H*.28,gw=W*.38,gh=H*.48,nx=5,ny=4,N=[];for(let r=0;r<ny;r++)for(let q=0;q<nx;q++)N.push([gx+q*gw/(nx-1),gy+r*gh/(ny-1)]);
   N.forEach((p,i)=>{const a=bk(cl((t-.7-i*.045)/.35));if(a<=0)return;const q=i%nx,r=Math.floor(i/nx);c.strokeStyle='rgba(47,140,255,.6)';c.lineWidth=2*u;if(q<nx-1&&a>.9){c.beginPath();c.moveTo(...p);c.lineTo(...N[i+1]);c.stroke()}if(r<ny-1&&a>.9){c.beginPath();c.moveTo(...p);c.lineTo(...N[i+nx]);c.stroke()}
     c.save();c.translate(p[0],p[1]);c.scale(a,a);c.fillStyle='#0b1838';c.strokeStyle='#2f8cff';c.lineWidth=1.6*u;rr(c,-9*u,-9*u,18*u,18*u,4*u);c.fill();c.stroke();c.restore()});
   if(t>1.9){for(let q=0;q<8;q++){const tt=(t*.8+q*.125)%1;glowDot(c,gx+tt*gw,gy+(q%4)*gh/3,3*u,COLORS[q%4],10*u)}const a=bk(cl((t-2.1)/.35));c.save();c.translate(gx+gw/2,gy+gh+40*u);c.scale(a,a);c.fillStyle='rgba(46,230,182,.14)';c.strokeStyle='#2ee6b6';rr(c,-120*u,-16*u,240*u,32*u,16*u);c.fill();c.stroke();c.font=`500 ${12*u}px ${MF}`;c.fillStyle='#bff5e6';c.textAlign='center';c.fillText('✓ DEADLOCK-FREE · RTL GENERATED',0,4*u);c.restore()}},
 harden(c,W,H,t,k,st,u){kt(c,'Hardened fabric solution. *Tape-out ready.*',W*.5,H*.15,42*u,t-.05);const nx=10,ny=4,s=Math.min(W*.055,H*.085),gp=s*.16,tw=nx*s+(nx-1)*gp,x0=W/2-tw/2,y0=H*.28;
   for(let i=0;i<nx*ny;i++){const p=cl((t-.3-i*.028)/.22);if(p<=0)continue;const q=i%nx,r=Math.floor(i/nx),sc=lerp(1.7,1,eo(p));c.save();c.translate(x0+q*(s+gp)+s/2,y0+r*(s+gp)+s/2);c.scale(sc,sc);c.globalAlpha=eo(p);c.fillStyle='rgba(39,211,245,.14)';c.strokeStyle='#27d3f5';c.lineWidth=1.4*u;rr(c,-s/2,-s/2,s,s,4*u);c.fill();c.stroke();c.fillStyle=(q+r)%3?'#2ee6b6':'#ffc531';c.fillRect(-s/2+4*u,-s/2+4*u,s*.4,3*u);c.restore();if(i===nx*ny-1&&p>=1&&!st.sh){st.sh=1;st.shake=8*u}}
   const sy=H*.86;[['3×','faster time to market',W*.33],['60%','PPA uplift',W*.67]].forEach(([n,l,x],i)=>{const a=cl((t-1.5-i*.15)/.3);big(c,n,x,sy,64*u,'grad','center',a);lab(c,l,x,sy+24*u,12*u,'#97a7c8','center',a)})},
 transport(c,W,H,t,k,st,u){kt(c,'One transport. *Every protocol rides it.*',W*.5,H*.15,44*u,t-.05);const cx=W*.44,cy=H*.63,sx=Math.min(W*.26,300*u),sy=sx*.3,cols=['#2ee6b6','#9b7dff','#27d3f5','#2f8cff'],labs=['WeaverPro','AXI · CHI · Custom','QoS · RAS · FuSa · Security','Shared transport'];
   for(let i=3;i>=0;i--){const sep=eo(cl((t-.2-(3-i)*.12)/.6)),y=cy+(i-1.5)*H*.11*sep;c.save();c.globalAlpha=cl((t-(3-i)*.12)/.3);c.beginPath();c.moveTo(cx,y-sy);c.lineTo(cx+sx,y);c.lineTo(cx,y+sy);c.lineTo(cx-sx,y);c.closePath();c.fillStyle=i===3?'rgba(39,211,245,.18)':'rgba(16,32,66,.72)';c.fill();c.strokeStyle=cols[i];c.lineWidth=1.6*u;c.stroke();
     lab(c,labs[i],cx+sx+18*u,y+4*u,12*u,cols[i]);if(i===3)for(let q=0;q<7;q++){const tt=(t*.5+q/7)%1;glowDot(c,lerp(cx-sx,cx+sx,tt),y+Math.sin(q*2)*sy*.35,3.4*u,COLORS[q%4],12*u)}c.restore()}},
 correct(c,W,H,t,k,st,u){kt(c,'Correct by construction. *Deadlock-free.*',W*.5,H*.15,44*u,t-.05);const cx=W*.5,cy=H*.58,R=H*.24,N=6,P=[...Array(N)].map((_,i)=>[cx+Math.cos(i/N*TAU-Math.PI/2)*R,cy+Math.sin(i/N*TAU-Math.PI/2)*R]),bad=t<1.3;
   c.lineWidth=3*u;for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N],broken=!bad&&i===2;c.strokeStyle=bad?`rgba(255,93,122,${.6+.4*Math.sin(t*14)})`:broken?'rgba(255,255,255,.08)':'#2ee6b6';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
   P.forEach(p=>{c.fillStyle='#0b1838';c.strokeStyle=bad?'#ff5d7a':'#2ee6b6';c.lineWidth=2*u;rr(c,p[0]-12*u,p[1]-12*u,24*u,24*u,5*u);c.fill();c.stroke()});
   if(bad)lab(c,'cycle detected',cx,cy+5*u,13*u,'#ff8aa0','center');else{const a=bk(cl((t-1.3)/.4));c.save();c.translate(cx,cy);c.scale(a,a);glowDot(c,0,0,30*u,'rgba(46,230,182,.25)',20*u);c.strokeStyle='#2ee6b6';c.lineWidth=4*u;c.beginPath();c.moveTo(-12*u,0);c.lineTo(-3*u,9*u);c.lineTo(14*u,-10*u);c.stroke();c.restore();if(!st.sh){st.sh=1;st.shake=6*u}}},
 grow(c,W,H,t,k,st,u){kt(c,'From one die to *256 chiplets.*',W*.07,H*.17,46*u,t-.05,{align:'left'});const n=Math.round(Math.pow(256,eio(cl((t-.2)/1.8)))),side=Math.ceil(Math.sqrt(n)),area=Math.min(W*.5,H*.62),s=Math.min(area/side,area*.42),x0=W*.62-Math.min(area,s*side)/2,y0=H*.3;
   big(c,String(n),W*.07,H*.62,110*u,'grad');lab(c,'chiplets on one fabric',W*.07,H*.62+30*u,13*u,'#97a7c8');
   for(let i=0;i<n;i++){const q=i%side,r=Math.floor(i/side);c.fillStyle=i===n-1?'#ffc531':'rgba(255,158,94,.75)';c.globalAlpha=.85;rr(c,x0+q*s+s*.08,y0+r*s+s*.08,s*.84,s*.84,Math.max(1,s*.12));c.fill()}c.globalAlpha=1},
 analyze(c,W,H,t,k,st,u){kt(c,'See every bottleneck *before RTL.*',W*.5,H*.15,44*u,t-.05);const nx=7,ny=4,gx=W*.14,gy=H*.32,gw=W*.72,gh=H*.52;if(!st.h)st.h=[...Array(nx*ny*2)].map(()=>Math.random());
   let e=0;for(let r=0;r<ny;r++)for(let q=0;q<nx;q++){const x=gx+q*gw/(nx-1),y=gy+r*gh/(ny-1);[[1,0],[0,1]].forEach(([dx,dy])=>{if(q+dx>=nx||r+dy>=ny){e++;return}const hv=Math.pow(st.h[e++],3),heat=cl((t-.4)/1)*hv;c.strokeStyle=heat>.75?'#ff5d7a':heat>.5?'#ffc531':'rgba(46,230,182,.7)';c.lineWidth=(2+heat*5)*u;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*gw/(nx-1),y+dy*gh/(ny-1));c.stroke()})}
   for(let r=0;r<ny;r++)for(let q=0;q<nx;q++){c.fillStyle='#0b1838';c.strokeStyle='#7cc4ff';c.lineWidth=1.5*u;rr(c,gx+q*gw/(nx-1)-8*u,gy+r*gh/(ny-1)-8*u,16*u,16*u,4*u);c.fill();c.stroke()}
   lab(c,'link utilization',W*.86,H*.93,12*u,'#97a7c8','right',cl((t-1)/.3))},
 sysmodel(c,W,H,t,k,st,u){kt(c,'SystemStudio: one model. *Every view generated.*',W*.5,H*.15,40*u,t-.05);const cx=W*.5,cy=H*.58,views=['Integration RTL','Verification','Emulation','Physical design','Signoff'],srcs=['Specs','RTL','IP-XACT','3rd-party IP'];
   const a=bk(cl((t-.2)/.4));c.save();c.translate(cx,cy);c.scale(a,a);c.fillStyle='rgba(155,125,255,.18)';c.strokeStyle='#9b7dff';c.lineWidth=2*u;c.shadowColor='#9b7dff';c.shadowBlur=20*u;rr(c,-90*u,-34*u,180*u,68*u,14*u);c.fill();c.stroke();c.shadowBlur=0;c.font=`600 ${15*u}px ${HF}`;c.fillStyle='#fff';c.textAlign='center';c.fillText('Executable model',0,5*u);c.restore();
   srcs.forEach((s,i)=>{const y=cy+(i-1.5)*H*.13,x=W*.12,p=cl((t-.4-i*.08)/.3);c.globalAlpha=p;lab(c,s,x,y+4*u,12*u,'#7cc4ff');c.strokeStyle='rgba(124,196,255,.35)';c.lineWidth=1.2*u;c.beginPath();c.moveTo(x+110*u,y);c.bezierCurveTo(cx-160*u,y,cx-160*u,cy,cx-90*u,cy);c.stroke();c.globalAlpha=1});
   views.forEach((v,i)=>{const y=cy+(i-2)*H*.11,x=W*.88,p=bk(cl((t-1-i*.12)/.35));if(p<=0)return;c.strokeStyle='rgba(46,230,182,.4)';c.lineWidth=1.2*u;c.beginPath();c.moveTo(cx+90*u,cy);c.bezierCurveTo(cx+170*u,cy,cx+170*u,y,x-150*u,y);c.stroke();c.save();c.translate(x-75*u,y);c.scale(p,p);c.fillStyle='rgba(46,230,182,.1)';c.strokeStyle='#2ee6b6';rr(c,-75*u,-14*u,150*u,28*u,8*u);c.fill();c.stroke();c.font=`500 ${12*u}px ${HF}`;c.fillStyle='#d6fff3';c.textAlign='center';c.fillText(v,0,4*u);c.restore()})},
 slam(c,W,H,t,k,st,u,o){const words=o.words,cy=H*.4;words.forEach((w,i)=>{const p=cl((t-i*.5)/.28);if(p<=0)return;const sc=lerp(1.9,1,eo(p));if(p>=1&&!st['s'+i]){st['s'+i]=1;st.shake=9*u}const fin=eio(cl((t-o.logoAt)/.5));const y=cy+(i-(words.length-1)/2)*72*u-fin*H*.14;
     c.save();c.translate(W/2,y);c.scale(sc*(1-fin*.35),sc*(1-fin*.35));c.globalAlpha=eo(p);big(c,w,0,24*u,66*u,i===words.length-1?'grad':'#fff','center');c.restore()});
   if(t>o.logoAt){const img=getImg(o.logo||'logo.webp');const a=eo(cl((t-o.logoAt-.2)/.5));if(img.complete&&img.naturalWidth){const w=Math.min(W*.24,300),h=w*img.height/img.width;c.globalAlpha=a;c.drawImage(img,W/2-w/2,H*.66,w,h);c.globalAlpha=1}lab(c,o.tag||'bayasystems.com',W/2,H*.9,13*u,'#27d3f5','center',a)}}
};
const FILMS={
 overview:[{d:2900,v:'compute'},{d:2700,v:'memory'},{d:2800,v:'energy'},{d:2900,v:'paths'},{d:2600,v:'clock'},{d:3300,v:'reveal'},{d:3000,v:'unify'},{d:3000,v:'scale'},{d:3200,v:'code'},{d:2900,v:'harden'},{d:3800,v:'slam',o:{words:['Fastest TTM.','Best PPA.','Reduced risk.'],logoAt:2.1}}],
 fabric:[{d:3000,v:'unify'},{d:2900,v:'transport'},{d:2800,v:'grow'},{d:2700,v:'correct'},{d:3600,v:'slam',o:{words:['One fabric.','+66% performance.','−33% area.'],logoAt:2.1,logo:'weaveip.webp',tag:'WeaveIP · system IP'}}],
 weaverpro:[{d:3200,v:'code'},{d:2900,v:'analyze'},{d:3100,v:'sysmodel'},{d:3600,v:'slam',o:{words:['CacheStudio.','FabricStudio.','SystemStudio.'],logoAt:2.1,logo:'weaverpro.webp',tag:'WeaverPro · system software'}}]
};
function mountFilm(el){const scenes=FILMS[el.dataset.film]||FILMS.overview,total=scenes.reduce((a,s)=>a+s.d,0);
  el.innerHTML=`<div class="film"><canvas></canvas></div><div class="film-ctl"><button data-pp aria-label="Pause">❚❚</button><div class="dots">${scenes.map(()=>'<i></i>').join('')}</div><div class="prog"><i></i></div><span data-tm></span></div>`;
  ['logo.webp','weaveip.webp','weaverpro.webp'].forEach(getImg);
  const cv=$('canvas',el),c=cv.getContext('2d'),dots=$$('.dots i',el),bar=$('.prog i',el),pp=$('[data-pp]',el),tm=$('[data-tm]',el);
  let t=RM?total-400:0,last=0,playing=false,user=false,cur=-1,st={},W=0,H=0,u=1,sp=[],shake=0;
  const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;u=W/1000;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);st={};sp=[...Array(60)].map(()=>({x:Math.random()*W,y:Math.random()*H,v:.2+Math.random()*.6,r:Math.random()*1.4+.3}))};size();addEventListener('resize',size);
  const at=ms=>{let a=0;for(let i=0;i<scenes.length;i++){if(ms<a+scenes[i].d)return[i,ms-a];a+=scenes[i].d}return[scenes.length-1,scenes[scenes.length-1].d-1]};
  const fmt=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  function bg(T){const g=c.createRadialGradient(W*(.5+.3*Math.sin(T*.2)),H*.2,0,W*.5,H*.4,W*.8);g.addColorStop(0,'#0b1d48');g.addColorStop(1,'#030817');c.fillStyle=g;c.fillRect(0,0,W,H);
    const cell=Math.max(36,W/22),off=(T*14)%cell;c.strokeStyle='rgba(90,140,255,.06)';c.lineWidth=1;c.beginPath();for(let x=-off;x<W;x+=cell){c.moveTo(x,0);c.lineTo(x,H)}for(let y=0;y<H;y+=cell){c.moveTo(0,y);c.lineTo(W,y)}c.stroke();
    sp.forEach(p=>{p.y-=p.v;if(p.y<0){p.y=H;p.x=Math.random()*W}c.fillStyle='rgba(159,211,255,.35)';c.fillRect(p.x,p.y,p.r,p.r)})}
  function draw(){const [i,ms]=at(t),sc=scenes[i],lt=ms/1000,k=ms/sc.d;if(i!==cur){cur=i;st={};dots.forEach((d,j)=>d.classList.toggle('on',j===i))}
    bg(t/1000);const en=cl(lt/.2),ex=cl((sc.d/1000-lt)/.18);if(st.shake){shake=Math.max(shake,st.shake);st.shake=0}
    c.save();if(shake>.3){c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.86}c.globalAlpha=Math.min(1,ex);const z=1+(1-ex)*.04;c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2);
    (S[sc.v]||S.compute)(c,W,H,lt,k,st,u,sc.o||{});c.restore();
    if(en<1){c.save();const x=en*W*1.15;const g=c.createLinearGradient(x-120*u,0,x,0);g.addColorStop(0,'rgba(39,211,245,0)');g.addColorStop(1,`rgba(160,235,255,${.35*(1-en)})`);c.fillStyle=g;c.fillRect(x-120*u,0,120*u,H);c.restore()}
    bar.style.width=(t/total*100)+'%';tm.textContent=fmt(t)+' / '+fmt(total)}
  function loop(n){if(!el.isConnected)return;const dt=last?Math.min(50,n-last):16;last=n;if(playing)t=(t+dt)%total;draw();requestAnimationFrame(loop)}
  const set=p=>{playing=p;pp.textContent=p?'❚❚':'▶';pp.setAttribute('aria-label',p?'Pause':'Play')};
  pp.onclick=()=>{user=true;set(!playing)};dots.forEach((d,j)=>d.onclick=()=>{t=scenes.slice(0,j).reduce((a,s)=>a+s.d,0)});
  $('.prog',el).onclick=e=>{const r=e.currentTarget.getBoundingClientRect();t=(e.clientX-r.left)/r.width*total};
  new IntersectionObserver(es=>{if(!user)set(es[0].isIntersecting&&!RM)},{threshold:.35}).observe(el);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{st={}});draw();requestAnimationFrame(loop)}
$$('[data-film]:not(button):not(a)').forEach(mountFilm);
$$('button[data-film],a[data-film]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const m=modal('<div class="filmbox" data-film="'+(b.dataset.film||'overview')+'"></div>','film-box');mountFilm($('.filmbox',m))}));

const ease=eio;
/* ---------- NeuraScale scaling + tile drill-down ---------- */
$$('[data-ns]').forEach(w=>{const cv=$('canvas',w),c=cv.getContext('2d'),btns=$$('[data-n]',w),read=$('[data-nsread]',w),sub=$('[data-nssub]',w),back=$('[data-nsback]',w),leg=$$('[data-tile]',w),hint=$('[data-nshint]',w);
  const LAY={1:[1,1],2:[2,1],4:[2,2],16:[4,4]},BW={1:'100 Tb/s',2:'200 Tb/s',4:'400 Tb/s',16:'1.6 Pb/s'};
  let W=0,H=0,n=1,chips=[],zoom=0,zt=0,sel=null,hov=null,hl=null,auto=true,pk=[],t0=performance.now(),vis=false;
  const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);layout(true)};
  function layout(snap){const [cols,rows]=LAY[n],s=Math.min((W*.8)/(cols+(cols-1)*.22),(H*.78)/(rows+(rows-1)*.22)),g=s*.22,tw=cols*s+(cols-1)*g,th=rows*s+(rows-1)*g,x0=(W-tw)/2,y0=(H-th)/2;
    for(let i=0;i<16;i++){if(!chips[i])chips[i]={x:W/2,y:H/2,s:0,a:0};const ch=chips[i];if(i<n){const q=i%cols,r=Math.floor(i/cols);ch.tx=x0+q*(s+g);ch.ty=y0+r*(s+g);ch.ts=s;ch.ta=1;ch.q=q;ch.r=r;ch.cols=cols;ch.rows=rows}else{ch.ta=0;ch.ts=ch.s*.6}
      if(snap){ch.x=ch.tx??ch.x;ch.y=ch.ty??ch.y;ch.s=ch.ts??0;ch.a=ch.ta}}st.g=g}
  const st={};
  function setN(v,byUser){if(byUser)auto=false;n=v;sel=null;zt=0;btns.forEach(b=>b.classList.toggle('on',+b.dataset.n===v));read.textContent=BW[v];sub.textContent=v+(v>1?' chiplets':' chiplet')+' · ports scale linearly';back.hidden=true;hint.hidden=false;layout(false)}
  function tileType(a,b,T){const e=a===0||a===T-1,d=(b===0||b===T-1)&&!e;return e?'ual':d?'d2d':'core'}
  const TC={ual:'#27d3f5',d2d:'#ffc531',core:'#3a64a8'};
  function drawChip(ch,detail,T){const {x,y,s,a}=ch;if(a<.02||s<2)return;c.globalAlpha=a;
    c.fillStyle='#0b1734';c.strokeStyle=(ch===hov&&!sel)?'#fff':'rgba(255,158,94,.85)';c.lineWidth=ch===hov&&!sel?2:1.4;c.shadowColor='rgba(255,158,94,.35)';c.shadowBlur=ch===hov?24:12;c.beginPath();c.roundRect?c.roundRect(x,y,s,s,Math.max(6,s*.06)):c.rect(x,y,s,s);c.fill();c.shadowBlur=0;c.stroke();
    const N=detail?10:8,pad=s*.05,inner=s-pad*2,d2w=.55;let colsW=[];for(let b=0;b<N;b++)colsW.push(b===0||b===N-1?d2w:1);const sumW=colsW.reduce((p,v)=>p+v,0),unit=inner/sumW,th=inner/N;
    let xx=x+pad;for(let b=0;b<N;b++){const tw=colsW[b]*unit;for(let r=0;r<N;r++){const ty=tileType(r,b,N),yy=y+pad+r*th;let al=ty==='core'?.55+.25*Math.sin(T*2.4+r*.6+b*.4):.9;if(hl&&detail)al*=(hl===ty?1.25:.18);
        c.globalAlpha=a*Math.min(1,al);c.fillStyle=TC[ty];const gp=Math.max(1,tw*.08);c.fillRect(xx+gp,yy+gp,tw-gp*2,th-gp*2);if(detail&&s>200){c.strokeStyle='rgba(255,255,255,.12)';c.strokeRect(xx+gp,yy+gp,tw-gp*2,th-gp*2)}}xx+=tw}c.globalAlpha=1}
  function frame(now){if(!cv.isConnected)return;requestAnimationFrame(frame);if(!vis)return;const T=(now-t0)/1000;c.clearRect(0,0,W,H);
    const k=RM?1:.12;chips.forEach(ch=>{ch.x=lerp(ch.x,ch.tx??ch.x,k);ch.y=lerp(ch.y,ch.ty??ch.y,k);ch.s=lerp(ch.s,ch.ts??0,k);ch.a=lerp(ch.a,ch.ta??0,k)});zoom=lerp(zoom,zt,RM?1:.1);
    // ports around array
    const act=chips.slice(0,n);if(act.length&&zoom<.98){const minx=Math.min(...act.map(q=>q.x)),maxx=Math.max(...act.map(q=>q.x+q.s)),miny=Math.min(...act.map(q=>q.y)),maxy=Math.max(...act.map(q=>q.y+q.s));
      c.globalAlpha=1-zoom;c.strokeStyle='rgba(39,211,245,.35)';c.lineWidth=1;const per=Math.max(3,Math.round(6*Math.sqrt(n)));for(let i=0;i<per;i++){const yy=miny+(maxy-miny)*(i+.5)/per;c.beginPath();c.moveTo(minx-34,yy);c.lineTo(minx,yy);c.moveTo(maxx,yy);c.lineTo(maxx+34,yy);c.stroke()}
      // D2D links
      c.fillStyle='#ffc531';act.forEach(q=>{if(q.q<q.cols-1){c.fillRect(q.x+q.s,q.y+q.s*.3,st.g,Math.max(2,q.s*.03));c.fillRect(q.x+q.s,q.y+q.s*.66,st.g,Math.max(2,q.s*.03))}if(q.r<q.rows-1){c.fillRect(q.x+q.s*.3,q.y+q.s,Math.max(2,q.s*.03),st.g);c.fillRect(q.x+q.s*.66,q.y+q.s,Math.max(2,q.s*.03),st.g)}});
      // packets
      if(!RM&&pk.length<10+n*2&&Math.random()<.35)pk.push({y:miny+(maxy-miny)*Math.random(),p:0,s:.006+Math.random()*.006,c:COLORS[Math.random()*4|0]});
      pk=pk.filter(P=>(P.p+=P.s)<1);pk.forEach(P=>{const x=lerp(minx-34,maxx+34,P.p);c.fillStyle=P.c;c.shadowColor=P.c;c.shadowBlur=10;c.beginPath();c.arc(x,P.y,2.6,0,TAU);c.fill();c.shadowBlur=0});c.globalAlpha=1}
    if(sel){const big=Math.min(W*.6,H*.86),bx=(W-big)/2-(W>760?W*.1:0),by=(H-big)/2;chips.forEach(ch=>{if(ch!==sel)drawChip({...ch,a:ch.a*(1-zoom)},false,T)});
      const z=ease(zoom);drawChip({x:lerp(sel.x,bx,z),y:lerp(sel.y,by,z),s:lerp(sel.s,big,z),a:1},zoom>.4,T);
      if(zoom>.85){const a=(zoom-.85)/.15,s=big,pad=s*.05,lx=bx+s+28,items=[['ual','UALink / ESUN port tiles',by+pad+s*.04,bx+s*.82],['core','Switching core tiles',by+s*.5,bx+s*.66],['d2d','UCIe D2D tiles',by+s*.74,bx+s-pad*.7]];
        if(lx+170<W){c.globalAlpha=a;c.font='500 13px Poppins';c.textAlign='left';items.forEach(([ty,l,y,tx],i)=>{const ly=by+s*(.22+i*.28);c.strokeStyle=TC[ty];c.lineWidth=1;c.setLineDash([3,4]);c.beginPath();c.moveTo(tx,y);c.lineTo(lx-8,ly);c.stroke();c.setLineDash([]);c.fillStyle=TC[ty];c.fillRect(lx,ly-6,10,10);c.fillStyle=hl&&hl!==ty?'#62729a':'#e9effc';c.fillText(l,lx+18,ly+3)});c.globalAlpha=1}}
      if(zoom>.6&&!RM){const s=big,pad=s*.05;for(let i=0;i<6;i++){const tt=((T*.35+i/6)%1),yy=by+pad+s*.9*((i+.5)/6);c.fillStyle='#fff';c.globalAlpha=(zoom-.6)*2.5;c.beginPath();c.arc(bx+pad+tt*(s-pad*2),yy,2.4,0,TAU);c.fill()}c.globalAlpha=1}}
    else chips.forEach(ch=>drawChip(ch,false,T));
    if(auto&&!sel&&!RM){const idx=Math.floor(T/3.2)%4,v=[1,2,4,16][idx];if(v!==n)setN(v,false)}}
  cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;hov=sel?null:chips.slice(0,n).find(q=>mx>q.x&&mx<q.x+q.s&&my>q.y&&my<q.y+q.s)||null;cv.style.cursor=hov?'zoom-in':'default'});
  cv.addEventListener('click',()=>{if(hov&&!sel){auto=false;sel=hov;zt=1;back.hidden=false;hint.hidden=true;sub.textContent='One chiplet: three hardened tile types, connected by abutment'}});
  back.onclick=()=>{zt=0;setTimeout(()=>{sel=null},350);back.hidden=true;hint.hidden=false;sub.textContent=n+(n>1?' chiplets':' chiplet')+' · ports scale linearly'};
  btns.forEach(b=>b.onclick=()=>setN(+b.dataset.n,true));
  leg.forEach(l=>{l.onmouseenter=()=>{hl=l.dataset.tile};l.onmouseleave=()=>{hl=null};l.onclick=()=>{if(!sel){auto=false;sel=chips[0];zt=1;back.hidden=false;hint.hidden=true;sub.textContent='One chiplet: three hardened tile types, connected by abutment'}}});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(cv);
  addEventListener('resize',size);size();setN(1,false);requestAnimationFrame(frame)});

/* ---------- benefits radar (aggregate benchmark data) ---------- */
$$('[data-bnf]').forEach(w=>{const svg=$('svg',w),NS='http://www.w3.org/2000/svg',W=560,H=460,cx=280,cy=236,R=168,MAX=2.2;
  const ax=['1 / Latency','Power Efficiency','Bandwidth','Silicon Area','Physical Design Speed'];
  // Baya relative to alternative average (=1.0x), from the published headline results
  const baya=[1/0.74,1.41,1.61,1/0.56,2.1];
  const el=(t,a,p=svg)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
  const ang=i=>-Math.PI/2+i*2*Math.PI/5,pt=(i,v)=>[cx+Math.cos(ang(i))*R*v/MAX,cy+Math.sin(ang(i))*R*v/MAX];
  const defs=el('defs',{});const rg=el('radialGradient',{id:'bnfG'},defs);el('stop',{offset:0,'stop-color':'#2f8cff','stop-opacity':.05},rg);el('stop',{offset:1,'stop-color':'#2f8cff','stop-opacity':.32},rg);
  [.5,1,1.5,2].forEach(v=>{el('polygon',{points:ax.map((_,i)=>pt(i,v).join(',')).join(' '),fill:'none',stroke:'rgba(126,166,255,'+(v===1?.0:.12)+')'});const aa=-Math.PI/2+Math.PI/5,x=cx+Math.cos(aa)*R*v/MAX,y=cy+Math.sin(aa)*R*v/MAX;const t=el('text',{x:x+3,y:y-3,'font-family':'JetBrains Mono','font-size':10,fill:'#62729a'});t.textContent=v+'×'});
  ax.forEach((a,i)=>{const [x,y]=pt(i,MAX);el('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:'rgba(126,166,255,.14)'})});
  const avg=el('polygon',{points:ax.map((_,i)=>pt(i,1).join(',')).join(' '),fill:'rgba(255,138,160,.07)',stroke:'#ff8aa0','stroke-width':1.6,'stroke-dasharray':'5 5'});
  const poly=el('polygon',{fill:'url(#bnfG)',stroke:'#2f8cff','stroke-width':2.6,'stroke-linejoin':'round',style:'filter:drop-shadow(0 0 12px rgba(47,140,255,.55))'});
  const dots=ax.map(()=>el('circle',{r:5,fill:'#e9effc',stroke:'#2f8cff','stroke-width':2.5}));
  const ring=el('circle',{r:12,fill:'none',stroke:'#27d3f5','stroke-width':2,opacity:0});
  const labs=ax.map((a,i)=>{const [x,y]=pt(i,MAX+.28),anc=Math.abs(x-cx)<10?'middle':x>cx?'start':'end';const t=el('text',{x,y:y+(i===0?-4:i>2?14:4),'text-anchor':anc,'font-family':'Poppins','font-size':14,'font-weight':500,fill:'#cfe0ff'});
    const words=a.split(' ');if(words.length>2&&i===4){t.textContent='';['Physical Design','Speed'].forEach((ln,k)=>{const s=el('tspan',{x,dy:k?17:-8},t);s.textContent=ln})}else t.textContent=a;return t});
  const val=el('text',{x:cx,y:cy+6,'text-anchor':'middle','font-family':'Poppins','font-size':26,'font-weight':600,fill:'#fff',opacity:0});
  
  const rows=$$('.bnf-row',w),cards=$$('.bnf-stats>div',w),name=$('[data-bnfname]',w);
  const names=['1 / Latency: 26% lower','Power efficiency: 41% better','Bandwidth: 61% more','Silicon area: 44% less','PD closure: ~2.1× faster'];
  let grow=0,hi=-1,t0=null,started=false,timer=null;
  function draw(){const P=baya.map((v,i)=>pt(i,1+(v-1)*grow));poly.setAttribute('points',P.map(p=>p.join(',')).join(' '));P.forEach((p,i)=>{dots[i].setAttribute('cx',p[0]);dots[i].setAttribute('cy',p[1])})}
  function setHi(i){hi=i;rows.forEach((r,k)=>r.classList.toggle('on',k===i));cards.forEach((c,k)=>c.classList.toggle('on',k===i));labs.forEach((l,k)=>l.setAttribute('fill',i<0||k===i?'#e9effc':'#62729a'));
    name.textContent=i<0?'All metrics':names[i];
    if(i<0){ring.setAttribute('opacity',0);val.setAttribute('opacity',0);return}
    const p=pt(i,baya[i]);ring.setAttribute('cx',p[0]);ring.setAttribute('cy',p[1]);ring.setAttribute('opacity',1);val.textContent=baya[i].toFixed(2)+'×';val.setAttribute('opacity',1)}
  function step(d){setHi(hi+d>4?-1:hi+d<-1?4:hi+d)}
  function cycle(){clearInterval(timer);timer=setInterval(()=>{if(!svg.isConnected){clearInterval(timer);return}step(1)},2600)}
  $$('.bnf-nav button',w).forEach(b=>b.onclick=()=>{step(+b.dataset.d);cycle()});
  rows.forEach((r,k)=>r.onmouseenter=()=>{setHi(k);cycle()});cards.forEach((c,k)=>c.onmouseenter=()=>{setHi(k);cycle()});
  function count(){$$('[data-v]',w).forEach(e=>{const v=+e.dataset.v,s=performance.now();(function f(n){const k=Math.min(1,(n-s)/1400),e2=1-Math.pow(1-k,3);e.textContent='+'+(v*e2).toFixed(1);if(k<1)requestAnimationFrame(f)})(s)});
    $$('.bt i',w).forEach(i=>i.style.width=i.dataset.w+'%')}
  function anim(n){if(!svg.isConnected)return;if(t0===null)t0=n;const k=Math.min(1,(n-t0)/1400);grow=1-Math.pow(1-k,3);draw();
    const pulse=(n/1000)%1.2/1.2;ring.setAttribute('r',10+pulse*10);ring.setAttribute('stroke-opacity',1-pulse);requestAnimationFrame(anim)}
  draw();
  onIn(w,()=>{if(started)return;started=true;count();if(RM){grow=1;draw();return}requestAnimationFrame(anim);setTimeout(()=>{setHi(0);cycle()},1800)})});

/* ---------- careers: hero slideshow + life reel ---------- */
$$('[data-heroshow]').forEach(w=>{const im=$$('.ph-imgs img',w);if(im.length<2||RM)return;let i=0;const t=setInterval(()=>{if(!w.isConnected){clearInterval(t);return}im[i].classList.remove('on');i=(i+1)%im.length;im[i].classList.add('on')},5200)});
$$('[data-reel]').forEach(w=>{const S=$$('.reel-s',w),B=$$('.reel-bars button',w),D=6000;let i=0,tm=null,paused=false,vis=false,left=D,t0=0;w.style.setProperty('--rd',D+'ms');
  function show(k){S.forEach((s,j)=>s.classList.toggle('on',j===k));B.forEach((b,j)=>{b.classList.remove('on','done');if(j<k)b.classList.add('done')});void B[k].offsetWidth;B[k].classList.add('on');i=k;left=D;arm()}
  function arm(){clearTimeout(tm);if(paused||!vis||RM)return;t0=performance.now();tm=setTimeout(()=>{if(!w.isConnected)return;show((i+1)%S.length)},left)}
  B.forEach((b,k)=>b.onclick=()=>show(k));
  const pb=$('.reel-pause',w);pb.onclick=()=>{paused=!paused;w.classList.toggle('paused',paused);pb.textContent=paused?'▶':'❚❚';if(paused){clearTimeout(tm);left-=performance.now()-t0}else arm()};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;w.classList.toggle('paused',!vis||paused);if(vis)arm();else{clearTimeout(tm);left=Math.max(300,left-(performance.now()-t0))}},{threshold:.35}).observe(w);
  show(0)});
})();
