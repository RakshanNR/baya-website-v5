"""Shared layout + components for the Baya Systems site."""
import html as _h

SITE = "Baya Systems"
ICONS = {
 'grid':'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4M6.5 10v4M17.5 10v4M10 17.5h4"/>',
 'clock':'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
 'bolt':'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 'shield':'<path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
 'layers':'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
 'chip':'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
 'flow':'<path d="M4 6h10a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h12"/><circle cx="4" cy="6" r="1.5"/><circle cx="20" cy="22" r="1.5"/>',
 'target':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 'code':'<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
 'chart':'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 'scale':'<path d="M4 20 20 4M14 4h6v6M10 20H4v-6"/>',
 'network':'<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5 6.5 17M12 11.5l5.5 5.5"/>',
 'cpu':'<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>',
 'eye':'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 'cube':'<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
 'sparkle':'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
 'link':'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 'car':'<path d="M5 16h14l-1.5-6h-11z"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/><path d="M3 12h2M19 12h2"/>',
 'server':'<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01"/>',
 'antenna':'<path d="M12 21V11M8 21h8M7 7a7 7 0 0 1 10 0M9.5 9.5a3.5 3.5 0 0 1 5 0"/><circle cx="12" cy="11" r="1"/>',
 'brain':'<path d="M9 4a3 3 0 0 0-3 3v1a3 3 0 0 0 0 6v1a3 3 0 0 0 6 0V4.5A2.5 2.5 0 0 0 9 4zM15 4a3 3 0 0 1 3 3v1a3 3 0 0 1 0 6v1a3 3 0 0 1-6 0"/>',
 'wifi':'<path d="M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
 'heart':'<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
 'users':'<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 5 5"/>',
 'trophy':'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
 'mail':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 'pin':'<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
 'doc':'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
 'life':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>',
 'mic':'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 'play':'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
 'book':'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6"/><path d="M20 4v14h-6"/>',
 'repeat':'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
}
def ico(name): return f'<svg viewBox="0 0 24 24" aria-hidden="true">{ICONS.get(name, ICONS["grid"])}</svg>'
ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'
def esc(s): return _h.escape(s, quote=True)

# product registry: slug -> (lockup name bold, suffix, icon key, color, page, short)
PRODUCTS = {
 'calico':   ('Calico','','calico','var(--sky)','products.html#calico','Non-coherent fabric'),
 'cashmere': ('Cashmere','','cashmere','var(--teal)','products.html#cashmere','Cache-coherent fabric'),
 'chiffon':  ('Chiffon','-AI','chiffon','var(--violet)','products.html#chiffon-ai','Custom-protocol AI fabric'),
 'neurascale':('Neura','Scale','neurascale','var(--orange)','products.html#neurascale','Scale-up/out switch fabric'),
 'd2d':      ('D2D',' IP','d2d','var(--amber)','products.html#d2d-ip','Die-to-die chiplet IP'),
 'ppi':      ('Hardened',' Fabric','ppi','var(--cyan)','products.html#hardened','Hardened fabric solution'),
 'fabric':   ('Fabric','Studio','fabric','var(--blue)','products.html#fabricstudio','Fabric architecture & design'),
 'cache':    ('Cache','Studio','cache','var(--teal)','products.html#cachestudio','Cache & memory architecture'),
 'system':   ('System','Studio','system','var(--violet)','products.html#systemstudio','AI-first SoC integration'),
}
def lockup(key, size=''):
    b,s,ic,c,_,_ = PRODUCTS[key]
    return f'<span class="lockup {size}"><img src="assets/img/ic-{ic}.webp" alt=""><span class="nm"><b>{b}</b>{f"<span>{s}</span>" if s else ""}</span></span>'

def mega_link(href, label, small='', img=''):
    im = f'<img src="{img}" alt="">' if img else ''
    sm = f'<small>{small}</small>' if small else ''
    return f'<a href="{href}">{im}<span class="mi">{label}{sm}</span></a>'

def plink(key):
    b,s,ic,c,page,short = PRODUCTS[key]
    return f'<a href="{page}"><img src="assets/img/ic-{ic}.webp" alt=""><span class="mi">{b}{s}<small>{short}</small></span></a>'

