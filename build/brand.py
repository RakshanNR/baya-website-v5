#!/usr/bin/env python3
"""Baya v5: the proposal site (src/, built HTML from the agency zip) re-skinned in our visual language.

src/ stays untouched: it is the reference for flow, copy, layout, navigation and motion.
This script writes dist/ (static site, for pixel side-by-sides with src/) by:
  1. mapping every colour literal (hex, rgb/rgba, in HTML, inline SVG, CSS and JS) onto the Baya palette by hue and lightness
     (one blue #0086FF, carbon/die neutrals, teal for connections, yellow highlight, orange only for warnings);
  2. swapping fonts (Inter -> Manrope, JetBrains Mono -> IBM Plex Mono; Poppins stays) to our self-hosted files;
  3. appending assets/css/baya-v5.css (our language: see-through die capsules, two-tier borders, floorplan hairlines,
     two-tone narration headings, flat buttons, radii 4/8/14, no glows, no progress bars).
Run: python3 brand.py   (Python 3.9, no dependencies)
"""
import colorsys, os, re, shutil, sys

# change 6 (18 Dec, user): brand colour match (item D). ONE switch, revertible on its own if the team rejects it:
# False = the zip's own colours come back on the next `python3 brand.py` / `python3 wp.py`; every other change stays applied.
# It drives only brand_colours() in build() (dist HTML, site.css, site.js). Nothing else reads it.
RECOLOR = True

# change 17 (18 Dec, user trial): floorplan grid on Home "The numbers behind the bottleneck" (#problem) only.
# False = the section goes back to the zip's floating cards on the next build; nothing else changes. CSS: floorplan-problem.css
FLOORPLAN_PROBLEM = True

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v5_art  # noqa: E402  (our Iso Line redraws of the proposal's hardware diagrams)

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, DIST = os.path.join(HERE, 'src'), os.path.join(HERE, 'dist')
THEME_FONTS = os.path.join(HERE, '..', 'site', 'wp-content', 'themes', 'baya-systems', 'assets', 'fonts')
LOGO = os.path.join(HERE, '..', 'site', 'wp-content', 'uploads', '2026', '11', 'baya-logo-white-notagline.svg')
LENIS = os.path.join(HERE, '..', 'site', 'wp-content', 'themes', 'baya-systems', 'assets', 'js', 'vendor', 'lenis.min.js')
PAGES = ['index', 'technology', 'products', 'markets', 'resources', 'news', 'company', 'careers', 'customer-support', 'contact']

BLUE, TEAL, YELLOW, ORANGE = (0, 134, 255), (9, 222, 171), (255, 206, 0), (238, 80, 35)
CARBON, DIE = (10, 10, 11), (18, 19, 24)


def neutral(l):
    """Grey with the same perceived lightness, never darker than carbon."""
    v = max(10, min(255, round(l * 255)))
    return (v, v, min(255, v + 1))


def remap(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    hue = h * 360
    lum = 0.2126 * r / 255 + 0.7152 * g / 255 + 0.0722 * b / 255
    if s < 0.18 or l < 0.06:                       # greys, near-black
        return neutral(lum) if (r, g, b) not in ((255, 255, 255), (0, 0, 0)) else (r, g, b)
    if l < 0.24:                                   # navy / dark tinted panels -> carbon..die neutrals
        return tuple(round(CARBON[i] + (DIE[i] - CARBON[i]) * min(1, l / 0.24) * 1.6) for i in range(3))
    if l > 0.84:                                   # pale tints (ice, mint, cream) -> near-white neutral
        return neutral(min(0.94, lum + 0.04))
    if s < 0.45 and l < 0.62:                      # desaturated slate (hairlines, muted text) -> neutral grey
        return neutral(lum)
    if 140 <= hue < 178:                           # green / teal -> connection teal
        return TEAL
    if 28 <= hue < 70:                             # amber / gold / orange-yellow -> the baya yellow
        return YELLOW
    if hue >= 330 or hue < 28:                     # red / rose / coral -> signal orange (warnings)
        return ORANGE
    return BLUE                                    # cyan, sky, blue, violet, magenta -> the one blue


def hx(c):
    return '#%02X%02X%02X' % c


def recolour(text):
    def h6(m):
        v = m.group(1)
        if len(v) == 3:
            v = ''.join(ch * 2 for ch in v)
        r, g, b = (int(v[i:i + 2], 16) for i in (0, 2, 4))
        return hx(remap(r, g, b))
    text = re.sub(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F\w-])', h6, text)

    def rgb(m):
        fn, r, g, b, rest = m.group(1), int(m.group(2)), int(m.group(3)), int(m.group(4)), m.group(5)
        # mesh / hairline tints (pale blue at low alpha) become white hairlines, per our two-tier borders
        nr, ng, nb = (255, 255, 255) if (b > 200 and r > 100 and fn == 'rgba') else remap(r, g, b)
        return f'{fn}({nr},{ng},{nb}{rest}'
    return re.sub(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(\s*[,)])', rgb, text)


def protect_data(text, fn):
    """Apply fn outside embedded base64 data: URIs (raster images must not be touched)."""
    parts = re.split(r'(data:(?:image/(?:webp|png|jpe?g|gif)|font/woff2)[^"\')\s]*)', text)
    return ''.join(p if i % 2 else fn(p) for i, p in enumerate(parts))


FONT_CSS = '''/* Baya fonts (self-hosted, same files as the 4.0 theme) */
@font-face{font-family:Poppins;font-weight:400;font-display:swap;src:url(../fonts/poppins-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:500;font-display:swap;src:url(../fonts/poppins-latin-500-normal.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:600;font-display:swap;src:url(../fonts/poppins-latin-600-normal.woff2) format('woff2')}
@font-face{font-family:Poppins;font-weight:700;font-display:swap;src:url(../fonts/poppins-latin-700-normal.woff2) format('woff2')}
@font-face{font-family:Manrope;font-weight:400;font-display:swap;src:url(../fonts/manrope-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:Manrope;font-weight:500;font-display:swap;src:url(../fonts/manrope-latin-500-normal.woff2) format('woff2')}
@font-face{font-family:Manrope;font-weight:600;font-display:swap;src:url(../fonts/manrope-latin-600-normal.woff2) format('woff2')}
@font-face{font-family:Manrope;font-weight:700;font-display:swap;src:url(../fonts/manrope-latin-700-normal.woff2) format('woff2')}
@font-face{font-family:"IBM Plex Mono";font-weight:400;font-display:swap;src:url(../fonts/ibm-plex-mono-latin-400-normal.woff2) format('woff2')}
@font-face{font-family:"IBM Plex Mono";font-weight:500;font-display:swap;src:url(../fonts/ibm-plex-mono-latin-500-normal.woff2) format('woff2')}
'''


def fonts(text):
    text = re.sub(r'@font-face\{[^}]*\}\s*', '', text)
    text = text.replace('"Inter"', 'Manrope').replace("'Inter'", 'Manrope').replace('Inter,', 'Manrope,')
    return text.replace('"JetBrains Mono"', '"IBM Plex Mono"').replace("'JetBrains Mono'", "'IBM Plex Mono'")


# Raster art still in the proposal's palette (violet / orange / pink): shift those hues to Cyber #0086FF (hue 208), keeping
# lightness, so emblems and diagrams read on-brand until the final art (Illustrator / Blender) replaces them.
RECOLOUR_IMG = ['ic-chiffon.webp', 'ic-d2d.webp', 'ic-neurascale.webp', 'ic-ppi.webp', 'ic-system.webp', 'multicast.webp',
                'scale.webp', 'stack.webp', 'sysmodel.webp', 'tiles.webp']


