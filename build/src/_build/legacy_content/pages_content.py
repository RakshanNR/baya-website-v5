from common import *

ARTS = ['linear-gradient(135deg,#1b3f8f,#0e7d74)','linear-gradient(135deg,#3a2a8a,#163a78)','linear-gradient(135deg,#0e6b63,#12305f)','linear-gradient(135deg,#7a4a10,#1b2f66)','linear-gradient(135deg,#123d7a,#5b2a8a)','linear-gradient(135deg,#0d5a7a,#0f2a5c)']

BLOG = [('Part 2: Wafer-scale vs. chiplets, the new war?','May 13, 2026','https://bayasystems.com/blog/part-2-wafer-scale-vs-chiplets-the-new-war/'),
        ('Part 1: Wafer-scale vs. chiplets, the new war?','May 11, 2026','https://bayasystems.com/blog/wafer-scale-vs-chiplets-the-new-war/'),
        ('From standards to systems: the chiplet era on Arm','March 11, 2026','https://bayasystems.com/blog/from-standards-to-systems-the-chiplet-era-on-arm/'),
        ('Accelerating system architecture exploration and implementation','March 10, 2026','https://bayasystems.com/blog/accelerating-system-architecture-exploration-and-implementation/'),
        ('Building up Baya Systems in Bengaluru','January 15, 2026','https://bayasystems.com/blog/building-up-baya-systems-in-bengaluru/'),
        ('2025 was the year failure became a real outcome for Baya','December 30, 2025','https://bayasystems.com/blog/2025-was-the-year-failure-became-a-real-outcome-for-baya/')]
PAPERS = [('Developing scalable RISC-V compute subsystems with Baya fabric IP','September 25, 2025','A RISC-V compute subsystem reference design pairing a high-performance CPU with Baya interconnect, for cloud, server and edge.'),
          ('Elevating an AI fabric to new heights with WeaveIP','June 20, 2025','How workload-driven design delivered up to 66% higher throughput, 75% lower latency and 50% less silicon area.'),
          ('A quantum leap in architecture design of chiplet cache systems','February 19, 2025','CacheStudio: a rapid, Python-frontend platform for chiplet cache-coherent systems.')]
VIDEOS = ['Baya Systems: Accelerating Intelligent Compute','Baya Systems overview','Unified Fabric: Baya Systems','Chiplets: Building the Future of SoCs']

