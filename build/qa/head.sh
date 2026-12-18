#!/bin/zsh
# SEO/head check for every v5 page on the local WP (port 9401).
D="${0:A:h}"
for p in "" technology products markets resources news company careers customer-support contact; do
  code=$(curl -s -m 90 -b playground_auto_login_already_happened=1 "http://127.0.0.1:9401/$p/" -o "$D/p.html" -w "%{http_code}" </dev/null)
  python3 - "$D/p.html" "$code /$p/" <<'PY'
import re,sys;s=open(sys.argv[1]).read()
g=lambda r:(re.search(r,s,re.S) or [None,'-'])[1][:58]
print(sys.argv[2],'|',g(r'<title>(.*?)</title>'),'|desc',len(g(r'name="description" content="([^"]*)')),'|canon',g(r'rel="canonical" href="([^"]+)'),'|ld',s.count('application/ld+json'),'|h1',s.count('<h1'),'|css',len(re.findall(r'<link[^>]+stylesheet',s)),'|err',bool(re.search('Fatal error|Warning:|Notice:|critical error',s)))
PY
done