def nav(active):
    def li(key, href, label, mega=''):
        cls = ('active ' if key==active else '') + ('has' if mega else '')
        return f'<li class="{cls}"><a class="top" href="{href}">{label}</a>{mega}</li>'
    prod = f'''<div class="mega cols2">
      <div><h6><a href="products.html#weaveip" style="padding:0"><img src="assets/img/weaveip.webp" alt="WeaveIP" style="height:18px"></a></h6><a href="products.html#weaveip"><span class="mi">WeaveIP overview<small>Silicon-proven system IP · best PPA</small></span></a>{plink('calico')}{plink('cashmere')}{plink('chiffon')}{plink('neurascale')}{plink('d2d')}{plink('ppi')}</div>
      <div><h6><a href="products.html#weaverpro" style="padding:0"><img src="assets/img/weaverpro.webp" alt="WeaverPro" style="height:15px"></a></h6><a href="products.html#weaverpro"><span class="mi">WeaverPro overview<small>AI-first system software · fastest TTM</small></span></a>{plink('fabric')}{plink('cache')}{plink('system')}
        <div class="feature" style="margin-top:14px"><b style="font-family:var(--h);font-weight:600">Better together</b><p>WeaveIP delivers the best PPA, as soft IP or a hardened fabric solution. WeaverPro delivers the fastest TTM, from spec to verified SoC.</p><a class="link" href="technology.html#benefits" style="padding:0">Unified fabric benefits</a></div></div></div>'''
    tech = '''<div class="mega"><a href="technology.html#architecture"><span class="mi">Unified fabric architecture</span></a><a href="technology.html#benefits"><span class="mi">Unified fabric benefits<small>Many fabrics, one transport</small></span></a><a href="technology.html#pillars"><span class="mi">Technology pillars</span></a><a href="technology.html#scale"><span class="mi">Scale &amp; traffic management</span></a><a href="technology.html#physical"><span class="mi">Physical design</span></a><a href="technology.html#reliability"><span class="mi">RAS, FuSa, security &amp; quality</span></a></div>'''
    mk = '''<div class="mega"><a href="markets.html#data-center"><span class="mi">Data Center</span></a><a href="markets.html#ai-acceleration"><span class="mi">AI Acceleration</span></a><a href="markets.html#infrastructure"><span class="mi">Infrastructure</span></a><a href="markets.html#automotive"><span class="mi">Automotive &amp; Physical AI</span></a><a href="markets.html#iot"><span class="mi">IoT &amp; Edge</span></a></div>'''
    res = '''<div class="mega"><a href="resources.html#blog"><span class="mi">Blog</span></a><a href="resources.html#whitepapers"><span class="mi">White papers</span></a><a href="resources.html#webinars"><span class="mi">Webinars</span></a><a href="resources.html#videos"><span class="mi">Videos</span></a><a href="resources.html#podcasts"><span class="mi">Podcasts<small>Tech Threads</small></span></a><a href="resources.html#glossary"><span class="mi">Glossary</span></a></div>'''
    news = '''<div class="mega"><a href="news.html#press"><span class="mi">Press releases</span></a><a href="news.html#coverage"><span class="mi">In the news</span></a><a href="news.html#newsletters"><span class="mi">Newsletters</span></a><a href="news.html#events"><span class="mi">Events</span></a><a href="news.html#awards"><span class="mi">Awards</span></a></div>'''
    co = '''<div class="mega"><a href="company.html#about"><span class="mi">About Baya</span></a><a href="company.html#leadership"><span class="mi">Leadership</span></a><a href="company.html#board"><span class="mi">Board</span></a><a href="company.html#investors"><span class="mi">Investors</span></a><a href="company.html#partners"><span class="mi">Partners</span></a><a href="careers.html"><span class="mi">Careers<small>Join the team</small></span></a><a href="company.html#quality"><span class="mi">Quality</span></a></div>'''
    return f'''<header class="nav"><div class="wrap">
  <a href="index.html" class="logo" aria-label="Baya Systems home"><img src="assets/img/logo.webp" alt="Baya Systems"></a>
  <ul class="menu">
    {li('technology','technology.html','Technology',tech)}{li('products','products.html','Products',prod)}{li('markets','markets.html','Markets',mk)}{li('resources','resources.html','Resources',res)}{li('news','news.html','News',news)}{li('company','company.html','Company',co)}
    {li('support','customer-support.html','Support')}
    <li><a href="contact.html" class="btn btn-primary">Contact us</a></li>
  </ul>
  <button class="burger" aria-label="Menu"><span></span><span></span><span></span></button>
</div></header>'''

