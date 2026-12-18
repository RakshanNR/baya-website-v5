from common import *
from blocks import problem_block, ecosystem_wall, recog_marquee
from visuals import emblem, cover

def mini(key, desc):
    b,s,ic,c,page,short = PRODUCTS[key]
    return f'<a href="{page}" class="card prod rv" style="padding:18px;--pc:{c}"><div class="emblem-mini">{emblem(key)}</div>{lockup(key,"sm")}<p style="font-size:13.5px">{desc}</p><span class="link" style="padding-top:4px">Explore</span></a>'

BL = {'calico':'High-bandwidth SoC backbone.','cashmere':'Multi-level coherency at scale.','chiffon':'Your protocol, AI multicast built in.','neurascale':'Non-blocking AI switching.','d2d':'Every protocol over one UCIe link.','ppi':'Hardened in your node and flow.',
      'fabric':'Spec to WeaveIP, deadlock-free.','cache':'Cache architecture from real workloads.','system':'Specs to a verified SoC at AI speed.'}

def home():
    hero_html = f'''<section class="hero"><canvas class="fx" data-fx="mesh" aria-hidden="true"></canvas><div class="wrap"><div style="max-width:1000px">
<div class="eyebrow rv">Accelerating intelligent compute</div>
<h1 class="rv d1" style="font-size:clamp(42px,5.8vw,82px)">The connectivity platform <span class="grad">for every silicon.</span></h1>
<p class="lead rv d2" style="font-size:clamp(18px,1.6vw,21px)"><b style="color:var(--text);font-weight:500">Any requirement. One platform.</b> Silicon-proven fabric IP and AI-first system software that take SoC and chiplet connectivity from concept to design to deployment.</p>
<div class="ctas rv d3"><a href="products.html" class="btn btn-primary">Explore the products{ARROW}</a><a class="play" href="#film"><i></i>Watch the story</a></div>
<div class="hero-brands rv d4"><img src="assets/img/weaveip.webp" alt="WeaveIP"><small>System IP</small><span class="sep"></span><img src="assets/img/weaverpro.webp" alt="WeaverPro"><small>System software</small></div>
</div></div></section>'''
    news3 = [('press','Baya Systems joins Rapidus CORE, bringing interconnect expertise to the 2 nm foundry ecosystem','December 8, 2026','https://bayasystems.com/press-releases/baya-systems-joins-rapidus-core-2nm/',None),
             ('podcast',"Building Sovereign AI: Japan's next chapter in compute and semiconductor innovation",'December 3, 2026','https://bayasystems.com/podcasts/episode-16-building-sovereign-ai/','EP 16'),
             ('award','Start-up of the Year, Electronics Weekly Elektra Awards 2026','2026','news.html#awards',None)]
    ncards = ''.join(f'<a class="card ann rv d{i}" href="{u}"><div class="cv">{cover(k,t,big)}</div><h4>{t}</h4><span class="date">{d}</span></a>' for i,(k,t,d,u,big) in enumerate(news3))
    body = hero_html + kpis([('3×','faster time to market'),('66% · 33%','higher performance, lower area vs. standard designs'),('256','chiplets on one coherent fabric'),('Proven','in tape-outs, test chips and emulation of every customer design')]) + f'''
<section id="film"><div class="wrap">
  <div class="center">{section_head('The 30-second story','Data movement decides<br><span class="grad">what your silicon can do.</span>',center=True)}</div>
  <div class="film-wrap mt rv" data-film="overview"></div>
</div></section>

<section id="problem" style="padding-top:40px"><div class="wrap">
  {section_head('The numbers behind the bottleneck','Explore the problem<br><span class="grad">we solve.</span>','Bandwidth, energy, scale, schedule and risk now all hinge on how data moves. Drag the slider to watch the paths multiply.')}
  {problem_block()}
</div></section>

<section style="padding-top:30px"><div class="wrap">
  {section_head('Why Baya','One focus: connectivity.<br><span class="grad">End to end.</span>',center=True)}
  <div class="mt">{feats([('grid','End-to-end connectivity','WeaverPro software and WeaveIP system IP on one platform, for any scale, protocol and topology.'),('clock','Fastest time to market','Software-driven design and AI-first integration, with WeaveIP delivered as a hardened fabric solution.'),('bolt','Best-in-class PPA','Fabric optimized for your workload, floorplan and protocols, then hardened for your node.'),('shield','Reduced risk','Proven in multiple tape-outs and test chips, and emulated with every customer design. Correct by construction and deadlock-free.')],cols=4)}</div>
</div></section>

<section id="products"><div class="gridbg"></div><div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap">{section_head('Two pillars, one platform','WeaveIP for the best PPA.<br><span class="grad">WeaverPro for the fastest TTM.</span>','Silicon-proven fabric IP optimized for your workload, floorplan and node. AI-first software that takes you from spec to verified SoC in a fraction of the time. Use either, or both together.')}<a class="btn btn-ghost rv" href="products.html">All products</a></div>
  <div style="display:flex;align-items:center;gap:16px;margin:50px 0 18px" class="rv"><img src="assets/img/weaveip.webp" alt="WeaveIP" style="height:26px;width:auto"><span class="pillar-badge ppa">Best PPA</span><span class="tag" style="margin:0">66% higher performance · 33% lower area · soft or hardened</span></div>
  <div class="g3" style="gap:14px">{''.join(mini(k,BL[k]) for k in ['calico','cashmere','chiffon','neurascale','d2d','ppi'])}</div>
  <div style="display:flex;align-items:center;gap:16px;margin:44px 0 18px" class="rv"><img src="assets/img/weaverpro.webp" alt="WeaverPro" style="height:21px;width:auto"><span class="pillar-badge ttm">Fastest TTM</span><span class="tag" style="margin:0">Spec to verified SoC · minutes per iteration · three design steps</span></div>
  <div class="g3" style="gap:14px">{''.join(mini(k,BL[k]) for k in ['cache','fabric','system'])}</div>
</div></section>

<section style="padding-top:20px"><div class="wrap"><a href="products.html#neurascale" class="card rv" style="display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center;padding:44px;--pc:var(--orange);background:linear-gradient(135deg,rgba(255,158,94,.12),rgba(8,20,48,.6))">
  <div>{lockup('neurascale','md')}<h2 style="font-size:clamp(28px,3.4vw,46px);margin-top:18px">From 100 Tb/s<br>to 1.6 Pb/s. <span class="grad-amber">Just add chiplets.</span></h2><p style="margin-top:14px">Non-blocking switching that scales linearly: 1, 2, 4, then 16 chiplets, each built from three hardened tile types connected by abutment.</p><span class="link" style="margin-top:20px">See it scale</span></div>
  <div class="emblem-card">{emblem('neurascale')}</div></a></div></section>

<section><div class="wrap"><div class="split">
  <div>{section_head('Markets','Datacenter to edge,<br><span class="grad">one fabric foundation.</span>','The same silicon-proven transport scales from the lowest-power edge SoC to rack-scale AI switching.')}<div class="ctas rv d3"><a class="btn btn-ghost" href="markets.html">All markets</a></div></div>
  <div class="g2" style="gap:14px">
    {''.join(f'<a href="markets.html#{h}" class="card prod rv d{i%3}" style="padding:24px"><div class="feat" style="padding:0;overflow:visible"><div class="ico" style="margin-bottom:10px">{ico(ic)}</div></div><h3 style="font-size:18px">{t}</h3><p style="font-size:13.5px">{d}</p></a>' for i,(h,ic,t,d) in enumerate([('data-center','server','Data Center','Scale-up, scale-out and high-radix switching.'),('ai-acceleration','brain','AI Acceleration','Keep accelerators fed at any scale.'),('infrastructure','antenna','Infrastructure','Networking, 5G and packet processing.'),('automotive','car','Automotive &amp; Physical AI','Zonal compute, robotics and functional safety.')]))}
    <a href="markets.html#iot" class="card prod rv" style="padding:24px;grid-column:1/-1;flex-direction:row;align-items:center;gap:18px"><div class="feat" style="padding:0;overflow:visible"><div class="ico" style="margin:0">{ico('wifi')}</div></div><div><h3 style="font-size:18px">IoT &amp; Edge</h3><p style="font-size:13.5px">Lowest power and area for intelligent devices.</p></div></a>
  </div>
</div></div></section>

<section class="tight"><div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap">{section_head('Latest','What\'s new at Baya.')}<a class="link rv" href="news.html">All news</a></div>
  <div class="news-strip mt">{ncards}</div>
</div></section>

<section class="tight"><div class="wrap">
  {section_head('Partner ecosystem','Built on open standards,<br>with an ecosystem behind it.',center=True)}
  <div class="mt">{ecosystem_wall()}</div>
</div></section>
<section class="tight" style="padding-top:10px">{recog_marquee()}</section>
''' + cta('Fastest TTM. Best PPA. <span class="grad">Reduced risk.</span>','WeaverPro + WeaveIP: the connectivity platform for every system, at every design step. Tell us what you\'re building.', ('Talk to an expert','contact.html'), ('Explore the technology','technology.html'))
    return ('index','Home','Baya Systems: WeaveIP system IP and WeaverPro system software. The connectivity platform for every silicon, from concept to design to deployment.','home',body)

