from common import *
from visuals import emblem
from ns_charts import ns_kpi_cards

def psec(pid, key, headline, lead, stats4, feats6, kind=None, visual=None, extra='', segs=None, brief=None, rev=False, chips=None):
    b,s,ic,c,page,short = PRODUCTS[key]
    vis = visual or f'<div class="emblem-card">{emblem(key)}</div>'
    st = ''.join(f'<div><div class="n" style="color:{c}">{n}</div><div class="l">{l}</div></div>' for n,l in stats4)
    ft = ''.join(f'<div class="pfeat rv d{i%3}"><h4><i></i>{t}</h4><p>{d}</p></div>' for i,(t,d) in enumerate(feats6))
    sg = ''
    if segs:
        sg = '<div class="segrow rv">' + ''.join(f'<div><span>{a}</span><b>{v}</b></div>' for a,v in zip(['Datacenter','AI acceleration','Infrastructure','Automotive','Edge IoT'],segs)) + '</div>'
    ch = ('<div class="chips" style="margin-top:20px">' + ''.join(f'<span class="chip">{x}</span>' for x in chips) + '</div>') if chips else ''
    return f'''<section id="{pid}" class="psec" style="--pc:{c};--acc:{c}"><div class="wrap">
  <div class="phead{' rev' if rev else ''}">
    <div><div class="rv">{lockup(key,'md')}</div><span class="pkind rv">{kind or short}</span><h2 class="rv d1">{headline}</h2><p class="lead rv d2">{lead}</p>{ch}
      <div class="pctas rv d3">{brief_btn(brief or (b+s))}<a href="contact.html" class="btn btn-ghost">Talk to an expert</a></div></div>
    <div class="rv d2">{vis}</div>
  </div>
  <div class="card pstats rv">{st}</div>
  <div class="pfeats">{ft}</div>
  {sg}{extra}
</div></section>'''

NS_HTML = '''<div class="card ns rv" data-ns style="margin-top:16px">
  <div class="ns-side">
    <div><span class="tag" style="margin-bottom:6px">Switching capacity</span><div class="ns-read grad-amber" data-nsread>100 Tb/s</div><div class="ns-sub" data-nssub>1 chiplet</div></div>
    <div class="ns-steps"><button data-n="1" class="on">100 Tb/s <span>1 chiplet</span></button><button data-n="2">200 Tb/s <span>2 chiplets</span></button><button data-n="4">400 Tb/s <span>4 chiplets</span></button><button data-n="16">1.6 Pb/s <span>16 chiplets</span></button></div>
    <div><span class="tag" style="margin-bottom:8px">Three hardened tile types</span><div class="ns-legend">
      <div data-tile="core"><i style="background:#3a64a8"></i>Switching core tile</div>
      <div data-tile="ual"><i style="background:#27d3f5"></i>UALink / ESUN port tile</div>
      <div data-tile="d2d"><i style="background:#ffc531"></i>UCIe D2D tile <span style="color:var(--dim);font-size:12px">· 3–4× denser</span></div></div></div>
  </div>
  <div class="ns-stage"><canvas aria-label="NeuraScale chiplet array scaling from 1 to 16 chiplets"></canvas><span class="ns-hint" data-nshint>Click a chiplet to see its tiles</span><button class="ns-back" data-nsback hidden>← Back to the array</button></div>
</div>'''

