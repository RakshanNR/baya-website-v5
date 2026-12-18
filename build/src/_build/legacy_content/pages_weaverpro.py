from common import *
from pages_weaveip import p_hero, brief_contents

def window(title, imgs, names=None, ratio='1500/830'):
    names = names or []
    ims = ''.join(f'<img src="assets/img/{f}" alt="{a}" class="{"on" if i==0 else ""}">' for i,(f,a) in enumerate(imgs))
    nav = ''
    if len(imgs)>1:
        nav = '<div class="shot-nav">' + ''.join(f'<button class="{"on" if i==0 else ""}" data-name="{n}">{n}</button>' for i,n in enumerate(names)) + '</div>'
    return f'<div class="card window" data-shots><div class="wbar"><i></i><i></i><i></i><span>{title} · <span data-shotname>{names[0] if names else ""}</span></span></div><div class="shots" style="aspect-ratio:{ratio}">{ims}</div>{nav}</div>'

CODE = '''<span class="k">import</span> fabric_studio_lib <span class="k">as</span> fsl

chi = fsl.<span class="f">define_chi_protocol</span>(addr_w=<span class="n">46</span>, version=<span class="s">"e"</span>)

home_agent = fsl.<span class="f">define_home_agent</span>(
    name=<span class="s">"ha"</span>, size=(<span class="n">2</span>, <span class="n">2</span>),
    cache_capacity=<span class="n">4</span> * fsl.MB, cache_associativity=<span class="n">8</span>,
    directory_capacity=<span class="n">1</span> * fsl.MB, num_contexts=<span class="n">64</span>)

core_agent = fsl.<span class="f">define_agent</span>(name=<span class="s">"core_agent"</span>, size=(<span class="n">2</span>, <span class="n">2</span>))
core_agent.<span class="f">add_interface</span>(name=<span class="s">"rn"</span>, type=<span class="s">"rnc_f"</span>)

core_complex = fsl.<span class="f">define_subnoc</span>(name=<span class="s">"cc"</span>)
core_complex.<span class="f">add_instance</span>(inst_name=<span class="s">"core"</span>,
    design=core_agent, pos_grid=(<span class="n">0</span>, <span class="n">0</span>))

<span class="c"># ✓ elaborated · deadlock-free by construction</span>'''