def resources():
    blog = ''.join(res_card('Blog',t,d,u,color='var(--teal)',art=ARTS[i%6],cat='blog') for i,(t,d,u) in enumerate(BLOG))
    papers = ''.join(f'<a href="#" class="card res rv" data-cat="papers" data-brief="{esc(t)}" data-kind="White paper"><div class="art" style="--art:{ARTS[(i+2)%6]}"><span class="ep" style="font-size:16px;font-family:var(--m);font-weight:400;letter-spacing:.14em">WHITE PAPER</span></div><span class="type">White paper</span><h3>{t}</h3><p style="font-size:13.5px">{d2}</p><span class="date">{d} · Download</span></a>' for i,(t,d,d2) in enumerate(PAPERS))
    vids = f'<a href="#" class="card res rv" data-cat="videos" data-film><div class="art" style="--art:linear-gradient(135deg,#1f5fd1,#0e8f80)"><span class="ep" style="font-size:44px">▶</span></div><span class="type" style="color:var(--amber)">New · overview film</span><h3>The connectivity platform for every silicon</h3><span class="date">0:45 · Watch now</span></a>' + ''.join(f'<a href="https://www.youtube.com/@BayaSystems" target="_blank" rel="noopener" class="card res rv" data-cat="videos"><div class="art" style="--art:{ARTS[(i+3)%6]}"><span class="ep" style="font-size:40px">▶</span></div><span class="type" style="color:var(--amber)">Video</span><h3>{t}</h3><span class="date">YouTube</span></a>' for i,t in enumerate(VIDEOS))
    body = hero('Resources','Insights on <span class="grad">data movement.</span>','Blogs, white papers, webinars and videos from the team building the connectivity platform for every silicon.','',fx='dots',crumb=crumbs('Resources'),short=True) + f'''
<section style="padding-top:20px"><div class="wrap">
  <div class="filter" data-filter="#reslist"><button class="on" data-c="all">All</button><button data-c="blog">Blog</button><button data-c="papers">White papers</button><button data-c="webinars">Webinars</button><button data-c="videos">Videos</button></div>
  <div id="reslist">
    <div id="blog" style="scroll-margin-top:100px"><h3 class="rv" style="margin:10px 0 20px" data-cat="blog">Blog</h3><div class="g3">{blog}</div><div class="ctas" data-cat="blog"><a class="btn btn-ghost" href="https://bayasystems.com/resources/#blog">More posts</a></div></div>
    <div id="whitepapers" style="scroll-margin-top:100px;margin-top:70px" data-cat="papers"><h3 class="rv" style="margin-bottom:20px">White papers</h3><div class="g3">{papers}</div></div>
    <div id="webinars" style="scroll-margin-top:100px;margin-top:70px" data-cat="webinars"><h3 class="rv" style="margin-bottom:20px">Webinars</h3>
      <div class="card pad rv" style="display:grid;grid-template-columns:1.2fr 1fr;gap:34px;align-items:center;padding:40px"><div><span class="tag">On demand · December 10, 2025</span><h3 style="font-size:28px">Bridging Compute and Fabric IP: a new era for RISC-V system design</h3><p style="margin-top:12px">A live engineering session on pairing high-performance CPU IP with Baya fabric IP for RISC-V SoCs, including a live interoperability demo of a reference design. Featuring Kent Orthner, VP Product Engineering, Baya Systems.</p><div class="ctas"><a href="#" class="btn btn-primary" data-brief="Bridging Compute and Fabric IP" data-kind="Webinar recording">Request the recording{ARROW}</a></div></div>
      <div class="card window"><div class="wbar"><i></i><i></i><i></i><span>Webinar</span></div><img src="assets/img/ui_sim.webp" alt="Simulation results shown in the webinar"></div></div></div>
    <div id="videos" style="scroll-margin-top:100px;margin-top:70px" data-cat="videos"><h3 class="rv" style="margin-bottom:20px">Videos</h3><div class="g3">{vids}</div></div>
  </div>
</div></section>
<section class="tight"><div class="wrap"><div class="g2">
  <a href="podcasts.html" class="card pad hov rv" style="padding:40px"><span class="tag">Podcast</span><h3 style="font-size:26px">Tech Threads: Weaving the Intelligent Future</h3><p style="margin-top:10px">Conversations with the people shaping AI silicon, chiplets and data movement.</p><span class="link" style="margin-top:18px">Listen to the latest episode</span></a>
  <a href="glossary.html" class="card pad hov rv d1" style="padding:40px"><span class="tag">Glossary</span><h3 style="font-size:26px">Fabric and NoC terms, explained</h3><p style="margin-top:10px">From backpressure to virtual channels: the language of on-chip and chiplet interconnect.</p><span class="link" style="margin-top:18px">Browse the glossary</span></a>
</div></div></section>'''
    return ('resources','Resources','Blogs, white papers, webinars and videos on SoC and chiplet data movement from Baya Systems.','resources',body)

EPS = [(16,"Building Sovereign AI: Japan's next chapter in compute and semiconductor innovation",'December 3, 2026','https://bayasystems.com/podcasts/episode-16-building-sovereign-ai/'),
       (15,'Memory meets compute: how hybrid bonding and 3D memory could transform AI inference','October 29, 2026','https://bayasystems.com/podcasts/ep-15-memory-meets-compute-inference/'),
       (14,'Scaling custom silicon in China: technology is only the beginning','September 24, 2026','https://bayasystems.com/podcasts/ep14-scaling-custom-silicon-in-china/'),
       (13,'The memory maze: copper, optics and the future of AI data movement','August 18, 2026','https://bayasystems.com/podcasts/episode-13-the-memory-maze-copper-optics-and-the-future-of-ai-data-movement/'),
       (12,"Chiplets, RISC-V and Europe's AI silicon ambition",'July 28, 2026','https://bayasystems.com/podcasts/episode-12-chiplets-risc-v-and-europes-ai-silicon-ambition/')]
