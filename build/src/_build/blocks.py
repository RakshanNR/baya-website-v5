from common import *

def problem_block():
    return f'''
<div class="prob2 mt">
  <div class="card pad rv">
    <span class="tag">Widening data-movement gap</span>
    <h3>Accelerators stall when data arrives late</h3>
    <svg class="gap-chart" viewBox="0 0 560 240" role="img" aria-label="Processor performance growing far faster than memory performance">
      <defs><linearGradient id="gA" x1="0" x2="1"><stop offset="0" stop-color="#2f8cff"/><stop offset="1" stop-color="#ff5d7a"/></linearGradient>
      <linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,93,122,.18)"/><stop offset="1" stop-color="rgba(255,93,122,0)"/></linearGradient></defs>
      <g stroke="rgba(126,166,255,.12)"><line x1="40" y1="20" x2="40" y2="210"/><line x1="40" y1="210" x2="550" y2="210"/></g>
      <path class="fill" fill="url(#gF)" opacity="0" style="transition:opacity 1.5s 1.4s"/>
      <path class="ln lnA" stroke="url(#gA)"/><path class="ln lnB" stroke="#ffc531"/>
      <text x="44" y="230">time →</text><text x="470" y="40" style="fill:#ff8aa0">compute</text><text x="470" y="168" style="fill:#ffc531">memory</text>
    </svg>
    <div class="big" style="background:linear-gradient(90deg,#ff5d7a,#ffc531);-webkit-background-clip:text;background-clip:text;color:transparent">~50% / year</div>
    <p style="font-size:14.5px">Compute performance grows ~60% a year, memory ~7%: the gap between them widens ~50% every year.</p>
    <p class="src">Source: Hennessy &amp; Patterson, Computer Architecture.</p>
  </div>
  <div class="card pad rv d1">
    <span class="tag">Energy per 32-bit operation · 45 nm · log scale</span>
    <h3>Moving data costs more than computing on it</h3>
    <div class="energy" data-anim="energy">
      <div class="erow"><span>32-bit add</span><div class="ebar"><i data-w="0.1" style="background:var(--blue)"></i></div><span>0.1 pJ</span></div>
      <div class="erow"><span>32-bit multiply</span><div class="ebar"><i data-w="3.7" style="background:var(--cyan)"></i></div><span>3.7 pJ</span></div>
      <div class="erow"><span>SRAM read</span><div class="ebar"><i data-w="5" style="background:var(--amber)"></i></div><span>5 pJ</span></div>
      <div class="erow"><span>DRAM read</span><div class="ebar"><i data-w="640" style="background:var(--rose)"></i></div><span>640 pJ</span></div>
    </div>
    <div class="big grad-amber">~6,400×</div>
    <p style="font-size:14.5px">A DRAM read costs ~6,400× a 32-bit add. Up to half of system energy goes to moving data.</p>
    <p class="src">Sources: M. Horowitz, ISSCC 2014; Mutlu et al.</p>
  </div>
</div>
<div class="card paths mt-s rv" data-paths>
  <div>
    <span class="tag">Chiplets and scale compound the problem</span>
    <h3>The paths to connect grow with the square</h3>
    <div class="count grad" data-pc>120</div>
    <p style="font-size:15px"><span data-pn>16</span> agents → point-to-point paths that must stay coherent, ordered and deadlock-free.</p>
    <input type="range" min="0" max="100" value="50" aria-label="Number of agents">
    <div class="rticks"><button data-n="4">4</button><button data-n="8">8</button><button data-n="16">16</button><button data-n="32">32</button><button data-n="64">64</button></div>
    <p class="pstate" data-ps></p>
  </div>
  <canvas aria-hidden="true"></canvas>
</div>
<div class="prob3 mt-s">
  <div class="card pad rv"><span class="tag">Complexity</span><h3>8 new interconnect specs in 11 months</h3>
    <div class="specs"><span class="chip" style="--i:0">AXI</span><span class="chip" style="--i:1">CHI</span><span class="chip" style="--i:2">PCIe 7</span><span class="chip" style="--i:3">CXL 4</span><span class="chip" style="--i:4">UCIe 3</span><span class="chip" style="--i:5">UALink</span><span class="chip" style="--i:6">Ultra Ethernet</span><span class="chip" style="--i:7">+ custom</span></div>
    <p class="src">More protocols and features, all connected correctly in one system. PCIe bandwidth doubles every 3 years; UCIe ships a new version yearly.</p></div>
  <div class="card pad rv d1"><span class="tag">Time to market</span><h3>Silicon now runs on a yearly clock</h3>
    <div class="ttm" data-anim="width">
      <div><div class="t">Typical leading-edge chip, concept to tape-out</div><div class="track"><div class="fill" data-w="100" style="background:linear-gradient(90deg,#3a4a6e,#556892)">2–3 years</div></div></div>
      <div><div class="t">What the market now expects</div><div class="track"><div class="fill" data-w="30" style="background:linear-gradient(90deg,var(--amber),#ff9e3d);color:#1a1200">9 months</div></div></div>
    </div><p class="src">Every month saved in design is a month earlier in market.</p></div>
  <div class="card pad rv d2"><span class="tag">Risk</span><h3>First-time-right silicon is now the exception</h3>
    <div class="riskv"><div class="vbars" data-anim="height"><div class="norm" style="bottom:86%">~30% norm</div>
      <div class="vbar"><b>33%</b><i data-h="94" style="background:#56688f"></i></div><div class="vbar"><b>24%</b><i data-h="69" style="background:var(--violet)"></i></div><div class="vbar"><b>14%</b><i data-h="40" style="background:var(--amber)"></i></div><div class="vbar"><b style="color:var(--rose)">5%</b><i data-h="14" style="background:var(--rose)"></i></div></div>
    <div class="vbar-x"><span>2016</span><span>2022</span><span>2024</span><span>2026</span></div></div>
    <p class="src">IC/ASIC projects with first-silicon success. Wilson Research Group functional verification studies.</p></div>
</div>'''


