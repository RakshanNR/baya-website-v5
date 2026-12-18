#!/usr/bin/env python3
"""Cut a full-page shot into tiles for review: python3 qa/tiles.py shot.png outdir [tileH=1800] [width=900]"""
import sys, os
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; th = int(sys.argv[3]) if len(sys.argv) > 3 else 1800; w = int(sys.argv[4]) if len(sys.argv) > 4 else 900
os.makedirs(out, exist_ok=True); im = Image.open(src).convert('RGB'); n = 0
base = os.path.splitext(os.path.basename(src))[0]
for y in range(0, im.height, th):
    t = im.crop((0, y, im.width, min(im.height, y + th))); t = t.resize((w, round(t.height * w / im.width)))
    t.save(f'{out}/{base}-{n:02d}.jpg', quality=72); n += 1
print(base, im.size, n, 'tiles')