def weaverpro():
    studios = [('cache','01 · Architecture','Cache and memory architecture','Designs the cache-coherent memory system from real workloads.',['Workload-driven cache simulation','Cache, memory and I/O co-optimization','Chiplet partitioning'],'FabricStudio: bandwidth requirements'),
               ('fabric','02 · Fabric design','Fabric architecture and design','Turns the spec into a correct-by-construction, physically aware fabric.',['Topology and floorplan exploration','Accurate performance models','Silicon-proven IP HDL library'],'SystemStudio: WeaveIP, soft or PPI'),
               ('system','03 · SoC integration','AI-first SoC integration','Turns specs into a verified SoC, then feeds verification, PD and signoff.',['Executable system model','Plain language, Python underneath','Works with any fabric'],'Your EDA flow: RTL, benches, PD intent')]
    cards = ''.join(f'''<a href="{PRODUCTS[k][4]}" class="card prod rv d{i}" style="padding:32px"><span class="kind">{n}</span>{lockup(k,'md')}<h4 style="margin-top:6px">{t}</h4><p>{d}</p><ul class="ticks">{''.join(f'<li style="font-size:14px">{x}</li>' for x in xs)}</ul><span style="font-family:var(--m);font-size:11.5px;color:var(--dim);margin-top:10px;border-top:1px solid var(--line);padding-top:14px">HANDS OFF → {h}</span><span class="link">Explore {PRODUCTS[k][0]}{PRODUCTS[k][1]}</span></a>''' for i,(k,n,t,d,xs,h) in enumerate(studios))
    body = hero('System software','One software platform.<br><span class="grad">Three studios.</span>',
      'WeaverPro is Baya\'s AI-first system software for the design lifecycle: architecture, fabric design and SoC integration. Built on workload-driven analysis and KPI-focused optimization, it replaces fragmented tools with one connected flow from specification to deployment.',
      brief_btn('WeaverPro')+expert_btn(), visual=window('WeaverPro',[('ui_canvas.webp','FabricStudio design canvas'),('ui_analysis.webp','FabricStudio traffic analysis'),('ui_system.webp','SystemStudio integration view')],['FabricStudio · Design','FabricStudio · Analyze','SystemStudio · Integrate']), fx='flow', crumb=crumbs(('Products','weaverpro.html'),'WeaverPro')).replace('<div class="eyebrow rv">System software</div>','<div class="rv" style="margin-bottom:22px"><img src="assets/img/weaverpro.webp" alt="WeaverPro" style="height:34px;width:auto"></div><div class="eyebrow rv">System software</div>',1) \
    + kpis([('3','studios, one flow, nothing re-entered'),('Python','API in every studio'),('0','deadlocks: correct by construction'),('Any','fabric, any EDA flow')]) + f'''
<section><div class="wrap">
  {section_head('Three studios','Each owns a stage.<br><span class="grad">Together, they own the flow.</span>','Start anywhere: each studio works on its own. Used together, each hands its result to the next, and designs ship as WeaveIP soft IP or hardened through PPI.')}
  <div class="g3 mt">{cards}</div>
</div></section>

<section style="padding-top:20px"><div class="wrap">
  {section_head('Advantages','Assess system behavior early.<br><span class="grad">Commit with confidence.</span>')}
  <div class="mt">{feats([
    ('chart','Workload-driven optimization','Fast simulation and KPI-focused exploration measure bandwidth, latency, congestion, miss rates and topology efficiency on real system behavior.'),
    ('shield','Correct-by-construction design','Static analysis checks architectural correctness before simulation, with built-in algorithms that guarantee deadlock freedom.'),
    ('cube','Physically aware exploration','Explore within physical constraints, supporting modular, tile-based implementation.'),
    ('sparkle','AI-first, Python underneath','Natural language and a guided GUI on top; every action an explicit, scriptable Python call.')],cols=4)}</div>
</div></section>

<section><div class="wrap"><div class="split">
  <div>{section_head('Benefits','Why teams choose WeaverPro.')}
    <div class="mt-m" style="display:grid;gap:14px">{''.join(f'<div class="card pad-s rv d{i}"><h4>{t}</h4><p style="font-size:14px;margin-top:4px">{d}</p></div>' for i,(t,d) in enumerate([('De-risked deployment','Early validation and predictable behavior, before RTL.'),('Faster time to market','A connected architecture-to-deployment platform instead of fragmented workflows.'),('Scalable system optimization','Balance bandwidth, latency, power and physical limits across SoCs, AI infrastructure and chiplets.')]))}</div></div>
  <div class="card window rv d1"><div class="wbar"><i></i><i></i><i></i><span>Example_Cashmere_8core.ipynb</span></div><div class="code" data-type>{CODE}</div></div>
</div></div></section>

<section style="padding-top:20px"><div class="wrap"><div class="card pad rv" style="padding:48px;background:linear-gradient(135deg,rgba(155,125,255,.14),rgba(47,140,255,.06))">
  <div class="split" style="gap:40px"><div><span class="tag">Case study · RISC-V compute subsystem</span><h2 style="font-size:clamp(26px,3vw,40px)">A scalable RISC-V compute subsystem reference design for AI and HPC.</h2><p style="margin-top:14px">Working with a high-performance RISC-V CPU partner, Baya used WeaverPro FabricStudio to explore NoC optimization, cache hierarchy and realizable interconnects against bandwidth and latency targets, then demonstrated CPU and fabric IP interoperating live.</p><div class="ctas"><a class="btn btn-ghost" href="resources.html#webinars">Watch the webinar</a><a class="btn btn-ghost" href="resources.html#whitepapers">Read the white paper</a></div></div>
  <div class="figure" style="padding:0"><img src="assets/img/ui_sim.webp" alt="FabricStudio simulation results" style="border-radius:12px;border:1px solid var(--line)"></div></div>
</div></div></section>

<section class="tight"><div class="wrap">
  {section_head('Related resources','Go deeper.')}
  <div class="g4 mt">
    {res_card('Webinar','Bridging Compute and Fabric IP: a new era for RISC-V system design','December 2025','resources.html#webinars',art='linear-gradient(135deg,#3a2a8a,#163a78)',ext=False)}
    {res_card('Blog','Accelerating system architecture exploration and implementation','March 10, 2026','https://bayasystems.com/blog/accelerating-system-architecture-exploration-and-implementation/',color='var(--teal)',art='linear-gradient(135deg,#0e6b63,#12305f)')}
    {res_card('White paper','A quantum leap in architecture design of chiplet cache systems','February 2025','resources.html#whitepapers',art='linear-gradient(135deg,#1b3f8f,#0e7d74)',ext=False)}
    {res_card('Blog','Unleashing heterogeneous compute: lessons from real-world system design','Blog','resources.html#blog',color='var(--teal)',art='linear-gradient(135deg,#7a4a10,#1b2f66)',ext=False)}
  </div>
</div></section>
''' + cta('Design the system <span class="grad">before you build it.</span>','See WeaverPro on your architecture. Book a demo with our team.',('Book a demo','contact.html'),('Explore FabricStudio','fabricstudio.html'))
    return ('weaverpro','WeaverPro System Software','WeaverPro: AI-first system software with FabricStudio, CacheStudio and SystemStudio, taking SoC and chiplet design from architecture to a verified, integrated system.','products',body)

