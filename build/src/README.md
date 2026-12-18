# Baya Systems website (new messaging)

A static site with one page per top-level menu item. Every sub-menu item jumps to a section on that page, and each long page has a sticky section bar that highlights where you are. There's no framework or build step: open `index.html` directly, or serve the folder from any host or CMS theme.

## Pages and sections
| Page | Sections (anchors) |
|---|---|
| `index.html` | Home: story film (autoplays), the problem (data-movement gap, energy cost, paths explorer, complexity / time to market / risk), platform, two pillars (WeaveIP for the best PPA, WeaverPro for the fastest TTM), NeuraScale teaser, markets, news, ecosystem |
| `technology.html` | `#architecture` (with an autoplaying film) · `#benefits` (auto-cycling separate vs. unified fabric, the *Benefits of Baya's solutions* radar, and the benefits table) · `#pillars` · `#scale` · `#physical` · `#reliability` |
| `products.html` | `#weaveip` · `#calico` · `#cashmere` · `#chiffon-ai` · `#neurascale` (interactive 1→2→4→16 chiplets with tile drill-down, plus loaded-latency and fairness charts) · `#d2d-ip` · `#hardened` (hardened fabric solution, auto-animating soft IP vs. hardened flow) · `#weaverpro` (autoplaying film) · `#fabricstudio` · `#cachestudio` · `#systemstudio` |
| `markets.html` | `#data-center` · `#ai-acceleration` · `#infrastructure` · `#automotive` (Automotive & Physical AI) · `#iot` |
| `resources.html` | `#blog` · `#whitepapers` · `#webinars` · `#videos` (three inline films) · `#podcasts` · `#glossary` |
| `news.html` | `#press` · `#coverage` · `#newsletters` · `#events` · `#awards` |
| `company.html` | `#about` · `#leadership` · `#board` · `#investors` · `#partners` · `#careers` (teaser) · `#offices` · `#quality` |
| `careers.html` | Careers: photo hero, *Life at Baya* reel, why Baya, values, benefits, photo gallery, teams, hiring process, offices |
| `customer-support.html`, `contact.html` | Standalone pages |

**Old URLs:** 23 small redirect pages (for example `neurascale.html` → `products.html#neurascale`) keep existing links working. On the live server, replace these with real 301 redirects.

## Visual system
- **Product emblems:** each product has a matching animated SVG emblem in one style, generated in `_build/visuals.py`. They appear in product sections, on home-page cards and in the market recommendations.
- **Content covers:** press releases, coverage, newsletters, blog posts, white papers, podcasts and videos get generated covers in one style: color by content type, and a motif picked from the headline (wafer for foundry news, chiplets, switch, globe for expansion, partner link, org chart for appointments, waveform for podcasts, laurel for awards). Rules are in `_build/covers.py`.
- **Films:** they play inline, autoplay when scrolled into view, pause when out of view, and loop. Each has play/pause, scene dots and a scrub bar. Scenes are defined in `assets/js/site.js` (`FILMS`).

## Key claims on the site
Please review these before launch; they appear in several places.
- 3× faster time to market
- 66% higher performance and 33% lower area vs. standard designs
- Proven in tape-outs, test chips and emulation of every customer design
- Up to 256 chiplets on one coherent fabric; Cashmere: 1 GB SLC, 256 home-node slices, Arm CHI-E/F/G compatible
- ISO 9001 certified; ASIL-B targeted Q1 2027, ASIL-D Q2 2027
- Benefits radar figures, with the disclaimer: "Figures shown are internal benchmark results from Baya Systems' internal audit, provided for illustrative comparison only."
- Industry figures cite their sources on the page (Hennessy & Patterson; Horowitz, ISSCC 2014; Wilson Research Group; PCI-SIG, UCIe, CXL, UALink and Ultra Ethernet announcements).

## Before launch
- **Customer names:** the press archive includes the "Kandou AI selects Baya Systems" release carried over from the current site. Remove it if customer names should not appear.
- **Benefits radar (technology page):** it currently shows the published aggregate results (Baya vs. the alternative average) and cycles through the five metrics. To make it cycle through the 10 individual designs with the Alternative A / B / in-house series, add the per-design table to the `[data-bnf]` block in `site.js`.
- **Careers photos** come from the Baya Media and office photo folders in SharePoint. Confirm everyone pictured is happy to appear on the public site.
- **Forms** (contact, newsletter, brief and paper requests) only check input in the browser and show a thank-you message. Connect them in `wireForms()` in `site.js`.
- **Headshots** for Alex Palus and Amal Bommireddy: save square photos as `assets/img/p-alex-palus.webp` and `assets/img/p-amal-bommireddy.webp`, then rebuild. Please also confirm Alex's bio.
- **Article pages** (blog posts, press releases, podcast episodes) link to their existing URLs.

## Editing
Edit any page's HTML directly. Alternatively, run `python3 _build/build.py` to regenerate every page from the Python sources, including the nav, footer, emblems and covers. Rebuilding overwrites direct HTML edits.