def podcasts():
    n,t,d,u = EPS[0]
    cards = ''.join(f'<a class="card res rv d{i%3}" href="{u}" target="_blank" rel="noopener"><div class="art" style="--art:{ARTS[i%6]}"><span class="ep">EP {n}</span></div><span class="type">Episode {n}</span><h3>{t}</h3><span class="date">{d}</span></a>' for i,(n,t,d,u) in enumerate(EPS[1:]))
    body = hero('Podcast','Tech Threads:<br><span class="grad">Weaving the Intelligent Future.</span>','Conversations with founders, architects and industry leaders on AI silicon, chiplets, memory and the future of data movement.','',fx='flow',crumb=crumbs(('Resources','resources.html'),'Podcasts'),short=True) + f'''
<section style="padding-top:20px"><div class="wrap">
  <a class="card rv" href="{u}" target="_blank" rel="noopener" style="display:grid;grid-template-columns:320px 1fr;overflow:hidden">
    <div style="background:linear-gradient(135deg,#1f5fd1,#0e8f80);display:grid;place-items:center;min-height:260px;position:relative"><span style="font-family:var(--h);font-weight:700;font-size:84px;color:#fff">EP {n}</span></div>
    <div class="pad" style="padding:44px"><span class="tag" style="color:var(--cyan)">Latest episode · {d}</span><h2 style="font-size:clamp(26px,3vw,38px)">{t}</h2><p style="margin-top:12px">Sovereign AI, compute and semiconductor innovation, and what Japan's next chapter means for the industry.</p><span class="link" style="margin-top:20px">Listen now</span></div>
  </a>
  <h3 class="rv" style="margin:60px 0 20px">More episodes</h3>
  <div class="g4">{cards}</div>
  <div class="ctas"><a class="btn btn-ghost" href="https://bayasystems.com/podcasts/">Earlier episodes</a></div>
</div></section>''' + cta('Have a story to tell?','We\'re always looking for voices shaping the future of intelligent compute.',('Suggest a guest','contact.html'))
    return ('podcasts','Tech Threads Podcast','Tech Threads: Weaving the Intelligent Future, the Baya Systems podcast on AI silicon, chiplets and data movement.','resources',body)

GLOSS = [('AMBA','An open standard for connecting and managing functional blocks inside a system-on-chip, with several specification versions.'),('AXI','The AMBA interface specification for high-performance, high-clock-frequency designs.'),('Backpressure','When a channel cannot accept more data, typically because a downstream buffer is full.'),('Bridge','A module that connects a host to the network.'),('CDG (Channel Dependency Graph)','A directed graph of a network\'s channel dependencies; the network is deadlock-free if the graph has no cycles.'),('Channel','A set of wires carrying one type of data.'),('CHI','The AMBA specification for connecting coherent processors and memory controllers to high-performance interconnects.'),('Clock domain','The set of components driven by a single clock source.'),('Cluster','A grouping construct within a larger interconnect, typically a subsystem or chiplet, with a protocol boundary.'),('Component','A NoC module, usually a router or bridge, sometimes an in-link module.'),('CSR','A control and status register used to configure a fabric and report its status.'),('CXL','An open interconnect standard for high-speed CPU-to-device and CPU-to-memory links in data centers.'),('Deadlock','A self-sustaining cycle of backpressure that blocks forward progress.'),('Domain crosser','A module that adapts traffic between two clock domains.'),('EOP','End of packet: the last flit of a packet.'),('Fabric','Scalable, network-like infrastructure that moves data between cores, memory, peripherals or chiplets.'),('Flit','Flow-control unit: the unit of data sent through the network.'),('Flow','All flits that may be sent from one source to one destination, used to map traffic onto the network.'),('Hierarchy','How designs are instantiated into a fabric, flat or mapped to match physical reuse.'),('Home node','Manages a coherent portion of the address space, handling requests, snoops and memory communication.'),('Hop','One or more links between one router or bridge and another.'),('Host','A module that connects to the network through a bridge.'),('Interface','A set of channels used together to send and receive data.'),('KPI','A measurable metric for judging a design\'s process, performance or output quality.'),('Link','A connection between two instances in a NoC, or between an instance and the NoC boundary.'),('Mesh','A topology in which nodes connect to their immediate neighbors in a grid.'),('Multicast','One initiator\'s write, replicated by the network and delivered to multiple targets.'),('NoC','Network-on-chip: a router-based packet-switching network between SoC modules.'),('NoCTop','A top-level sub-NoC with no ports for connecting to other NoCs.'),('Packet','A group of flits sent together from one source to one destination, without interleaving.'),('PMON','Performance-monitoring counters that track router events for analysis, debug and tuning.'),('Hardened fabric solution','WeaveIP delivered as hard IP: hardened by Baya in the customer\'s process node and backend flow, ready for tape-out.'),('Protocol','The rules governing how data is sent and received over a network.'),('QoS','Quality of service: the performance level and reliability of a system, measured against requirements.'),('RAS','Reliability, availability and serviceability: design principles and metrics for dependable systems.'),('Request node','A traffic source that issues requests to home nodes.'),('Router','A module that moves flits from input ports to output ports.'),('RSN','Baya Systems\' name for its router module.'),('RTL','Register-transfer level: a hardware description of how data moves between registers in a digital circuit.'),('SoC','System-on-chip: a chip that integrates an entire system.'),('SOP','Start of packet: the first flit of a packet.'),('Sub-NoC','A grouping construct with transport and protocol links on its boundary, used to build larger fabrics hierarchically.'),('Topology','The connectivity pattern of a fabric\'s components, such as a mesh, tree or ring.'),('Transport','The routers\' job of moving packets from one place to another within a NoC.'),('TRM','Technical reference manual: a document detailing a product\'s specifications, functionality and operation.'),('UCIe','Universal Chiplet Interconnect Express: an open standard for die-to-die connectivity.'),('VC (Virtual channel)','A logical channel that gives independent backpressure to different packets over one physical channel.'),('VPS','A simple transport protocol for single- or multi-flit packets, useful as a base layer for other protocols.')]
def glossary():
    import itertools
    groups = itertools.groupby(sorted(GLOSS,key=lambda x:x[0].upper()), key=lambda x:x[0][0].upper())
    letters=[];blocks=''
    for L,items in groups:
        letters.append(L)
        blocks += f'<div class="letter rv" id="g-{L}" style="font-family:var(--h);font-size:40px;font-weight:600;color:var(--cyan);margin:40px 0 4px;scroll-margin-top:100px">{L}</div><div class="gloss">' + ''.join(f'<dl class="rv"><dt>{t}</dt><dd>{d}</dd></dl>' for t,d in items) + '</div>'
    az = '<div class="az">' + ''.join(f'<a href="#g-{L}">{L}</a>' for L in letters) + '</div>'
    body = hero('Glossary','The language of <span class="grad">on-chip fabric.</span>','Key terms in network-on-chip, cache coherency and chiplet interconnect design.','',fx='dots',crumb=crumbs(('Resources','resources.html'),'Glossary'),short=True) + f'<section style="padding-top:10px"><div class="wrap">{az}{blocks}</div></section>'
    return ('glossary','Glossary','Glossary of network-on-chip, cache coherency and chiplet interconnect terms.','resources',body)