def fabricstudio():
    body = p_hero('fabric','Fabric architecture &amp; design','From spec<br><span class="grad">to WeaveIP.</span>',
      'FabricStudio is a Python-first environment, now with a full web workspace, for designing fabrics, exploring architecture options and testing performance in simulation before implementation. Static analysis and fast simulation find bottlenecks, check KPIs, tune topology and guarantee deadlock freedom, then generate WeaveIP with integration and physical-design collateral.',
      window('FabricStudio',[('ui_canvas.webp','Design canvas'),('ui_analysis.webp','Static traffic analysis'),('ui_sim.webp','Simulation results')],['Design','Analyze','Simulate']), fx='mesh', parent=('WeaverPro','weaverpro.html')) \
    + kpis([('Python','in, optimized fabric out'),('Seconds','for accurate performance results'),('0','deadlocks: checked up front'),('RTL','SystemC, DEF and TRMs generated')]) + f'''
<section><div class="wrap">
  {section_head('The FabricStudio flow','Iterate until every KPI is met.')}
  <div class="mt">{steps([('Capture','Define fabrics in Python: CHI, AXI and VPS protocols, parameterized and reusable.'),('Explore','Vary topologies, channels and parameters; token, Poisson or trace-driven injection.'),('Simulate','Cycle-accurate core network: bandwidth, latency, congestion, arbitration and QoS.'),('Optimize','Floorplan-aware placement, pipelines by distance, buffers and credits sized from RTT.'),('Deploy','Deadlock-free by construction: SystemVerilog RTL, SystemC, DEF and documentation.')])}</div>
</div></section>

<section style="padding-top:20px"><div class="wrap"><div class="split">
  <div class="card window rv"><div class="wbar"><i></i><i></i><i></i><span>Example_Cashmere_8core.ipynb</span></div><div class="code" data-type>{CODE}</div></div>
  <div>{section_head('Python in, optimized fabric out','One definition file<br><span class="grad">captures the whole fabric.</span>','Agents and protocols, topology and floorplan, address maps and routes, traffic scenarios. FabricStudio elaborates, analyzes and simulates it, in any editor, under any revision control.')}
    <div class="chips mt-m rv"><span class="chip">Your tools, your flow</span><span class="chip">Runs while you wait</span><span class="chip">AI-native LLM interface</span><span class="chip">Silicon-proven HDL library</span></div></div>
</div></div></section>

<section><div class="wrap">
  {section_head('New web workspace','A design studio in your browser.','No longer a viewer tied to a notebook: one workspace to design, elaborate, analyze and simulate, built for large designs, in the cloud or on-premise.')}
  <div class="mt">{feats([
    ('flow','One workflow bar','Design → Elaborate → Analyze → Simulate, from blank canvas to RTL.'),
    ('layers','The whole design in one tree','Agents, modules, hierarchy, address maps, clocks, traffic and protocols.'),
    ('scale','Built for large designs','Hierarchy-depth slider, channel and view filters, optional GPU rendering.'),
    ('eye','Find anything','Type-aware and regex search across every element in the design.'),
    ('network','Inspect in place','Click a router, link or bridge for its properties and flows.'),
    ('users','Share the live design','View, edit, analyze, simulate and generate together, with SSO, auto-save and private workspaces.')])}</div>
</div></section>

<section style="padding-top:20px"><div class="wrap"><div class="split rev">
  <div>{section_head('See every bottleneck before RTL','Static analysis,<br><span class="grad">click by click.</span>','Linked views pinpoint congested links, long flows and area hot spots before a single simulation runs.')}
    <div class="mt-m" style="display:grid;gap:12px">{''.join(f'<div class="card pad-s rv d{i}"><h4>{t}</h4><p style="font-size:14px;margin-top:4px">{d}</p></div>' for i,(t,d) in enumerate([('Flow view','Every initiator-to-target flow with hops and latency, broken down hop by hop.'),('Router inspector','Port-to-port connectivity by channel, VC and port, with buffer reports.'),('Cost view','Flops, link cost, routers, buffers and VOQs, by type or hierarchy.')]))}</div></div>
  <div class="card figure rv d1" style="padding:14px"><img src="assets/img/ui_analysis.webp" alt="FabricStudio traffic analysis view" style="border-radius:10px"></div>
</div></div></section>
''' + brief_contents('FabricStudio',['Topology, channels, floorplans and physical requirements','Static analysis and dynamic simulation','Deadlock-free, QoS-compliant generation','Area estimates and performance models','SystemVerilog RTL, SystemC and DEF collateral','Python API and web GUI']) + explore_others('fabric') + cta('Your next fabric, <span class="grad">in minutes not months.</span>','See FabricStudio on your own spec.',('Book a demo','contact.html'))
    return ('fabricstudio','FabricStudio','FabricStudio: Python-first fabric architecture, analysis and simulation, generating deadlock-free WeaveIP fabrics with RTL, SystemC and DEF collateral.','products',body)

