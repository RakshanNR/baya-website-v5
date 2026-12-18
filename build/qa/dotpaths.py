#!/usr/bin/env python3
"""Animated diagram dots (SMIL <animateMotion> in the emblem SVGs): every point of each dot's motion path must lie on a drawn stroke
(line / path / polyline / stroked rect edge) of the same SVG. Reports the max distance (viewBox units) per dot.
Usage: python3 qa/dotpaths.py [dist|src]"""
import re, sys, math, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', sys.argv[1] if len(sys.argv) > 1 else 'dist')
P = ['index', 'technology', 'products', 'markets', 'resources', 'news', 'company', 'careers', 'customer-support', 'contact']

def poly(d):
    """M/L/H/V/Z (absolute or relative) -> list of polylines; None if curves."""
    if re.search(r'[CcSsQqTtAa]', d): return None
    toks = re.findall(r'[MLHVZmlhvz]|-?[\d.]+(?:e-?\d+)?', d); out, cur, x, y, i, cmd = [], [], 0, 0, 0, None
    while i < len(toks):
        t = toks[i]
        if re.match(r'[A-Za-z]', t): cmd = t; i += 1
        if cmd in 'Zz': (cur and cur.append(cur[0])); continue
        if cmd in 'Mm':
            nx, ny = float(toks[i]), float(toks[i+1]); i += 2
            x, y = (x+nx, y+ny) if cmd == 'm' else (nx, ny)
            if len(cur) > 1: out.append(cur)
            cur = [(x, y)]; cmd = 'l' if cmd == 'm' else 'L'; continue
        if cmd in 'Ll': nx, ny = float(toks[i]), float(toks[i+1]); i += 2; x, y = (x+nx, y+ny) if cmd == 'l' else (nx, ny)
        elif cmd in 'Hh': n = float(toks[i]); i += 1; x = x+n if cmd == 'h' else n
        elif cmd in 'Vv': n = float(toks[i]); i += 1; y = y+n if cmd == 'v' else n
        cur.append((x, y))
    if len(cur) > 1: out.append(cur)
    return out

def segs_of(svg):
    S = []
    body = re.sub(r'<animateMotion[^>]*>', '', svg)
    for m in re.finditer(r'<line\b([^>]*)>', body):
        a = dict(re.findall(r'(x1|y1|x2|y2)="([-\d.]+)"', m.group(1)))
        if len(a) == 4: S.append(((float(a['x1']), float(a['y1'])), (float(a['x2']), float(a['y2']))))
    for m in re.finditer(r'<path\b([^>]*)>', body):
        if 'stroke=' not in m.group(1) and 'stroke:' not in m.group(1): continue
        d = re.search(r'\sd="([^"]+)"', m.group(1))
        for pl in (poly(d.group(1)) or []) if d else []:
            S += list(zip(pl, pl[1:]))
    for m in re.finditer(r'<polyline\b[^>]*points="([^"]+)"', body):
        n = list(map(float, re.findall(r'-?[\d.]+', m.group(1)))); pts = list(zip(n[::2], n[1::2])); S += list(zip(pts, pts[1:]))
    for m in re.finditer(r'<rect\b([^>]*)>', body):
        a = dict(re.findall(r'\b(x|y|width|height)="([-\d.]+)"', m.group(1)))
        if 'stroke=' in m.group(1) and {'x', 'y', 'width', 'height'} <= set(a):
            x, y, w, h = (float(a[k]) for k in ('x', 'y', 'width', 'height'))
            c = [(x, y), (x+w, y), (x+w, y+h), (x, y+h), (x, y)]; S += list(zip(c, c[1:]))
    return S

def rects_of(svg):
    R = []
    for m in re.finditer(r'<rect\b([^>]*)>', svg):
        a = dict(re.findall(r'\b(x|y|width|height)="([-\d.]+)"', m.group(1)))
        if {'width', 'height'} <= set(a) and float(a['width']) < 380:   # node boxes, not the card ground
            R.append((float(a.get('x', 0)), float(a.get('y', 0)), float(a['width']), float(a['height'])))
    return R

def inside(p, R):
    return any(x - .5 <= p[0] <= x + w + .5 and y - .5 <= p[1] <= y + h + .5 for x, y, w, h in R)

def dist(p, s):
    (x1, y1), (x2, y2) = s; dx, dy = x2-x1, y2-y1; L = dx*dx+dy*dy
    t = 0 if not L else max(0, min(1, ((p[0]-x1)*dx+(p[1]-y1)*dy)/L))
    return math.hypot(p[0]-x1-t*dx, p[1]-y1-t*dy)

def sample(pl, step=1.0):
    for a, b in zip(pl, pl[1:]):
        n = max(1, int(math.hypot(b[0]-a[0], b[1]-a[1]) / step))
        for k in range(n + 1): yield (a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n)

if __name__ == '__main__':
    tot = bad = 0
    for p in P:
        h = open(os.path.join(ROOT, p + '.html')).read()
        for svg in re.findall(r'<svg\b.*?</svg>', h, re.S):
            if '<animateMotion' not in svg: continue
            lab = re.search(r'<text[^>]*>([^<]+)</text>', svg); lab = lab.group(1) if lab else '?'
            S = segs_of(svg); R = rects_of(svg); tr = 'transform=' in svg
            for m in re.finditer(r'<circle[^>]*fill="([^"]+)"[^>]*>\s*<animateMotion[^>]*path="([^"]+)"', svg):
                tot += 1; pls = poly(m.group(2))
                if pls is None: print(p, lab, 'curved path, skipped'); continue
                pts = [q for pl in pls for q in sample(pl) if not inside(q, R)]   # inside a node box = on its node
                worst, at = max(((min(dist(q, s) for s in S), q) for q in pts), default=(0, None)) if S else (99, None)
                if worst > .5: bad += 1; print(f'{p:9} {lab[:28]:28} dot {m.group(1):8} off by {worst:5.1f} u at {at}  path {m.group(2)[:60]}{"  [svg has transforms]" if tr else ""}')
    print('dots', tot, 'off the line', bad)
