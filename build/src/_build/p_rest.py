from common import *
from visuals import emblem, cover
from blocks import ecosystem_wall
import sys, importlib.util
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); sys.modules[name]=m; spec.loader.exec_module(m); return m
# reuse data lists from the earlier build (content only)
oldc = open('/home/claude/build/pages_content.py').read()
ns = {}
exec(oldc.split('def resources():')[0].replace('from common import *',''), ns)   # ARTS, BLOG, PAPERS, VIDEOS
for blk in ['EPS = ','GLOSS = ','PRESS = ','COVER = ','NEWSL = ','EVENTS = ','AWARDS = ']:
    start = oldc.index(blk); end = oldc.index('\ndef ', start); exec(oldc[start:end], ns)
BLOG,PAPERS,VIDEOS,EPS,GLOSS,PRESS,COVER,NEWSL,EVENTS,AWARDS = [ns[k] for k in ['BLOG','PAPERS','VIDEOS','EPS','GLOSS','PRESS','COVER','NEWSL','EVENTS','AWARDS']]
comp = _load('oldcomp', '/home/claude/build/pages_company.py') if False else None
oc = open('/home/claude/build/pages_company.py').read()
ns2 = {}
exec(oc[oc.index('LEAD = ['):oc.index('def initials')], ns2)
exec(oc[oc.index('OFFICES = ['):oc.index('def offices')], ns2)
LEAD, BOARD, OFFICES = ns2['LEAD'], ns2['BOARD'], ns2['OFFICES']
_ie=[p[0] for p in LEAD].index('eric-norige'); _ij=[p[0] for p in LEAD].index('joji-philip'); LEAD[_ie],LEAD[_ij]=LEAD[_ij],LEAD[_ie]
for i,p in enumerate(LEAD):
    if p[0]=='alex-palus' or p[0]=='alex':
        LEAD[i]=('alex-palus','Alex Palus','VP, Physical AI &amp; Automotive','Alex leads Baya\'s Physical AI and automotive business, bringing the connectivity platform to robotics, ADAS and software-defined vehicle compute.','')
WEAVE_SVG = oc.split("WEAVE_SVG = '''")[1].split("'''")[0] if "WEAVE_SVG = '''" in oc else ''
import os
IMG = '/home/claude/baya2/assets/img'