def cachestudio():
    tbl = '''<div class="card pad"><span class="tag">Summary view, drawn on the hierarchy · illustrative</span><div class="tablewrap"><table class="spec" style="min-width:440px"><thead><tr><th>Level</th><th>Size</th><th>Hit rate</th><th>Load lat.</th><th>BW use</th></tr></thead><tbody data-anim="width">''' + ''.join(f'<tr><td style="width:auto"><span class="chip" style="color:#bff5e6;border-color:rgba(46,230,182,.35);background:rgba(46,230,182,.08)">{l}</span></td><td>{s}</td><td>{h}</td><td>{t}</td><td style="min-width:110px"><div class="hbar" style="grid-template-columns:1fr"><div class="track"><i data-w="{b}" style="background:linear-gradient(90deg,var(--teal),var(--amber))"></i></div></div></td></tr>' for l,s,h,t,b in [('Memory','4 ch','–','92 ns',71),('Mem-side $','256 MB','38%','61 ns',64),('L3','64 MB','57%','34 ns',48),('L2','2 MB','81%','11 ns',36),('L1','64 KB','94%','2 ns',22)]) + '</tbody></table></div></div>'
    body = p_hero('cache','Cache &amp; memory architecture','Architecture decisions,<br><span class="grad">made with data.</span>',
      'CacheStudio models, simulates and optimizes complex cache hierarchies and memory systems using real workload behavior and chiplet-aware exploration. Define systems in Python, simulate at millions of instructions per second, and read results drawn on the structure of the system, so teams decide earlier and right-size the silicon.',
      tbl, fx='tree', parent=('WeaverPro','weaverpro.html')) \
    + kpis([('Minutes','from specification to insight'),('Millions','of instructions per second, stateful'),('MOESI','coherency, any cache type'),('D2D','bandwidth and latency per channel')]) + f'''
<section><div class="wrap">
  {section_head('The CacheStudio flow','From specification to insight, in minutes.')}
  <div class="mt">{steps([('Capture','Python API: hierarchy, capacities, policies, address maps; parameterized sweeps with custom scoring.'),('Explore','A logical tree of caches, refined into address-sliced physical nodes, protocol-neutral.'),('Simulate','Drive each leaf with memory or CHI traces: hits, misses, refills, writebacks and snoops.'),('Analyze','Hit rates, miss causes, occupancy, line states, latency, bandwidth and D2D use, over time.'),('Optimize','Assign caches, memory and I/O to chiplets; compare organizations before committing.')])}</div>
</div></section>

<section style="padding-top:20px"><div class="wrap">
  {section_head('What architects decide with CacheStudio','Workload-weighted scoring, <span class="grad">not debate.</span>')}
  <div class="mt">{feats([
    ('chip','Chiplet disaggregation','Compare splits on performance, power and cost.'),
    ('layers','L2 vs. L3 sizing','Right capacity at every level, scored on your workloads.'),
    ('server','Memory-side cache','Whether to add one, how big, and how much bandwidth.'),
    ('network','Chiplet organization','Hub-and-spoke, peer-to-peer or your own.'),
    ('target','Snoop-filter sizing','Right capacity and encoding, with no over-provisioning.'),
    ('grid','Address map &amp; QoS','NUMA, UMA or sub-NUMA, hashing and per-thread QoS.')])}</div>
</div></section>

<section><div class="wrap"><div class="split">
  <div>{section_head('Three views of one system','Logical. Physical. <span class="grad">Chiplet.</span>','Describe the hierarchy as a tree of caches, slice it physically by hash or address range, then assign it to chiplets with per-channel D2D links. Results are drawn on each view, from summary to detail.')}
    <div class="chips mt-m rv"><span class="chip">Python frontend, C++ core</span><span class="chip">Protocol-neutral</span><span class="chip">Optional power-aware simulation</span><span class="chip">Custom KPIs</span></div></div>
  <div class="g2" style="gap:14px">{''.join(f'<div class="card pad-s rv d{i}"><h4>{t}</h4><p style="font-size:13.5px;margin-top:6px">{d}</p></div>' for i,(t,d) in enumerate([('Flexible hierarchy specification','Cache levels, topology, address maps, parameters and coherence domains.'),('Workload-driven simulation','Cache state, bandwidth and structural latency under real traces.'),('Comprehensive statistics','Hierarchy, chiplet and traffic views; directory and MOESI behavior.'),('Chiplet-aware exploration','Chiplet-to-chiplet bandwidth, latency and crossing overhead.')]))}</div>
</div></div></section>

<section class="tight"><div class="wrap"><div class="card pad rv" style="display:flex;justify-content:space-between;gap:24px;align-items:center;flex-wrap:wrap"><div style="max-width:720px"><span class="tag">White paper</span><h3>A quantum leap in architecture design of chiplet cache systems</h3><p style="font-size:14.5px;margin-top:6px">How a Python-frontend, workload-driven platform turns months of cache architecture debate into minutes of data.</p></div><a class="btn btn-ghost" href="resources.html#whitepapers">Download</a></div></div></section>
''' + brief_contents('CacheStudio',['Cache configuration and hierarchy definition','Miss rates, snoop rates and directory utilization','State transitions, bandwidth and latency analysis','Cache sizing, line size and snoop-filter capacity','Chiplet partitioning and D2D modeling','Hand-off to FabricStudio and Cashmere']) + explore_others('cache') + cta('Decide earlier. <span class="grad">Right-size the silicon.</span>','Bring a workload. Leave with an architecture.',('Book a demo','contact.html'))
    return ('cachestudio','CacheStudio','CacheStudio: workload-driven cache and memory architecture exploration with Python, MOESI simulation at millions of instructions per second, and chiplet-aware optimization.','products',body)