def recolour_icon(path):
    from PIL import Image
    im = Image.open(path).convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            h, l, s_ = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            if s_ > .25 and a:
                nr, ng, nb = colorsys.hls_to_rgb(208 / 360, min(l, .6), 1)
                px[x, y] = (round(nr * 255), round(ng * 255), round(nb * 255), a)
    im.save(path, 'WEBP', quality=90, method=6)


def recolour_img(path):
    from PIL import Image
    im = Image.open(path).convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            hue = h * 360
            if s > .25 and not (195 <= hue <= 222 or 150 <= hue <= 175 or 44 <= hue <= 54):
                nr, ng, nb = colorsys.hls_to_rgb(208 / 360, l, max(s, .9))
                px[x, y] = (round(nr * 255), round(ng * 255), round(nb * 255), a)
    im.save(path, 'WEBP', quality=90, method=6)


# ---------- JS: performance + language patches on the proposal's site.js (applied to the raw source, before the colour remap) ----------
# Each (old, new) must match exactly once, so a changed source fails loudly instead of silently shipping jank.
JS_PATCHES = [
    # films: draw only while on screen and the tab is visible, and only when a frame changes (playing, seek, resize)
    ("let t=RM?total-400:0,last=0,", "let fv=false,fd=1,t=RM?total-400:0,last=0,"),
    ("function loop(n){if(!el.isConnected)return;const dt=last?Math.min(50,n-last):16;last=n;if(playing)t=(t+dt)%total;draw();requestAnimationFrame(loop)}",
     "function loop(n){if(!el.isConnected)return;requestAnimationFrame(loop);if(!fv||document.hidden){last=0;return}const dt=last?Math.min(50,n-last):16;last=n;if(playing)t=(t+dt)%total;if(playing||fd){fd=0;draw()}}"),
    ("new IntersectionObserver(es=>{if(!user)set(es[0].isIntersecting&&!RM)},{threshold:.35}).observe(el);",
     "new IntersectionObserver(es=>{fv=es[0].isIntersecting;fd=1;if(!user)set(es[0].intersectionRatio>=.35&&!RM)},{threshold:[0,.35]}).observe(el);"),
    ("dots.forEach((d,j)=>d.onclick=()=>{t=scenes.slice(0,j).reduce((a,s)=>a+s.d,0)});", "dots.forEach((d,j)=>d.onclick=()=>{t=scenes.slice(0,j).reduce((a,s)=>a+s.d,0);fd=1});"),
    ("}))};size();addEventListener('resize',size);", "}));fd=1};size();addEventListener('resize',size);"),
    # films: flat carbon stage; no drifting bloom, no drifting grid, no star particles, no light sweep between scenes
    ("function bg(T){const g=c.createRadialGradient(W*(.5+.3*Math.sin(T*.2)),H*.2,0,W*.5,H*.4,W*.8);g.addColorStop(0,'#0b1d48');g.addColorStop(1,'#030817');c.fillStyle=g;",
     "function bg(T){c.fillStyle='#0A0A0B';"),
    ("const cell=Math.max(36,W/22),off=(T*14)%cell;", "const cell=Math.max(36,W/22),off=0;"),
    ("sp.forEach(p=>{p.y-=p.v;if(p.y<0){p.y=H;p.x=Math.random()*W}c.fillStyle='rgba(159,211,255,.35)';c.fillRect(p.x,p.y,p.r,p.r)})", ""),
    ("if(en<1){c.save();const x=en*W*1.15;const g=c.createLinearGradient(x-120*u,0,x,0);g.addColorStop(0,'rgba(39,211,245,0)');g.addColorStop(1,`rgba(160,235,255,${.35*(1-en)})`);c.fillStyle=g;c.fillRect(x-120*u,0,120*u,H);c.restore()}", ""),
    # kinetic type: no per-word canvas blur (very expensive), highlights in Cyber, big numbers white / yellow, never gradient text
    ("if(c.filter!==undefined&&p<1)c.filter=`blur(${(1-e)*5}px)`;", ""),
    ("function grad(c,x0,x1,stops){const g=c.createLinearGradient(x0,0,x1,0);(stops||['#fff','#9fd3ff','#2ee6b6']).forEach((s,i,a)=>g.addColorStop(i/(a.length-1),s));return g}",
     "function grad(c,x0,x1,stops){return stops&&/^#ff[c-e9]/i.test(stops[0])?'#FFCE00':'#0086FF'}"),
    ("c.fillStyle=fill==='grad'?grad(c,x0,x0+w):fill==='amber'?grad(c,x0,x0+w,['#ffd76a','#ff9e3d']):fill;", "c.fillStyle=fill==='grad'?'#FFFFFF':fill==='amber'?'#FFCE00':fill;"),
    # unify: ten separate fabrics are wire (white), the one unified fabric is the blue hero; only animate while on screen
    ("const fabrics=[['Non-coherent','#7cc4ff'],['Coherent CPU','#2ee6b6'],['Multi-socket coherent','#2ee6c5'],['IO-coherent + cache','#27d3f5'],['Custom protocol','#9b7dff'],['AI multicast','#b49bff'],['Memory / HBM','#ffc531'],['PCIe / CXL I/O','#ff9e5e'],['Peripheral','#97a7c8'],['Die-to-die','#ff5d7a']];",
     "const fabrics=[['Non-coherent','#d6d6d7'],['Coherent CPU','#d6d6d7'],['Multi-socket coherent','#d6d6d7'],['IO-coherent + cache','#d6d6d7'],['Custom protocol','#d6d6d7'],['AI multicast','#d6d6d7'],['Memory / HBM','#d6d6d7'],['PCIe / CXL I/O','#d6d6d7'],['Peripheral','#d6d6d7'],['Die-to-die','#d6d6d7']];"),
    ("el('stop',{offset:1,'stop-color':'#2ee6b6'},lg);", "el('stop',{offset:1,'stop-color':'#2f8cff'},lg);"),
    ("const upk=[...Array(14)].map((_,i)=>el('circle',{r:4.5,fill:fabrics[i%10][1],opacity:0},meshG));", "const upk=[...Array(14)].map((_,i)=>el('rect',{width:6,height:6,x:-3,y:-3,fill:'#FFFFFF',opacity:0},meshG));"),
    ("function frame(n){if(!svg.isConnected)return;const t=Math.max(0,(n-t0)/1000);", "function frame(n){if(!svg.isConnected)return;if(!svg.__v||document.hidden){if(!RM)requestAnimationFrame(frame);return}const t=Math.max(0,(n-t0)/1000);"),
    ("if(!RM)requestAnimationFrame(frame)}\n  requestAnimationFrame(frame)});", "if(!RM)requestAnimationFrame(frame)}\n  new IntersectionObserver(e=>{svg.__v=e[0].isIntersecting}).observe(svg);requestAnimationFrame(frame)});"),
    # radar: the pulse ring only runs on screen; no drop-shadow glow on the polygon
    ("function anim(n){if(!svg.isConnected)return;", "function anim(n){if(!svg.isConnected)return;if(!svg.__v||document.hidden){requestAnimationFrame(anim);return}"),
    ("draw();\n  onIn(w,()=>{if(started)return;", "draw();new IntersectionObserver(e=>{svg.__v=e[0].isIntersecting}).observe(svg);\n  onIn(w,()=>{if(started)return;"),
    (",style:'filter:drop-shadow(0 0 12px rgba(47,140,255,.55))'", ""),
    # hero canvas + NeuraScale: idle while the tab is hidden
    ("function frame(n){if(!cv.isConnected)return;if(vis){", "function frame(n){if(!cv.isConnected)return;if(vis&&!document.hidden){"),
    ("function frame(now){if(!cv.isConnected)return;requestAnimationFrame(frame);if(!vis)return;", "function frame(now){if(!cv.isConnected)return;requestAnimationFrame(frame);if(!vis||document.hidden)return;"),
    # scrollspy: one read per frame, not per scroll event
    ("addEventListener('scroll',spy,{passive:true});spy()});", "let sq=0;addEventListener('scroll',()=>{if(!sq){sq=1;requestAnimationFrame(()=>{sq=0;spy()})}},{passive:true});spy()});"),
    # hero mesh + NeuraScale packets: Cyber and white data, no teal / yellow confetti
    # paths explorer: one-colour web (Cyber), not a blue-to-teal gradient
    ("g.addColorStop(1,`rgba(46,230,182,${al})`);", "g.addColorStop(1,`rgba(47,140,255,${al})`);"),
]
JS_REGEX = [
    (r'shadowBlur\s*=\s*[^;,)}]+', 'shadowBlur=0'),               # no canvas glows anywhere (also the costliest canvas op)
    (r"rgba\(255,158,94,", "rgba(255,255,255,"),                    # chip outlines and glows in films / NeuraScale
]