def complexity_card():
    # verified public release dates (year, month, label, rate)
    lanes = [
      ('UCIe','Die-to-die','#ffc531',[(2022,6,'1.0','32 GT/s'),(2023,8,'1.1',''),(2024,8,'2.0',''),(2025,8,'3.0','64 GT/s')]),
      ('PCIe','I/O','#7cc4ff',[(2022,1,'6.0','64 GT/s'),(2025,6,'7.0','128 GT/s'),(2028,6,'8.0','256 GT/s')]),
      ('CXL','Memory, coherent','#2ee6b6',[(2022,8,'3.0','64 GT/s'),(2023,11,'3.1',''),(2024,12,'3.2',''),(2025,11,'4.0','128 GT/s')]),
      ('UALink','Scale-up','#ff9e5e',[(2025,4,'1.0','200G'),(2026,4,'2.0','')]),
      ('Ultra Ethernet','Scale-out','#9b7dff',[(2025,6,'1.0','')]),
    ]
    W,H,L,R,T = 640,330,128,40,44
    X = lambda y,m: L + ((y-2022)+(m-1)/12)/6.5*(W-L-R)
    g = f'<rect x="{X(2025,4):.0f}" y="{T-14}" width="{X(2026,3)-X(2025,4):.0f}" height="{H-T-14}" rx="8" fill="rgba(255,197,49,.07)" stroke="rgba(255,197,49,.35)" stroke-dasharray="3 4"/>'
    g += f'<text x="{(X(2025,4)+X(2026,3))/2:.0f}" y="{T-20}" text-anchor="middle" class="hl">8 specs · 11 months</text>'
    for yr in range(2022,2029):
        x = X(yr,1); g += f'<line x1="{x:.0f}" y1="{T-6}" x2="{x:.0f}" y2="{H-24}" stroke="rgba(126,166,255,.08)"/><text x="{x+4:.0f}" y="{H-8}" class="ax">{yr}</text>'
    k = 0
    for i,(name,sub,c,rel) in enumerate(lanes):
        y = T + 18 + i*54
        g += f'<text x="0" y="{y-1}" class="ln">{name}</text><text x="0" y="{y+13}" class="sb">{sub}</text>'
        g += f'<line x1="{L-6}" y1="{y}" x2="{X(rel[-1][0],rel[-1][1]):.0f}" y2="{y}" stroke="{c}" stroke-opacity=".35" stroke-width="2"/>'
        for (yr,m,v,rate) in rel:
            x = X(yr,m); fut = yr >= 2027
            k += 1
            g += f'<g class="cxd" style="animation-delay:{.25+k*.12:.2f}s"><circle cx="{x:.1f}" cy="{y}" r="7" fill="{"#081430" if fut else c}" stroke="{c}" stroke-width="2"{" stroke-dasharray=\"2 2\"" if fut else ""}/>'
            g += f'<text x="{x:.1f}" y="{y-12}" text-anchor="middle" class="v" fill="{c}">{v}</text>'
            if rate: g += f'<text x="{x:.1f}" y="{y+21}" text-anchor="middle" class="r">{rate}{" (target)" if fut else ""}</text>'
            g += '</g>'
    svg = f'<svg class="cx-tl" viewBox="0 0 {W} {H}" role="img" aria-label="Release timeline of UCIe, PCIe, CXL, UALink and Ultra Ethernet specifications, 2022 to 2028">{g}</svg>'
    return f"""<div class="card cx mt-s rv">
  <div>
    <span class="tag">Complexity · protocol fragmentation</span>
    <h3>8 new interconnect specs in 11 months</h3>
    <p style="font-size:14.5px;margin:8px 0 0">Every layer of the system now has its own fast-moving standard, and each new revision changes the fabric that has to carry it.</p>
    <div class="cx-stats">
      <div><b class="grad">2× / 3 yrs</b><span>PCIe I/O bandwidth: 128 GT/s today, 256 GT/s targeted for 2028</span></div>
      <div><b class="grad">Yearly</b><span>UCIe major releases since 2022; 3.0 doubled to 64 GT/s</span></div>
      <div><b class="grad">5+</b><span>protocol families across die-to-die, I/O, memory, scale-up and scale-out, plus custom</span></div>
    </div>
  </div>
  <div class="cx-chart">{svg}<p class="src">Release dates from PCI-SIG, UCIe, CXL, UALink and Ultra Ethernet consortium announcements. Hollow marker: announced target.</p></div>
</div>"""


