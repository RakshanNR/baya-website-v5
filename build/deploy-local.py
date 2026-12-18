"""Install the current v5 build into the Local app site (~/Local Sites/baya-systems-40, https://baya-systems-40.local).
Run after python3 wp.py. Copies the v5 theme files from site-v5, then sets the v5 pages/front page/redirect folds in Local's DB
(same PHP as wp.py --pages). Backup taken first: Backups/2026-12-17/local-before-v5/ (theme tar + local-db.sql)."""
import os, shutil, secrets, subprocess, wp
LOCAL = os.path.expanduser('~/Local Sites/baya-systems-40/app/public'); URL = 'https://baya-systems-40.local'
LT = os.path.join(LOCAL, 'wp-content/themes/baya-systems')

def bridge(body):
    f = os.path.join(LOCAL, f'baya-v5-{secrets.token_hex(10)}.php')
    open(f, 'w').write("<?php\nrequire __DIR__ . '/wp-load.php';\nheader('Content-Type: text/plain');\n" + body)
    try:
        return subprocess.run(['curl', '-sk', '-m', '600', f'{URL}/{os.path.basename(f)}'], capture_output=True, text=True, stdin=subprocess.DEVNULL).stdout
    finally:
        os.remove(f)

wp.bridge = bridge
m = wp.parts()                      # rebuild parts in site-v5 (source of truth)
wp.pages(m)                         # DB on Local; redirects.json recomposed in site-v5
for rel in ('functions.php', 'inc/seo.php', 'inc/v5.php', 'inc/v5-setup.php', 'v5-setup.json', 'redirects.json'):
    shutil.copy2(os.path.join(wp.THEME, rel), os.path.join(LT, rel))
dst = os.path.join(LT, 'assets/v5')
if os.path.isdir(dst): shutil.rmtree(dst)
shutil.copytree(wp.OUT, dst)
print('theme files ->', LT)