def fx_scope(js):
    """Hero canvases: teal and yellow confetti -> white and Cyber (data colours only)."""
    a = js.index('/* ---------- hero fx canvases'); b = js.index('/* ---------- sticky in-page')
    part = js[a:b]
    for o, n in (('rgba(46,230,182,', 'rgba(255,255,255,'), ('rgba(255,197,49,', 'rgba(0,134,255,'), ('rgba(39,211,245,', 'rgba(0,134,255,'),
                 ('rgba(200,255,240,', 'rgba(255,255,255,'), ("'#ffc531'", "'#0086FF'"), ("'#2ee6b6'", "'#ffffff'"), ("'#27d3f5'", "'#2f8cff'")):
        part = part.replace(o, n)
    return js[:a] + part + js[b:]


def patch_js(js):
    js = fx_scope(js)
    for old, new in JS_PATCHES:
        n = js.count(old)
        if n != 1:
            raise SystemExit('JS patch matched %d times: %s' % (n, old[:80]))
        js = js.replace(old, new)
    for pat, rep in JS_REGEX:
        js = re.sub(pat, rep, js)
    return js


# ---------- CSS / HTML: one edge system (radii 4 / 8 / 14) ----------
def radius(v):
    v = int(v)
    if v >= 90: return 4          # pills -> tags / buttons
    if v >= 16: return 14         # macro containers, media
    if v >= 9: return 8           # cards, capsules
    if v >= 5: return 4
    return v


def radii(text):
    text = re.sub(r'border-radius:(\d+)px(?![\d ]*\d+px)', lambda m: 'border-radius:%dpx' % radius(m.group(1)), text)
    return text.replace('border-radius:8px 8px 2px 2px', 'border-radius:2px 2px 0 0')


def style_attr(m):
    st = m.group(1)
    if 'background-clip:text' in st:                                  # gradient text -> plain (white / two-tone by CSS)
        st = re.sub(r'background:linear-gradient\([^;"]*\);?|-webkit-background-clip:text;?|background-clip:text;?|color:transparent;?', '', st)
    if 'linear-gradient' in st:
        flat = 'rgba(18,19,24,.6)' if re.search(r'padding|display:grid|display:flex', st) else 'var(--cyber)'
        st = re.sub(r'background:linear-gradient\((?:[^()]|\([^()]*\))*\)', 'background:' + flat, st)
    # tinted capsule fills (violet / blue / mint at low alpha) -> the neutral die capsule
    st = re.sub(r'background:rgba\((\d+),(\d+),(\d+),(0?\.\d+)\)', lambda q: 'background:rgba(255,255,255,.03)' if float(q.group(4)) < .2 and max(map(int, q.groups()[:3])) - min(map(int, q.groups()[:3])) > 40 else q.group(0), st)
    st = re.sub(r'border(-top|-left)?:(\d)px solid rgba\((\d+),(\d+),(\d+),(0?\.\d+)\)', lambda q: 'border%s:1px solid rgba(255,255,255,.15)' % (q.group(1) or ''), st)
    return 'style="%s"' % radii(st)