def subnav(label, items):
    """items: list of (href, text, img_or_None) or 'sep'"""
    out=''
    for it in items:
        if it=='sep': out+='<span class="sep"></span>'; continue
        h,t,im = (it+(None,))[:3]
        out+=f'<a href="{h}">{f'<img src="{im}" alt="">' if im else ""}{t}</a>'
    return f'<nav class="subnav" aria-label="{label} sections"><div class="subnav-in"><span class="lbl">{label}</span>{out}</div></nav>'

SOCIAL = '''<div class="social">
 <a href="https://www.linkedin.com/company/bayasystems" aria-label="LinkedIn"><svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.84-2.05 3.8-2.05C20.6 8.65 21 11.2 21 14.5V21h-4v-5.8c0-1.4 0-3.2-1.95-3.2S12.8 13.5 12.8 15.1V21H9z"/></svg></a>
 <a href="https://x.com/bayasystems" aria-label="X"><svg viewBox="0 0 24 24"><path d="M17.5 3h3.3l-7.2 8.2L22 21h-6.6l-5.2-6.8L4.3 21H1l7.7-8.8L1 3h6.8l4.7 6.2zm-1.2 16h1.8L7.8 4.9H5.9z"/></svg></a>
 <a href="https://www.youtube.com/@BayaSystems" aria-label="YouTube"><svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z"/></svg></a>
</div>'''

def footer():
    return f'''<footer><div class="wrap">
 <div class="foot">
  <div class="brand"><img src="assets/img/logo_full.webp" alt="Baya Systems — Accelerating Intelligent Compute"><p style="max-width:300px;font-size:14px">The connectivity platform for every silicon, from concept to design to deployment.</p>
   <form class="newsletter" data-form><input type="email" required placeholder="Work email" aria-label="Work email"><button class="btn btn-primary btn-sm">Subscribe</button><div class="ok" style="display:none"></div></form>{SOCIAL}</div>
  <div><h5>WeaveIP</h5><a href="products.html#weaveip">Overview</a><a href="products.html#calico">Calico</a><a href="products.html#cashmere">Cashmere</a><a href="products.html#chiffon-ai">Chiffon-AI</a><a href="products.html#neurascale">NeuraScale</a><a href="products.html#d2d-ip">D2D IP</a><a href="products.html#hardened">Hardened fabric</a></div>
  <div><h5>WeaverPro</h5><a href="products.html#weaverpro">Overview</a><a href="products.html#fabricstudio">FabricStudio</a><a href="products.html#cachestudio">CacheStudio</a><a href="products.html#systemstudio">SystemStudio</a><h5 style="margin-top:22px">Technology</h5><a href="technology.html#benefits">Unified fabric</a></div>
  <div><h5>Markets</h5><a href="markets.html#data-center">Data Center</a><a href="markets.html#ai-acceleration">AI Acceleration</a><a href="markets.html#infrastructure">Infrastructure</a><a href="markets.html#automotive">Automotive &amp; Physical AI</a><a href="markets.html#iot">IoT &amp; Edge</a></div>
  <div><h5>Resources</h5><a href="resources.html#blog">Blog</a><a href="resources.html#whitepapers">White papers</a><a href="resources.html#videos">Videos</a><a href="resources.html#podcasts">Podcasts</a><a href="resources.html#glossary">Glossary</a><a href="news.html">News</a></div>
  <div><h5>Company</h5><a href="company.html#about">About</a><a href="company.html#leadership">Leadership</a><a href="news.html#awards">Awards</a><a href="careers.html">Careers</a><a href="customer-support.html">Support</a><a href="contact.html">Contact</a></div>
 </div>
 <div class="recog"><span class="tag">Recognition</span><span class="chip">Elektra Start-up of the Year 2026</span><span class="chip">EPDT Product of the Year 2025</span><span class="chip">Frost &amp; Sullivan Innovation 2025</span><span class="chip">EE Times Silicon 100</span><span class="chip">ISO 9001:2015</span></div>
 <div class="foot-b"><span>© 2025–2026 Baya Systems. All rights reserved. Santa Clara, CA 95054, USA</span><span><a href="https://bayasystems.com/privacy-policy/">Privacy Policy</a><a href="company.html#quality">Quality Policy</a><a href="https://bayasystems.com/privacy-policy/">Do Not Sell or Share My Personal Information</a></span></div>
</div></footer>'''

