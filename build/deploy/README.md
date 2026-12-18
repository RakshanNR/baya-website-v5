# v5 → WP Engine v4 without SSH (17 Dec 2026)

`baya-systems.zip` = the whole baya-systems theme (the 4.0 theme already on v4 + the v5 files: inc/v5.php, inc/v5-setup.php,
v5-setup.json, assets/v5/, redirects.json, functions.php, inc/seo.php). Rebuild it after any change: `python3 wp.py`, then
zip `site-v5/wp-content/themes/baya-systems` (see the command in Ops/LOG.md 2026-12-17 · wp (9)).

1. WP Engine portal → v4 → Backup points → Back up now.
2. v4 WP admin → Appearance → Themes → Add New Theme → Upload Theme → baya-systems.zip → "Replace active with uploaded".
3. v4 WP admin → Tools → Baya v5 setup → check the list → Apply.
4. WP Engine portal → v4 → Caching → Clear all caches.
Undo the pages: Tools → Baya v5 setup → Restore. Undo everything: restore the backup point from step 1.
