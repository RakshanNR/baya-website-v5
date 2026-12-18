#!/usr/bin/env python3
"""Baya v5 -> WordPress (site-v5, http://127.0.0.1:9401).

  python3 wp.py          brand.py, then write theme parts + assets (assets/v5/ in the baya-systems theme of site-v5)
  python3 wp.py --pages  + map the 10 proposal pages onto WP pages (meta _baya_v5, SEO title/description, publish,
                           front page), draft the old 4.0 pages the proposal folds into sections, and write their redirects.

Parts: nav-<slug>.html (active menu item differs per page), page-<slug>.html (the <main> body), footer.html.
Placeholders resolved by inc/v5.php: {{HOME}} = home_url('/'), {{V5}} = theme assets/v5/ URL.
"""
import json, os, re, secrets, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.dirname(HERE)
DIST = os.path.join(HERE, 'dist')
SITE = os.path.join(W, 'site-v5'); THEME = os.path.join(SITE, 'wp-content/themes/baya-systems')
OUT = os.path.join(THEME, 'assets/v5')
BASE = 'http://127.0.0.1:9401'
PAGES = ['index', 'technology', 'products', 'markets', 'resources', 'news', 'company', 'careers', 'customer-support', 'contact']

# proposal slug -> existing WP page id (None = create). index takes over the current front page.
WP_PAGE = {'index': 2875, 'technology': 2168, 'products': 2808, 'markets': 1936, 'resources': 2615, 'news': None,
           'company': None, 'careers': 2840, 'customer-support': 2827, 'contact': 2592}
# 4.0 pages the proposal folds into sections: drafted, then 301 to the section (one hop).
FOLD = {
    '/weaveip/': '/products/#weaveip', '/non-coherent-fabric/': '/products/#calico', '/coherent-fabric/': '/products/#cashmere',
    '/custom-fabric/': '/products/#chiffon-ai', '/neurascale/': '/products/#neurascale', '/die-to-die-ip/': '/products/#d2d-ip',
    '/weaverpro/': '/products/#weaverpro', '/fabricstudio/': '/products/#fabricstudio', '/cachestudio/': '/products/#cachestudio',
    '/systemstudio/': '/products/#systemstudio', '/platform/': '/technology/', '/platform/build-or-buy/': '/technology/#benefits',
    '/solutions/': '/markets/', '/solutions/ai-data-center/': '/markets/#data-center', '/solutions/automotive/': '/markets/#automotive',
    '/solutions/networking-infrastructure/': '/markets/#infrastructure', '/about/': '/company/#about', '/awards/': '/news/#awards',
    '/customers/': '/company/#partners', '/podcasts/': '/resources/#podcasts', '/glossary/': '/resources/#glossary',
    '/quality-policy/': '/company/#quality', '/newsroom/': '/news/', '/newsroom/press-releases/': '/news/#press',
    '/newsroom/in-the-news/': '/news/#coverage', '/events/': '/news/#events', '/blog/': '/resources/#blog',
}
# slug of each folded page (checked before drafting it, so a different page with the same id on another site is never touched)
FOLD_SLUGS = {2765: 'weaveip', 2467: 'non-coherent-fabric', 2477: 'coherent-fabric', 2487: 'custom-fabric', 2817: 'neurascale',
              2507: 'die-to-die-ip', 2773: 'weaverpro', 2517: 'fabricstudio', 2527: 'cachestudio', 2798: 'platform', 2437: 'build-or-buy',
              2432: 'solutions', 2548: 'ai-data-center', 2564: 'automotive', 2556: 'networking-infrastructure', 2581: 'about',
              2597: 'awards', 2575: 'customers', 2834: 'podcasts', 2642: 'glossary', 2782: 'quality-policy'}
FOLD_IDS = [2765, 2467, 2477, 2487, 2817, 2507, 2773, 2517, 2527, 2798, 2437, 2432, 2548, 2564, 2556, 2581, 2597, 2575, 2834, 2642, 2782]