def ecosystem_wall():
    logos = {'Arm':('lg-arm.webp',30),'Intel':('lg-intel.webp',34),'Synopsys':('lg-synopsys.webp',22),'AdoreSys':('lg-adoresys.webp',15)}
    names = [('Arm','Ecosystem'),('Intel','Ecosystem'),('Synopsys','EDA &amp; IP'),('Andes','RISC-V'),('Semidynamics','RISC-V'),('Openchip','Compute'),('Aion Silicon','Design services'),('AdoreSys','China &amp; APAC'),('Rapidus CORE','2 nm ecosystem'),('Accellera','Standards'),('UCIe Consortium','Chiplets'),('UALink Consortium','Scale-up')]
    cell = lambda n: (f'<img src="assets/img/{logos[n][0]}" alt="{n}" style="height:{logos[n][1]}px;width:auto;opacity:.92">' if n in logos else f'<span class="wm">{n}</span>')
    return '<div class="logo-wall rv" style="--n:6">' + ''.join(f'<div><div class="lgc">{cell(n)}</div><small>{s}</small></div>' for n,s in names) + '</div>'

def recog_marquee():
    aw=[('Electronics Weekly Elektra Awards','Start-up of the Year, 2026'),('Embedded Computing Design','Most Innovative People in Embedded, 2026'),('EPDT','Product of the Year, 2025'),('Frost &amp; Sullivan','Innovation Award, Interconnect IP, 2025'),('Andes Technology','Partner of the Year, 2025'),('EE Times Silicon 100','Startups to watch, 2025'),('SBT','Top AI/ML startups to bet on, 2026'),('TÜV Rheinland','ISO 9001:2015 certified')]
    return '<div class="marquee-wrap"><div class="marquee">' + ''.join(f'<div class="card mq-item"><div class="award" style="padding:0;min-height:0"><div class="tr">{ico("trophy")}</div></div><div><b>{a}</b><span>{b}</span></div></div>' for a,b in aw) + '</div></div>'

