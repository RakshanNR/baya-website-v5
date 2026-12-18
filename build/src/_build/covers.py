"""Topic-aware content covers: one visual language, a motif per subject, colour per content type."""
import hashlib, math

KIND = {'press':('#2f8cff','#0e2f73','PRESS RELEASE'),'news':('#2ee6b6','#0b3d4a','IN THE NEWS'),'newsletter':('#9b7dff','#2a1a66','NEWSLETTER'),
        'podcast':('#ff9e5e','#4a1f12','TECH THREADS PODCAST'),'blog':('#27d3f5','#0b3252','BLOG'),'paper':('#ffc531','#3d2a08','WHITE PAPER'),
        'event':('#ff5d7a','#4a1022','EVENT'),'webinar':('#7cc4ff','#122e5c','WEBINAR'),'award':('#ffc531','#3d2a08','AWARD')}

RULES = [
 (('rapidus','2 nm','2nm','foundry','process node'),'wafer'),
 (('appoint','names ','hires','svp','vice president',' vp ','ceo','chief','board of','leadership','executive','welcomes'),'org'),
 (('automotive','vehicle','adas','physical ai','robot','zonal'),'car'),
 (('neurascale','switch','scale-up','scale up','scale-out','ualink','ethernet','rack'),'switch'),
 (('chiplet','ucie','d2d','die-to-die','multi-die'),'chiplets'),
 (('japan','china','asia','europe','expands','office','india','bengaluru','cambridge'),'globe'),
 (('funding','raises','series','investment','investor'),'growth'),
 (('memory wall','memory','coheren','cashmere','cache'),'cache'),
 (('partner','collaborat','joins','alliance','ecosystem','andes','arm ','intel','synopsys','semidynamics','openchip','aion','adoresys','consortium','agreement','selects','integrat','risc-v'),'partner'),
 (('weaverpro','fabricstudio','cachestudio','systemstudio','software','studio','ai-first','tool','design flow'),'studio'),
]

def motif_for(kind, title):
    t = ' ' + title.lower() + ' '
    fixed = {'podcast':'wave','award':'laurel','paper':'doc','webinar':'play','event':'pin','newsletter':'envelope'}
    if kind in fixed: return fixed[kind]
    for keys, m in RULES:
        if any(k in t for k in keys): return m
    return 'mesh'

def _pk(path, col, dur, beg=0, r=3):
    return f'<circle r="{r}" fill="{col}"><animateMotion dur="{dur}s" begin="{beg}s" repeatCount="indefinite" path="{path}"/></circle>'