PRESS = [('Baya Systems joins Rapidus CORE, bringing semiconductor interconnect expertise to the 2 nm foundry ecosystem','December 8, 2026','https://bayasystems.com/press-releases/baya-systems-joins-rapidus-core-2nm/'),
 ('Baya Systems chooses AdoreSys as partner to expand semiconductor IP availability across China and Asia-Pacific','September 3, 2026','https://bayasystems.com/press-releases/baya-systems-chooses-adoresys-as-partner-to-expand-semiconductor-ip-availability-across-china-and-asia-pacific/'),
 ('Baya Systems expands to Japan to support next-generation AI semiconductor design','August 25, 2026','https://bayasystems.com/press-releases/baya-systems-expands-japan-next-generation-ai-semiconductor-design/'),
 ('Kandou AI selects Baya Systems to power its attack on the AI memory wall','July 15, 2026','https://bayasystems.com/press-releases/kandou-ai-selects-baya-systems-to-power-attack-on-ai-memory-wall/'),
 ('Baya Systems announces partnership with Openchip on next-gen intelligent compute','June 11, 2026','https://bayasystems.com/press-releases/baya-systems-announces-partnership-with-openchip-on-next-gen-intelligent-compute/'),
 ('Baya Systems strengthens engineering leadership to accelerate chiplet implementation','April 16, 2026','https://bayasystems.com/news-brief/baya-systems-strengthens-engineering-leadership-to-accelerate-chiplet-implementation/')]
COVER = [('AI starting to simplify design of programmable logic','February 26, 2026','https://semiengineering.com/ai-starting-to-simplify-design-of-programmable-logic/'),
 ('Can a computer science student be taught to design hardware?','February 17, 2026','https://semiengineering.com/can-a-computer-science-student-be-taught-to-design-hardware/'),
 ("AI's impact on engineering jobs may be different than expected",'January 29, 2026','https://semiengineering.com/ais-impact-on-engineering-jobs-may-be-different-than-initial-projections/'),
 ('FPGAs find new workloads in the high-speed AI era','November 25, 2025','https://semiengineering.com/fpgas-find-new-workloads-in-the-high-speed-ai-era/')]
