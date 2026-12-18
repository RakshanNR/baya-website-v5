> **18 Dec 2026, radar/partners/footer round.** Change 14: footer type on the sheet (`type.css`). Change 15: the v3 radar "isolate" interaction in a v5 copy of the radar (`radar/baya-radar.js`, used by `radar_js()`). Change 16: official partner logos on the Partner ecosystem walls (`partners/`, `partner_logos()`). Backup: `Backups/2026-12-18/v5-before-radar-partners/`.

> **18 Dec 2026, type/colour round.** brand.py now also applies change 5 (our fonts + hierarchy: `type.css`, `type_inline()`, `kpi_words()`, square eyebrow dot), change 6 (brand colour match, `brand_colours()`, one switch `RECOLOR` at the top of brand.py: set False to get the zip colours back with everything else kept), changes 7-12 (award names + SBT/Andes tiles, footer logo, dropdown logos, risk-chart labels, Baya favicon, diagram dots on their lines) and `changes.js` (radar autoplay). Release checks: `qa/CHECKLIST.md`. Backup: `Backups/2026-12-18/v5-before-type/`.

> **17 Dec 2026, reset to baseline.** At the user's request v5 is back to the zip exactly: `python3 brand.py` copies `src/` (identical to Archive.zip) to `dist/` unchanged. Incremental changes go into `changes.css` / `changes.js` (loaded as `baya-v5.css` / appended to `site.js`). The branded r3 build is `python3 brand.py --r3`; backup in `Backups/2026-12-17/v5-r3-backup/`. Deploy: `python3 wp.py` (:9401) and `python3 deploy-local.py` (Local app site). Check: `node qa/basecheck.mjs [wp|local]`.

# Baya v5: the proposal site in our visual language (WordPress)

The agency proposal (`New design - Proposal/Archive.zip`, 17 Dec 2026) rebuilt page for page in WordPress. Its flow, messaging, navigation, sections, animations and interactions are unchanged; only the look moves to the Baya visual identity (VI v2.1, MVA v2.0 and the approved decisions).

## Run it

```
../start-v5.sh            # http://127.0.0.1:9401 (a copy of site/ as site-v5/; the 4.0 site on :9400 is untouched)
python3 brand.py          # src/ -> dist/ (static, for side-by-sides)
python3 wp.py             # brand.py + write the theme parts and assets into site-v5
python3 wp.py --pages     # + map the pages in WordPress (meta, SEO, publish, front page, old-page drafts, redirects)
```

Playground runs one worker, so send it one request at a time. Parallel requests hang it; restart with `start-v5.sh`.

## How it is built

| Step | File | What it does |
|---|---|---|
| Reference | `src/` | The proposal's built HTML, CSS, JS and images, untouched. Its Python generator (`src/_build`) needs Python 3.12; we use the built output instead. |
| Our language | `brand.py` | Maps every colour literal in the HTML, inline SVG, CSS and JS onto our palette by hue and lightness: Cyber `#0086FF` as the only blue, carbon/die neutrals, teal for connections, yellow for highlights, orange for warnings. Also swaps Inter for Manrope and JetBrains Mono for IBM Plex Mono, swaps in our no-tagline logo, and recolours off-brand raster art. |
| | `baya-v5.css` | Override layer: see-through die capsules (blur), two-tier borders (solid substrate, dotted capsules), floorplan hairlines, two-tone narration headings instead of gradient text, flat Cyber buttons, radii 4/8/14, no glows, and no film progress bar. |
| Home (r2) | `home/` | The home page is hand-built: `home/main.html` replaces the index `<main>` (its `{{tokens}}` are filled by `brand.py home()` with the proposal's own SVGs), `home/home.css` is appended to `baya-v5.css`, `home/home.js` to `site.js`, and `home/img/` (3D stills + the scroll sequence) is copied to `assets/img/`. Plan: `home/PLAN.md`; audit: `qa/AUDIT-v5-home-r2.md`. |
| WordPress | `wp.py` | Writes `assets/v5/` into the theme (`css`, `js`, `img`, `fonts`, `parts/nav-*.html`, `page-*.html`, `footer.html`). Maps the 10 pages and composes the redirects. |
| | `site-v5/…/inc/v5.php` | Prints the whole document for pages with `_baya_v5`: our `wp_head()` (title, description, canonical, Open Graph, JSON-LD, GA4), then the nav, body and footer parts. Only v5 CSS and JS load on these pages, and the 4.0 output buffers are dropped. Also handles the fold redirects and the product list. |

## Pages

| URL | WP page | Proposal |
|---|---|---|
| `/` | 2875 (front) | index |
| `/technology/` | 2168 | technology |
| `/products/` | 2808 | products |
| `/markets/` | 1936 | markets |
| `/resources/` | 2615 | resources |
| `/news/` | 2878 (new) | news |
| `/company/` | 2880 (new) | company |
| `/careers/` | 2840 | careers |
| `/customer-support/` | 2827 | customer-support |
| `/contact/` | 2592 | contact |

The 4.0 pages that the proposal folds into sections are now drafts. Each one 301s in a single hop to its section, for example `/neurascale/` → `/products/#neurascale`, `/platform/` → `/technology/` and `/newsroom/` → `/news/`. The full map is `FOLD` in `wp.py`, stored as `v5_fold` in the theme's `redirects.json`. Old live URLs are composed through the same map, so each one still takes one hop.

## SEO and GEO

- Each page gets the proposal's title (with "| Baya Systems") and description, a self-canonical and one JSON-LD graph: Organization, WebSite, WebPage and BreadcrumbList.
- `/products/` also lists all 11 products as Product or SoftwareApplication nodes (`/products/#anchor`).
- Stale FAQ schema from the 4.0 pages is removed.
- `llms.txt` lists the pages and the products.
- The sitemap lists only published pages.
- GA4 is unchanged: it fires on the real host only.

## Open for the review round (Fable)

1. **Raster art still in the proposal's style:** the product emblems (`ic-*.webp`) and the diagrams (`unified`, `topology`, `ns_tile`, `ppa_bars`, `latency`, `stack`, `scale`, `sysmodel`, `tiles`). They are hue-shifted to Cyber for now. Final art comes from Illustrator, Blender or AE, in our 3D and 2D language.
2. **Colour rules not yet enforced section by section:** one yellow per frame (NeuraScale and charts use a lot of yellow), and teal on large structural meshes, where it should be blue.
3. **Floorplan grid:** section hairlines and column edges are in. Channel-registered dies and routers are not.
4. **Type scale:** the proposal's sizes are kept. Our fixed trial scale (23 Nov) has not been applied yet.
5. **Forms:** contact, newsletter and brief requests only validate in the browser, as in the proposal. They need wiring to WS Form so GA4 `generate_lead` and `sign_up` fire.
6. **Article links:** the proposal links blog posts, press releases and podcasts to their live bayasystems.com URLs. This is tied to the content import (`.tmp/content-1216/MISSING.md`).
7. **Pre-launch items from the proposal README:** the Kandou AI customer name, the radar data per design, consent for the careers photos, and headshots for Alex Palus and Amal Bommireddy.
8. **og:image:** the new pages (News, Company) have no share image yet.