def technology():
    sn = subnav('Technology',[('technology.html#architecture','Architecture'),('technology.html#benefits','Unified fabric benefits'),('technology.html#pillars','Pillars'),('technology.html#scale','Scale &amp; traffic'),('technology.html#physical','Physical design'),('technology.html#reliability','Reliability &amp; quality')])
    body = hero('Technology','One unified fabric.<br><span class="grad">Every protocol. Every scale.</span>',
        'One software-defined fabric for coherent, non-coherent and custom traffic, from a single die to 256 chiplets. Less guesswork, less risk, less silicon.',
        btn('Explore the products','products.html')+'<a class="play" href="#architecture"><i></i>Watch it work</a>', fx='chiplet', centered=True) + sn + f'''
<section id="architecture"><div class="wrap">
  {section_head('Unified fabric architecture','One transport.<br><span class="grad">Every protocol rides on it.</span>','Coherent, non-coherent and custom-protocol traffic share a common transport layer and one design flow. That is what delivers higher performance in less area, faster closure and simpler integration.',center=True)}
  <div class="split arch-split mt">
  <div><div class="rows card pad-s rv d3">
    <div><div class="k">WeaverPro</div><div><h4>Configure · Simulate · Analyze · Implement</h4><p>FabricStudio, CacheStudio and SystemStudio drive every fabric.</p></div></div>
    <div><div class="k">Protocols</div><div><h4>AXI · CHI · Custom (VPS)</h4><p>Per-interface protocols on one fabric, Arm CHI-E/F/G compatible; ready for CXL, UALink and CHI C2C.</p></div></div>
    <div><div class="k">WeaveIP</div><div><h4>Built-in fabric services</h4><div class="chips" style="margin-top:8px"><span class="chip">QoS</span><span class="chip">Multicast</span><span class="chip">RAS</span><span class="chip">FuSa</span><span class="chip">Security</span><span class="chip">Async transfer</span><span class="chip">Width conversion</span><span class="chip">PD &amp; tiling</span></div></div></div>
    <div><div class="k">Transport</div><div><h4>One shared transport layer</h4><p>The same wires and buffers for every protocol.</p></div></div>
  </div></div>
  <div class="film-wrap rv d2" data-film="fabric"></div>
</div></div></section>

<section id="benefits" style="padding-top:30px"><div class="wrap">
  {section_head('Unified fabric benefits','Many fabrics. Many protocols.<br><span class="grad">One unified fabric.</span>','A modern SoC often stitches together a separate fabric for every traffic class and protocol: non-coherent, coherent, custom, memory, I/O, die-to-die. Each adds its own wires, bridges, verification and integration. WeaveIP unifies them on one transport.',center=True)}
  <div class="card unify mt rv" data-unify>
    <div class="unify-ctl"><span class="tag" style="margin:0">Same SoC, two ways to connect it</span><div class="pills"><button data-u="0" class="on">Separate fabrics</button><button data-u="1">Unified with WeaveIP</button></div></div>
    <div class="unify-stage"><svg aria-label="Animation: many separate fabrics and protocols unifying into one WeaveIP fabric"></svg></div>
    <div class="unify-meter">
      <div><div class="n" data-m>Many</div><div class="l" data-ml data-sep="fabrics and protocols to design" data-uni="unified fabric, every protocol">fabrics and protocols to design</div></div>
      <div><div class="n" data-m>Repeated</div><div class="l" data-ml data-sep="verification and deadlock analysis per fabric" data-uni="correct-by-construction analysis">verification and deadlock analysis per fabric</div></div>
      <div><div class="n" data-m>Many</div><div class="l" data-ml data-sep="integration points and bridges" data-uni="integration flow with SystemStudio">integration points and bridges</div></div>
      <div><div class="n" data-m>Duplicated</div><div class="l" data-ml data-sep="wires and buffers" data-uni="higher performance · lower area">wires and buffers</div></div>
    </div>
  </div>

  <div class="card bnf mt-s rv" data-bnf>
    <div class="bnf-head"><div><span class="tag" style="margin:0 0 6px">Benchmarked across many designs</span><h3>Benefits of Baya&rsquo;s solutions</h3></div>
      <div class="bnf-legend"><span><i style="background:#2f8cff"></i>Baya Systems</span><span><i class="avg"></i>Alternative average · A, B &amp; in-house</span></div></div>
    <div class="bnf-grid">
      <div class="bnf-radar"><svg viewBox="0 0 560 460" role="img" aria-label="Radar chart: Baya Systems versus the alternative average on latency, power efficiency, bandwidth, silicon area and physical design speed"></svg></div>
      <div class="bnf-side">
        <div class="bnf-nav"><button data-d="-1" aria-label="Previous metric">&lsaquo;</button><span data-bnfname>All metrics</span><button data-d="1" aria-label="Next metric">&rsaquo;</button></div>
        <div class="bnf-box"><h4>Baya benefit by metric <span>(pts)</span></h4>
          <div class="bnf-rows"><div class="bnf-row" data-i="0"><div class="bl"><b>1/Latency</b><span>vs average</span></div><div class="bt"><i data-w="22.2"></i></div><em data-v="22.2">+0.0</em></div><div class="bnf-row" data-i="1"><div class="bl"><b>Power</b><span>vs average</span></div><div class="bt"><i data-w="39.8"></i></div><em data-v="39.8">+0.0</em></div><div class="bnf-row" data-i="2"><div class="bl"><b>B/W</b><span>vs average</span></div><div class="bt"><i data-w="51.3"></i></div><em data-v="51.3">+0.0</em></div><div class="bnf-row" data-i="3"><div class="bl"><b>Area</b><span>vs average</span></div><div class="bt"><i data-w="37.5"></i></div><em data-v="37.5">+0.0</em></div><div class="bnf-row" data-i="4"><div class="bl"><b>PD Speed</b><span>vs average</span></div><div class="bt"><i data-w="84.2"></i></div><em data-v="84.2">+0.0</em></div></div></div>
        <div class="bnf-box bnf-avg"><h4>Average Baya benefit <span>(pts)</span></h4><em data-v="47.0">+0.0</em></div>
      </div>
    </div>
    <p class="bnf-note">Figures shown are internal benchmark results from Baya Systems&rsquo; internal audit, provided for illustrative comparison only.</p>
    <div class="bnf-stats"><div data-i="0"><b><span>+</span>26%</b><p>Lower latency vs alternative average</p></div><div data-i="1"><b><span>+</span>41%</b><p>Better efficiency vs alternative average</p></div><div data-i="2"><b><span>+</span>61%</b><p>More bandwidth vs alternative average</p></div><div data-i="3"><b><span>+</span>44%</b><p>Less silicon area vs alternative average</p></div><div data-i="4"><b><span>~</span>2.1×</b><p>Faster PD closure vs alternative average</p></div></div>
  </div>
  <div class="card mt-s rv tablewrap"><table class="cmp2">
    <thead><tr><th>Challenge</th><th>Conventional: separate fabrics per traffic class</th><th class="hl">Baya unified fabric</th></tr></thead>
    <tbody>
      <tr><td>Wire efficiency</td><td>Fabric can consume up to ~20% of die area and power, duplicated across sub-NoCs.</td><td class="hl"><b class="v">66% higher performance · 33% lower area</b>vs. standard designs: shared wires and buffers, same configuration.</td></tr>
      <tr><td>Bandwidth</td><td>Bandwidth fragmented across fabrics and bridges.</td><td class="hl"><b class="v">Up to 32 PB/s</b>bisection bandwidth; 256 TB/s per chiplet; 2+ GHz at any size.</td></tr>
      <tr><td>Latency</td><td>Extra hops and protocol bridges between sub-NoCs.</td><td class="hl"><b class="v">4 ns round trip</b>on a 4×4 tile fabric; floorplan-aware placement, fewer routers.</td></tr>
      <tr><td>Correctness</td><td>Deadlock analysis per fabric, and again across every bridge.</td><td class="hl"><b class="v">Correct by construction</b>Deadlock-free, up to 8 virtual channels, built-in QoS.</td></tr>
      <tr><td>Future-proofing</td><td>Fixed widths and protocols; new standards mean new fabrics.</td><td class="hl"><b class="v">8b–2048b channels</b>Any topology, custom protocols; ready for CXL, UALink and CHI C2C.</td></tr>
      <tr><td>Design closure</td><td>Iterative, manual timing closure on large dies.</td><td class="hl"><b class="v">Data-driven, PD-aware</b>Tiles, pipelines and CDC anywhere; available as a hardened fabric solution.</td></tr>
      <tr><td>Integration</td><td>One integration and verification effort per fabric.</td><td class="hl"><b class="v">One fabric IP</b>One integration flow with SystemStudio, for all protocols.</td></tr>
    </tbody></table></div>
</div></section>

<section id="pillars"><div class="wrap">
  {section_head('Technology pillars','Built for the hardest systems in silicon.')}
  <div class="mt">{feats([
    ('scale','Performance &amp; scale','4+ TB/s coherent bandwidth in a single cluster, scaling to multiple PB/s for multi-chiplet AI, with advanced high-bandwidth memories.'),
    ('network','Topology flexibility','Any topology fitted to your floorplan, extendable to custom protocols for QoS, debug and more.'),
    ('link','Optimized chiplet interface','Transport separated from protocol layers reduces wires and logic, for coherent, non-coherent and custom protocols.'),
    ('chart','Data-driven design flow','Software-based analysis and optimization guarantee performance on target workloads, with headroom for future ones.'),
    ('shield','Formally correct design','Correct by construction and deadlock-free, validated through traditional and formal methods.'),
    ('cube','Modular physical implementation','Physically aware tiling and modular components simplify implementation, integration and signoff.'),
    ('chip','Multi-chiplet network','Verifiable protocol-level cluster perimeter, with performance and congestion isolation.'),
    ('layers','Multi-chiplet coherency','Industry-first multi-level coherent fabric IP for UMA, NUMA or sub-NUMA systems.'),
    ('grid','Unified design platform','Co-optimize cache, memory and I/O stacks, with data-driven die-to-die analysis.')])}</div>
</div></section>

<section id="scale" style="padding-top:20px"><div class="wrap">
  {section_head('Scalable in every dimension','System. Chiplet. Link.','Up to 256 chiplets, 2048-bit channels and 2+ GHz at any fabric size.')}
  <div class="card figure mt rv" style="padding:40px"><img src="assets/img/scale.webp" alt="Scaling from chiplets to tiles to wide links"></div>
  <div class="mt-s">{stats([('256','chiplets, linked by the WeaveIP die-to-die packetizer'),('16×16','nodes and hundreds of agents connected per chiplet'),('2048-bit','channels with many parallel wires per link'),('2+ GHz','in 3 nm and smaller process nodes'),('256 TB/s','aggregate throughput per chiplet')])}</div>
  <div class="g3 mt-s scale-cards">
    <div class="card pad rv"><span class="tag">Advanced traffic management</span><h3>Hardware multicast for AI collectives</h3><p style="margin-top:8px;font-size:14.5px">Every fork is deferred to the last possible router: minimal copies, minimal bandwidth, ~2–3× faster all-reduce across 256×256 endpoints.</p>
      <div class="figure" style="padding:20px 0 0"><img src="assets/img/multicast.webp" alt="Multicast tree deferring forks to the last router"></div></div>
    <div class="card pad rv d1"><span class="tag">Deterministic under load</span><h3>Fine-grained, weighted QoS</h3><p style="margin-top:8px;font-size:14.5px">Each traffic class reserves a weighted share; unused bandwidth is shared on demand. Isolated, deadlock-free, no head-of-line blocking.</p>
      <div class="hbars" data-anim="width" style="margin-top:28px">
        <div class="hbar"><span>Compute</span><div class="track"><i data-w="45" style="background:var(--blue)"></i></div></div>
        <div class="hbar"><span>Memory</span><div class="track"><i data-w="30" style="background:var(--teal)"></i></div></div>
        <div class="hbar"><span>Control</span><div class="track"><i data-w="17" style="background:var(--violet)"></i></div></div>
        <div class="hbar"><span>Best-effort</span><div class="track"><i data-w="8" style="background:var(--amber)"></i></div></div>
      </div><p class="src">Illustrative weighted allocation across up to 8 VCs.</p></div>
    <div class="card pad rv d2"><span class="tag">Safety by design</span><h3>Functional safety, certified</h3><p style="margin-top:8px;font-size:14.5px">ISO 26262 development with TÜV Rheinland: safety mechanisms, FMEDA and a complete FuSa package for SEooC integration.</p>
      <div class="fusa-art"><div class="fusa-badges"><img src="assets/img/tuv.webp" alt="TÜV Rheinland"><img src="assets/img/iso26262.webp" alt="ISO 26262"></div>
        <div class="fusa-steps"><div><b>ASIL-B</b><span>Q1 2027</span></div><div><b>ASIL-D</b><span>Q2 2027</span></div><div><b>ISO 9001</b><span>Certified</span></div></div></div></div>
  </div>
</div></section>

<section id="physical"><div class="wrap"><div class="split rev">
  <div>{section_head('Built for physical design','Defined once.<br><span class="grad">Repeated anywhere.</span>','Physical design is built in from day one. Define a tile once, then repeat and rotate it across the fabric: simpler implementation, full control over RTL hierarchy, and floorplan guidance straight from FabricStudio.')}
    <div class="chips mt-m rv"><span class="chip">Modular, physically aware</span><span class="chip">Hierarchical design</span><span class="chip">Human-readable RTL</span><span class="chip">Placement &amp; DEF</span></div></div>
  <div class="card figure rv d1"><img src="assets/img/tiles.webp" alt="Tile defined once and repeated with rotation across a fabric"></div>
</div></div></section>

<section id="reliability" style="padding-top:20px"><div class="wrap">
  {section_head('Reliability &amp; quality','RAS, security, debug, power management and FuSa, in every fabric.')}
  <div class="mt">{feats([
    ('repeat','Fault recovery','Network node and link fault recovery, and wire repair for die-yield improvement.'),
    ('shield','Data-transport integrity','Per-hop or per-flow parity and ECC per flit; carries user-generated parity and ECC.'),
    ('cpu','Logic integrity','ECC and parity on flops, register files and RAM; lockstep logic with TMR/DMR hardening.'),
    ('clock','Clock, power &amp; voltage','Domain crossings within a tile, between tiles, and between tile and agent.'),
    ('eye','Monitoring &amp; debug','Extensive PMON events by port and VC; stalls, contention, buffer and credit state.'),
    ('bolt','Rich reset options','Soft reset, hard reset and auto-wake, with protocol-compatible reset sequencing.')])}</div>
  <div class="g3 mt-s">
    <div class="card pad rv"><span class="tag" style="color:var(--teal)">Achieved</span><h3>ISO 9001:2015</h3><p style="font-size:14px;margin-top:6px">TÜV Rheinland of North America.</p></div>
    <div class="card pad rv d1"><span class="tag" style="color:var(--amber)">Q1 2027</span><h3>ASIL-B</h3><p style="font-size:14px;margin-top:6px">ISO 26262:2018 tailoring for SEooC IP (Part 11).</p></div>
    <div class="card pad rv d2"><span class="tag" style="color:var(--amber)">Q2 2027</span><h3>ASIL-D</h3><p style="font-size:14px;margin-top:6px">Systematic capability targeted up to ASIL-D.</p></div>
  </div>
</div></section>
''' + cta('See what one fabric can do <span class="grad">for your system.</span>','Bring your workloads, protocols and floorplan. We\'ll show you the fabric.',('Talk to an expert','contact.html'),('Explore the products','products.html'))
    return ('technology','Technology: Unified Fabric','Software-defined unified fabric technology: one transport for coherent, non-coherent and custom protocols, scaling to 256 chiplets with best-in-class PPA.','technology',body)

PAGES=[home, technology]