NEWSL = [('Baya partnership momentum and global expansion','September 11, 2026','https://bayasystems.com/newsletters/baya-partnership-momentum-and-global-expansion/'),
 ('Global reach, local impact: expanding our chiplet innovation and ecosystem','April 14, 2026','https://bayasystems.com/newsletters/global-reach-local-impact-expanding-our-chiplet-innovation-and-ecosystem/'),
 ("Ending the year strong: Baya's momentum in motion",'December 31, 2025','https://bayasystems.com/newsletters/ending-the-year-strong-bayas-momentum-in-motion/'),
 ('AI futures, industry voices and community recognition','November 25, 2025','https://bayasystems.com/newsletters/ai-futures-industry-voices-community-recognition/'),
 ("Powering Baya's next phase: new expertise, new milestones, same vision",'October 31, 2025','https://bayasystems.com/newsletters/powering-bayas-next-phase-new-expertise-new-milestones-same-vision/'),
 ('Baya Systems in the news: recognition, insights and upcoming events','August 20, 2025','https://bayasystems.com/newsletters/baya-systems-in-the-news-recognition-insights-upcoming-events/')]
def lst(items, cat, src=None):
    return ''.join(f'<a href="{u}" target="_blank" rel="noopener" data-cat="{cat}" class="rv"><span class="d">{d}</span><div><h4>{t}</h4>{f"<small>{src}</small>" if src else ""}</div><span class="go">↗</span></a>' for t,d,u in items)
def news():
    body = hero('Newsroom','News from <span class="grad">Baya Systems.</span>','Press releases, coverage and newsletters on our partnerships, products and global expansion.','<a href="contact.html" class="btn btn-ghost">Media inquiries</a>',fx='dots',crumb=crumbs('News'),short=True) + f'''
<section style="padding-top:10px"><div class="wrap">
  <div class="g2">
    <a class="card pad hov rv" href="{PRESS[0][2]}" target="_blank" rel="noopener" style="padding:40px;background:linear-gradient(135deg,rgba(47,140,255,.18),rgba(46,230,182,.05))"><span class="tag" style="color:var(--cyan)">Latest · {PRESS[0][1]}</span><h2 style="font-size:clamp(24px,2.6vw,34px)">{PRESS[0][0]}</h2><span class="link" style="margin-top:20px">Read the release</span></a>
    <div class="card pad rv d1" style="padding:40px"><span class="tag">Subscribe</span><h3 style="font-size:26px">The Baya newsletter</h3><p style="margin:10px 0 20px">Product news, ecosystem momentum and event invitations, once a month.</p><form class="form" data-form style="grid-template-columns:1fr auto"><input type="email" required placeholder="Work email" aria-label="Work email"><button class="btn btn-primary">Subscribe</button><div class="ok">Thanks for subscribing.</div></form></div>
  </div>
  <div class="filter" data-filter="#newslist"><button class="on" data-c="all">All</button><button data-c="press">Press releases</button><button data-c="news">In the news</button><button data-c="nl">Newsletters</button></div>
  <div id="newslist">
    <h3 id="press" data-cat="press" style="margin:10px 0 6px;scroll-margin-top:100px">Press releases</h3><div class="list">{lst(PRESS,'press')}</div>
    <h3 id="coverage" data-cat="news" style="margin:56px 0 6px;scroll-margin-top:100px">In the news</h3><div class="list">{lst(COVER,'news','SemiEngineering')}</div>
    <h3 id="newsletters" data-cat="nl" style="margin:56px 0 6px;scroll-margin-top:100px">Newsletters</h3><div class="list">{lst(NEWSL,'nl')}</div>
  </div>
  <div class="ctas"><a class="btn btn-ghost" href="https://bayasystems.com/news/">News archive</a><a class="btn btn-ghost" href="events.html">Events</a></div>
</div></section>'''
    return ('news','News','Baya Systems press releases, media coverage and newsletters.','news',body)

