import re,glob,sys,collections
import os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from brand import BRAND_MAP
def count(root):
    c=collections.Counter()
    fs=[f for f in glob.glob(root+'/*.html')]+[root+'/assets/css/site.css',root+'/assets/js/site.js']
    for f in fs:
        t=re.sub(r'data:image/[^"\')\s]*','',open(f).read())
        for m in re.finditer(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F\w-])',t):
            v=m.group(1).lower(); v=''.join(x*2 for x in v) if len(v)==3 else v; c[v]+=1
        for m in re.finditer(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)',t):
            c['%02x%02x%02x'%tuple(map(int,m.groups()))]+=1
    return c
a=count(sys.argv[1]); b=count(sys.argv[2])
keys=list(BRAND_MAP)+['0086ff','09deab','ee5023','7cc4ff','ffc531','9b7dff','9b7bf5','1fb6ff','ff9e3d']
for k in keys: print('#'+k, a[k], b[k])