def links(html):
    def rep(m):
        page, anchor = m.group(1), m.group(2) or ''
        return 'href="{{HOME}}' + ('' if page == 'index' else page + '/') + anchor + '"'
    html = re.sub(r'href="([a-z0-9-]+)\.html(#[^"]*)?"', rep, html)
    return re.sub(r'(src|srcset|href|data-img|poster)="assets/', r'\1="{{V5}}', html).replace('url(assets/', 'url({{V5}}')


def real_covers(html):
    """Post cards: swap the proposal's generated cover SVG for the post's own graphic (post-art/, from each live post's
    og:image; map in post-art/covers.json). Cards with no graphic of ours (coverage, videos, white papers) keep the cover."""
    cov = json.load(open(os.path.join(HERE, 'post-art', 'covers.json')))
    def rep(m):
        f = cov.get(m.group(2))
        if not f:
            return m.group(0)
        from PIL import Image
        w, h = Image.open(os.path.join(HERE, 'post-art', f)).size
        img = (f'<img class="cover" src="assets/img/posts/{f}" alt="" width="{w}" height="{h}" loading="lazy" decoding="async" '
               'style="width:100%;height:100%;object-fit:cover">')
        return m.group(1) + img
    return re.sub(r'(<a [^>]*?href="([^"]+)"[^>]*>\s*<div class="cv">)<svg class="cover".*?</svg>', rep, html, flags=re.S)


def parts():
    subprocess.run([sys.executable, os.path.join(HERE, 'brand.py')], check=True)
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    for d in ('css', 'js', 'img', 'fonts'):  # baseline: copied as the zip has them
        shutil.copytree(os.path.join(DIST, 'assets', d), os.path.join(OUT, d))
    js = open(os.path.join(OUT, 'js/site.js')).read().replace("('assets/img/'+n)", "((window.BAYA_V5_IMG||'assets/img/')+n)")
    open(os.path.join(OUT, 'js/site.js'), 'w').write(js)
    os.makedirs(os.path.join(OUT, 'parts'))
    meta = {}
    for p in PAGES:
        h = open(os.path.join(DIST, p + '.html')).read()
        nav = re.search(r'<header class="nav">.*?</header>', h, re.S).group(0)
        main = re.search(r'<main>(.*)</main>', h, re.S).group(1)   # baseline: the zip's covers (real_covers() was r3)
        foot = re.search(r'<footer>.*?</footer>', h, re.S).group(0)
        open(os.path.join(OUT, 'parts', f'nav-{p}.html'), 'w').write(links(nav))
        open(os.path.join(OUT, 'parts', f'page-{p}.html'), 'w').write(links(main))
        open(os.path.join(OUT, 'parts', 'footer.html'), 'w').write(links(foot))
        t = re.search(r'<title>(.*?)</title>', h).group(1)
        d = re.search(r'<meta name="description" content="([^"]*)"', h).group(1)
        meta[p] = {'title': t, 'desc': d}
    json.dump(meta, open(os.path.join(HERE, 'seo-v5.json'), 'w'), indent=1)
    setup_spec(meta)
    print('parts:', len(PAGES), 'pages ->', OUT)
    return meta


def bridge(body):
    f = os.path.join(SITE, f'baya-v5-{secrets.token_hex(10)}.php')
    open(f, 'w').write("<?php\nrequire __DIR__ . '/wp-load.php';\nheader('Content-Type: text/plain');\n" + body)
    try:
        return subprocess.run(['curl', '-s', '-L', '-m', '600', '-b', 'playground_auto_login_already_happened=1', f'{BASE}/{os.path.basename(f)}'],
                              capture_output=True, text=True, stdin=subprocess.DEVNULL).stdout
    finally:
        os.remove(f)