# ---------------- MARKETS ----------------
MK = [
 ('data-center','Data Center','server','The fabric behind<br><span class="grad">the AI data center.</span>',
  'When CPUs, GPUs, accelerators, memory, storage and networking can\'t move data fast enough, expensive compute sits idle. Baya optimizes data movement from architecture exploration through deployment.',
  [('Scalable connectivity','Across SoCs, chiplets, accelerators, memory and I/O without losing performance.'),('Predictable latency under load','QoS, congestion isolation and PD-aware tiling bound tail latency.'),('High sustained bandwidth','Up to 256 TB/s per chiplet and 32 PB/s bisection; non-blocking switching.'),('Lower power per bit','One shared transport and fewer hops: 66% higher performance and 33% lower area vs. standard designs.'),('Chiplet-ready','Multi-die designs with optimized die-to-die communication.'),('RAS, security &amp; telemetry','Fine-grained ECC, fault containment and cross-die telemetry.')],
  ['AI scale-up infrastructure','AI scale-out infrastructure','High-radix switch fabrics','Hyperscale cloud platforms','Server CPUs'],['neurascale','cashmere','d2d']),
 ('ai-acceleration','AI Acceleration','brain','Moving data<br><span class="grad">at the speed of AI.</span>',
  'As models grow, utilization, not peak FLOPS, sets performance. Baya\'s fabrics and design software remove connectivity bottlenecks across accelerators, memory hierarchies and chiplet systems.',
  [('Accelerator scalability','Large accelerator clusters and multi-chiplet designs, non-blocking.'),('Memory bandwidth optimization','Less bottleneck between accelerators, caches and memory.'),('Sustained bandwidth under load','Multicast, deep VCs and weighted QoS through bursty collectives.'),('Lower power per packet','Forks deferred to the last router; shared wires.'),('Scale-up &amp; scale-out ready','From single-package clusters to distributed AI factories.'),('Faster exploration','Workload-driven simulation for early interconnect optimization.')],
  ['AI training systems','AI inference platforms','Accelerator clusters','Scale-up pods','Scale-out AI factories'],['chiffon','neurascale','cache']),
 ('infrastructure','Infrastructure','antenna','Predictable latency,<br><span class="grad">packet after packet.</span>',
  'Networking and communications infrastructure must move huge volumes of data within tight power, latency and thermal budgets. Configurable fabrics and design software optimize every packet\'s path.',
  [('High-performance connectivity','Processors, accelerators, memory and networking, efficiently connected.'),('Predictable tail latency','Built-in QoS, congestion isolation and PD-aware tiling.'),('Thread-rich scaling','Hundreds of agents per chiplet and coherent clusters.'),('Multi-protocol flexibility','Diverse IP blocks through one configurable fabric.'),('Scalable high-radix switching','Modular switching that scales across dies and chiplets.'),('Faster system optimization','Workload-driven simulation for architecture exploration.')],
  ['5G &amp; Open RAN','Networking processors','Content delivery','Edge communications','CPU &amp; accelerator platforms'],['calico','neurascale','fabric']),
 ('automotive','Automotive &amp; Physical AI','car','Deterministic compute<br><span class="grad">for vehicles and robots.</span>',
  'Software-defined vehicles and intelligent machines centralize compute, AI perception and ever more sensors. Data movement now governs responsiveness, safety and scalability, from zonal vehicle architectures to robotics.',
  [('Scalable vehicle architectures','From distributed ECUs to centralized and zonal compute.'),('Deterministic mixed-criticality','Isolated VCs and weighted QoS keep safety-critical traffic deterministic.'),('Functional safety','Designed for ISO 26262; ASIL-B certification targeted Q1 2027 and ASIL-D Q2 2027.'),('Efficient sensor data movement','High-bandwidth links among sensors, AI accelerators and memory.'),('Chiplet-ready design','Die-to-die connectivity for automotive chiplet SoCs.'),('FuSa traceability','Safety manual, FMEA, FMEDA and coverage reports for your safety case.')],
  ['ADAS platforms','Autonomous driving compute','Zonal &amp; central compute','Digital cockpit','Robotics &amp; physical AI'],['cashmere','chiffon','neurascale']),
 ('iot','IoT &amp; Edge','wifi','Big intelligence.<br><span class="grad">Tiny power budget.</span>',
  'Industrial automation, smart gateways and consumer devices process data near its source, with heterogeneous compute in tight power, area and cost budgets. The same transport that scales up also scales down.',
  [('Power-efficient design','Lower power for battery-operated, constrained devices.'),('Heterogeneous processing','CPUs, DSPs, AI accelerators and MCUs on one fabric.'),('Compact integration','Dense SoCs balancing performance, power and area.'),('Real-time guarantees','Weighted QoS and isolated VCs for deterministic control loops.'),('Lower power per inference','Efficient on-device AI fabrics and lean coherency.'),('Faster exploration','Evaluate architectures early with workload-driven simulation.')],
  ['Edge AI systems','Industrial automation','Smart gateways','Connected devices','Wearables &amp; sensors'],['calico','chiffon','fabric']),
]
def markets():
    sn = subnav('Markets',[(f'markets.html#{s}',n) for s,n,*_ in MK])
    secs=''
    for i,(slug,name,icon,h2,lead,ben,apps,prods) in enumerate(MK):
        pc = ['var(--blue)','var(--violet)','var(--cyan)','var(--teal)','var(--amber)'][i]
        pcards=''.join(f'<a href="{PRODUCTS[k][4]}" class="card hov" style="display:grid;grid-template-columns:120px 1fr;gap:16px;align-items:center;padding:12px;border-radius:14px"><div style="border-radius:10px;overflow:hidden;line-height:0">{emblem(k)}</div><div>{lockup(k,"sm")}<p style="font-size:12.5px;margin-top:6px">{PRODUCTS[k][5]}</p></div></a>' for k in prods)
        secs += f'''<section id="{slug}" class="psec" style="--pc:{pc};--acc:{pc}"><div class="wrap">
  <div class="phead{' rev' if i%2 else ''}" style="align-items:start">
    <div><div class="feat rv" style="padding:0;overflow:visible"><div class="ico" style="width:54px;height:54px">{ico(icon)}</div></div><span class="pkind rv">{name}</span><h2 class="rv d1">{h2}</h2><p class="lead rv d2">{lead}</p>
      <div class="chips rv d3" style="margin-top:22px">{''.join(f'<span class="chip">{a}</span>' for a in apps)}</div></div>
    <div class="rv d2" style="display:grid;gap:10px"><span class="tag" style="margin:0 0 4px">Recommended products</span>{pcards}</div>
  </div>
  <div class="pfeats" style="margin-top:36px">{''.join(f'<div class="pfeat rv d{j%3}"><h4><i></i>{t}</h4><p>{d}</p></div>' for j,(t,d) in enumerate(ben))}</div>
</div></section>'''
    body = hero('Markets','From the rack<br><span class="grad">to the robot.</span>','As SoCs and chiplet systems scale, efficient data movement across compute, memory, accelerators and I/O becomes the defining design problem. Silicon-proven fabric IP and AI-first design software for every segment.', btn('Talk to an expert'), fx='dots', centered=True) + sn + secs + f'''
<section><div class="wrap">{section_head('Why Baya','Benefits across every market.',center=True)}<div class="mt">{feats([('scale','Scalable performance','From single SoCs to large multi-chiplet and AI systems.'),('network','Flexible architecture','Diverse protocols and topologies on one transport.'),('shield','Proven reliability','Deadlock-free, QoS, RAS, security, monitoring and functional safety.')])}</div></div></section>
''' + cta('Partner with Baya.','We work with CPU and accelerator providers, EDA leaders, silicon partners and standards bodies to build the chiplet ecosystem.',('Become a partner','contact.html'))
    return ('markets','Markets','Baya Systems fabric IP and design software for data center, AI acceleration, infrastructure, automotive and physical AI, and IoT.','markets',body)