def mono_blue(text):
    """Software diagrams (2D): every saturated colour becomes Cyber (alpha kept); neutrals stay. One blue, no confetti."""
    def sat(r, g, b):
        return max(r, g, b) - min(r, g, b) > 60
    text = re.sub(r'#([0-9a-fA-F]{6})\b', lambda m: '#0086FF' if sat(*(int(m.group(1)[i:i + 2], 16) for i in (0, 2, 4))) else m.group(0), text)
    return re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),', lambda m: 'rgba(0,134,255,' if sat(*map(int, m.groups())) else m.group(0), text)


def emblems(html):
    """Hardware diagrams -> Iso Line redraws (v5_art); software diagrams stay 2D but lose the tinted card, glow and dot field."""
    def one(m):
        body = m.group(0)
        lab = re.search(r'<text[^>]*>([^<]+)</text>', body)
        key = lab.group(1) if lab else ''
        if key in v5_art.HARDWARE:
            return v5_art.HARDWARE[key]()
        body = re.sub(r'<defs>\s*<radialGradient.*?</defs>', '', body, flags=re.S)
        body = re.sub(r'<rect width="400" height="300" rx="18" fill="[^"]+"/>', '', body)
        body = re.sub(r'<circle cx="[\d.]+" cy="[\d.]+" r="1" fill="[^"]+"/>', '', body)
        body = re.sub(r'(<text x="20" y="28")[^>]*>', r'\1 class="v5-lab">', body, count=1)
        body = body.replace('<svg class="emblem"', '<svg class="emblem v5-2d"', 1)
        body = mono_blue(body)
        return body
    return re.sub(r'<svg class="emblem"[^>]*>.*?</svg>', one, html, flags=re.S)


def raster_art(html):
    """Proposal raster diagrams -> inline Iso Line figures (alt text becomes the aria-label)."""
    def one(m):
        tag, src = m.group(0), m.group(1)
        fn = v5_art.RASTER.get(src)
        if not fn:
            return tag
        alt = re.search(r'alt="([^"]*)"', tag)
        svg = fn()
        if alt and alt.group(1):
            svg = re.sub(r'aria-label="[^"]*"', 'aria-label="%s"' % alt.group(1), svg, count=1)
        return '<div class="v5-fig">' + svg + '</div>'
    return re.sub(r'<img[^>]*src="assets/img/([a-z_]+\.webp)"[^>]*>', one, html)


NSC = {'#b8c4ff': '#FFFFFF', '#3ceba0': '#0086FF', '#fb7185': '#A0A0A1', '#ffce00': '#6E6E6F', '#2e9bff': '#5A5A5B', '#9b7bf5': '#8A8A8B'}


def ns_charts(html):
    """NeuraScale charts: Baya series in Cyber and white, the alternatives in greys (one blue, no rainbow legend)."""
    def one(m):
        t = m.group(0)
        for o, n in NSC.items():
            t = re.sub(re.escape(o), n, t, flags=re.I)
        return t
    return re.sub(r'<svg class="nsc".*?</svg>|<div class="nsleg">.*?</div>', one, html, flags=re.S)


def covers(html):
    """Post covers (generated SVG): flat carbon/die ground, no radial glow, one blue (the WP build swaps most for real art)."""
    def one(m):
        t = m.group(0)
        t = re.sub(r'<rect width="400" height="200" fill="url\(#cv\w+r\)"/>', '', t)
        t = re.sub(r'(<linearGradient id="cv\w+"[^>]*>)<stop offset="0" stop-color="[^"]+"/><stop offset="1" stop-color="[^"]+"/>',
                   r'\1<stop offset="0" stop-color="#16171C"/><stop offset="1" stop-color="#0E0F12"/>', t)
        return mono_blue(t)
    return re.sub(r'<svg class="cover".*?</svg>', one, html, flags=re.S)


def html_language(html):
    html = covers(html)
    html = ns_charts(html)
    html = emblems(html)
    html = raster_art(html)
    html = re.sub(r'style="([^"]*)"', style_attr, html)
    html = html.replace('<div class="gridbg"></div>', '')        # decorative masked grid; the floorplan replaces it
    # content stays visible without JS: the reveal state only applies once this flag is set (inside the nav part, so WP keeps it)
    html = html.replace('<header class="nav">', '<header class="nav"><script>document.documentElement.classList.add(\'js\')</script>', 1)
    return html


# ---------- home r2: hand-built <main> (home/main.html) + home.css / home.js / home/img ----------
HOME = os.path.join(HERE, 'home')


def home(html):
    """Put home/main.html in place of the index <main>. Its {{tokens}} are filled from the processed proposal index,
    so the proposal's own SVGs (Iso Line emblems, icons, post covers, the gap chart) are reused as built above."""
    a, b = html.index('<main>'), html.index('</main>')
    old = html[a:b]
    frag = {'gap': re.search(r'<svg class="gap-chart".*?</svg>', old, re.S).group(0),
            'arrow': re.search(r'btn-primary">[^<]*(<svg.*?</svg>)', old, re.S).group(1).replace('<svg ', '<svg aria-hidden="true" ', 1),
            'emblem:ns': re.search(r'<div class="emblem-card">(.*?)</div>', old, re.S).group(1)}
    for m in re.finditer(r'<a href="products\.html#([a-z0-9-]+)" class="card prod[^>]*>\s*<div class="emblem-mini">(.*?)</div>', old, re.S):
        frag['emblem:' + m.group(1)] = m.group(2)
    for i, s in enumerate(re.findall(r'<div class="ico"[^>]*>(.*?)</div>', old, re.S)):
        frag['ico:%d' % i] = s.strip()
    for i, s in enumerate(re.findall(r'<div class="cv">\s*(<svg class="cover".*?</svg>)', old, re.S)):
        frag['cover:%d' % i] = s
    for i, s in enumerate(re.findall(r'<div class="tr">(.*?)</div>', old, re.S)):
        frag['award:%d' % i] = s.strip()
    tpl = re.sub(r'<!--.*?-->\s*', '', open(os.path.join(HOME, 'main.html')).read(), flags=re.S)
    ids = [0]

    def fill(m):
        k = m.group(1)
        if k not in frag:
            raise SystemExit('home/main.html: no fragment for {{%s}}' % k)
        s = frag[k]
        if k == 'emblem:ns':                       # same drawing as the NeuraScale tab: keep ids unique
            ids[0] += 1
            s = re.sub(r'\b(id="|url\(#|href="#)([\w-]+)', lambda q: q.group(1) + q.group(2) + '-b', s)
        return s
    out = re.sub(r'\{\{([a-z0-9:-]+)\}\}', fill, tpl)
    return html[:a] + '<main>' + out + html[b:]


def header(html):
    """Header r3 (user, 17 Dec): floorplan cells (logo | menu | CTA) with hairlines between them; Contact us leaves the menu and
    becomes its own CTA cell (a mobile-only copy stays in the menu sheet). Styles: header.css."""
    cta = '<li><a href="contact.html" class="btn btn-primary">Contact us</a></li>'
    assert html.count(cta) == 1, 'header: CTA markup changed in src'
    html = html.replace(cta, '<li class="nav-m-cta"><a href="contact.html" class="btn btn-primary">Contact us</a></li>')
    html = re.sub(r'(<header class="nav">(?:<script>.*?</script>)?<div class="wrap)">\s*(<a href="index.html" class="logo"[^>]*>.*?</a>)\s*(<ul class="menu">.*?</ul>)\s*(<button class="burger".*?</button>)\s*</div></header>',
                  lambda m: (m.group(1) + ' nav-frame"><div class="nav-cell nav-logo">' + m.group(2) + '</div>'
                             '<nav class="nav-cell nav-menu" aria-label="Main">' + m.group(3) + m.group(4) + '</nav>'
                             '<a class="nav-cell nav-cta" href="contact.html">Contact us<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>'
                             '</div></header>'), html, count=1, flags=re.S)
    assert 'nav-frame' in html, 'header: nav markup changed in src'
    return html


# ---------- technology: the 4.0 Benefits radar (site theme assets/js/radar, redesigned 25 Nov) replaces the proposal's radar ----------
RADAR = os.path.join(HERE, '..', 'site', 'wp-content', 'themes', 'baya-systems', 'assets', 'js', 'radar')
PAGES_CSS = os.path.join(HERE, '..', 'site', 'wp-content', 'themes', 'baya-systems', 'assets', 'css', 'baya-pages.css')
RADAR_TOKENS = (':root{--font-body:var(--b);--font-mono:var(--m);--font-display:var(--h);--fs-caption:.8125rem;--lh-caption:1.4;--ls-caption:.06em;--fw-caption:700;'
                '--fs-small:.875rem;--lh-small:1.5;--fs-meta:.8125rem;--fw-meta:400;--fs-kpi:clamp(1.75rem,3vw,3rem);--fw-kpi:500;--lh-kpi:1;--ls-kpi:-.02em;'
                '--radius-sm:4px;--space-2:.5rem;--space-3:.75rem;--line-dark:var(--line);--line-light:rgba(10,10,11,.14);--carbon:#0A0A0B}\n')


def radar_css():
    """The 4.0 radar block from baya-pages.css, unscoped from Elementor; dark (v5 sections are carbon), framed by one hairline."""
    c = open(PAGES_CSS).read()
    a = c.index('   Benefits radar (Technology'); a = c.rindex('/* ====', 0, a); b = c.index('/* ---------- Fix round 1 (26 Nov): sticky', a)
    c = c[a:b].replace('.elementor .b-section .b-container > .c-radar', '.c-radar').replace('.elementor .b-container > .c-radar', '.c-radar')
    return (RADAR_TOKENS + c + '.c-radar{margin:0;border:1px solid var(--rk-line);background:var(--rk-bg)}\n'
            '#benefits .bnf-head{margin-bottom:0;padding:var(--in);border:1px solid var(--line);border-bottom:0}\n')


RADAR_V5 = os.path.join(HERE, 'radar')   # change 15: v5 copy of baya-radar.js with the v3 corner "isolate" interaction


def radar_js():
    # change 15: baya-radar.js comes from the v5 copy (radar/); data.js and portfolio.js stay the 4.0 theme's
    return '\n'.join(open(os.path.join(RADAR_V5 if f == 'baya-radar.js' else RADAR, f)).read() for f in ('baya-radar.js', 'data.js', 'portfolio.js')) + \
        "\ndocument.querySelectorAll('.c-radar').forEach(function(el){window.BayaPortfolio&&BayaPortfolio.mount(el)});\n"


def radar(html):
    """Swap the proposal radar card ([data-bnf]) for the 4.0 radar; keep the section copy, the card title and the five stat cards."""
    a = html.index('<div class="card bnf mt-s rv" data-bnf>'); b = html.index('<div class="card mt-s rv tablewrap">', a)
    old = html[a:b]
    head = re.search(r'<div class="bnf-head"><div>(.*?)</div>', old, re.S).group(1)
    stats = re.search(r'<div class="bnf-stats">.*?</div></div>\s*(?=</div>\s*$)', old.rstrip(), re.S)
    stats = stats.group(0) if stats else ''
    fb = open(os.path.join(RADAR, 'fallback.html')).read()
    new = (f'<div class="mt-s rv"><div class="bnf-head"><div>{head}</div></div><div class="c-radar">{fb}</div></div>\n'
           + (f'  <div class="card bnf mt-s rv">{stats}</div>\n' if stats else ''))
    return html[:a] + new + '  ' + html[b:]


def build_r3():
    """r3 (17 Dec): the branded build (palette, fonts, logo, header, home r2, hero r3, 4.0 radar). Retired 17 Dec by the user:
    start over from the zip. Kept for reference; backup in Backups/2026-12-17/v5-r3-backup/."""
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    shutil.copytree(os.path.join(SRC, 'assets', 'img'), os.path.join(DIST, 'assets', 'img'))
    os.makedirs(os.path.join(DIST, 'assets', 'fonts'))
    for f in os.listdir(THEME_FONTS):
        if f.startswith(('poppins', 'manrope', 'ibm-plex')):
            shutil.copy(os.path.join(THEME_FONTS, f), os.path.join(DIST, 'assets', 'fonts', f))
    os.makedirs(os.path.join(DIST, 'assets', 'css')); os.makedirs(os.path.join(DIST, 'assets', 'js'))
    shutil.copy(LOGO, os.path.join(DIST, 'assets', 'img', 'baya-logo-white.svg'))
    for f in RECOLOUR_IMG:
        recolour_img(os.path.join(DIST, 'assets', 'img', f))
    for f in os.listdir(os.path.join(DIST, 'assets', 'img')):
        if f.startswith('ic-') and f.endswith('.webp'):
            recolour_icon(os.path.join(DIST, 'assets', 'img', f))

    css = open(os.path.join(SRC, 'assets', 'css', 'site.css')).read()
    css = FONT_CSS + radii(recolour(fonts(css)))
    open(os.path.join(DIST, 'assets', 'css', 'site.css'), 'w').write(css)
    v5css = (open(os.path.join(HERE, 'baya-v5.css')).read() + '\n' + open(os.path.join(HOME, 'home.css')).read()
             + '\n' + open(os.path.join(HERE, 'header.css')).read() + '\n' + radar_css())
    open(os.path.join(DIST, 'assets', 'css', 'baya-v5.css'), 'w').write(v5css)
    shutil.copytree(os.path.join(HOME, 'img'), os.path.join(DIST, 'assets', 'img'), dirs_exist_ok=True)

    js = open(os.path.join(SRC, 'assets', 'js', 'site.js')).read()
    js = protect_data(fonts(patch_js(js)), recolour).replace('assets/img/logo.webp', 'assets/img/baya-logo-white.svg')
    shutil.copy(LENIS, os.path.join(DIST, 'assets', 'js', 'lenis.min.js'))
    if os.path.exists(os.path.join(HERE, 'baya-v5.js')):
        js += '\n' + open(os.path.join(HERE, 'baya-v5.js')).read()
    js += '\n' + open(os.path.join(HOME, 'home.js')).read() + '\n' + radar_js()
    open(os.path.join(DIST, 'assets', 'js', 'site.js'), 'w').write(js)

    for p in PAGES:
        html = open(os.path.join(SRC, p + '.html')).read()
        html = protect_data(fonts(html_language(html)), recolour)
        html = html.replace('assets/img/logo_full.webp', 'assets/img/baya-logo-white.svg').replace('assets/img/logo.webp', 'assets/img/baya-logo-white.svg')
        html = html.replace('<link rel="stylesheet" href="assets/css/site.css">',
                            '<link rel="stylesheet" href="assets/css/site.css"><link rel="stylesheet" href="assets/css/baya-v5.css">')
        html = header(html)
        if p == 'index':
            html = home(html)
        if p == 'technology':
            html = radar(html)
        open(os.path.join(DIST, p + '.html'), 'w').write(html)
    print('dist: %d pages' % len(PAGES))


# ---------- baseline (17 Dec, user: "revert back to the zip folder one as baseline"): the zip exactly ----------
CHANGES_CSS = os.path.join(HERE, 'changes.css')   # incremental changes on top of the zip go here (empty at baseline)
CHANGES_JS = os.path.join(HERE, 'changes.js')
TYPE_CSS = os.path.join(HERE, 'type.css')        # change 5 (18 Dec): fonts + hierarchy from Website/docs/Typography Rules.md
TYPE_FONTS = ['manrope-latin-500-normal.woff2', 'manrope-latin-600-normal.woff2', 'manrope-latin-700-normal.woff2',
              'poppins-latin-400-normal.woff2', 'poppins-latin-600-normal.woff2',
              'ibm-plex-mono-latin-400-normal.woff2', 'ibm-plex-mono-latin-500-normal.woff2']


NAV_TOKENS = """/* change 1 (17 Dec): v5 navigation (header r3) on the zip. Tokens it needs, scoped to the header so the zip's page keeps its own. */
@font-face{font-family:Manrope;font-weight:500;font-display:swap;src:url(../fonts/manrope-latin-500-normal.woff2) format('woff2')}
@font-face{font-family:Manrope;font-weight:600;font-display:swap;src:url(../fonts/manrope-latin-600-normal.woff2) format('woff2')}
@font-face{font-family:Manrope;font-weight:700;font-display:swap;src:url(../fonts/manrope-latin-700-normal.woff2) format('woff2')}
/* frame: the logo and the CTA's outer edge line up with the zip's content edge (.wrap: max 1240, padding 28 / 20 under 600) */
.nav{--b:Manrope,system-ui,sans-serif;--line:rgba(255,255,255,.15);--r4:4px;--fw:min(100%,1280px);--in:28px}
@media (max-width:600px){.nav{--in:20px}}
@media (min-width:1240px){.nav{--in:calc((100vw - 1240px) / 2 + 28px)}}
@media (min-width:1280px){.nav{--in:48px}}
"""


def real_covers(html):
    """change 3 (17 Dec): post cards carry the post's own graphic (post-art/, from each live post's og:image; map in
    post-art/covers.json) instead of the zip's generated cover. Cards with no graphic of ours keep the zip cover."""
    import json
    from PIL import Image
    cov = json.load(open(os.path.join(HERE, 'post-art', 'covers.json')))

    def rep(m):
        f = cov.get(m.group(2))
        if not f:
            return m.group(0)
        w, h = Image.open(os.path.join(HERE, 'post-art', f)).size
        return m.group(1) + (f'<img class="cover" src="assets/img/posts/{f}" alt="" width="{w}" height="{h}" loading="lazy" decoding="async" '
                             'style="width:100%;height:100%;object-fit:cover">')
    return re.sub(r'(<a [^>]*?href="([^"]+)"[^>]*>\s*<div class="cv">)<svg class="cover".*?</svg>', rep, html, flags=re.S)


# change 4 (17 Dec, user): the footer's Recognition row shows the real award logos, not text chips. Tiles in awards/ (128 px webp,
# cropped/flattened from: Graphics/Elektra Awards 2026 - LinkedIn Carousel/Winner Assets/Exports/...-logo-landscape.png (left square)
# and site uploads 2026/11 live-epdtlogo-award, live-frost-and-sullivan-baya-awards, live-silicon-100-baya-awards, live-anab-award).
# The zip's chip text stays as the visible caption; the logo carries it as alt text. Styles: changes.css (.recog).
# The zip's chip text (used only to find the zip's markup; never changed).
ZIP_CHIPS = ['Elektra Start-up of the Year 2026', 'EPDT Product of the Year 2025', 'Frost &amp; Sullivan Innovation 2025',
             'EE Times Silicon 100', 'ISO 9001:2015']
# (tile, caption, full official name for alt/title)
# change 7 (18 Dec, user, audit E1/E2):
#  - Frost & Sullivan: the zip's "Innovation 2025" is not the award's name. Official name, from Frost & Sullivan's own press release
#    (frost.com/news/press-releases/baya-systems-receives-frost-sullivans-2025-global-semiconductor-ip-interconnect-solutions-
#    technology-innovation-leadership-recognition-...; linked from the live /awards/ page, Website/content/live/awards.md) and Baya's
#    press boilerplate ("Frost & Sullivan's 2025 Technology Innovation Leader award in semiconductor IP interconnect"). The logo's
#    "Best Practices Award" is Frost & Sullivan's programme name for these recognitions.
#  - added SBT (Justin Kinsey's "Top 13 AI/ML Startups to Bet On" 2026, live /awards/) and Andes Technology's 2025 Partner of the
#    Year (live /awards/ + press release baya-systems-2025-andes-partner-award). Tiles: sbt = site uploads live-sbt-baya-awards.webp
#    without its pale frame; andes = the official Andes logo (uploads logo-andes.svg) on white (the live tile is a trophy photo).
AWARDS = [('elektra-awards-2026-start-up-of-the-year.webp', 'Elektra Start-up of the Year 2026', 'Elektra Awards 2026: Start-up of the Year'),
          ('epdt-product-of-the-year-2025.webp', 'EPDT Product of the Year 2025', 'EPDT Product of the Year 2025'),
          ('frost-sullivan-best-practices-award-2025.webp', 'Frost &amp; Sullivan 2025 Technology Innovation Leadership',
           'Frost &amp; Sullivan 2025 Global Semiconductor IP Interconnect Solutions Technology Innovation Leadership Recognition'),
          ('ee-times-silicon-100.webp', 'EE Times Silicon 100', 'EE Times Silicon 100'),
          ('andes-partner-of-the-year-2025.webp', 'Andes Partner of the Year 2025', 'Andes Technology 2025 Partner of the Year'),
          ('sbt-top-13-ai-ml-startups-2026.webp', 'SBT Top 13 AI/ML Startups 2026', 'SBT, Justin Kinsey&#8217;s Top 13 AI/ML Startups to Bet On 2026'),
          ('iso-9001-2015-certified-tuv-rheinland.webp', 'ISO 9001:2015', 'ISO 9001:2015 certified (TÜV Rheinland)')]


def recognition(html):
    old = ('<div class="recog"><span class="tag">Recognition</span>'
           + ''.join(f'<span class="chip">{n}</span>' for n in ZIP_CHIPS) + '</div>')
    assert html.count(old) == 1, 'recognition: footer chips changed in src'
    items = ''.join(f'<li class="recog-item"><img src="assets/img/{f}" alt="{full}" title="{full}" width="56" height="56" loading="lazy" decoding="async">'
                    f'<span aria-hidden="true">{n}</span></li>' for f, n, full in AWARDS)
    return html.replace(old, f'<div class="recog awards"><span class="tag" id="recog-h">Recognition</span><ul aria-labelledby="recog-h">{items}</ul></div>')


# ---------- change 6 (18 Dec, user): colours match the brand; change nothing else. Behind RECOLOR (top of file). ----------
# Only these zip colours move, in every form (hex, 3-digit hex, rgb(), rgba() with its alpha kept). Pale tints (#7cc4ff, #cfe0ff,
# #cfe6ff, #9fd3ff, #c9f6ff, #c8fff0, #bff5e6), line colours (rgba(126,166,255,..), rgb(160,190,255)), the navy grounds, amber
# #ffc531, violet #9b7dff / #9b7bf5 and everything else stay as the zip has them.
BRAND_MAP = {
    '2f8cff': '0086FF', '2e9bff': '0086FF', '6aa8ff': '0086FF',   # blues -> Cyber Blue (one blue)
    '27d3f5': '0086FF',                                           # the zip's main accent (cyan) -> Cyber Blue
    '2ee6b6': '09DEAB', '2ee6c5': '09DEAB', '3ceba0': '09DEAB',   # teals / greens -> Quantum Teal
    'ff5d7a': 'EE5023', 'fb7185': 'EE5023', 'ff8aa0': 'EE5023',   # pinks / rose -> Signal Orange
    'dd22dd': 'EE5023',                                           # #d2d (3-digit magenta), only as a whole colour; the zip has none
    'ff9e5e': 'EE5023',                                           # the zip's second (light) orange -> Signal Orange: one orange
}
BRAND_RGB = {tuple(int(k[i:i + 2], 16) for i in (0, 2, 4)): tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in BRAND_MAP.items()}


def brand_colours(text):
    def h(m):
        v = m.group(1).lower()
        full = ''.join(c * 2 for c in v) if len(v) == 3 else v
        return '#' + BRAND_MAP[full] if full in BRAND_MAP else m.group(0)
    # same guard as recolour(): a hex inside a longer hex, a word or an id like "#d2d-ip" never matches
    text = re.sub(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F\w-])', h, text)

    def rgb(m):
        k = (int(m.group(2)), int(m.group(3)), int(m.group(4)))
        if k not in BRAND_RGB:
            return m.group(0)
        return '%s(%d,%d,%d%s' % ((m.group(1),) + BRAND_RGB[k] + (m.group(5),))
    return re.sub(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(\s*[,)])', rgb, text)