def setup_spec(meta):
    """v5-setup.json for the theme's Tools → Baya v5 setup screen (inc/v5-setup.php): the same page plan as pages(), run inside WordPress."""
    paths = {v: k for k, v in {k: k.strip('/').split('/')[-1] for k in FOLD}.items()}
    spec = {'pages': [{'slug': p, 'id': WP_PAGE[p], 'wp_slug': 'home-next' if p == 'index' else p,
                       'name': {'index': 'Home', 'customer-support': 'Customer Support'}.get(p, p.title()),
                       'seo_title': meta[p]['title'], 'seo_desc': meta[p]['desc']} for p in PAGES],
            'fold': [{'id': i, 'slug': FOLD_SLUGS[i], 'path': paths.get(FOLD_SLUGS[i], '/' + FOLD_SLUGS[i] + '/')} for i in FOLD_IDS]}
    json.dump(spec, open(os.path.join(THEME, 'v5-setup.json'), 'w'), indent=1)


def pages(meta):
    spec = []
    for p in PAGES:
        t = meta[p]['title']
        short = re.sub(r'\s*\|\s*Baya Systems$', '', t)
        spec.append({'slug': p, 'id': WP_PAGE[p], 'wp_slug': 'home-next' if p == 'index' else p,
                     'name': {'index': 'Home', 'customer-support': 'Customer Support'}.get(p, p.title()),
                     'seo_title': t, 'seo_desc': meta[p]['desc']})
    php = '$spec = json_decode(' + repr(json.dumps(spec)) + ', true);\n' + r'''
$fold = json_decode(''' + repr(json.dumps(FOLD_IDS)) + r''', true);
foreach ( $fold as $id ) { wp_update_post( [ 'ID' => $id, 'post_status' => 'draft' ] ); echo "draft $id\n"; }
foreach ( $spec as $s ) {
	$id = $s['id'];
	if ( ! $id ) {
		$ex = get_page_by_path( $s['wp_slug'], OBJECT, 'page' );
		$id = $ex ? $ex->ID : wp_insert_post( [ 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $s['name'], 'post_name' => $s['wp_slug'], 'post_content' => '' ] );
	}
	wp_update_post( [ 'ID' => $id, 'post_status' => 'publish', 'post_name' => $s['wp_slug'], 'post_title' => $s['name'], 'post_parent' => 0 ] );
	update_post_meta( $id, '_baya_v5', $s['slug'] );
	update_post_meta( $id, '_baya_seo_title', $s['seo_title'] );
	update_post_meta( $id, '_baya_seo_desc', $s['seo_desc'] );
	delete_post_meta( $id, '_baya_noindex' );
	delete_post_meta( $id, '_baya_home_next' );
	delete_post_meta( $id, '_baya_faq' ); // FAQ schema must match visible copy; v5 pages show none of the 4.0 FAQs
	if ( 'index' === $s['slug'] ) { update_option( 'show_on_front', 'page' ); update_option( 'page_on_front', $id ); }
	echo $s['slug'], ' -> ', $id, ' ', get_permalink( $id ), "\n";
}
flush_rewrite_rules();
'''
    print(bridge(php))
    # redirects: old live URLs -> v4 targets -> v5 sections (compose to one hop), plus the folded 4.0 pages
    rp = os.path.join(THEME, 'redirects.json'); r = json.load(open(rp))
    def v5(t):
        if t in FOLD:
            return FOLD[t]
        for k in sorted(FOLD, key=len, reverse=True):
            if k.endswith('/') and t == k.rstrip('/'):
                return FOLD[k]
        return t
    r['exact'] = {k: v5(v) for k, v in r['exact'].items()}
    for k, v in FOLD.items():
        r['exact'].setdefault(k, v)
    r['prefix'] = {k: v5(v) for k, v in r['prefix'].items()}
    for rule in r['regex']:
        rule['else'] = v5(rule.get('else', ''))
    # old live URLs with no page in the build (glossary terms, white-paper downloads, award page): to their section
    r['exact'].update(json.load(open(os.path.join(HERE, 'redirects-extra.json'))))
    r['v5_fold'] = FOLD
    r['_note'] = r['_note'] + ' v5 (17 Dec): targets composed through WordPress/v5/wp.py FOLD so each old URL is still one hop.'
    json.dump(r, open(rp, 'w'), indent=1)
    print('redirects:', len(r['exact']), 'exact')


if __name__ == '__main__':
    m = parts()
    if '--pages' in sys.argv:
        pages(m)