def _mot(m, c, bg, uid):
    """Motif drawn inside a 180x160 local box."""
    def S(x, y, w, h, rx=6, op=.9, fill=None):
        return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill or bg}" stroke="{c}" stroke-opacity="{op}" stroke-width="1.4"/>'
    g = ''
    if m == 'wafer':
        g += f'<clipPath id="{uid}w"><circle cx="90" cy="80" r="70"/></clipPath><circle cx="90" cy="80" r="72" fill="{bg}" stroke="{c}" stroke-width="1.6"/>'
        g += f'<g clip-path="url(#{uid}w)" stroke="{c}" stroke-opacity=".35">' + ''.join(f'<path d="M{x} 0V160"/>' for x in range(14,180,16)) + ''.join(f'<path d="M0 {y}H180"/>' for y in range(8,160,16)) + '</g>'
        g += f'<rect x="78" y="72" width="16" height="16" fill="{c}"><animate attributeName="opacity" values=".35;1;.35" dur="2.4s" repeatCount="indefinite"/></rect><rect x="62" y="40" width="16" height="16" fill="{c}" opacity=".35"/><rect x="110" y="104" width="16" height="16" fill="{c}" opacity=".35"/>'
        g += '<path d="M84 152h12" stroke="#060d22" stroke-width="5"/>'
    elif m == 'chiplets':
        for (x, y) in [(18,12),(102,12),(18,92),(102,92)]:
            g += S(x,y,60,56,8) + ''.join(f'<rect x="{x+8+i*12}" y="{y+10+j*12}" width="7" height="7" rx="1.5" fill="{c}" opacity=".45"/>' for i in range(4) for j in range(3))
        g += f'<path d="M78 40H102M78 120H102M48 68V92M132 68V92" stroke="{c}" stroke-width="5" stroke-linecap="round"/>' + _pk('M48 40H132V120H48Z','#fff',4,0,2.6)
    elif m == 'switch':
        g += S(60,20,60,120,10,1,'rgba(255,255,255,.04)')
        for i in range(6):
            y = 30+i*20
            g += f'<path d="M6 {y}H60M120 {y}H174" stroke="{c}" stroke-opacity=".55" stroke-width="1.6"/><circle cx="6" cy="{y}" r="3" fill="{c}"/><circle cx="174" cy="{y}" r="3" fill="{c}"/>'
        g += ''.join(f'<path d="M60 {30+a*20}L120 {30+b*20}" stroke="{c}" stroke-opacity=".25"/>' for a in range(6) for b in range(6) if (a+b) % 2 == 0)
        g += _pk('M6 50H60L120 110H174','#fff',2.4) + _pk('M6 130H60L120 30H174','#ffc531',2.8,.6)
    elif m == 'car':
        g += f'<path d="M10 112h150l-8-26-22-6-20-28H58L36 80l-22 6z" fill="{bg}" stroke="{c}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="46" cy="114" r="13" fill="#060d22" stroke="{c}" stroke-width="1.8"/><circle cx="124" cy="114" r="13" fill="#060d22" stroke="{c}" stroke-width="1.8"/>'
        g += S(73,64,24,18,4,1,'rgba(255,255,255,.1)')
        g += ''.join(f'<path d="M{160+i*7} {66-i*6}a{14+i*9} {14+i*9} 0 0 1 0 {28+i*12}" fill="none" stroke="{c}" stroke-width="1.8"><animate attributeName="stroke-opacity" values="0;{.9-i*.2:.1f};0" dur="2s" begin="{i*.3:.1f}s" repeatCount="indefinite"/></path>' for i in range(3))
    elif m == 'org':
        kids = [(30,92),(90,92),(150,92)]
        g += ''.join(f'<path d="M90 40V62H{x}V{y-13}" fill="none" stroke="{c}" stroke-opacity=".55" stroke-width="1.6"/>' for x, y in kids)
        g += f'<circle cx="90" cy="26" r="17" fill="{c}" opacity=".18"><animate attributeName="r" values="15;23;15" dur="2.6s" repeatCount="indefinite"/></circle><circle cx="90" cy="26" r="13" fill="{bg}" stroke="{c}" stroke-width="2"/><circle cx="90" cy="22" r="4.5" fill="{c}"/><path d="M82 34a8 7 0 0 1 16 0" fill="{c}"/>'
        for x, y in kids:
            g += f'<circle cx="{x}" cy="{y}" r="12" fill="{bg}" stroke="{c}" stroke-opacity=".7" stroke-width="1.4"/><circle cx="{x}" cy="{y-3}" r="3.6" fill="{c}" opacity=".7"/><path d="M{x-6} {y+7}a6 5 0 0 1 12 0" fill="{c}" opacity=".7"/>'
            g += f'<rect x="{x-14}" y="118" width="28" height="5" rx="2.5" fill="{c}" opacity=".3"/><rect x="{x-9}" y="128" width="18" height="4" rx="2" fill="{c}" opacity=".2"/>'
    elif m == 'partner':
        g += S(8,46,64,64,14,1,'rgba(47,140,255,.2)') + S(108,46,64,64,14,.8)
        g += ''.join(f'<rect x="{24+i*11}" y="{63+j*11}" width="8" height="8" rx="1.6" transform="rotate(45 {28+i*11} {67+j*11})" fill="#7cc4ff" opacity=".9"/>' for i in range(3) for j in range(3) if (i+j) % 2 == 0)
        g += ''.join(f'<rect x="{121+i*13}" y="{59+j*13}" width="9" height="9" rx="2" fill="{c}" opacity=".5"/>' for i in range(3) for j in range(3))
        g += f'<path d="M72 70H108M72 86H108" stroke="{c}" stroke-width="2" stroke-dasharray="4 4"><animate attributeName="stroke-dashoffset" values="16;0" dur=".8s" repeatCount="indefinite"/></path>'
    elif m == 'globe':
        g += f'<circle cx="90" cy="80" r="66" fill="{bg}" stroke="{c}" stroke-width="1.6"/>'
        g += ''.join(f'<ellipse cx="90" cy="80" rx="{rx}" ry="66" fill="none" stroke="{c}" stroke-opacity=".35"/>' for rx in (22,44))
        g += ''.join(f'<path d="M{90-math.sqrt(max(0,66**2-(y-80)**2)):.1f} {y}H{90+math.sqrt(max(0,66**2-(y-80)**2)):.1f}" stroke="{c}" stroke-opacity=".35"/>' for y in (36,58,80,102,124))
        pins = [(52,58),(118,66),(104,104)]
        g += f'<path d="M52 58Q85 20 118 66Q125 90 104 104" fill="none" stroke="#fff" stroke-opacity=".6" stroke-dasharray="3 4"><animate attributeName="stroke-dashoffset" values="14;0" dur="1s" repeatCount="indefinite"/></path>'
        g += ''.join(f'<circle cx="{x}" cy="{y}" r="4.5" fill="{c}"/><circle cx="{x}" cy="{y}" r="4" fill="none" stroke="{c}"><animate attributeName="r" values="4;12;4" dur="2.4s" begin="{i*.6:.1f}s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values="1;0;1" dur="2.4s" begin="{i*.6:.1f}s" repeatCount="indefinite"/></circle>' for i, (x, y) in enumerate(pins))
    elif m == 'growth':
        pts = [(10,140),(46,118),(82,124),(118,80),(154,52),(174,20)]
        d = 'M' + ' L'.join(f'{x} {y}' for x, y in pts)
        g += f'<path d="{d} L174 150 L10 150Z" fill="{c}" opacity=".12"/><path d="{d}" fill="none" stroke="{c}" stroke-width="2.4" stroke-linejoin="round"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="3.4" fill="{c}"/>' for x, y in pts)
    elif m == 'studio':
        g += S(6,14,168,132,10,.7) + f'<path d="M6 32H174" stroke="{c}" stroke-opacity=".4"/>' + ''.join(f'<circle cx="{18+i*10}" cy="23" r="2.5" fill="{c}" opacity=".6"/>' for i in range(3))
        nodes = [(40,62),(90,52),(140,70),(60,112),(118,118)]
        g += ''.join(f'<path d="M{nodes[a][0]} {nodes[a][1]}L{nodes[b][0]} {nodes[b][1]}" stroke="{c}" stroke-opacity=".55" stroke-width="1.6"/>' for a, b in [(0,1),(1,2),(0,3),(1,3),(1,4),(2,4),(3,4)])
        g += ''.join(f'<rect x="{x-7}" y="{y-7}" width="14" height="14" rx="3" fill="{bg}" stroke="{c}" stroke-width="1.5"/>' for x, y in nodes) + _pk('M40 62L90 52L118 118L60 112','#ffc531',3)
    elif m == 'cache':
        for i, (w, lab) in enumerate([(164,'MEMORY'),(128,'SLC'),(92,'L2'),(56,'L1')]):
            x = 90 - w/2; y = 122 - i*32
            g += S(x,y,w,24,6,.5+i*.12,f'rgba(255,255,255,{.03+i*.03:.2f})') + f'<text x="90" y="{y+16}" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" fill="#fff" opacity=".85">{lab}</text>'
        g += _pk('M90 26V146','#ffc531',2.2)
    elif m == 'wave':
        for i in range(19):
            a = 10 + abs(math.sin(i*1.3))*60; b = 8 + abs(math.cos(i*.9))*80; d = 1.1 + (i % 5)*.17
            g += f'<rect x="{8+i*9}" y="{80-a/2:.0f}" width="5" height="{a:.0f}" rx="2.5" fill="{c}" opacity="{.45+.55*abs(math.sin(i*.7)):.2f}"><animate attributeName="height" values="{a:.0f};{b:.0f};{a:.0f}" dur="{d:.2f}s" repeatCount="indefinite"/><animate attributeName="y" values="{80-a/2:.0f};{80-b/2:.0f};{80-a/2:.0f}" dur="{d:.2f}s" repeatCount="indefinite"/></rect>'
    elif m == 'laurel':
        for side in (-1, 1):
            for i in range(7):
                ang = math.radians(-25 + i*21)
                x = 90 + side*math.cos(ang)*54; y = 66 + math.sin(ang)*54
                rot = math.degrees(ang) * side
                g += f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="5" ry="11" transform="rotate({rot:.0f} {x:.1f} {y:.1f})" fill="{c}" opacity="{.45+i*.07:.2f}"/>'
        g += f'<path d="M72 34h36v18a18 18 0 0 1-36 0z" fill="{c}"/><path d="M72 39h-9v6a10 10 0 0 0 10 10M108 39h9v6a10 10 0 0 1-10 10" fill="none" stroke="{c}" stroke-width="3"/><path d="M90 70v16M78 92h24" stroke="{c}" stroke-width="4.5" stroke-linecap="round"/>'
        g += f'<circle cx="90" cy="60" r="40" fill="none" stroke="{c}"><animate attributeName="r" values="34;66;34" dur="3s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".45;0;.45" dur="3s" repeatCount="indefinite"/></circle>'
    elif m == 'doc':
        g += f'<rect x="42" y="18" width="104" height="132" rx="8" fill="{bg}" stroke="{c}" stroke-opacity=".35" transform="rotate(6 94 84)"/>' + S(32,12,104,134,8,.9)
        g += ''.join(f'<rect x="44" y="{28+i*10}" width="{70-i*10}" height="4" rx="2" fill="{c}" opacity=".5"/>' for i in range(3))
        g += ''.join(f'<rect x="{46+i*16}" y="{120-hh}" width="10" height="{hh}" rx="2" fill="{c}" opacity=".85"><animate attributeName="height" values="0;{hh};{hh}" keyTimes="0;.3;1" dur="4s" repeatCount="indefinite"/><animate attributeName="y" values="120;{120-hh};{120-hh}" keyTimes="0;.3;1" dur="4s" repeatCount="indefinite"/></rect>' for i, hh in enumerate([18,30,24,46,58]))
        g += f'<path d="M44 126H124" stroke="{c}" stroke-opacity=".5"/>'
    elif m == 'play':
        g += S(8,16,164,108,10,.8) + f'<circle cx="90" cy="70" r="24" fill="{c}" opacity=".2"/><path d="M82 56v28l24-14z" fill="{c}"/><rect x="8" y="136" width="164" height="5" rx="2.5" fill="{c}" opacity=".2"/><rect x="8" y="136" width="60" height="5" rx="2.5" fill="{c}"><animate attributeName="width" values="10;164" dur="6s" repeatCount="indefinite"/></rect>'
    elif m == 'pin':
        g += S(20,26,140,112,10,.8) + f'<rect x="20.7" y="26.7" width="138.6" height="24" rx="9" fill="{c}" opacity=".3"/>' + ''.join(f'<rect x="{32+(i%6)*20}" y="{62+(i//6)*22}" width="12" height="12" rx="3" fill="{c}" opacity="{.95 if i == 9 else .22}"/>' for i in range(18))
        g += f'<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="1.8s" repeatCount="indefinite"/><path d="M140 2a16 16 0 0 1 16 16c0 12-16 28-16 28s-16-16-16-28a16 16 0 0 1 16-16z" fill="{c}"/><circle cx="140" cy="18" r="6" fill="{bg}"/></g>'
    elif m == 'envelope':
        g += f'<g><animateTransform attributeName="transform" type="translate" values="0 26;0 0;0 0;0 26" keyTimes="0;.3;.8;1" dur="5s" repeatCount="indefinite"/><rect x="30" y="16" width="120" height="80" rx="6" fill="#0b1636" stroke="{c}" stroke-opacity=".55"/>' + ''.join(f'<rect x="44" y="{30+i*12}" width="{80-i*14}" height="4" rx="2" fill="{c}" opacity=".5"/>' for i in range(3)) + '</g>'
        g += S(14,60,152,90,8,1) + f'<path d="M14.7 64l75.3 48 75.3-48" fill="none" stroke="{c}" stroke-width="1.6"/>'
    else:  # mesh
        xs = [18,66,114,162]; ys = [24,80,136]
        g += ''.join(f'<path d="M18 {y}H162" stroke="{c}" stroke-opacity=".45" stroke-width="1.6"/>' for y in ys) + ''.join(f'<path d="M{x} 24V136" stroke="{c}" stroke-opacity=".45" stroke-width="1.6"/>' for x in xs)
        g += ''.join(f'<rect x="{x-7}" y="{y-7}" width="14" height="14" rx="3" fill="{bg}" stroke="{c}" stroke-width="1.5"/>' for x in xs for y in ys)
        g += _pk('M18 24H114V136H162','#fff',3) + _pk('M162 24V80H18V136','#ffc531',3.6,.8)
    return g