# ---------------- RESOURCES ----------------
def resources():
    sn = subnav('Resources',[('resources.html#blog','Blog'),('resources.html#whitepapers','White papers'),('resources.html#webinars','Webinars'),('resources.html#videos','Videos'),('resources.html#podcasts','Podcasts'),('resources.html#glossary','Glossary')])
    blog = ''.join(f'<a class="card res rv d{i%3}" href="{u}" target="_blank" rel="noopener"><div class="cv">{cover("blog",t)}</div><h3>{t}</h3><span class="date">{d}</span></a>' for i,(t,d,u) in enumerate(BLOG))
    papers = ''.join(f'<a href="#" class="card res rv d{i}" data-brief="{esc(t)}" data-kind="White paper"><div class="cv">{cover("paper",t)}</div><h3>{t}</h3><p style="font-size:13.5px">{d2}</p><span class="date">{d} · Download</span></a>' for i,(t,d,d2) in enumerate(PAPERS))
    yt = ''.join(f'<a href="https://www.youtube.com/@BayaSystems" target="_blank" rel="noopener" class="card res rv d{i%4}" style="min-height:0"><div class="cv">{cover("webinar",t,"▶")}</div><h3 style="font-size:16px">{t}</h3><span class="date">YouTube</span></a>' for i,t in enumerate(VIDEOS))
    n,t,d,u = EPS[0]
    eps = ''.join(f'<a class="card res rv d{i%4}" href="{uu}" target="_blank" rel="noopener"><div class="cv">{cover("podcast",tt,f"EP {nn}")}</div><h3 style="font-size:16px">{tt}</h3><span class="date">{dd}</span></a>' for i,(nn,tt,dd,uu) in enumerate(EPS[1:]))
    import itertools
    groups = itertools.groupby(sorted(GLOSS,key=lambda x:x[0].upper()), key=lambda x:x[0][0].upper())
    letters=[];gl=''
    for L,items in groups:
        letters.append(L); gl += f'<div id="g-{L}" style="font-family:var(--h);font-size:30px;font-weight:600;color:var(--cyan);margin:30px 0 0">{L}</div><div class="gloss">' + ''.join(f'<dl><dt>{a}</dt><dd>{b}</dd></dl>' for a,b in items) + '</div>'
    az = '<div class="az">' + ''.join(f'<a href="#g-{L}">{L}</a>' for L in letters) + '</div>'
    body = hero('Resources','Insights on <span class="grad">data movement.</span>','Blogs, white papers, webinars, videos and podcasts from the team building the connectivity platform for every silicon.','',fx='dots',short=True) + sn + f'''
<section id="blog"><div class="wrap">{section_head('Blog','Perspectives from the team.')}<div class="g3 mt">{blog}</div><div class="ctas"><a class="btn btn-ghost" href="https://bayasystems.com/resources/#blog">More posts</a></div></div></section>
<section id="whitepapers" class="psec"><div class="wrap">{section_head('White papers','Deep dives, with the data.')}<div class="g3 mt">{papers}</div></div></section>
<section id="webinars" class="psec"><div class="wrap">{section_head('Webinars','Watch the engineers.')}
  <div class="card rv feature-news mt"><div class="cv">{cover("webinar","Bridging Compute and Fabric IP",None,260)}</div><div class="pad" style="padding:40px"><span class="tag">On demand · December 10, 2025</span><h3 style="font-size:26px">Bridging Compute and Fabric IP: a new era for RISC-V system design</h3><p style="margin-top:12px">A live engineering session on pairing high-performance CPU IP with Baya fabric IP for RISC-V SoCs, including a live interoperability demo. Featuring Kent Orthner, VP Product Engineering.</p><div class="ctas"><a href="#" class="btn btn-primary" data-brief="Bridging Compute and Fabric IP" data-kind="Webinar recording">Request the recording{ARROW}</a></div></div></div></div></section>
<section id="videos" class="psec"><div class="wrap">{section_head('Videos','Watch Baya in motion.','Our films play inline as you scroll.')}
  <div class="film-wrap mt rv" data-film="overview"></div>
  <div class="g2 mt-s"><div class="film-wrap rv" data-film="fabric"></div><div class="film-wrap rv d1" data-film="weaverpro"></div></div>
  <div class="g4 mt-s">{yt}</div></div></section>
<section id="podcasts" class="psec"><div class="wrap">{section_head('Podcast','Tech Threads: <span class="grad">Weaving the Intelligent Future.</span>','Conversations with founders, architects and industry leaders on AI silicon, chiplets, memory and data movement.')}
  <a class="card rv feature-news mt" href="{u}" target="_blank" rel="noopener"><div class="cv">{cover("podcast",t,f"EP {n}",260)}</div><div class="pad" style="padding:40px"><span class="tag" style="color:var(--orange)">Latest episode · {d}</span><h3 style="font-size:26px">{t}</h3><span class="link" style="margin-top:18px">Listen now</span></div></a>
  <div class="g4 mt-s">{eps}</div><div class="ctas"><a class="btn btn-ghost" href="https://bayasystems.com/podcasts/">Earlier episodes</a></div></div></section>
<section id="glossary" class="psec"><div class="wrap">{section_head('Glossary','The language of on-chip fabric.')}{az}{gl}</div></section>'''
    return ('resources','Resources','Blogs, white papers, webinars, videos, podcasts and a glossary on SoC and chiplet data movement.','resources',body)

