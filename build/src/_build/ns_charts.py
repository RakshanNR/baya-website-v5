"""NeuraScale KPI charts redrawn as SVG from the deck (slide 33): identical frames, axes and plot areas."""

W, H = 600, 360
L, R, T, B = 64, 24, 20, 64          # identical plot margins for both charts
PW, PH = W - L - R, H - T - B
X = lambda v: L + v * PW              # normalised 0..1 -> px
Y = lambda v: T + (1 - v) * PH

def _frame(xlab, ylab, extra_x=''):
    return (f'<line x1="{L}" y1="{T-6}" x2="{L}" y2="{T+PH}" class="ax"/><line x1="{L}" y1="{T+PH}" x2="{L+PW+8}" y2="{T+PH}" class="ax"/>'
            f'<path d="M{L-4} {T-2}L{L} {T-10}L{L+4} {T-2}" class="ah"/><path d="M{L+PW+2} {T+PH-4}L{L+PW+10} {T+PH}L{L+PW+2} {T+PH+4}" class="ah"/>'
            + ''.join(f'<line x1="{L}" y1="{Y(g):.1f}" x2="{L+PW}" y2="{Y(g):.1f}" class="gr"/>' for g in (.25, .5, .75, 1))
            + f'<text x="{L+PW/2}" y="{H-18}" text-anchor="middle" class="axl">{xlab}</text>'
            f'<text transform="translate(22 {T+PH/2}) rotate(-90)" text-anchor="middle" class="axl">{ylab}</text>{extra_x}')

def _curve(b, a, g, x0=0.0, steps=140):
    pts = []
    for i in range(steps + 1):
        x = x0 + (min(a, 1.02) - x0) * i / steps
        if x >= a: break
        y = b + g * (1 / (1 - x / a) - 1)
        if y > 1.0:
            # finish exactly at the top edge
            xt = a * (1 - g / (1.0 - b + g)); pts.append((xt, 1.0)); break
        pts.append((x, y))
    if pts[-1][1] < 1.0:               # reaches max throughput: rise vertically to the top
        xe = min(a, 1.0); pts.append((xe, pts[-1][1])); pts.append((xe, 1.0))
    return 'M' + ' L'.join(f'{X(x):.1f} {Y(y):.1f}' for x, y in pts)

LAT = [  # label, colour, (base, asymptote, gain) traced from the deck chart
    ('NeuraScale (no speedup)', '#b8c4ff', (.18, .975, .008)),
    ('NeuraScale (2× speedup)', '#3ceba0', (.16, 1.0, .003)),
    ('Ideal crossbar (no speedup)', '#fb7185', (.30, .94, .02)),
    ('Ideal crossbar (4× speedup)', '#ffce00', (.30, 1.006, .002)),
    ('Mesh NoC', '#2e9bff', (.075, .645, .06)),
]
FAIR = [  # label, colour, points
    ('NeuraScale fabric', '#3ceba0', [(x / 30 * .70 + .06, .64) for x in range(31)]),
    ('Ideal crossbar', '#fb7185', [(x / 22 * .46 + .47, .53) for x in range(23)]),
    ('Mesh NoC', '#2e9bff', [(x / 28 * .60 + .06, .42) for x in range(29)]),
    ('Mesh NoC (no QoS)', '#9b7bf5', None),
]

def latency_chart():
    g = _frame('Bandwidth (offered load)', 'Latency',
               f'<line x1="{X(1)}" y1="{T}" x2="{X(1)}" y2="{T+PH}" class="dash"/><text x="{X(1)}" y="{T+PH+18}" text-anchor="middle" class="tk">max throughput</text>')
    g += f'<line x1="{L}" y1="{Y(.055):.1f}" x2="{L+PW}" y2="{Y(.055):.1f}" class="dash"/>'
    order = [4, 2, 3, 0, 1]          # draw winners last so they sit on top
    for k, idx in enumerate(order):
        lab, c, (b, a, gg) = LAT[idx]
        w = 3.2 if idx in (0, 1) else 2.4
        g += f'<path d="{_curve(b, a, gg)}" pathLength="1" class="cv" style="stroke:{c};stroke-width:{w};--d:{.2+k*.25:.2f}s;filter:drop-shadow(0 0 6px {c}88)"/>'
    leg = ''.join(f'<span><i style="background:{c}"></i>{lab}</span>' for lab, c, _ in LAT) + '<span><i class="dsh"></i>Speed-of-light wire delay</span>'
    return f'<svg class="nsc" viewBox="0 0 {W} {H}" role="img" aria-label="Loaded latency versus bandwidth for random all-to-all traffic">{g}</svg>', leg

def fairness_chart():
    import math
    g = _frame('Wire distance from TX ports to the oversubscribed RX port', 'BW per TX port')
    k = 0
    for lab, c, pts in FAIR:
        if pts is None:
            pts = [(.06 + .60 * i / 30, .15 + .72 / (1 + math.exp((.06 + .60 * i / 30 - .33) * 18))) for i in range(31)]
        g += ''.join(f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="4.2" class="dt" style="fill:{c};--d:{.2+k*.25+i*.025:.3f}s"/>' for i, (x, y) in enumerate(pts))
        k += 1
    leg = ''.join(f'<span><i style="background:{c};border-radius:50%"></i>{lab}</span>' for lab, c, _ in FAIR)
    return f'<svg class="nsc" viewBox="0 0 {W} {H}" role="img" aria-label="Bandwidth per TX port versus wire distance to an oversubscribed RX port">{g}</svg>', leg

def ns_kpi_cards():
    lc, ll = latency_chart(); fc, fl = fairness_chart()
    return f'''<div class="nskpi mt-s">
  <div class="card pad rv"><span class="tag">Loaded latency · random all-to-all traffic</span><h3>Tightest loaded latency</h3>{lc}<div class="nsleg">{ll}</div><p class="src">Mathematically proven non-blocking switching; lowest fixed latency for any permutation traffic.</p></div>
  <div class="card pad rv d1"><span class="tag">Bandwidth fairness · oversubscribed RX port</span><h3>Perfect fairness: index = 1</h3>{fc}<div class="nsleg">{fl}</div><p class="src">For any oversubscribed RX port and any combination of TX ports, with weighted fair allocation and QoS.</p></div>
</div>'''