def layout(slug, title, desc, active, body):
    t = f'{title} | {SITE}' if slug!='index' else 'Baya Systems | The Connectivity Platform for Every Silicon'
    return f'''<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(t)}</title><meta name="description" content="{esc(desc)}">
<meta property="og:title" content="{esc(t)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:type" content="website">
<link rel="icon" href="assets/img/ic-weave.webp">
<link rel="stylesheet" href="assets/css/site.css">
</head><body data-page="{slug}">
{nav(active)}
<main>
{body}
</main>
{footer()}
<script src="assets/js/site.js"></script>
</body></html>'''

# ---------- components ----------
def crumbs(*items):
    out = '<a href="index.html">Home</a>'
    for it in items:
        if isinstance(it, tuple): out += f'<span><a href="{it[1]}">{it[0]}</a></span>'
        else: out += f'<span>{it}</span>'
    return f'<div class="crumbs rv">{out}</div>'

def hero(eyebrow, title, lead, ctas='', visual='', fx='mesh', crumb='', short=False, centered=False, extra='', acc=None):
    cls = 'hero' + (' short' if short else '') + (' centered' if centered else '')
    style = f' style="--acc:{acc}"' if acc else ''
    canvas = f'<canvas class="fx" data-fx="{fx}" aria-hidden="true"></canvas>' if fx else ''
    inner = f'''{crumb}<div class="eyebrow rv">{eyebrow}</div><h1 class="rv d1">{title}</h1><p class="lead rv d2">{lead}</p>{f'<div class="ctas rv d3">{ctas}</div>' if ctas else ''}{extra}'''
    if visual:
        inner = f'<div class="hero-grid"><div>{inner}</div><div class="hero-visual rv d2">{visual}</div></div>'
    elif centered:
        inner = f'<div class="center" style="max-width:1120px;margin:0 auto">{inner}</div>'
    else:
        inner = f'<div style="max-width:880px">{inner}</div>'
    return f'<section class="{cls}"{style}>{canvas}<div class="wrap">{inner}</div></section>'

def btn(label, href='contact.html', kind='primary', attrs=''):
    return f'<a href="{href}" class="btn btn-{kind}" {attrs}>{label}{ARROW if kind=="primary" else ""}</a>'
def brief_btn(product): return f'<a href="#" class="btn btn-primary" data-brief="{esc(product)}">Request product brief{ARROW}</a>'
def expert_btn(): return '<a href="contact.html" class="btn btn-ghost">Talk to an expert</a>'

def kpis(items, cls='kpis'):
    cells = ''.join(f'<div class="rv d{min(i,4)}"><div class="n grad"{_cnt(n)}>{n}</div><div class="l">{l}</div></div>' for i,(n,l) in enumerate(items))
    return f'<div class="{cls}" style="--n:{len(items)}">{cells}</div>'
def _cnt(n):
    import re
    m = re.fullmatch(r'(\d+)([×%+]*\+?)', n)
    if m and m.group(1) not in ('2023',): return f' data-count="{m.group(1)}" data-suffix="{m.group(2)}"'
    return ''
def stats(items):
    cells = ''.join(f'<div><div class="n grad">{n}</div><div class="l">{l}</div></div>' for n,l in items)
    return f'<div class="card stats rv" style="--n:{len(items)}">{cells}</div>'