# ---------- change 5 (18 Dec, user): type hierarchy, inline part (the class part is type.css) ----------
def _px(v):
    m = re.match(r'\s*([\d.]+)px\s*$', v or '')
    return float(m.group(1)) if m else None


def _drop(st, *props):
    for p in props:
        st = re.sub(r'(?:^|;)\s*' + p + r'\s*:[^;]*', '', st)
    return st.strip(';')


def type_inline(html):
    """The zip sets sizes inline on ~250 elements. Map each onto a sheet style by role (Typography Rules §3/§4):
    h1/h2/h4 -> the class rule (H1/H2/H4); h3 >= 22 px -> H3 (class t-h3), smaller h3 -> H4 card title;
    mono text: counters stay IBM Plex Mono (Mono meta 13), words/sentences become Manrope Caption 13;
    other text: < 15 px -> Label 14, 15-16.5 -> Body, 17-21 -> Lead; Poppins graphics >= 26 px (letter badges, avatars) untouched;
    a grey (--dim) paragraph moves to --muted (body contrast >= Ink 64)."""
    def one(m):
        tag, a, st, b, text = m.group(1), m.group(2), m.group(3), m.group(4), m.group(5)
        if 'font-' not in st and not (tag == 'p' and 'var(--dim)' in st):
            return m.group(0)
        size = re.search(r'font-size:([^;]+)', st)
        size = size.group(1) if size else None
        v = _px(size)
        cls = ''
        if tag in ('h1', 'h2', 'h4'):
            st = _drop(st, 'font-size')
        elif tag == 'h3':
            if v is None or v >= 22:
                cls = 't-h3'
            st = _drop(st, 'font-size')
        elif 'font-family:var(--m)' in st:
            if re.fullmatch(r'\s*[\d\s/.:]*\s*', text):         # counters ("01") and number-only labels pass the Mono test
                st = _drop(st, 'font-size', 'letter-spacing', 'text-transform') + ';font-size:13px;letter-spacing:.06em;text-transform:uppercase'
            else:                                                # words and sentences: Caption (Manrope 700, 13, uppercase)
                st = (_drop(st, 'font-family', 'font-size', 'font-weight', 'letter-spacing', 'text-transform')
                      + ';font-family:var(--b);font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase')
        elif 'font-family:var(--h)' in st:
            if 'chip' in a + b:                                  # careers chips: the .chip class rule (Caption)
                st = _drop(st, 'font-family', 'font-size')
            # else: Poppins graphics (letter badges, avatar initials, "Better together" panel title) stay as the zip
        elif size:
            if 'clamp(' in size:
                st = _drop(st, 'font-size')                      # p.lead with its own clamp -> the Lead rule
            elif v is not None and v < 15:
                st = _drop(st, 'font-size') + ';font-size:14px'  # Label 14
            elif v is not None and v < 17:
                st = _drop(st, 'font-size') + ';font-size:var(--fs-body)'
            elif v is not None and v < 22:
                st = _drop(st, 'font-size') + ';font-size:var(--fs-lede)'
        if tag == 'p':
            st = st.replace('color:var(--dim)', 'color:var(--muted)')
        st = st.strip(';')
        if cls:
            if 'class="' in a + b:
                a, b = a.replace('class="', 'class="%s ' % cls, 1), b.replace('class="', 'class="%s ' % cls, 1)
            else:
                a += ' class="%s"' % cls
        return '<%s%s%s%s>%s' % (tag, a, (' style="%s"' % st) if st else '', b, text)
    return re.sub(r'<(h[1-4]|p|span|div|b|small|li)\b([^>]*?) style="([^"]*)"([^>]*)>([^<]*)', one, html)