# ---------------- NEWS ----------------
def news():
    sn = subnav('News',[('news.html#press','Press releases'),('news.html#coverage','In the news'),('news.html#newsletters','Newsletters'),('news.html#events','Events'),('news.html#awards','Awards')])
    t0,d0,u0 = PRESS[0]
    plist = ''.join(f'<a href="{u}" target="_blank" rel="noopener" class="rv"><div class="cv">{cover("press",t,None,110)}</div><span class="d">{d}</span><div><h4>{t}</h4></div><span class="go">↗</span></a>' for t,d,u in PRESS[1:])
    cov = ''.join(f'<a class="card res rv d{i%4}" href="{u}" target="_blank" rel="noopener"><div class="cv">{cover("news",t)}</div><span class="type">SemiEngineering</span><h3 style="font-size:16px">{t}</h3><span class="date">{d}</span></a>' for i,(t,d,u) in enumerate(COVER))
    nl = ''.join(f'<a class="card res rv d{i%3}" href="{u}" target="_blank" rel="noopener"><div class="cv">{cover("newsletter",t)}</div><h3 style="font-size:16px">{t}</h3><span class="date">{d}</span></a>' for i,(t,d,u) in enumerate(NEWSL))
    ev = ''.join(f'<div class="card event rv d{i%3}" style="margin-bottom:12px"><div class="cal"><span>{m} 2026</span><b>{d}</b></div><div><h3 style="font-size:19px">{t}</h3><p style="font-size:14px;margin-top:4px">{" · ".join(x for x in [loc,desc] if x)}</p></div>' + (f'<a class="btn btn-ghost btn-sm" href="{u}">Details</a>' if u else '<span></span>') + '</div>' for i,(m,d,t,loc,desc,u) in enumerate(EVENTS))
    aw = ''.join(f'<div class="card award rv d{i%4}"><div class="tr">{ico("trophy" if i<7 else "shield")}</div><span class="tag" style="margin:6px 0 0">{a}</span><h3 style="font-size:18px">{b}</h3><p style="font-size:13.5px">{d}</p><span class="yr">{y}</span></div>' for i,(a,b,y,d) in enumerate(AWARDS))
    body = hero('Newsroom','News from <span class="grad">Baya Systems.</span>','Press releases, coverage, newsletters, events and recognition.','<a href="contact.html" class="btn btn-ghost">Media inquiries</a>',fx='dots',short=True) + sn + f'''
<section id="press"><div class="wrap">{section_head('Press releases','Announcements.')}
  <a class="card rv feature-news mt" href="{u0}" target="_blank" rel="noopener"><div class="cv">{cover("press",t0,None,260)}</div><div class="pad" style="padding:40px;display:flex;flex-direction:column;justify-content:center"><span class="tag" style="color:var(--cyan)">Latest · {d0}</span><h3 style="font-size:clamp(22px,2.4vw,30px);line-height:1.25">{t0}</h3><span class="link" style="margin-top:20px">Read the release</span></div></a>
  <div class="list covers mt-s">{plist}</div>
  <div class="ctas"><a class="btn btn-ghost" href="https://bayasystems.com/news/">Release archive</a></div></div></section>
<section id="coverage" class="psec"><div class="wrap">{section_head('In the news','Baya in the press.')}<div class="g4 mt">{cov}</div></div></section>
<section id="newsletters" class="psec"><div class="wrap"><div style="display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap">{section_head('Newsletters','Monthly momentum.')}<form class="form rv" data-form style="grid-template-columns:1fr auto;min-width:min(420px,100%)"><input type="email" required placeholder="Work email" aria-label="Work email"><button class="btn btn-primary">Subscribe</button><div class="ok">Thanks for subscribing.</div></form></div><div class="g3 mt">{nl}</div></div></section>
<section id="events" class="psec"><div class="wrap">{section_head('Events','Meet Baya around the world.')}
  <div class="card pad rv mt" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;margin-bottom:28px;background:linear-gradient(135deg,rgba(47,140,255,.16),rgba(46,230,182,.05))"><div><span class="tag" style="color:var(--cyan)">Upcoming</span><h3>Our 2027 calendar is coming soon.</h3><p style="margin-top:6px">Want to meet at an upcoming show? We'll set up time with our architects.</p></div><a href="contact.html" class="btn btn-primary">Request a meeting{ARROW}</a></div>
  <span class="tag">Recent events</span>{ev}</div></section>
<section id="awards" class="psec"><div class="wrap">{section_head('Awards &amp; recognition','Recognized across the industry.')}<div class="g4 mt">{aw}</div></div></section>'''
    return ('news','News','Baya Systems press releases, media coverage, newsletters, events and awards.','news',body)