def feats(items, cols=3, numbered=False):
    cards = []
    for i,it in enumerate(items):
        icon, t, d = it[0], it[1], it[2]
        top = f'<span class="num">{i+1:02d}</span>' if numbered else f'<div class="ico">{ico(icon)}</div>'
        cards.append(f'<div class="card feat rv d{i%4}">{top}<h3>{t}</h3><p>{d}</p></div>')
    return f'<div class="g{cols}">{"".join(cards)}</div>'

def section_head(eyebrow, title, lead='', center=False, acc=None):
    st = f' style="--acc:{acc}"' if acc else ''
    ld = '<p class="lead rv d2">'+lead+'</p>' if lead else ''
    return f'<div class="{"center" if center else ""}"{st}><div class="eyebrow rv">{eyebrow}</div><h2 class="rv d1">{title}</h2>{ld}</div>'

def steps(items, n=None):
    n = n or len(items)
    cells = ''.join(f'<div class="card step rv d{i%4}"><b>{i+1:02d}</b><h4>{t}</h4><p>{d}</p></div>' for i,(t,d) in enumerate(items))
    return f'<div class="steps" style="--n:{n}">{cells}</div>'

def cta(title, lead, primary=('Talk to an expert','contact.html'), secondary=None):
    sec = f'<a href="{secondary[1]}" class="btn btn-ghost">{secondary[0]}</a>' if secondary else ''
    return f'''<section class="cta-band"><div class="glow"></div><div class="wrap" style="position:relative">
<h2 class="rv">{title}</h2><p class="lead rv d1" style="margin:22px auto 0">{lead}</p>
<div class="ctas rv d2"><a href="{primary[1]}" class="btn btn-primary">{primary[0]}{ARROW}</a>{sec}</div></div></section>'''

def prod_card(key, desc, extra=''):
    b,s,ic,c,page,short = PRODUCTS[key]
    return f'<a href="{page}" class="card prod rv">{lockup(key,"sm")}<span class="kind">{short}</span><p>{desc}</p>{extra}<span class="link">Explore {b}{s}</span></a>'

def explore_others(current, title='Explore the platform'):
    blurbs = {
     'calico':'High-bandwidth SoC backbone for AXI, APB, PCIe, DDR and HBM.',
     'cashmere':'Industry-first multi-level coherency for clusters, sockets and chiplets.',
     'chiffon':'Protocol-neutral fabric for custom protocols and AI data movement.',
     'neurascale':'Non-blocking, high-radix switching for AI scale-up and scale-out.',
     'd2d':'Every protocol over one UCIe link, coherent across chiplets.',
     'ppi':'WeaveIP as a hardened fabric solution in your node and flow, ready for tape-out.',
     'fabric':'Spec to WeaveIP: explore, analyze, simulate and generate.',
     'cache':'Workload-driven cache and memory architecture, in minutes.',
     'system':'Specs to a verified SoC at AI speed, with any fabric.',
    }
    keys = [k for k in blurbs if k != current]
    weave = [k for k in keys if k in ('calico','cashmere','chiffon','neurascale','d2d','ppi')]
    pro = [k for k in keys if k in ('fabric','cache','system')]
    pick = (weave[:3] + pro[:1]) if current in pro else (weave[:2] + pro[:2])
    if current in pro: pick = pro + weave[:4-len(pro)]
    cards = ''.join(prod_card(k, blurbs[k]) for k in pick[:4])
    return f'<section class="tight"><div class="wrap">{section_head("Keep exploring", title)}<div class="g4 mt">{cards}</div></div></section>'

def res_card(kind, title, date, href, color='var(--cyan)', art=None, ext=True, cat=None, attrs=''):
    a = f'<div class="art" style="--art:{art}"></div>' if art else ''
    target = ' target="_blank" rel="noopener"' if ext and href.startswith('http') else ''
    dc = f' data-cat="{cat}"' if cat else ''
    return f'<a class="card res rv" href="{href}"{target}{dc} {attrs} style="--c:{color}">{a}<span class="type">{kind}</span><h3>{title}</h3><span class="date">{date}</span></a>'
