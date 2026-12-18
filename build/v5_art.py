#!/usr/bin/env python3
"""Baya v5: the proposal's hardware diagrams redrawn in our Iso Line language (brand element, 14 Dec) using the approved
home-next drawing kit (WordPress/setup/home_next_art.py, 16 Dec: 30 deg iso, hairline slabs, square-mark lattices on top faces,
ONE element in #0086FF, only data packets move on 6 s SMIL loops). The kit is imported, not copied, so a change there flows here.

Each function returns an inline <svg> that keeps the proposal graphic's meaning, its label and its micro-labels (as Plex Mono
annotations: a dot on the part, a 1px leader to the margin, the label above the line; no arrows, beaks or + marks).
Silicon follows the interconnect credibility rules: bare dies nearly touching, no part marks, wire bundles die to die.
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'setup'))
from home_next_art import Iso, BLUE, C30, S30, step_architect, step_generate, step_integrate, step_implement  # noqa: E402

WH = '#FFFFFF'


def _iso_pt(g, x, y, z=0):
    return ((x - y) * C30 * g.s, ((x + y) * S30 - z) * g.s)


def compose(g, label, aria, box=(20, 48, 360, 236), notes=(), W=400, H=300, title=True):
    """Place an Iso drawing in a W x H frame with a Plex Mono label and 2D annotations.
    notes: (x, y, z, text, side) in iso units; side 'l' or 'r' = which margin the leader runs to."""
    svg = g.svg(aria)
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
    inner = svg[svg.find('>') + 1:svg.rfind('</svg>')]
    bx, by, bw, bh = box
    k = min(bw / vb[2], bh / vb[3])
    ox, oy = bx + (bw - vb[2] * k) / 2, by + (bh - vb[3] * k) / 2
    out = [f'<svg class="emblem v5-iso" viewBox="0 0 {W} {H}" role="img" aria-label="{aria}">']
    if title:
        out.append(f'<text class="v5-lab" x="20" y="30">{label}</text>')
    out.append(f'<svg class="hn-iso hn-iso-dark" x="{ox:.1f}" y="{oy:.1f}" width="{vb[2] * k:.1f}" height="{vb[3] * k:.1f}" viewBox="{" ".join(f"{v:.0f}" for v in vb)}" overflow="visible">{inner}</svg>')
    for (x, y, z, text, side) in notes:
        px, py = _iso_pt(g, x, y, z)
        X, Y = ox + (px - vb[0]) * k, oy + (py - vb[1]) * k
        ly = round(Y) + .5
        if side == 'r':
            out.append(f'<circle class="v5-dot" cx="{X:.1f}" cy="{Y:.1f}" r="2"/><line class="v5-lead" x1="{X + 5:.1f}" y1="{ly}" x2="{W - 20}" y2="{ly}"/>'
                       f'<text class="v5-note" x="{W - 20}" y="{ly - 6:.1f}" text-anchor="end">{text}</text>')
        else:
            out.append(f'<circle class="v5-dot" cx="{X:.1f}" cy="{Y:.1f}" r="2"/><line class="v5-lead" x1="20" y1="{ly}" x2="{X - 5:.1f}" y2="{ly}"/>'
                       f'<text class="v5-note" x="20" y="{ly - 6:.1f}">{text}</text>')
    out.append('</svg>')
    return ''.join(out)


# ---------- WeaveIP hardware ----------
def calico(label='NON-COHERENT FABRIC'):
    """Non-coherent fabric: the blue NoC mesh on a bare die, IP blocks at the corners joined to it; packets cross the mesh."""
    g = Iso('dark', 17)
    g.slab(0, 0, 0, 13, 11, 0.6)
    z = 0.62
    xs, ys = g.grid(3.5, 2.5, z, 6, 6, 4, 3, BLUE, 1.6, routers=False, inset=0)
    ips = [(0.7, 0.7), (10.3, 0.7), (0.7, 8.3), (10.3, 8.3)]
    hook = [((2.7, 2.5), (xs[0], ys[0])), ((10.3, 2.5), (xs[-1], ys[0])), ((2.7, 8.5), (xs[0], ys[-1])), ((10.3, 8.5), (xs[-1], ys[-1]))]
    for a, b in hook:
        g.line((a[0], a[1], z), (b[0], a[1], z), BLUE, 1.6); g.line((b[0], a[1], z), (b[0], b[1], z), BLUE, 1.6)
    for xx in xs:
        for yy in ys: g.router(xx, yy, z, 0.22, WH)
    for x, y in sorted(ips, key=lambda q: q[0] + q[1]):
        g.slab(x, y, z, 2.0, 2.0, 0.7, marks=0.5)
    zz = z
    g.packet([(2.7, 2.5, zz), (xs[0], 2.5, zz), (xs[0], ys[1], zz), (xs[3], ys[1], zz), (xs[3], ys[2], zz), (10.3, 8.5, zz)], delay=0, fill=WH)
    g.packet([(10.3, 2.5, zz), (xs[3], 2.5, zz), (xs[3], ys[0], zz), (xs[1], ys[0], zz), (xs[1], ys[2], zz), (2.7, 8.5, zz)], delay=2.0, fill=WH)
    g.packet([(2.7, 8.5, zz), (xs[0], 8.5, zz), (xs[2], ys[2], zz), (xs[2], ys[0], zz), (10.3, 2.5, zz)], delay=4.0, fill=WH)
    notes = [(1.7, 0.7, z + 0.7, 'CPU', 'l'), (11.3, 0.7, z + 0.7, 'GPU', 'r'), (0.7, 9.3, z + 0.7, 'HBM', 'l'), (12.3, 9.3, z + 0.7, 'PCIE', 'r')]
    return compose(g, label, 'Non-coherent fabric: a NoC mesh joining CPU, GPU, HBM and PCIe', box=(30, 40, 340, 256), notes=notes)


def cashmere(label='CACHE-COHERENT FABRIC'):
    """Cache-coherent fabric: two L3 clusters of cores, two home nodes + SLC, memory + mem-side cache behind; the coherent
    links are blue; requests travel core -> home node -> memory."""
    g = Iso('dark', 16)
    g.slab(0, 0, 0, 14, 12, 0.5)
    z = 0.5
    # memory + mem-side cache at the back, home nodes in the middle, L3 clusters in front
    links = [((4.0, 2.6), (4.0, 4.6)), ((10.0, 2.6), (10.0, 4.6)), ((4.0, 6.4), (4.0, 7.6)), ((10.0, 6.4), (10.0, 7.6)), ((5.6, 5.5), (8.4, 5.5))]
    for a, b in links: g.line((a[0], a[1], z + .02), (b[0], b[1], z + .02), BLUE, 1.6)
    g.slab(1.0, 0.8, z, 12.0, 1.8, 0.9, marks=0.6)                       # memory + mem-side $
    for x in (2.4, 8.4): g.slab(x, 4.6, z, 3.2, 1.8, 0.6, blue=(x == 2.4))   # home node + SLC (one blue)
    for x0 in (0.8, 7.4):                                                 # L3 cluster, four cores each
        g.slab(x0, 7.6, z, 5.8, 3.8, 0.25)
        for i in range(4): g.slab(x0 + 0.4 + i * 1.35, 8.6, z + 0.25, 1.05, 2.2, 0.55, marks=0.35)
    for k, (cx, hx) in enumerate([(1.8, 4.0), (12.0, 10.0), (4.5, 4.0)]):
        g.packet([(cx, 9.0, z + .3), (hx, 7.6, z + .02), (hx, 5.5, z + .6), (hx, 2.6, z + .02)], delay=k * 2.0, fill=WH)
    notes = [(1.0, 1.7, z + 0.9, 'MEMORY + MEM-SIDE $', 'l'), (2.4, 6.4, z + 0.6, 'HOME NODE + SLC', 'l'), (0.8, 11.4, z + 0.25, 'L3', 'l')]
    return compose(g, label, 'Cache-coherent fabric: L3 clusters, home nodes with system-level cache, and memory', box=(24, 40, 352, 256), notes=notes)


def chiffon(label='CUSTOM-PROTOCOL AI FABRIC', foot='forks deferred to the last router', wide=False):
    """Custom-protocol AI multicast: one source, one blue tree; packets travel together and fork only at the last router."""
    g = Iso('dark', 16)
    g.slab(0, 0, 0, 15, 12, 0.5)
    z = 0.52
    dst_y = [1.0, 2.8, 5.0, 6.8, 9.0, 10.8]
    trunk = [(2.6, 5.6), (6.0, 5.6)]
    g.line((2.6, 5.9, z), (6.0, 5.9, z), BLUE, 1.6)
    g.line((6.0, 1.9, z), (6.0, 9.9, z), BLUE, 1.6)
    forks = [(1.9, (1.0, 2.8)), (5.9, (5.0, 6.8)), (9.9, (9.0, 10.8))]
    for fy, (a, b) in forks:
        g.line((6.0, fy, z), (9.4, fy, z), BLUE, 1.6)
        g.line((9.4, a, z), (9.4, b, z), BLUE, 1.6)
        for yy in (a, b): g.line((9.4, yy, z), (11.4, yy, z), BLUE, 1.6)
        g.router(9.4, fy, z, 0.24, WH)
    g.router(6.0, 5.9, z, 0.24, WH)
    g.slab(0.6, 5.0, z, 2.0, 1.8, 0.7, marks=0.5)
    for yy in dst_y: g.slab(11.4, yy - 0.6, z, 2.6, 1.2, 0.5, marks=0.4)
    for k, ((fy, (a, b))) in enumerate(forks):
        for yy in (a, b):
            g.packet([(2.6, 5.9, z), (6.0, 5.9, z), (6.0, fy, z), (9.4, fy, z), (9.4, yy, z), (11.4, yy, z)], delay=0, fill=WH, travel=(0.08, 0.8))
    notes = [(0.6, 5.9, z + 0.7, 'SRC', 'l'), (15.0, 12.0, 0, foot.upper(), 'r')]
    aria = 'Custom-protocol AI fabric: one source multicast to many, forks deferred to the last router'
    if wide:
        return compose(g, label, aria, box=(120, 16, 760, 300), notes=notes, W=1000, H=330, title=False)
    return compose(g, label, aria, box=(24, 40, 352, 248), notes=notes)


def neurascale(label='SCALE-UP/OUT SWITCH', big=False):
    """Scale-up/out switch: four bare switch chiplets nearly touching on one package, joined by blue die-to-die wire bundles;
    port lanes on the outer edges; packets cross the array port to port."""
    g = Iso('dark', 15)
    g.slab(0, 0, 0, 15, 15, 0.6, marks=0)
    z = 0.6
    pos = [(1.2, 1.2), (7.7, 1.2), (1.2, 7.7), (7.7, 7.7)]
    S = 6.1
    for (x, y) in pos:  # port lanes on the outer edges
        pass
    for i in range(6):
        yy = 1.9 + i * 0.95
        g.line((0.0, yy, z), (1.2, yy, z), g.t['dim']); g.line((13.8, yy, z), (15.0, yy, z), g.t['dim'])
        g.line((0.0, yy + 6.5, z), (1.2, yy + 6.5, z), g.t['dim']); g.line((13.8, yy + 6.5, z), (15.0, yy + 6.5, z), g.t['dim'])
    for (x, y) in sorted(pos, key=lambda q: q[0] + q[1]):
        g.slab(x, y, z, S - 0.2, S - 0.2, 0.5, marks=0.6)
    zt = z + 0.5
    for i in range(7):  # D2D wire bundles across the gaps (the hero), drawn over the die edges
        t = 2.4 + i * 0.6
        g.line((6.6, t, zt), (8.2, t, zt), BLUE, 1.2); g.line((6.6, t + 6.5, zt), (8.2, t + 6.5, zt), BLUE, 1.2)
        g.line((t, 6.6, zt), (t, 8.2, zt), BLUE, 1.2); g.line((t + 6.5, 6.6, zt), (t + 6.5, 8.2, zt), BLUE, 1.2)
    zz = z + 0.5
    for k, yy in enumerate([3.0, 10.2, 5.4]):
        g.packet([(0.0, yy, z), (1.2, yy, zz), (13.7, yy, zz), (15.0, yy, z)], delay=k * 2.0, fill=WH, travel=(0.06, 0.9))
    return compose(g, label, 'Scale-up and scale-out switch: four chiplets joined by die-to-die links', box=(24, 40, 352, 256) if not big else (20, 44, 360, 248), notes=())


def d2d(label='DIE-TO-DIE'):
    """Die-to-die: two bare dies nearly touching, UCIe interface blocks at the facing edges, one blue wire bundle carrying
    AXI, CHI and VPS traffic; packets cross the link both ways."""
    g = Iso('dark', 15)
    for x0 in (0, 8.4): g.slab(x0, 0, 0, 8, 9, 0.8, marks=0.7)
    g.slab(6.6, 2.5, 0.8, 1.2, 4, 0.25)
    g.slab(8.6, 2.5, 0.8, 1.2, 4, 0.25)
    for i in range(9):
        y = 2.8 + i * 0.42
        g.line((7.6, y, 1.07), (8.8, y, 1.07), BLUE, 1.2)
    for k, y in enumerate([3.2, 4.5, 5.8]):
        pts = [(2.0, y, 0.8), (7.2, y, 1.05), (9.2, y, 1.05), (14.4, y, 0.8)]
        g.packet(pts if k != 1 else pts[::-1], delay=k * 2.0, fill=WH, travel=(0.06, 0.9))
    notes = [(8.2, 2.5, 1.07, 'UCIE', 'r'), (0.0, 4.5, 0.8, 'AXI · CHI · VPS', 'l')]
    return compose(g, label, 'Die-to-die: AXI, CHI and VPS traffic over one UCIe link between two dies', box=(24, 44, 352, 248), notes=notes)


def hardened(label='HARDENED DELIVERY', steps=('SYNTH', 'FLOORPLAN', 'POWER', 'CLOCK', 'DFT', 'P&amp;R')):
    """Hardened delivery: the six hardening steps as plates stacked over one die; the top plate (the delivered, hardened
    fabric) is blue with its mesh; the others stay wire."""
    g = Iso('dark', 15)
    g.slab(0, 0, 0, 10, 10, 0.5)
    z = 0.5
    n = len(steps)
    tops = []
    for i in range(n):
        zz = z + 0.35 + i * 1.15
        top = (i == n - 1)
        g.slab(0.6, 0.6, zz, 8.8, 8.8, 0.15, blue=top, glass=not top, lines=None if top else g.t['dim'])
        tops.append(zz + 0.15)
    g.grid(0.6, 0.6, tops[-1], 8.8, 8.8, 4, 4, g.t['bline'], routers=True, rfill=WH, inset=1.4)
    notes = [(9.4, 0.6, tops[i], steps[i], 'r') for i in range(n)]
    return compose(g, label, 'Hardened delivery: synthesis, floorplan, power, clock, DFT and place-and-route, productized', box=(24, 40, 270, 256), notes=notes)


# ---------- technology / products raster diagrams ----------
def frame_only(g, aria, cls='v5-iso-fig'):
    svg = g.svg(aria)
    return svg.replace('class="hn-iso hn-iso-dark', f'class="hn-iso hn-iso-dark {cls}', 1)


def tiles_fig():
    """Physical: 'Defined once. Repeated anywhere.' A die of identical hardened tiles; the fabric runs in the channels (blue)."""
    g = Iso('dark', 16)
    g.slab(0, 0, 0, 22, 9, 0.6)
    z = 0.6
    cx = [3.6 + i * 3.6 for i in range(5)]
    for c in cx: g.line((c, 0.6, z + .02), (c, 8.4, z + .02), BLUE, 1.6)
    for c in (3.0, 6.0): g.line((0.6, c, z + .02), (21.4, c, z + .02), BLUE, 1.6)
    for c1 in cx:
        for c2 in (3.0, 6.0): g.router(c1, c2, z + .02, 0.2, WH)
    tl = [(0.6 + i * 3.6, 0.6 + j * 3.0) for i in range(6) for j in range(3)]
    for x, y in sorted(tl, key=lambda q: q[0] + q[1]): g.slab(x, y, z, 2.4, 1.8 if True else 2, 0.6, marks=0.6)
    zz = z + .02
    g.packet([(cx[0], 0.6, zz), (cx[0], 3.0, zz), (cx[3], 3.0, zz), (cx[3], 6.0, zz), (21.4, 6.0, zz)], delay=0, fill=WH)
    g.packet([(0.6, 6.0, zz), (cx[1], 6.0, zz), (cx[1], 3.0, zz), (cx[4], 3.0, zz), (cx[4], 8.4, zz)], delay=2.0, fill=WH)
    g.packet([(21.4, 3.0, zz), (cx[2], 3.0, zz), (cx[2], 8.4, zz)], delay=4.0, fill=WH)
    return frame_only(g, 'Identical hardened tiles repeated across a die, the fabric in the channels between them')


def scale_fig():
    """'System. Chiplet. Link.': the three scales on one line, left to right: an SoC die with its mesh, a chiplet package,
    and the die-to-die link (the blue bundle, the only hero)."""
    g = Iso('dark', 13)
    def at(dx):  # shift along the screen-horizontal iso direction (+x, -y)
        return dx, -dx
    ox, oy = at(0)
    g.slab(ox, oy, 0, 8, 8, 0.5)
    g.grid(ox + 0.6, oy + 0.6, 0.5, 6.8, 6.8, 4, 4, g.t['line'], routers=True, rfill=WH, inset=1.0)
    ox, oy = at(10.5)
    g.slab(ox, oy, 0, 9, 9, 0.4)
    for x, y in sorted([(0.5, 0.5), (4.7, 0.5), (0.5, 4.7), (4.7, 4.7)], key=lambda q: q[0] + q[1]):
        g.slab(ox + x, oy + y, 0.4, 3.8, 3.8, 0.4, marks=0.6)
    ox, oy = at(22)
    for x0 in (0, 4.6): g.slab(ox + x0, oy + 1.5, 0, 4.2, 6, 0.6, marks=0.6)
    for i in range(7):
        y = oy + 2.6 + i * 0.6
        g.line((ox + 3.9, y, 0.62), (ox + 4.9, y, 0.62), BLUE, 1.2)
    for k, y in enumerate([3.2, 5.0]):
        g.packet([(ox + 1.0, oy + y, 0.6), (ox + 7.8, oy + y, 0.6)], delay=k * 3.0, fill=WH, travel=(0.1, 0.85))
    return frame_only(g, 'Three scales: a system on one die, chiplets on one package, and the die-to-die link')


def multicast_fig():
    """Technology multicast: one source, a blue tree, forks deferred to the last router."""
    return chiffon(label='', wide=False).replace('<text class="v5-lab" x="20" y="30"></text>', '')


def stack_fig():
    """Products WeaveIP stack: delivered as layers: the hardened fabric (blue, mesh) over the RTL, verification and IP-XACT
    planes, all on one die."""
    g = Iso('dark', 16)
    g.slab(0, 0, 0, 12, 12, 0.6, marks=0.75)
    zs = [2.4, 4.2, 6.0]
    for i, zz in enumerate(zs):
        top = i == len(zs) - 1
        g.slab(0.8, 0.8, zz, 10.4, 10.4, 0.2, blue=top, glass=not top, lines=None if top else g.t['dim'])
    for (x, y) in [(0.8, 0.8), (11.2, 0.8), (0.8, 11.2)]:
        g.line((x, y, 0.6), (x, y, zs[-1]), g.t['dim'], dash='2 3')
    xs, ys = g.grid(0.8, 0.8, zs[-1] + 0.2, 10.4, 10.4, 5, 5, g.t['bline'], routers=True, rfill=WH, inset=1.2)
    for j in range(5):
        g.line((2.2, 2.4 + j * 1.8, zs[1] + 0.2), (2.2 + (7.6 if j % 2 == 0 else 5.0), 2.4 + j * 1.8, zs[1] + 0.2), g.t['line'])
    for j in range(6):
        for i in range(6):
            if (i * 3 + j) % 4 < 2: g.dot(1.8 + i * 1.7, 1.8 + j * 1.7, zs[0] + 0.2, 0.12, g.t['line'])
    zz = zs[-1] + 0.2
    for k, r in enumerate([[(xs[0], ys[1]), (xs[3], ys[1]), (xs[3], ys[4])], [(xs[4], ys[0]), (xs[4], ys[2]), (xs[1], ys[2]), (xs[1], ys[4])]]):
        g.packet([(a, b, zz) for a, b in r], delay=k * 3.0, fill=WH)
    return frame_only(g, 'WeaveIP delivered as layers: hardened fabric over the RTL, verification and integration views')


HARDWARE = {
    'NON-COHERENT FABRIC': calico,
    'CACHE-COHERENT FABRIC': cashmere,
    'CUSTOM-PROTOCOL AI FABRIC': chiffon,
    'SCALE-UP/OUT SWITCH': neurascale,
    'DIE-TO-DIE': d2d,
    'HARDENED DELIVERY': hardened,
}
RASTER = {'tiles.webp': tiles_fig, 'scale.webp': scale_fig, 'multicast.webp': multicast_fig, 'stack.webp': stack_fig}

if __name__ == '__main__':  # preview sheet: python3 v5_art.py -> qa/art-preview.html
    css = open(os.path.join(HERE, 'baya-v5.css')).read()
    cells = ''.join(f'<div class="c">{f()}</div>' for f in HARDWARE.values())
    cells += ''.join(f'<div class="c w">{f()}</div>' for f in RASTER.values())
    open(os.path.join(HERE, 'qa', 'art-preview.html'), 'w').write(
        f'<!doctype html><html><head><style>{css}\nbody{{background:#0A0A0B;display:grid;grid-template-columns:repeat(3,400px);gap:24px;padding:24px}}'
        f'.c{{border:1px dotted rgba(255,255,255,.2);border-radius:8px}} .c.w{{grid-column:span 3;width:1000px}} .c>svg{{display:block;width:100%;height:auto}}</style></head><body>{cells}</body></html>')
    print('ok')