def kpi_words(html):
    """KPI slots that hold a word, not a measured value ("Minutes", "Millions", "Any") fail the Mono test: class kpi-w keeps the
    KPI size in Poppins (type.css). Codes and specs ("MOESI", "D2D", "RTL") and anything with a digit stay IBM Plex Mono."""
    def one(m):
        t = m.group(3)
        if not t.strip():                 # the zip writes "<32 ns" with a raw "<", so the text match is empty: a value, keep it
            return m.group(0)
        if re.search(r'\d', t) or re.fullmatch(r'[A-Z0-9/+-]+', t.strip()):
            return m.group(0)
        return m.group(1) + ' kpi-w' + m.group(2) + t
    return re.sub(r'(<[a-z]+ class="n)((?: [^"]*)?"[^>]*>)([^<]*)', one, html)


def footer_logo(html):
    """change 8 (18 Dec, user, audit E3): the footer carries our no-tagline white logo (the header's), not the zip's tagline lockup."""
    old = '<img src="assets/img/logo_full.webp" alt="Baya Systems — Accelerating Intelligent Compute">'
    assert html.count(old) == 1, 'footer logo markup changed in src'
    return html.replace(old, '<img class="foot-logo" src="assets/img/baya-logo-white.svg" alt="Baya Systems" width="150" height="40" loading="lazy" decoding="async">')