def systemstudio():
    phases = [('IP catalog','Captures and qualifies every IP once'),('System modeling','Turns specs into hierarchy and variants'),('SoC integration','Connects interfaces from plain language'),('Registers + maps','Links register and memory maps, no overlaps'),('Verification','Builds unit-to-SoC benches with VIP'),('Emulation + FPGA','Partitions and stubs, nothing left floating'),('Physical design','Carries floorplan and pin intent'),('Signoff + ECO','Triages lint, CDC/RDC and formal findings')]
    layers = [('Layer 1 · Speed','AI front end','Natural language and a guided GUI, with your own models and skills.','proposes','rgba(155,125,255,.09)','rgba(155,125,255,.35)','var(--violet)'),
              ('Layer 2 · Control','Python layer','Every action is an explicit Python call: script it, test it, replay it.','executes','rgba(47,140,255,.09)','rgba(47,140,255,.35)','var(--sky)'),
              ('Layer 3 · Verified','Executable system model','Typed model and rule checks. Generation is deterministic: same in, same out.','','rgba(46,230,182,.07)','rgba(46,230,182,.35)','var(--teal)')]
    lay = ''.join(f'<div class="rv d{i}" style="display:grid;grid-template-columns:150px 1fr auto;gap:20px;align-items:center;padding:20px 24px;border-radius:14px;background:{bg};border:1px solid {bd}"><span style="font-family:var(--m);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:{c}">{k}</span><div><h4>{t}</h4><p style="font-size:13.5px;margin-top:2px">{d}</p></div><span style="font-family:var(--m);font-size:12px;color:var(--dim)">{v+" ↓" if v else ""}</span></div>' for i,(k,t,d,v,bg,bd,c) in enumerate(layers))
    body = p_hero('system','AI-first SoC integration','SoC integration<br><span class="grad">at AI speed.</span>',
      'SystemStudio turns specs and PRDs into verified SoCs fast, then drives verification, emulation, physical design and signoff. One executable model; every view generated. AI proposes, Python executes, and every change is validated continuously.',
      window('SystemStudio',[('ui_system.webp','SystemStudio integration view')],['Integrate'],ratio='1500/740'), fx='flow', parent=('WeaverPro','weaverpro.html')) \
    + kpis([('1','executable model, every view generated'),('Minutes','per integration iteration'),('Delta','derivatives, not from scratch'),('Any','fabric: WeaveIP or your own')]) + f'''
<section><div class="wrap">
  {section_head('Today, integration is still manual','Every change becomes<br><span class="grad">reconciliation work.</span>')}
  <div class="mt">{feats([('doc','Scattered knowledge','IP facts live in datasheets, spreadsheets and people\'s heads, and are reread on every project.'),('repeat','Views drift apart','RTL, testbench, maps and floorplan are synced by hand.'),('target','Errors found late','Mismatches surface in simulation or layout, where they cost the most.')])}</div>
</div></section>

<section style="padding-top:20px"><div class="wrap"><div class="split">
  <div>{section_head('One executable model','A change is made once.<br><span class="grad">Only affected views regenerate.</span>','Specs and PRDs, spreadsheets, RTL and IP-XACT, vendor, internal and third-party IP and VIP all feed one executable system model, capturing intent, structure, variants and rules. Integration RTL, verification, simulation, emulation, physical design and signoff reports are generated from it.')}</div>
  <div class="card figure rv d1"><img src="assets/img/sysmodel.webp" alt="Sources feeding an executable system model that generates every view"></div>
</div></div></section>

<section><div class="wrap">
  {section_head('Integration, accelerated in every phase','SystemStudio does the integration work,<br>so your team can focus on the engineering.')}
  <div class="g4 mt">{''.join(f'<div class="card pad-s rv d{i%4}"><b style="font-family:var(--m);font-size:12px;color:var(--violet)">{i+1:02d}</b><h4 style="margin:6px 0 4px">{t}</h4><p style="font-size:13.5px">{d}</p></div>' for i,(t,d) in enumerate(phases))}</div>
</div></section>

<section style="padding-top:20px"><div class="wrap"><div class="split">
  <div>{section_head('Three layers, one source of truth','AI proposes. Python executes.<br><span class="grad">Everything is validated.</span>','AI can drive the model, but never bypass it. No RTL from a failing design; ambiguity is rejected, never guessed.')}
    <div class="chips mt-m rv">{''.join(f'<span class="chip">✓ {x}</span>' for x in ['Interface','Address','Connectivity','Clock + reset','Structure','Configuration','Provenance','Custom rules'])}</div></div>
  <div style="display:grid;gap:12px">{lay}</div>
</div></div></section>

<section><div class="wrap">
  {section_head('One cockpit, inside your existing flow','Ask in plain language.<br>Every change is written as Python.')}
  <div class="mt">{feats([('sparkle','AI with approval levels and undo','Natural-language edits, gated and reversible.'),('code','Every GUI edit recorded as Python','Visible, scriptable and replayable.'),('repeat','Headless CLI','For CI and regression in your infrastructure.'),('cube','3rd-party IP + VIP','Built in, cataloged and ready to verify.'),('flow','Your EDA flow','Industry tool chains supported; final signoff runs in your existing tools.'),('shield','Your AI, on-premise','Your models; no data leaves.')])}</div>
</div></section>

<section style="padding-top:20px"><div class="wrap"><div class="g2">
  <div class="card pad rv"><span class="tag">Shrink every integration loop</span><h3>Iterate in minutes</h3>
    <div class="g2" style="gap:16px;margin-top:20px"><div><span class="tag" style="color:var(--rose)">Today</span><ul class="ticks">{''.join(f'<li style="font-size:14px">{x}</li>' for x in ['Interpret specs','Edit many files','Write testbenches','Sync views by hand','Find mismatch, repeat'])}</ul></div>
    <div><span class="tag" style="color:var(--teal)">SystemStudio</span><ul class="ticks">{''.join(f'<li style="font-size:14px">{x}</li>' for x in ['Change intent','Validated instantly','Regenerate views','Right first time'])}</ul></div></div></div>
  <div class="card pad rv d1"><span class="tag">Derivatives by delta, not from scratch</span><h3>Capture once. Reuse everywhere.</h3>
    <div style="display:grid;gap:12px;margin-top:20px">{''.join(f'<div style="display:flex;justify-content:space-between;gap:12px;padding:14px 16px;border:1px solid var(--line);border-radius:12px"><div><b style="font-family:var(--h);font-weight:500">{a}</b><div style="font-size:13px;color:var(--muted)">{b}</div></div><span class="chip">{c}</span></div>' for a,b,c in [('PCIe x16 → x4','Same base, narrower link; all else reused','only the delta'),('8 → 16 controllers','Replicated; wiring regenerated','auto'),('New SoC','Starts from a trusted, qualified IP catalog','known-good')])}</div></div>
</div>
<p class="src center" style="margin-top:28px">Capabilities are delivered in phased releases. Final signoff runs in your existing EDA tools, fed by SystemStudio.</p>
</div></section>
''' + explore_others('system') + cta('Specs to a verified SoC, <span class="grad">fast.</span>','See SystemStudio integrate your SoC, with WeaveIP or your own fabric.',('Book a demo','contact.html'))
    return ('systemstudio','SystemStudio','SystemStudio: AI-first SoC integration. One executable system model generates integration RTL, verification, emulation, physical design and signoff views, with any fabric.','products',body)

PAGES = [weaverpro, fabricstudio, cachestudio, systemstudio]
