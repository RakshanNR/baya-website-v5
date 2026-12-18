#!/bin/zsh
# Re-test every live URL (.tmp/content-1216/urls.txt) on the v5 WP, one request at a time (Playground has one worker).
D="${0:A:h}"; W="$D/../.."
: > "$D/old-urls.txt"
for u in $(cat "$W/.tmp/content-1216/urls.txt"); do
  curl -s -o /dev/null -L -m 120 -b playground_auto_login_already_happened=1 -w "$u %{http_code} %{num_redirects} %{url_effective}\n" "http://127.0.0.1:9401$u" </dev/null >> "$D/old-urls.txt"
done
