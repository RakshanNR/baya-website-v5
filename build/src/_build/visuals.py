"""Consistent visual system: product emblems (animated SVG) and content covers."""
import hashlib, math, random

COL = {'calico':'#7cc4ff','cashmere':'#2ee6b6','chiffon':'#9b7dff','neurascale':'#ff9e5e','d2d':'#ffc531','ppi':'#27d3f5',
       'fabric':'#2f8cff','cache':'#2ee6c5','system':'#9b7dff'}

def _frame(inner, c, label=''):
    lab = f'<text x="20" y="28" font-family="JetBrains Mono" font-size="10.5" letter-spacing="1.6" fill="{c}" opacity=".9">{label}</text>' if label else ''
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="1" fill="rgba(160,190,255,.18)"/>' for x in range(20,400,20) for y in range(20,300,20))
    return f'''<svg class="emblem" viewBox="0 0 400 300" role="img" aria-hidden="true">
<defs><radialGradient id="eg-{label[:4]}{len(inner)%97}" cx="70%" cy="20%" r="80%"><stop offset="0" stop-color="{c}" stop-opacity=".22"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="300" rx="18" fill="#081430"/><rect width="400" height="300" rx="18" fill="url(#eg-{label[:4]}{len(inner)%97})"/>{dots}{lab}{inner}</svg>'''

def _pk(path, c, dur, begin=0, r=3.5):
    return f'<circle r="{r}" fill="{c}"><animateMotion dur="{dur}s" begin="{begin}s" repeatCount="indefinite" path="{path}"/></circle>'