# ---------------- COMPANY ----------------
def initials(n):
    w=[x for x in n.replace('Dr. ','').split() if x]; return (w[0][0]+(w[-1][0] if len(w)>1 else '')).upper()
def person(slug,name,title,bio,edu,prefix='l'):
    has = os.path.exists(f'{IMG}/p-{slug}.webp')
    ph = f'<img src="assets/img/p-{slug}.webp" alt="{esc(name)}" loading="lazy">' if has else f'<div class="mono">{initials(name)}</div>'
    bph = f'<img src="assets/img/p-{slug}.webp" alt="">' if has else f'<div class="mono" style="width:100%;height:100%;display:grid;place-items:center;font-family:var(--h);font-size:54px;font-weight:600;background:radial-gradient(circle at 30% 20%,rgba(47,140,255,.45),transparent 60%),#0d1a38">{initials(name)}</div>'
    tid=f'{prefix}-{slug}'
    return f'''<button class="card person rv" data-bio="{tid}"><div class="ph">{ph}</div><div class="meta"><b>{name}</b><span>{title}</span><span class="more">Read bio +</span></div></button>
<template id="{tid}"><div class="bio"><div class="ph">{bph}</div><div><div class="eyebrow">{title}</div><h3 style="font-size:30px">{name}</h3><p>{bio}</p>{f'<p style="font-size:13.5px;color:var(--dim)">{edu}</p>' if edu else ''}</div></div></template>'''