def _mark():
    return '<g opacity=".95">' + ''.join(f'<rect x="{i*7}" y="{j*7}" width="5.2" height="5.2" rx="1" transform="rotate(45 {i*7+2.6} {j*7+2.6})" fill="#6aa8ff"/>' for i in range(2) for j in range(2)) + '</g>'

def cover(kind, title, big=None, h=200, motif=None):
    c, bg, lab = KIND[kind]
    seed = int(hashlib.md5((kind + title + str(h)).encode()).hexdigest()[:8], 16)
    W = 400; uid = f'cv{seed % 1000003}'
    m = motif or motif_for(kind, title)
    s = min(1.15, (h - 28) / 160); mx = W - 180*s - (24 if h > 140 else 14); my = (h - 160*s) / 2
    dots = f'<rect width="{W}" height="{h}" fill="url(#{uid}d)"/>'
    show = h >= 150
    labt = (f'<rect x="20" y="20" width="{len(lab)*7.3+22:.0f}" height="22" rx="11" fill="{c}" fill-opacity=".14" stroke="{c}" stroke-opacity=".5"/>'
            f'<text x="31" y="35" font-family="JetBrains Mono" font-size="10.5" letter-spacing="1.3" fill="{c}">{lab}</text>') if show else ''
    bigt = f'<text x="22" y="{h-26}" font-family="Poppins" font-weight="700" font-size="{46 if show else 30}" fill="#fff" letter-spacing="-1">{big}</text>' if big else ''
    mark = f'<g transform="translate(28 {h-36})">{_mark()}</g><text x="48" y="{h-25}" font-family="Poppins" font-weight="600" font-size="12" fill="#cfe0ff" opacity=".8">baya</text>' if (show and not big) else ''
    return (f'<svg class="cover" viewBox="0 0 {W} {h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'
            f'<linearGradient id="{uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{bg}"/><stop offset="1" stop-color="#050b1d"/></linearGradient>'
            f'<pattern id="{uid}d" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r=".9" fill="#fff" opacity=".07"/></pattern>'
            f'<radialGradient id="{uid}r" cx="78%" cy="45%" r="60%"><stop offset="0" stop-color="{c}" stop-opacity=".30"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="{W}" height="{h}" fill="url(#{uid})"/><rect width="{W}" height="{h}" fill="url(#{uid}r)"/>{dots}'
            f'<g transform="translate({mx:.1f} {my:.1f}) scale({s:.3f})">{_mot(m, c, bg, uid)}</g>{labt}{bigt}{mark}</svg>')