PPI_FLOW = '''<div class="card pad mt-s rv" data-ppi style="overflow-x:auto">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:24px"><span class="tag" style="margin:0">Who does what, from spec to tape-out</span><div class="pills"><button data-m="soft">Soft IP</button><button data-m="ppi" class="on">Hardened fabric solution</button></div></div>
  <div style="min-width:820px">
  <div class="keep" style="display:grid;grid-template-columns:repeat(7,1fr);gap:10px">''' + ''.join(f'<div style="text-align:center;font-size:13px;color:var(--muted);padding-bottom:14px"><b style="display:block;font-family:var(--m);font-size:11px;color:var(--dim);margin-bottom:6px">{i+1:02d}</b>{s}</div>' for i,s in enumerate(['Configure','RTL + collateral','Synthesis','Floorplan + power','Clock + DFT','Place, route, timing','Tape-out ready'])) + '''</div>
  <div class="keep" style="display:grid;grid-template-columns:repeat(7,1fr);gap:10px">''' + '<div class="fb baya">Baya</div>'*7 + '''</div>
  <div style="display:flex;gap:26px;margin-top:20px;font-size:13.5px;color:var(--muted);flex-wrap:wrap"><span><i style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:8px;vertical-align:-1px;background:linear-gradient(135deg,#2f8cff,#27d3f5)"></i>Baya · FabricStudio + WeaveIP + hardened fabric</span><span><i style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:8px;vertical-align:-1px;background:rgba(255,255,255,.1)"></i>Your physical-design team</span><span data-best style="margin-left:auto;color:#cfe0ff"></span></div>
  </div>
  <div style="margin-top:24px"><h4 style="margin-bottom:12px">You get</h4><ul class="ticks" data-list></ul></div>
</div>
<style>.fb{height:50px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-family:var(--h);font-weight:500;transition:all .6s cubic-bezier(.6,.1,.2,1);border:1px solid var(--line)}.fb.baya{background:linear-gradient(135deg,rgba(47,140,255,.5),rgba(39,211,245,.3));border-color:rgba(39,211,245,.5);color:#fff}.fb.you{background:rgba(255,255,255,.03);color:var(--dim)}</style>'''

CODE = open('/home/claude/build/pages_weaverpro.py').read().split("CODE = '''")[1].split("'''")[0]

def window(title, imgs, names, ratio='1500/830'):
    ims = ''.join(f'<img src="assets/img/{f}" alt="{a}" class="{"on" if i==0 else ""}">' for i,(f,a) in enumerate(imgs))
    nav = '<div class="shot-nav">' + ''.join(f'<button class="{"on" if i==0 else ""}" data-name="{n}">{n}</button>' for i,n in enumerate(names)) + '</div>' if len(imgs)>1 else ''
    return f'<div class="card window" data-shots><div class="wbar"><i></i><i></i><i></i><span>{title} · <span data-shotname>{names[0]}</span></span></div><div class="shots" style="aspect-ratio:{ratio}">{ims}</div>{nav}</div>'