EVENTS = [('Dec','9–10','EE Times AI Everywhere 2026','Virtual','Session featuring Kent Orthner, VP Product Engineering.','https://bayasystems.com/upcoming-events/ee-times-ai-everywhere-2026/'),
          ('Nov','15–20','SC26 (Supercomputing 2026)','Chicago, IL','',''),
          ('Nov','12–13','Autonomous Edge Chiplet Forum','Tokyo, Japan','',''),
          ('Sep','22','2026 GSA U.S. Executive Forum','Powering connectivity as event sponsor','',''),
          ('Sep','15–17','AI Infra Summit 2026','','','')]
def events():
    past = ''.join(f'<div class="card event rv d{i%3}" style="margin-bottom:14px"><div class="cal"><span>{m} 2026</span><b>{d}</b></div><div><h3 style="font-size:20px">{t}</h3><p style="font-size:14px;margin-top:4px">{" · ".join(x for x in [loc,desc] if x)}</p></div>{f"<a class=\"btn btn-ghost btn-sm\" href=\"{u}\">Details</a>" if u else "<span></span>"}</div>' for i,(m,d,t,loc,desc,u) in enumerate(EVENTS))
    body = hero('Events','Meet Baya <span class="grad">around the world.</span>','From supercomputing to chiplet forums, find our team at the industry\'s leading AI, semiconductor and chiplet events.',btn('Book a meeting'),fx='dots',crumb=crumbs(('News','news.html'),'Events'),short=True) + f'''
<section style="padding-top:10px"><div class="wrap">
  <div class="card pad rv" style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;padding:36px;margin-bottom:56px;background:linear-gradient(135deg,rgba(47,140,255,.16),rgba(46,230,182,.05))"><div><span class="tag" style="color:var(--cyan)">Upcoming</span><h3 style="font-size:24px">Our 2027 calendar is coming soon.</h3><p style="margin-top:6px">Want to meet at an upcoming show? Let us know and we\'ll set up time with our architects.</p></div><a href="contact.html" class="btn btn-primary">Request a meeting{ARROW}</a></div>
  <h3 class="rv" style="margin-bottom:20px">Recent events</h3>
  {past}
  <div class="ctas"><a class="btn btn-ghost" href="https://bayasystems.com/events/">Event archive</a></div>
</div></section>'''
    return ('events','Events','Meet Baya Systems at AI, semiconductor and chiplet industry events.','news',body)

AWARDS = [('Electronics Weekly Elektra Awards','Start-up of the Year','2026','Recognizing growth, design wins and proven performance.'),
          ('Embedded Computing Design','Most Innovative People in Embedded: Sailesh Kumar, CEO','2026','Honoring leaders who foster innovation, and often invent it themselves.'),
          ('SBT','Top 13 AI/ML Startups to Bet On','2026','Vision and execution in delivering scalable AI infrastructure.'),
          ('EPDT','Product of the Year: NeuraScale','2025','Differentiated performance in switch-fabric innovation.'),
          ('Frost &amp; Sullivan','Technology Innovation Leadership Award, Interconnect IP','2025','Advancing flexible, high-performance interconnects for AI and HPC.'),
          ('Andes Technology','Partner of the Year','2025','Collaboration on RISC-V-based AI systems and chiplet adoption.'),
          ('EE Times Silicon 100','Startups to Watch','2025','Innovation in chiplet and fabric technologies.'),
          ('TÜV Rheinland','ISO 9001:2015 certification','2025','Quality management for our software-defined unified fabric.')]
def awards():
    cards = ''.join(f'<div class="card award rv d{i%4}"><div class="tr">{ico("trophy" if i<7 else "shield")}</div><span class="tag" style="margin:6px 0 0">{a}</span><h3 style="font-size:19px">{b}</h3><p style="font-size:14px">{d}</p><span class="yr">{y}</span></div>' for i,(a,b,y,d) in enumerate(AWARDS))
    body = hero('Awards &amp; recognition','Recognized <span class="grad">across the industry.</span>','Awards, analyst recognition and certifications for our technology, products and people.','',fx='dots',crumb=crumbs(('Company','about.html'),'Awards'),short=True) + f'''
<section style="padding-top:10px"><div class="wrap"><div class="g4">{cards}</div></div></section>''' + cta('Experience award-winning fabric technology.','See why the industry is paying attention.',('Talk to an expert','contact.html'),('Explore the technology','technology.html'))
    return ('awards','Awards','Baya Systems awards and recognition: Elektra Start-up of the Year, EPDT Product of the Year, Frost & Sullivan, EE Times Silicon 100 and more.','company',body)

PAGES = [resources, podcasts, glossary, news, events, awards]