def company():
    sn = subnav('Company',[('company.html#about','About'),('company.html#leadership','Leadership'),('company.html#board','Board'),('company.html#investors','Investors'),('company.html#partners','Partners'),('company.html#careers','Careers'),('company.html#offices','Offices'),('company.html#quality','Quality')])
    offices = ''.join(f'<div class="card pad-s rv d{i}"><div class="feat" style="padding:0;overflow:visible"><div class="ico" style="margin-bottom:12px">{ico("pin")}</div></div><span class="tag" style="margin-bottom:4px">{k}</span><h4>{n}</h4><p style="font-size:13.5px;margin-top:6px">{a}</p></div>' for i,(n,k,a) in enumerate(OFFICES))
    body = hero('Company','Weaving the foundation<br><span class="grad">of intelligent compute.</span>','Baya Systems builds the connectivity platform for every silicon: WeaveIP system IP and WeaverPro system software, taking SoC and chiplet data movement from concept to design to deployment.',btn('Talk to us')+'<a class="play" href="index.html#film"><i></i>Watch the story</a>',fx='mesh',centered=True) + sn + f'''
<section id="about"><div class="wrap"><div class="split">
  <div>{section_head('Our mission','Taming the complexity of<br><span class="grad">next-generation design.</span>','AI and HPC systems combine CPUs, GPUs, accelerators and memory, putting enormous pressure on scalability, data movement, power, cost and software. Chiplets enable modular reuse but bring new integration problems that demand intelligent, scalable fabric. We make that connectivity fast to design, efficient in silicon and right the first time.')}
    <div class="card pad-s mt-m rv d3"><span class="tag">Our inspiration</span><p>The baya weaver bird builds intricate hanging nests from many materials: remarkably robust and safe, yet light and efficient. That's what we build in silicon.</p></div></div>
  <div class="card pad rv d1" style="padding:40px">{WEAVE_SVG}</div>
</div>
<div class="mt">{stats([('2023','founded in Santa Clara, California'),('3','continents: North America, Europe and Asia'),('Proven','in tape-outs, test chips and emulation of every customer design'),('ISO 9001','certified; ASIL-B Q1 2027, ASIL-D Q2 2027')])}</div>
</div></section>
<section id="leadership" class="psec"><div class="wrap">{section_head('Leadership','Built by people who\'ve built this before.','The team behind generations of industry-defining on-chip networks.')}<div class="people p5 mt">{''.join(person(*p) for p in LEAD)}</div></div></section>
<section id="board" class="psec"><div class="wrap">{section_head('Board of directors','Guided by industry legends.')}<div class="people p5 mt">{''.join(person(*p,prefix='b') for p in BOARD)}</div></div></section>
<section id="investors" class="psec"><div class="wrap">{section_head('Investors','Backed by top-tier venture and strategic investors.',center=True)}
  <div class="logo-wall mt rv" style="--n:4">{''.join(f'<div style="min-height:130px"><div class="lgc"><img src="assets/img/{im}" alt="{a}" style="height:{h}px;width:auto"></div><small>{bb}</small></div>' for a,im,h,bb in [('Matrix','lg-matrix.webp',30,'Venture'),('Maverick Silicon','lg-maverick.webp',26,'Venture'),('Intel Capital','lg-intel.webp',36,'Intel Capital · Strategic'),('Synopsys','lg-synopsys.webp',22,'Strategic')])}</div></div></section>
<section id="partners" class="psec"><div class="wrap">{section_head('Partner ecosystem','Built on open standards, with partners across the stack.',center=True)}<div class="mt">{ecosystem_wall()}</div><div class="ctas" style="justify-content:center"><a class="btn btn-primary" href="contact.html">Partner with us{ARROW}</a></div></div></section>
<section id="careers" class="psec"><div class="wrap"><div class="split" style="align-items:start">
  <div>{section_head('Careers','Solve the defining<br><span class="grad">problem in compute.</span>','A venture-backed team of architects, engineers and business professionals in Silicon Valley, Austin, Cambridge and Bengaluru.')}<div class="ctas rv d3"><a href="careers.html" class="btn btn-primary">Life at Baya{ARROW}</a><a href="https://bayasystems.com/careers/#open-positions" class="btn btn-ghost">See open roles</a></div><div class="card rv d3" style="margin-top:28px;overflow:hidden;line-height:0;padding:0"><img src="assets/img/c-us-team.webp" alt="The Baya Systems team at the Santa Clara headquarters" style="width:100%;height:auto"></div></div>
  <div><span class="tag">How we work</span><div class="chips" style="margin-bottom:26px">{''.join(f'<span class="chip" style="font-family:var(--h);font-size:14px;color:#fff;padding:9px 16px">{v}</span>' for v in ['Passion','Authenticity','Customer focus','Innovation','Accountability','Excellence'])}</div>
    <div class="g2" style="gap:12px">{''.join(f'<div class="pfeat"><h4><i></i>{t}</h4><p>{d}</p></div>' for t,d in [('Financial','Equity, competitive pay, life insurance, 401(k).'),('Work &amp; growth','Frontier semiconductor work, world-class peers, merit-based promotion.'),('Health','Physical and mental healthcare, stocked kitchen, on-site fitness.'),('Family &amp; community','Paid parental leave, catered lunches, team events.')])}</div><p class="src">Benefits vary by location and role.</p></div>
</div></div></section>
<section id="offices" class="psec"><div class="wrap">{section_head('Offices','Four offices. Three continents.')}<div class="g4 mt">{offices}</div><p class="src">Japan, Greater China and Asia-Pacific supported directly and through our channel partner AdoreSys.</p></div></section>
<section id="quality" class="psec"><div class="wrap"><div class="split" style="align-items:start">
  <div>{section_head('Quality policy','Quality, <span class="grad">by design.</span>')}<ul class="ticks mt-m rv"><li>Deliver customer satisfaction through new technology, thoughtful design and responsible business practices.</li><li>Continuously improve the quality and safety of our products and processes.</li><li>Maintain sound financial management and a team focused on operational excellence.</li><li>Operate a quality management system aligned with ISO 9001:2015 and OSHA.</li><li>Comply with regulations and manage risk proactively to meet or exceed expectations for quality, delivery and service.</li></ul></div>
  <div style="display:grid;gap:14px"><div class="card pad rv" style="border-color:rgba(46,230,182,.4)"><span class="tag" style="color:var(--teal)">Certified</span><h3>ISO 9001:2015</h3><p style="margin-top:8px;font-size:14.5px">TÜV Rheinland of North America, Inc. Scope: software-defined unified fabric for SoCs and chiplets. Valid through July 30, 2028.</p></div>
  <div class="card pad rv d1"><span class="tag" style="color:var(--amber)">ASIL-B Q1 2027 · ASIL-D Q2 2027</span><h3>ISO 26262 · ASIL-B &amp; ASIL-D</h3><p style="margin-top:8px;font-size:14.5px">WeaveIP functional-safety certification with TÜV Rheinland, as SEooC IP with a complete FuSa package.</p></div></div>
</div></div></section>''' + cta('Help weave the future <span class="grad">of intelligent compute.</span>','Join the team, or partner with us.',('See open roles','https://bayasystems.com/careers/#open-positions'),('Contact us','contact.html'))
    return ('company','Company','About Baya Systems: mission, leadership, board, investors, partners, careers, offices and quality.','company',body)

def support():
    old = open('/home/claude/build/pages_company.py').read()
    g = {**globals()}
    exec(old[old.index('def support():'):old.index('def contact():')].replace("crumb=crumbs('Support'),",""), g)
    return g['support']()
def contact():
    old = open('/home/claude/build/pages_company.py').read()
    g = {**globals()}
    src = old[old.index('def offices():'):old.index('def about():')] + old[old.index('def contact():'):old.index('def quality():')]
    exec(src.replace("crumb=crumbs('Contact'),",""), g)
    return g['contact']()

PAGES=[markets, resources, news, company, support, contact]