def dropdown_logos(html):
    """change 9 (18 Dec, user, audit E6): Products dropdown. The zip set WeaveIP 18 px and WeaverPro 15 px boxes; the two files have
    different padding, so the letters matched at neither. Same rule as the 17 Dec hero fix: at equal box heights WeaverPro's
    letters are 2.3% taller, so WeaverPro = 0.979 x WeaveIP. Both now read 18 px tall (x-heights 10.1 px each)."""
    a = 'alt="WeaveIP" style="height:18px"'; b = 'alt="WeaverPro" style="height:15px"'
    assert html.count(a) == 1 and html.count(b) == 1, 'dropdown logos changed in src'
    return html.replace(b, 'alt="WeaverPro" style="height:17.6px"')


def risk_labels(html):
    """change 10 (18 Dec, user, audit E5): Home "Risk" bars. Each value label sat in the bar's column above the bar, so the label
    pushed the bar down (bars drew shorter than their data) and the "~30% norm" line ran through "33%". The label now rides on top
    of its own bar (inside <i>, positioned above it): bars are their true data heights, the norm line stays where the data puts it
    (30 of 33 = 86%), and every label sits above its bar top, clear of the line."""
    if 'class="vbars"' not in html:
        return html
    return re.sub(r'<div class="vbar"><b([^>]*)>([^<]*)</b><i ([^>]*)></i></div>',
                  r'<div class="vbar"><i \3><b\1>\2</b></i></div>', html)


FAVICON = ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png']


def favicon(html):
    """change 11 (18 Dec, user): the zip's favicon was the WeaveIP product icon (ic-weave.webp). Now the Baya mark: favicon.svg (white mark
    from Brand Assets/Logos and Fonts/baya-mark-white.svg on a carbon #0A0A0B rounded square, legible on light and dark tabs), a 32 px
    PNG fallback and a 180 px apple-touch-icon (both rendered from the SVG). The theme prints the same three (inc/v5.php)."""
    old = '<link rel="icon" href="assets/img/ic-weave.webp">'
    assert html.count(old) == 1, 'favicon markup changed in src'
    return html.replace(old, '<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">'
                             '<link rel="icon" href="assets/img/favicon-32.png" sizes="32x32" type="image/png">'
                             '<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">')


# change 12 (18 Dec, user screenshot): animated diagram dots must ride ON their lines. Two zip emblems (Home, Products, Markets) drew
# a dot's motion path on different coordinates from the connector it travels along (measured by qa/dotpaths.py / qa/dotsync.mjs):
#  - CACHE-COHERENT FABRIC: the bus risers are drawn at x=120/280 (Home node centres), the cluster links at x=115/285 (cluster
#    centres); the yellow dot ran 285 -> 120 the whole way, so it rode 5 units (6 px at 1440) beside the riser and beside the left
#    cluster link. It now uses the drawn columns and switches column inside the Home node boxes (a node, not open space).
#  - SCALE-UP/OUT SWITCH: the white and yellow dots crossed the gap between the two switch blocks at y=110 / y=200, but the drawn
#    inter-switch links are at y=102 / y=202 (8 and 2 units off). They now step onto the link inside each switch block.
# Same durations and begins as the zip (timing kept); colours untouched here.
def split_head(html):
    """change 13 (18 Dec, user): 'The numbers behind the bottleneck' — heading left, lead + CTA right.
    The CTA reuses the zip's own ghost button and label (no new copy)."""
    old = ('<div class=""><div class="eyebrow rv">The numbers behind the bottleneck</div><h2 class="rv d1">Explore the problem<br><span class="grad">we solve.</span></h2>'
           '<p class="lead rv d2">Bandwidth, energy, scale, schedule and risk now all hinge on how data moves. Drag the slider to watch the paths multiply.</p></div>')
    if old not in html:
        return html
    new = ('<div class="split-head"><div class="sh-l"><div class="eyebrow rv">The numbers behind the bottleneck</div><h2 class="rv d1">Explore the problem<br><span class="grad">we solve.</span></h2></div>'
           '<div class="sh-r"><p class="lead rv d2">Bandwidth, energy, scale, schedule and risk now all hinge on how data moves. Drag the slider to watch the paths multiply.</p>'
           '<a class="btn btn-ghost rv d3" href="technology.html">Explore the technology</a></div></div>')
    return html.replace(old, new, 1)


DOT_PATHS = {
    'CACHE-COHERENT FABRIC': [('path="M285 222V212V180V148V133V100H120V118V148V180V212"', 'path="M285 222V133H280V100H120V133H115V212"')],
    'SCALE-UP/OUT SWITCH': [('path="M60 110H340"', 'path="M60 110H190V102H214V110H340"'),
                            ('path="M60 200H340"', 'path="M60 200H190V202H214V200H340"')],
}


def dot_paths(html):
    def one(m):
        svg = m.group(0)
        for key, reps in DOT_PATHS.items():
            if '>' + key + '<' in svg:
                if key == 'SCALE-UP/OUT SWITCH':
                    assert 'M194 102h16M194 202h16' in svg, 'switch links moved in src'
                for o, n in reps:
                    assert svg.count(o) == 1, 'dot path changed in src: ' + o
                    svg = svg.replace(o, n)
        return svg
    return re.sub(r'<svg class="emblem".*?</svg>', one, html, flags=re.S)