def emblem(key):
    c = COL[key]
    if key == 'calico':
        xs=[90,160,230,300]; ys=[95,160,225]; g=''
        for y in ys: g+=f'<path d="M{xs[0]} {y}H{xs[-1]}" stroke="{c}" stroke-opacity=".55" stroke-width="2"/>'
        for x in xs: g+=f'<path d="M{x} {ys[0]}V{ys[-1]}" stroke="{c}" stroke-opacity=".55" stroke-width="2"/>'
        for x in xs:
            for y in ys: g+=f'<rect x="{x-6}" y="{y-6}" width="12" height="12" rx="3" fill="#0b1838" stroke="{c}" stroke-width="1.5"/>'
        blocks=[('CPU',40,80),('GPU',340,80),('HBM',40,210),('PCIe',340,210)]
        for t,x,y in blocks: g+=f'<rect x="{x-26}" y="{y}" width="52" height="30" rx="7" fill="rgba(124,196,255,.1)" stroke="{c}" stroke-opacity=".7"/><text x="{x}" y="{y+19}" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#cfe6ff">{t}</text>'
        g+=f'<path d="M66 95H90M310 95h4M66 225H90M300 225h14" stroke="{c}" stroke-opacity=".5" stroke-width="2"/>'
        g+=_pk(f'M90 95H230V160H300V225',c,3)+_pk('M300 95H160V225H90','#ffc531',3.6,1)+_pk('M90 160H300','#2ee6b6',2.6,.5)
        return _frame(g,c,'NON-COHERENT FABRIC')
    if key == 'cashmere':
        g=f'''<rect x="120" y="50" width="160" height="34" rx="9" fill="rgba(47,140,255,.14)" stroke="#2f8cff"/><text x="200" y="71" text-anchor="middle" font-family="Poppins" font-size="12" fill="#e9effc">Memory + mem-side $</text>
<rect x="60" y="118" width="120" height="30" rx="8" fill="rgba(155,125,255,.14)" stroke="#9b7dff"/><text x="120" y="137" text-anchor="middle" font-family="Poppins" font-size="11" fill="#e9effc">Home node + SLC</text>
<rect x="220" y="118" width="120" height="30" rx="8" fill="rgba(155,125,255,.14)" stroke="#9b7dff"/><text x="280" y="137" text-anchor="middle" font-family="Poppins" font-size="11" fill="#e9effc">Home node + SLC</text>
<rect x="40" y="180" width="150" height="90" rx="12" fill="rgba(46,230,182,.06)" stroke="{c}"/><rect x="210" y="180" width="150" height="90" rx="12" fill="rgba(255,197,49,.05)" stroke="#ffc531"/>
<path d="M120 118V100H280V118M200 84V100M115 180V148M285 180V148" stroke="#7cc4ff" stroke-opacity=".6" stroke-width="1.6" fill="none"/>'''
        for i in range(4): g+=f'<rect x="{52+i*34}" y="222" width="26" height="30" rx="5" fill="#0b1838" stroke="{c}"/>'
        for i in range(4): g+=f'<rect x="{222+i*34}" y="222" width="26" height="30" rx="5" fill="#0b1838" stroke="#ffc531"/>'
        g+=f'<rect x="60" y="192" width="110" height="20" rx="5" fill="rgba(46,230,182,.15)" stroke="{c}"/><text x="115" y="206" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" fill="#c8fff0">L3</text><rect x="230" y="192" width="110" height="20" rx="5" fill="rgba(255,197,49,.12)" stroke="#ffc531"/><text x="285" y="206" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" fill="#fff1c8">L3</text>'
        g+=_pk('M285 222V212V180V148V133V100H120V118V148V180V212',"#ffc531",3.4)+_pk('M115 222V212V180V148V133',c,2.4,.6)
        return _frame(g,c,'CACHE-COHERENT FABRIC')
    if key == 'chiffon':
        g=f'<rect x="40" y="136" width="44" height="28" rx="7" fill="rgba(155,125,255,.16)" stroke="{c}"/><text x="62" y="154" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#e4dbff">src</text>'
        tgt=[]
        for i in range(8):
            y=60+i*26; tgt.append(y); g+=f'<rect x="330" y="{y-9}" width="34" height="18" rx="5" fill="#0b1838" stroke="{c}" stroke-opacity=".8"/>'
        g+=f'<path d="M84 150H160M160 150V100H240M160 150V200H240M240 100V73H330M240 100V125H330M240 200V177H330M240 200V229H330" stroke="{c}" stroke-opacity=".5" stroke-width="2" fill="none"/>'
        g+=f'<path d="M240 73V60H330M240 73V86H330M240 229V216H330M240 229V242H330" stroke="{c}" stroke-opacity=".35" stroke-width="1.5" fill="none"/>'
        for p,d in [('M84 150H160V100H240V73H330',0),('M84 150H160V100H240V125H330',0),('M84 150H160V200H240V177H330',0),('M84 150H160V200H240V229H330',0)]:
            g+=_pk(p,'#ffc531',2.6,d)
        g+=f'<text x="200" y="285" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#b9a8ff">forks deferred to the last router</text>'
        return _frame(g,c,'CUSTOM-PROTOCOL AI FABRIC')
    if key == 'neurascale':
        g=''
        for r in range(2):
            for q in range(2):
                x0=110+q*100; y0=60+r*100
                g+=f'<rect x="{x0}" y="{y0}" width="84" height="84" rx="10" fill="#0d1a3a" stroke="{c}" stroke-opacity=".7"/>'
                for a in range(6):
                    for b in range(6):
                        edge=a in (0,5); d2=b in (0,5) and not edge
                        col='#27d3f5' if edge else ('#ffc531' if d2 else '#3a5a95')
                        g+=f'<rect x="{x0+6+b*12.2}" y="{y0+6+a*12.2}" width="10" height="10" rx="2" fill="{col}" opacity="{.9 if edge or d2 else .55}"/>'
        g+=f'<path d="M194 102h16M194 202h16M152 144v16M252 144v16" stroke="#ffc531" stroke-width="4"/>'
        for y in (80,110,140,170,200,230): g+=f'<path d="M60 {y}H110M290 {y}H340" stroke="#27d3f5" stroke-opacity=".45" stroke-width="1.5"/>'
        g+=_pk('M60 110H340',"#fff",2.2,0,3)+_pk('M60 200H340',"#ffc531",2.8,.7,3)
        return _frame(g,c,'SCALE-UP/OUT SWITCH')
    if key == 'd2d':
        g=''
        for x0 in (40,250):
            g+=f'<rect x="{x0}" y="60" width="110" height="180" rx="14" fill="#0d1a3a" stroke="{c}" stroke-opacity=".6"/>'
            for a in range(5):
                for b in range(3): g+=f'<rect x="{x0+14+b*30}" y="{76+a*30}" width="12" height="12" rx="3" fill="#0b1838" stroke="#7cc4ff" stroke-opacity=".7"/>'
        g+=f'<rect x="168" y="100" width="64" height="100" rx="10" fill="rgba(255,197,49,.08)" stroke="{c}"/><text x="200" y="92" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#ffe7a0">UCIe</text>'
        for i,(t,cc) in enumerate([('AXI','#2f8cff'),('CHI','#2ee6b6'),('VPS','#ffc531')]):
            y=120+i*26; g+=f'<rect x="176" y="{y}" width="48" height="16" rx="4" fill="{cc}" opacity=".85"/><text x="200" y="{y+11.5}" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="#06101f">{t}</text>'
            g+=f'<path d="M150 {y+8}H176M224 {y+8}H250" stroke="{cc}" stroke-width="2" stroke-dasharray="3 4"/>'+_pk(f'M110 {y+8}H290',cc,2.4,i*.5,3)
        return _frame(g,c,'DIE-TO-DIE')
    if key == 'ppi':
        g=''
        steps=['SYNTH','FLOORPLAN','POWER','CLOCK','DFT','P&amp;R']
        for i,s in enumerate(steps):
            y=230-i*28; w=230-i*14; x=200-w/2
            g+=f'<g opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.9;1" dur="6s" begin="{i*.5}s" repeatCount="indefinite"/><rect x="{x}" y="{y}" width="{w}" height="22" rx="6" fill="rgba(39,211,245,{.06+i*.03})" stroke="{c}" stroke-opacity="{.4+i*.1}"/><text x="200" y="{y+15}" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" fill="#c9f6ff">{s}</text></g>'
        g+=f'<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.5;.6;.9;1" dur="6s" repeatCount="indefinite"/><circle cx="200" cy="58" r="18" fill="rgba(46,230,182,.15)" stroke="#2ee6b6"/><path d="m191 58 6 6 12-12" stroke="#2ee6b6" stroke-width="2.5" fill="none"/><text x="236" y="62" font-family="Poppins" font-size="12" fill="#e9effc">tape-out ready</text></g>'
        return _frame(g,c,'HARDENED DELIVERY')
    if key == 'fabric':
        nodes=[(80,90),(170,70),(260,100),(330,80),(110,180),(200,160),(290,190),(150,250),(250,250)]
        edges=[(0,1),(1,2),(2,3),(0,4),(1,5),(2,6),(4,5),(5,6),(4,7),(5,7),(5,8),(6,8),(3,6)]
        g=''.join(f'<path d="M{nodes[a][0]} {nodes[a][1]}L{nodes[b][0]} {nodes[b][1]}" stroke="{c}" stroke-opacity=".5" stroke-width="2"/>' for a,b in edges)
        g+=''.join(f'<rect x="{x-9}" y="{y-9}" width="18" height="18" rx="4" fill="#0b1838" stroke="{c}" stroke-width="1.6"/>' for x,y in nodes)
        g+=f'<text x="330" y="270" font-family="JetBrains Mono" font-size="20" fill="{c}" opacity=".7">{{ }}</text>'
        g+=_pk('M80 90L170 70L200 160L250 250',"#ffc531",3)+_pk('M330 80L290 190L200 160L110 180',"#2ee6b6",3.4,.8)
        g+=f'<rect x="20" y="260" width="140" height="22" rx="6" fill="rgba(46,230,182,.1)" stroke="#2ee6b6" stroke-opacity=".5"/><text x="90" y="275" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" fill="#bff5e6">✓ deadlock-free</text>'
        return _frame(g,c,'FABRIC DESIGN')
    if key == 'cache':
        rows=[('Memory',71,'92 ns'),('Mem-side $',64,'61 ns'),('L3',48,'34 ns'),('L2',36,'11 ns'),('L1',22,'2 ns')]
        g=''
        for i,(n,b,l) in enumerate(rows):
            y=60+i*42
            g+=f'<rect x="30" y="{y}" width="92" height="26" rx="7" fill="rgba(46,230,182,.1)" stroke="{c}" stroke-opacity=".6"/><text x="76" y="{y+17}" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#c8fff0">{n}</text>'
            g+=f'<rect x="140" y="{y+9}" width="180" height="8" rx="4" fill="rgba(255,255,255,.06)"/><rect x="140" y="{y+9}" width="0" height="8" rx="4" fill="url(#cbar)"><animate attributeName="width" values="0;{b*1.8};{b*1.8};0" keyTimes="0;.3;.9;1" dur="5s" begin="{i*.2}s" repeatCount="indefinite"/></rect>'
            g+=f'<text x="370" y="{y+17}" text-anchor="end" font-family="JetBrains Mono" font-size="10" fill="#97a7c8">{l}</text>'
        g='<defs><linearGradient id="cbar" x1="0" x2="1"><stop offset="0" stop-color="#2ee6b6"/><stop offset="1" stop-color="#ffc531"/></linearGradient></defs>'+g
        return _frame(g,c,'CACHE ARCHITECTURE')
    if key == 'system':
        g=f'<rect x="150" y="115" width="100" height="70" rx="14" fill="rgba(155,125,255,.14)" stroke="{c}"/><text x="200" y="146" text-anchor="middle" font-family="Poppins" font-size="12" fill="#ede6ff">Executable</text><text x="200" y="162" text-anchor="middle" font-family="Poppins" font-size="12" fill="#ede6ff">system model</text>'
        L=['Specs','RTL','IP-XACT','3rd-party IP']; R=['Integration RTL','Verification','Emulation','Physical design','Signoff']
        for i,t in enumerate(L):
            y=70+i*52; g+=f'<rect x="20" y="{y-11}" width="92" height="22" rx="6" fill="#0b1838" stroke="#7cc4ff" stroke-opacity=".6"/><text x="66" y="{y+4}" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="#cfe6ff">{t}</text><path d="M112 {y}C135 {y},130 150,150 150" stroke="#7cc4ff" stroke-opacity=".35" fill="none"/>'
            g+=_pk(f'M112 {y}C135 {y},130 150,150 150',"#7cc4ff",2.2,i*.4,2.6)
        for i,t in enumerate(R):
            y=60+i*45; g+=f'<rect x="282" y="{y-11}" width="104" height="22" rx="6" fill="rgba(46,230,182,.08)" stroke="#2ee6b6" stroke-opacity=".6"/><text x="334" y="{y+4}" text-anchor="middle" font-family="JetBrains Mono" font-size="9" fill="#c8fff0">{t}</text><path d="M250 150C268 150,262 {y},282 {y}" stroke="#2ee6b6" stroke-opacity=".35" fill="none"/>'
            g+=_pk(f'M250 150C268 150,262 {y},282 {y}',"#2ee6b6",2.2,1+i*.3,2.6)
        return _frame(g,c,'SOC INTEGRATION')
    return ''


from covers import cover, motif_for, KIND
