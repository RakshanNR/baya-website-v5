# Side-by-side tiles: proposal (left) vs v5 (right). Usage: python3 qa/sbs.py page tag [tileH]
import sys; from PIL import Image
pg, tag = sys.argv[1], sys.argv[2]; TH = int(sys.argv[3]) if len(sys.argv) > 3 else 1400
a = Image.open(f'qa/shots/{pg}-{tag}-src.png'); b = Image.open(f'qa/shots/{pg}-{tag}-' + (sys.argv[4] if len(sys.argv) > 4 else 'dist') + '.png')
W = 560 if tag == 'd' else 300
a = a.resize((W, int(a.height * W / a.width))); b = b.resize((W, int(b.height * W / b.width)))
H = max(a.height, b.height); n = 0
for y in range(0, H, TH):
    t = Image.new('RGB', (W * 2 + 8, TH), (255, 0, 255)); t.paste(a.crop((0, y, W, y + TH)), (0, 0)); t.paste(b.crop((0, y, W, y + TH)), (W + 8, 0))
    t.save(f'qa/shots/sbs-{pg}-{tag}-{n}.png'); n += 1
print(pg, tag, 'tiles', n, 'heights', a.height, b.height)