# ---------- change 16 (18 Dec, user: "partner ecosystems, use the actual logos") ----------
# The Partner ecosystem walls (Home, Company #partners) get each partner's official white logo (partners/, sources in
# partners/SOURCES.md). Optical sizing, not equal box height, so wide and compact marks read the same size:
# height = H0 * aspect^-0.35 (between equal height and equal area; equal area left thin wide wordmarks too small), capped at MAXW. Partners with no official dark-ground file keep the zip's version.
PARTNERS = os.path.join(HERE, 'partners')
PARTNER_LOGOS = {   # name in the zip wall -> (file, aspect w/h of the trimmed viewBox)
    'Arm': ('arm-logo-white.svg', 4332.3 / 1318.7), 'Intel': ('intel-logo-white.svg', 50.071 / 19.32),
    'Synopsys': ('synopsys-logo-white.svg', 325 / 70.1), 'Openchip': ('openchip-logo-white.svg', 1103.84 / 344.94),
    'Semidynamics': ('semidynamics-logo-white.svg', 252.252 / 53.16)}
PARTNER_H0, PARTNER_MAXW = 45, 130


def partner_logos(html):
    if 'Partner ecosystem</div>' not in html:
        return html
    a = html.index('Partner ecosystem</div>'); b = html.index('</section>', a)
    wall = html[a:b]
    for name, (f, ar) in PARTNER_LOGOS.items():
        h = min(PARTNER_H0 * ar ** -.35, PARTNER_MAXW / ar); w = h * ar
        img = (f'<img class="plogo" src="assets/img/{f}" alt="{name}" width="{round(w)}" height="{round(h)}" '
               f'style="height:{h:.1f}px;width:auto" loading="lazy" decoding="async">')
        new, n = re.subn(r'<img src="assets/img/lg-[a-z]+\.webp" alt="%s"[^>]*>|<span class="wm">%s</span>' % (name, name), img, wall, count=1)
        assert n == 1, 'partner_logos: %s not found in the wall' % name
        wall = new
    return html[:a] + wall + html[b:]


def build():
    """dist = the zip's 10 pages + assets, then the approved changes, in order:
      1 v5 navigation (header r3: header() markup + header.css, Baya logo, Manrope in the header only)
      2 the 4.0 Benefits radar on Technology (radar(), radar_css(), radar_js())
      3 the real post graphics on the post cards (real_covers())
      4 the award logos in the footer's Recognition row (recognition(), awards/)
      5 our fonts + type hierarchy + square eyebrow dot (type.css, type_inline(), kpi_words())    [18 Dec]
      6 brand colour match (brand_colours(), only while RECOLOR is True)                       [18 Dec]
      7-10 audit decisions: award names + SBT/Andes, footer logo, dropdown logos, risk labels    [18 Dec]
      11-13 favicon, diagram dots on their lines, split section head                             [18 Dec]
      14 footer type on the sheet (type.css)                                                     [18 Dec]
      15 radar corner "isolate" (v3 interaction) in the v5 radar copy radar/baya-radar.js         [18 Dec]
      16 partner logos (partner_logos(), partners/)                                              [18 Dec]
    plus changes.css / changes.js. Everything else is the zip byte for byte."""
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    shutil.copytree(os.path.join(SRC, 'assets'), os.path.join(DIST, 'assets'))
    for f in os.listdir(THEME_FONTS):
        if f in TYPE_FONTS:   # change 1 (Manrope) + change 5 (Poppins 400/600, IBM Plex Mono 400/500) from the 4.0 theme
            shutil.copy(os.path.join(THEME_FONTS, f), os.path.join(DIST, 'assets', 'fonts', f))
    shutil.copy(LOGO, os.path.join(DIST, 'assets', 'img', 'baya-logo-white.svg'))
    shutil.copytree(os.path.join(HERE, 'post-art'), os.path.join(DIST, 'assets', 'img', 'posts'), ignore=shutil.ignore_patterns('*.json'))
    for f in FAVICON:   # change 11
        shutil.copy(os.path.join(HERE, f), os.path.join(DIST, 'assets', 'img', f))
    for f, _ in PARTNER_LOGOS.values():   # change 16
        shutil.copy(os.path.join(PARTNERS, f), os.path.join(DIST, 'assets', 'img', f))
    for f, _, _ in AWARDS:   # change 4: award tiles (wp.py ships assets/img as is)
        shutil.copy(os.path.join(HERE, 'awards', f), os.path.join(DIST, 'assets', 'img', f))
    css = (NAV_TOKENS + open(os.path.join(HERE, 'header.css')).read() + '\n' + radar_css()
           + '\n/* change 1: logo on the content edge in the tight 981-1199 range too */\n@media (min-width:981px) and (max-width:1199px){.nav-logo{padding-left:var(--in)}}\n'
           + '\n/* change 2: the radar on the zip page colours and insets */\n.c-radar,#benefits .bnf-head{--in:28px}@media (max-width:600px){.c-radar,#benefits .bnf-head{--in:20px}}\n.c-radar{--rk-bg:var(--bg);--rk-chip:var(--panel);--rk-chip-on:var(--bg)}\n'
           + (open(CHANGES_CSS).read() if os.path.exists(CHANGES_CSS) else '')
           + '\n' + open(TYPE_CSS).read()
           + ('\n' + open(os.path.join(HERE, 'floorplan-problem.css')).read() if FLOORPLAN_PROBLEM else ''))   # change 17 (switch); change 5: our type + eyebrow dot (last, so it wins over the zip and the radar tokens)
    open(os.path.join(DIST, 'assets', 'css', 'baya-v5.css'), 'w').write(css)
    if RECOLOR:   # change 6: the zip's own site.css / site.js colours -> brand (only the BRAND_MAP colours)
        for rel in (('css', 'site.css'), ('js', 'site.js')):
            fp = os.path.join(DIST, 'assets', *rel)
            txt = open(fp).read()          # read first: open(fp, 'w') would truncate it
            open(fp, 'w').write(brand_colours(txt))
    with open(os.path.join(DIST, 'assets', 'js', 'site.js'), 'a') as f:
        f.write('\n' + radar_js() + ('\n' + open(CHANGES_JS).read() if os.path.exists(CHANGES_JS) else ''))
    for p in PAGES:
        html = open(os.path.join(SRC, p + '.html')).read()
        html = html.replace('<link rel="stylesheet" href="assets/css/site.css">',
                            '<link rel="stylesheet" href="assets/css/site.css"><link rel="stylesheet" href="assets/css/baya-v5.css">')
        html = header(html)
        html = re.sub(r'(<a href="index.html" class="logo"[^>]*>)<img src="assets/img/logo(?:_full)?\.webp" alt="([^"]*)"[^>]*>',
                      r'\1<img src="assets/img/baya-logo-white.svg" alt="\2" width="150" height="40">', html, count=1)
        if p == 'technology':
            html = radar(html)
        html = real_covers(html)
        html = recognition(html)
        html = footer_logo(html)          # change 8
        html = dropdown_logos(html)       # change 9
        html = risk_labels(html)          # change 10
        html = favicon(html)              # change 11
        html = dot_paths(html)            # change 12
        html = split_head(html)           # change 13
        if FLOORPLAN_PROBLEM:             # change 17 (switch)
            html = html.replace('<section id="problem" style="padding-top:40px">', '<section id="problem" class="fp" style="padding-top:40px">', 1)
        html = partner_logos(html)        # change 16
        html = type_inline(html)          # change 5 (inline sizes -> sheet styles)
        html = kpi_words(html)            # change 5 (word KPIs stay Poppins)
        if RECOLOR:
            html = protect_data(html, brand_colours)   # change 6 (never inside data: URIs)
        open(os.path.join(DIST, p + '.html'), 'w').write(html)
    print('dist: %d pages (zip + changes 1-16, RECOLOR=%s)' % (len(PAGES), RECOLOR))


if __name__ == '__main__':
    build_r3() if '--r3' in sys.argv else build()