def products():
    sn = subnav('Products',[('products.html#weaveip','WeaveIP','assets/img/ic-weave.webp'),('products.html#calico','Calico'),('products.html#cashmere','Cashmere'),('products.html#chiffon-ai','Chiffon-AI'),('products.html#neurascale','NeuraScale'),('products.html#d2d-ip','D2D IP'),('products.html#hardened','Hardened fabric'),'sep',
        ('products.html#weaverpro','WeaverPro','assets/img/ic-system.webp'),('products.html#fabricstudio','FabricStudio'),('products.html#cachestudio','CacheStudio'),('products.html#systemstudio','SystemStudio')])
    fam_rows = [('calico','Non-coherent',['High-bandwidth SoC backbone','Unique features and scale','Best PPA and scale','FuSa &amp; security feature-complete*','Lowest power and area']),
                ('cashmere','Cache-coherent',['Multi-level coherency at scale','Coherent accelerator clusters','Best PPA and scale','FuSa &amp; security feature-complete*','Lean coherency']),
                ('chiffon','Custom protocol',['Any custom protocol','Purpose-built for AI compute','Inline acceleration','AI compute for ADAS','Efficient on-device AI']),
                ('neurascale','Scale-up/out',['Only fabric IP at this scale','Scale-up AI switching','High-radix switching','Zonal aggregation','Scalable port aggregation'])]
    matrix = ''.join(f'<tr><td><a href="{PRODUCTS[k][4]}">{lockup(k,"sm")}</a><div style="font-family:var(--m);font-size:10.5px;color:var(--dim);margin-top:6px;letter-spacing:.08em;text-transform:uppercase">{kd}</div></td>' + ''.join(f'<td>{v}</td>' for v in vals) + '</tr>' for k,kd,vals in fam_rows)
    cache_tbl = '''<div class="card pad"><span class="tag">Summary view on the hierarchy · illustrative</span><div class="tablewrap"><table class="spec" style="min-width:420px"><thead><tr><th>Level</th><th>Size</th><th>Hit</th><th>Latency</th><th>BW use</th></tr></thead><tbody data-anim="width">''' + ''.join(f'<tr><td style="width:auto"><span class="chip" style="color:#bff5e6;border-color:rgba(46,230,182,.35);background:rgba(46,230,182,.08)">{l}</span></td><td>{s}</td><td>{h}</td><td>{t}</td><td style="min-width:100px"><div class="hbar" style="grid-template-columns:1fr"><div class="track"><i data-w="{b}" style="background:linear-gradient(90deg,var(--teal),var(--amber))"></i></div></div></td></tr>' for l,s,h,t,b in [('Memory','4 ch','–','92 ns',71),('Mem-side $','256 MB','38%','61 ns',64),('L3','64 MB','57%','34 ns',48),('L2','2 MB','81%','11 ns',36),('L1','64 KB','94%','2 ns',22)]) + '</tbody></table></div></div>'
    layers = ''.join(f'<div style="display:grid;grid-template-columns:130px 1fr auto;gap:18px;align-items:center;padding:16px 20px;border-radius:14px;background:{bg};border:1px solid {bd}"><span style="font-family:var(--m);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:{c}">{k}</span><div><h4 style="font-size:15.5px">{t}</h4><p style="font-size:13px;margin-top:2px">{d}</p></div><span style="font-family:var(--m);font-size:11.5px;color:var(--dim)">{v}</span></div>' for k,t,d,v,bg,bd,c in [
        ('Layer 1 · Speed','AI front end','Natural language and a guided GUI, with your own models.','proposes ↓','rgba(155,125,255,.09)','rgba(155,125,255,.35)','var(--violet)'),
        ('Layer 2 · Control','Python layer','Every action an explicit, replayable Python call.','executes ↓','rgba(47,140,255,.09)','rgba(47,140,255,.35)','var(--sky)'),
        ('Layer 3 · Verified','Executable system model','Typed model and rule checks; deterministic generation.','','rgba(46,230,182,.07)','rgba(46,230,182,.35)','var(--teal)')])

    body = hero('Products','Two pillars.<br><span class="grad">One connectivity platform.</span>',
      'WeaveIP delivers the best PPA: silicon-proven system IP. WeaverPro delivers the fastest TTM: AI-first system software. Use either on its own, or both, from concept to silicon.',
      '<a href="#weaveip" class="btn btn-primary">WeaveIP'+ARROW+'</a><a href="#weaverpro" class="btn btn-ghost">WeaverPro</a>', fx='chiplet', centered=True,
      extra='<div class="hero-brands rv d4" style="justify-content:center"><img src="assets/img/weaveip.webp" alt="WeaveIP"><small>System IP</small><span class="sep"></span><img src="assets/img/weaverpro.webp" alt="WeaverPro"><small>System software</small></div>') + sn + f'''

<section id="weaveip" class="chapter"><div class="wrap">
  <div class="chapter-head">
    <div><img class="logo-lg rv" src="assets/img/weaveip.webp" alt="WeaveIP"><div class="eyebrow rv">System IP · best PPA</div><h2 class="rv d1">Silicon-proven<br>fabric IP. <span class="grad">Delivered your way.</span></h2>
      <p class="lead rv d2">A system IP portfolio for unified, software-defined fabrics across SoCs and chiplet designs. Four fabric families and D2D IP share one scalable transport, connecting CPUs, accelerators, memory, I/O and chiplets, as soft IP or a hardened fabric solution.</p>
      <div class="chips rv d3" style="margin-top:22px"><span class="chip">Coherent · non-coherent · custom</span><span class="chip">Built-in QoS, RAS, FuSa, security</span><span class="chip">Correct by construction</span><span class="chip">PD-aware tiling</span></div></div>
    <div class="hero-visual rv d2"><img class="flt" src="assets/img/stack.webp" alt="Layered illustration of the WeaveIP unified fabric"></div>
  </div>
  <div class="mt">{kpis([('4','fabric families plus D2D IP'),('256','chiplets on one fabric'),('66% · 33%','higher performance, lower area vs. standard designs'),('2','ways to deliver: soft IP or hardened fabric solution')])}</div>
  <div class="card mt-s rv tablewrap"><table class="spec fam" style="min-width:880px"><thead><tr><th>Fabric</th><th>Datacenter</th><th>AI acceleration</th><th>Infrastructure</th><th>Automotive</th><th>Edge IoT</th></tr></thead><tbody>{matrix}</tbody></table></div>
  <p class="src">* ASIL-B certification targeted Q1 2027; ASIL-D Q2 2027.</p>
</div></section>

{psec('calico','calico','The high-bandwidth<br><span class="grad">SoC backbone.</span>',
  'A configurable AMBA network-on-chip for high-performance SoCs and multi-chiplet designs. Natively connects AXI, APB, AXI-Lite, ACE-Lite, PCIe, HBM, DDR and UCIe FDI, with built-in QoS, RAS and security, configured in FabricStudio against your traffic and floorplan.',
  [('256','chiplets with adaptive 3D routing'),('2048-bit','maximum channel width'),('2+ GHz','at any fabric size'),('66% · 33%','higher performance, lower area vs. standard designs')],
  [('Native AMBA connectivity','AXI, APB, AXI-Lite and ACE-Lite across CPUs, accelerators, memory controllers and peripherals.'),('Memory &amp; I/O integration','Efficient links to PCIe, DDR, HBM and UCIe die-to-die, with wide interfaces and many channels.'),('Flexible topology','Any topology, arbitrary router placement, pipelines and CDC anywhere for timing closure.'),('Performance &amp; QoS','Programmable bandwidth allocation, flow priority, route selection and rate limiting.'),('Physically aware','Advanced tiling, hierarchical generation, RAS, security, debug, trace and performance monitoring.'),('Multicast built in','Hardware multicast and programmable QoS for collective and broadcast traffic.')],
  kind='Non-coherent fabric', segs=fam_rows[0][2], brief='Calico Non-Coherent Fabric')}

{psec('cashmere','cashmere','Cache coherency,<br><span class="grad">at scale.</span>',
  'Industry-first multi-level coherency: coherent clusters nest inside a second coherency level, scaling across clusters, sockets and chiplets. CHI, AXI and ACE-Lite agents share one fabric with a built-in system-level cache, QoS, RAS and security. Arm CHI-E, CHI-F and CHI-G compatible.',
  [('1 GB','system-level cache capacity'),('256','chiplets, coherent across dies'),('256','home-node slices'),('4+ TB/s','coherent bandwidth, 8×8×4 system')],
  [('Multi-level coherency','Local coherency per cluster, tied together by home nodes with SLC and memory-side cache.'),('Customizable memory system','UMA, NUMA or sub-NUMA, with configurable snoop filters.'),('Arm CHI-E/F/G compatible','CHI agents, AXI system IP, ACE-Lite I/O, PCIe and the non-coherent fabric on one network.'),('Advanced coherency','Atomics, cache maintenance operations and advanced coherency features.'),('Bandwidth management','Weighted allocation, VC isolation, route selection and latency monitoring.'),('Designed from workloads','Architect the hierarchy in CacheStudio; hand bandwidth needs straight to Cashmere.')],
  kind='Cache-coherent fabric', segs=fam_rows[1][2], brief='Cashmere Coherent Fabric', rev=True, chips=['Arm CHI-E/F/G compatible','1 GB SLC','256 home-node slices'])}

{psec('chiffon-ai','chiffon','Your protocol.<br><span class="grad">Our fabric.</span>',
  'Protocol-neutral, chiplet-ready fabric for AI accelerators and heterogeneous compute. Define your own message-passing protocol, with its own interface and ordering semantics, and run it on the same transport as AMBA traffic, with multicast, deep virtual channels, QoS, RAS and security built in.',
  [('256 TB/s','aggregate throughput per chiplet'),('32 PB/s','bisection bandwidth, multi-chiplet AI'),('256×256','multicast endpoints'),('2–3×','faster all-reduce collectives')],
  [('Protocol-neutral transport','Define custom protocols; multiple protocol domains coexist in one architecture.'),('Configurable bridge','You define header, payload and response channels, widths and VCs per interface.'),('Extreme scale','Up to 2048-bit channels, up to 64 parallel networks and 256 chiplets.'),('Scatter via multicast','Hardware multicast with forks deferred to the last router.'),('Dynamic optimization','Runtime route optimization and load balancing, with APIs for the AI software stack.'),('Chiplet-ready','UCIe FDI die-to-die links and shared transport with AMBA traffic.')],
  kind='Custom-protocol AI fabric', segs=fam_rows[2][2], brief='Chiffon-AI Custom Fabric')}

{psec('neurascale','neurascale','Crossbar performance.<br><span class="grad">NoC scalability.</span>',
  'Non-blocking switch fabric IP for AI scale-up and scale-out. A distributed array of replicated, hardened tiles replaces the monolithic crossbar: low latency, mathematically proven non-blocking switching and perfect fairness, with UALink, Ultra Ethernet, UCIe and AMBA ports.',
  [('<32 ns','max latency for 128 ports at 2 GHz'),('1.6 Pb/s','with 16 chiplets, scaling linearly'),('>10×','larger scale-up domains'),('30:1','reduction in scale-out switches')],
  [('Non-blocking switching','Single-hop, predictable low latency at any port count, under any traffic.'),('Scales with chiplets','Port count grows linearly in a 2D array of chiplets; no crossbar wall.'),('Connects by abutment','Three hardened tile types, no extra wiring between chiplets, 0–1 cycle tile delay.'),('Advanced transport','Multicast, weighted fair bandwidth, priority and isolation, deadlock prevention.'),('Enterprise readiness','Debug, monitoring, RAS, security, ECC, runtime repair and performance management.'),('Fast to implement','One hardened tile, replicated, delivered as a hardened fabric solution.')],
  kind='Scale-up/out switch fabric', visual=f'<div class="emblem-card">{emblem("neurascale")}</div>', extra=NS_HTML + ns_kpi_cards(), brief='NeuraScale Switch Fabric')}

{psec('d2d-ip','d2d','Every protocol over<br><span class="grad">one UCIe link.</span>',
  'One fabric across up to 256 chiplets. A unified framer carries AXI, CHI, CHI C2C and VPS in parallel on a single link, with a full AMBA CHI C2C implementation including QoS, RAS, FuSa and security. The whole toolchain understands chiplets, from package to chiplet to NoC.',
  [('320 GB/s','per link'),('3 ns','latency'),('3+','protocols in parallel'),('256','chiplets on one fabric')],
  [('Unified framer','AXI, CHI, CHI C2C and VPS share one die-to-die link.'),('CHI C2C, AMBA compliant','Full implementation with QoS, RAS, FuSa and security.'),('Deadlock-free across D2D','Correctness proven across die boundaries.'),('Coherent across chiplets','Multi-layer coherency, end to end.'),('Cross-die simulation','Traffic analyzed across chiplets in FabricStudio.'),('Standards explored','UCIe, BoW and AIB evaluated in WeaverPro.')],
  kind='Die-to-die chiplet IP', brief='D2D IP', rev=True)}

{psec('hardened','ppi','Every hardening step,<br><span class="grad">productized.</span>',
  'The hardened fabric solution is how WeaveIP ships hard IP. The team that designed the fabric implements it in your process node and backend flow, through a productized flow with the same proven steps and deliverables on every engagement, ready for tape-out.',
  [('3×','faster time to market'),('60%','PPA uplift, customized to your process'),('6','hardening steps, all included'),('Any','advanced node, any major EDA flow')],
  [('Hardened by the designers','The team that built the micro-architecture closes its timing.'),('Physically aware from day one','A tile-based, floorplan-aware fabric, built to be hardened.'),('Productized, not bespoke','The same proven steps and deliverables on every engagement.'),('Your node','Advanced nodes at leading foundries, including TSMC, Samsung, Intel and Rapidus.'),('Your flow','Synthesis, floorplan, power, clock, DFT and place-route-timing in your backend flow.'),('Frees your PD team','Focus your engineers on the logic that differentiates.')],
  kind='Hardened fabric solution · hard IP', extra=PPI_FLOW, brief='Hardened Fabric Solution')}

<section id="weaverpro" class="chapter" style="border-top:1px solid var(--line)"><div class="wrap">
  <div class="chapter-head">
    <div><img class="logo-lg rv" src="assets/img/weaverpro.webp" alt="WeaverPro" style="height:36px"><div class="eyebrow rv">System software · fastest TTM</div><h2 class="rv d1">One software platform.<br><span class="grad">Three design steps.</span></h2>
      <p class="lead rv d2">AI-first system software for the design lifecycle: architecture, fabric design and SoC integration. Workload-driven analysis and KPI-focused optimization replace fragmented tools with one connected flow, where each design step hands its result to the next with nothing re-entered.</p>
      <div class="chips rv d3" style="margin-top:22px"><span class="chip">Python API at every step</span><span class="chip">Workload-driven</span><span class="chip">Correct by construction</span><span class="chip">Fits your EDA flow</span></div></div>
    <div class="film-wrap rv d2" data-film="weaverpro"></div>
  </div>
  <div class="g3 mt">{''.join(f'<a href="{PRODUCTS[k][4]}" class="card prod rv d{i}" style="--pc:{PRODUCTS[k][3]}"><span class="kind">{n}</span>{lockup(k,"sm")}<p>{d}</p><span style="font-family:var(--m);font-size:11px;color:var(--dim);border-top:1px solid var(--line);padding-top:12px;margin-top:6px">HANDS OFF → {h}</span></a>' for i,(k,n,d,h) in enumerate([('cache','01 · Architecture','Designs the cache-coherent memory system from real workloads.','FabricStudio: bandwidth needs'),('fabric','02 · Fabric design','Turns the spec into a correct-by-construction, physically aware fabric.','SystemStudio: WeaveIP, soft or hardened'),('system','03 · SoC integration','Turns specs into a verified SoC, then feeds verification, PD and signoff.','Your EDA flow: RTL, benches, PD intent')]))}</div>
</div></section>

{psec('fabricstudio','fabric','From spec<br><span class="grad">to WeaveIP.</span>',
  'Python-first fabric design, now with a full web workspace. Explore topologies, analyze traffic statically, simulate cycle-accurately and generate deadlock-free WeaveIP with RTL, SystemC, DEF and integration collateral.',
  [('Python','in, optimized fabric out'),('Seconds','for accurate performance results'),('0','deadlocks: checked up front'),('RTL','SystemC, DEF and TRMs generated')],
  [('Capture','Define fabrics in Python: CHI, AXI and VPS, parameterized and reusable.'),('Explore','Vary topologies and channels; token, Poisson or trace-driven injection.'),('Analyze','Flow, router and cost views pinpoint bottlenecks before RTL.'),('Simulate','Cycle-accurate bandwidth, latency, arbitration and QoS.'),('Optimize','Floorplan-aware placement; buffers and credits sized from RTT.'),('Deploy','SystemVerilog RTL, SystemC models, DEF and documentation.')],
  kind='Fabric architecture &amp; design', visual=window('FabricStudio',[('ui_canvas.webp','Design canvas'),('ui_analysis.webp','Static traffic analysis'),('ui_sim.webp','Simulation results')],['Design','Analyze','Simulate']),
  extra=f'<div class="g2 mt-s"><div class="card window rv"><div class="wbar"><i></i><i></i><i></i><span>Example_Cashmere_8core.ipynb</span></div><div class="code" data-type>{CODE}</div></div><div class="card pad rv d1" style="display:flex;flex-direction:column;justify-content:center"><span class="tag">New web workspace</span><h3 style="font-size:24px">A design studio in your browser.</h3><ul class="ticks" style="margin-top:16px"><li>Design → Elaborate → Analyze → Simulate, blank canvas to RTL</li><li>The whole design in one tree; type-aware and regex search</li><li>Built for large designs, with optional GPU rendering</li><li>Share the live design; SSO, auto-save, cloud or on-premise</li></ul></div></div>', brief='FabricStudio')}

{psec('cachestudio','cache','Architecture decisions,<br><span class="grad">made with data.</span>',
  'Model, simulate and optimize cache hierarchies and memory systems with real workloads and chiplet-aware exploration. Define systems in Python, simulate at millions of instructions per second, and read results drawn on the structure of the system.',
  [('Minutes','from specification to insight'),('Millions','of instructions per second, stateful'),('MOESI','coherency, any cache type'),('D2D','bandwidth and latency per channel')],
  [('Specify any hierarchy','Logical tree of caches, physical slices by hash or address range, chiplet assignment.'),('Real workloads','Memory or CHI traces per leaf cache; sweeps across workloads and designs.'),('Stateful simulation','MOESI caches and directories; per-channel request, data and snoop bandwidth.'),('Results on the structure','Summary to detail per level, over time, with custom KPIs.'),('Decide with data','Chiplet splits, L2 vs L3, memory-side cache, snoop filters, address map and QoS.'),('Feeds FabricStudio','Bandwidth needs drive the fabric and Cashmere configuration.')],
  kind='Cache &amp; memory architecture', visual=cache_tbl, brief='CacheStudio', rev=True)}

{psec('systemstudio','system','SoC integration<br><span class="grad">at AI speed.</span>',
  'Turn specs and PRDs into verified SoCs fast, then drive verification, emulation, physical design and signoff. One executable model; every view generated. AI proposes, Python executes, and every change is validated continuously, with WeaveIP or any fabric.',
  [('1','executable model, every view generated'),('Minutes','per integration iteration'),('Delta','derivatives, not from scratch'),('Any','fabric: WeaveIP or your own')],
  [('IP catalog','Capture and qualify every IP once; reuse everywhere.'),('Integration from plain language','Connect interfaces and maps, validated as you edit.'),('Verification &amp; emulation','Unit-to-SoC benches with VIP; partitions and stubs.'),('Physical design intent','Floorplan and pin intent carried through.'),('Signoff &amp; ECO','Triages lint, CDC/RDC and formal findings.'),('Your AI, on-premise','Your models, approval levels and undo; no data leaves.')],
  kind='AI-first SoC integration', visual=window('SystemStudio',[('ui_system.webp','SystemStudio integration view')],['Integrate'],ratio='1500/740'),
  extra=f'<div class="g2 mt-s"><div class="card figure rv"><img src="assets/img/sysmodel.webp" alt="Executable system model generating every view"></div><div class="rv d1" style="display:grid;gap:10px;align-content:center">{layers}<p class="src">Capabilities are delivered in phased releases. Final signoff runs in your existing EDA tools.</p></div></div>', brief='SystemStudio')}
''' + cta('Build on proven silicon. <span class="grad">Design at AI speed.</span>','Tell us your protocols, scale and node. We\'ll show you WeaveIP and WeaverPro on your architecture.',('Talk to an expert','contact.html'),('Explore the technology','technology.html'))
    return ('products','Products: WeaveIP and WeaverPro','WeaveIP system IP (Calico, Cashmere, Chiffon-AI, NeuraScale, D2D IP, hardened fabric solution) and WeaverPro system software (FabricStudio, CacheStudio, SystemStudio).','products',body)

PAGES=[products]
