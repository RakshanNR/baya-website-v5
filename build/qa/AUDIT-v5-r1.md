# Baya v5 audit, round 1 (17 Dec 2026)

Scope: the 10 v5 pages in `dist/` over file:// (index, technology, products, markets, resources, news, company, careers, customer-support, contact), at 360, 390, 810, 1280×720, 1440, 1920. Checked against VI v2.1, MVA v2.0, `Website/docs/Spacing Rules.md`, the 4.0 theme tokens (`baya-base.css`) and the Iso Line rules (14 Dec) plus the approved home-next patterns (16 Dec).

Measuring tools added: `qa/scrollperf.mjs` (scripted wheel scroll, rAF frame timing, long-animation-frame entries), `qa/align.mjs` (frame/inset check: text or cards closer than the inset to a frame line, sideways scroll, JS errors), `qa/tiles.py` (review tiles), `qa/shot1.mjs`, `v5_art.py` (the Iso Line redraws; `python3 v5_art.py` writes `qa/art-preview.html`).

## Blockers

| # | Where | Issue | Why it matters | Fix |
|---|---|---|---|---|
| B1 | All pages, scroll | Scroll jams. Measured on the proposal build at 1440 (GPU raster): home 54 of 355 frames over 17 ms, 17 over 50 ms, worst 267 ms; products 56 over 17 ms, 20 over 50 ms. Causes found: every film canvas redraws every frame forever (on or off screen, playing or paused) with a drifting radial bloom, a drifting grid, 60 star particles, a per-word canvas `filter: blur()` and canvas `shadowBlur` glows; the unify SVG and the radar ring update SVG attributes every frame off screen; live `backdrop-filter: blur(14px)` on every `.card` and the KPI strip; a `position: fixed` full-screen radial gradient (`body:before`); `html { scroll-behavior: smooth }`; the scrollspy reads layout on every scroll event. | A first-time visitor feels the page stutter and reads it as a cheap build. | Fixed in r1 (see below). |
| B2 | All pages, every section (`main>section>.wrap:before`) | Content sticks to the right and left lines: the column hairlines were drawn at exactly the `.wrap` padding edge, so headings, cards and buttons sat on the line (0 px inset). | Breaks our core floorplan rule (text never touches a hairline); this is the "content sticking to the side line" the user saw. | Fixed: one page frame (see container system). |
| B3 | Home, products, markets: product diagrams (`svg.emblem`) ×9 types, technology/products rasters (`scale`, `tiles`, `multicast`, `stack`) | Graphics are the agency's style: tinted card fills with radial glows, rounded neon boxes, multi-hue (green, yellow, brown, violet). Not our Iso Line / home-next language. | The user called this out directly; the art is the most "AI template" signal on the page. | Fixed for the 6 hardware diagrams and 4 rasters (Iso Line redraws); the 3 software diagrams stay 2D (VI duality rule) but are flattened to one blue. |

## Major

| # | Where | Issue | Fix |
|---|---|---|---|
| M1 | All pages | No single container: `.wrap` 1440 cap with fluid `clamp(16px,4vw,72px)` padding, KPI strip and logo wall on their own widths, cards inset at random. | One frame: gutter 16/32/40, cap 1840, inset 20/32/48, channels 16/24 (Spacing Rules + 4.0 tokens). KPI strip and logo wall run line to line on the frame. |
| M2 | All pages | Mixed edges: 18/20/24 px radii, 99 px pills, 10–14 px tiles, gradient card fills, solid and dotted borders mixed. | One edge system: radii 4/8/14 (CSS and inline styles normalised by `brand.py radii()`), tier 1 solid .15 / tier 2 dotted .20. |
| M3 | Home problem section, products charts, technology | Colour overload: orange-to-yellow gradient numbers, yellow + orange + blue bars, rainbow legends (NeuraScale charts), teal stats per product, teal list diamonds, yellow hero canvas bars on products/technology. | Data in Cyber, the rest neutral; big numbers white; one warning orange (5 % first-time-right); NeuraScale charts: Baya series Cyber/white, alternatives greys; per-product accents forced to Cyber; hero canvases white + Cyber. |
| M4 | Films (home, technology, products, company) | Gradient kinetic text (blue→teal), glowing orange chip outlines, light sweep between scenes. | Highlights Cyber, metrics white/yellow, chip outlines white wire, no sweep or glow (scene logic and data unchanged). |
| M5 | All pages | AI tells: glowing eyebrow diamonds, icons in rounded glowing squares, radial blooms (`.feat:before`, `.cta-band .glow`, `.gridbg`), floating hover lifts, float animations, gradient buttons with neon shadows. | Removed; eyebrows = 6 px Cyber square + Manrope 700 white caps; icons plain 24 px Cyber line; hover = solid border + one fill step. |
| M6 | Pill auto-cycle (`.tick::after`), careers reel bars, film scrubber | Progress-style fills. | Hidden; reel markers are 8 px squares (Cyber = current). |
| M7 | Section rhythm | Proposal paddings 110/70 with inline 20–40 px tops, so headings sat 20 px under a section line. | 128/96/80 equal top and bottom; continuation and tight sections 96/80/64. |

## Minor

| # | Where | Issue | Status |
|---|---|---|---|
| m1 | News, 360 | Event row (SC26) overflowed its card by 7 px. | Fixed (`.event>*{min-width:0}`). |
| m2 | Home paths card | Wider inner padding than sibling cards. | Fixed. |
| m3 | Pillar badges | "Best PPA" wrapped on phones. | Fixed (nowrap, flat tag). |
| m4 | Iso diagram labels on phones | Plex Mono notes ~7 px. | Raised to 11 px under 810 (renders ~9 px in a 320 px card; still small). |
| m5 | Careers hero | Full-bleed photo covers the frame lines (by design of a photo hero). | Left; flag for review. |
| m6 | Company leadership placeholders | Teal/blue gradient "AB"/"AP" tiles. | Flattened to die grey; real headshots still needed. |
| m7 | Covers (resources, news, home "What's new") | Radial glows, yellow white-paper art. | Flattened to die ground, one blue. In WP 24 post cards now show real post art (coordinator, `wp.py real_covers()`). |

## Fixed in r1

**Files** (all inside `WordPress/v5/`; backups of the r0 files in `~/DevSandbox/.tmp/v5qa/`):
- `baya-v5.css`: rewritten. One container system (frame lines drawn as a non-fixed background on each section, footer and KPI strip, line to line; section line between the frame lines; content inset 48/32/20), one edge system, channels, section rhythm, type roles, flat chips/buttons, no live blur except nav and mega menu, charts, films, reel markers, Iso Line kit classes, cover rules for `<img>` and `<svg>`.
- `baya-v5.js` (new, appended to site.js): Lenis smooth scroll as on the 4.0 site (lerp .1), only for mouse/trackpad, never under reduced motion, anchor glide 1.2 s with 96 px offset, stops while the mobile menu is open; Iso packets (SMIL) run only on screen and with the tab visible, held still under reduced motion.
- `brand.py`: JS patches applied to the raw proposal source with an exact-match guard (films draw only on screen and only when a frame changes; no canvas blur/glow/particles/bloom/sweep; unify and radar loops pause off screen; scrollspy rAF-throttled; hero canvas colours), inline-style flattening (gradient text, gradient fills, tinted capsules, radii), emblem pipeline, raster-to-Iso swap, covers, NeuraScale chart palette, `ic-*` product marks recoloured to Cyber, Lenis copied into `dist/assets/js/`.
- `v5_art.py` (new): Iso Line redraws built on the approved home-next kit (`WordPress/setup/home_next_art.py`, imported, not copied, not edited).

**Scroll (scripted wheel scroll, 100 px steps, Chromium with GPU raster; frames >17 ms / >50 ms / worst):**

| Page | Proposal (src) | v5 r1 (dist) |
|---|---|---|
| Home 1440 | 54 / 17 / 267 ms | 2 / 0 / 33 ms |
| Products 1440 | 56 / 20 / 267 ms | 5 / 0 / 33 ms |
| Home 390 | 28 / 15 / 217 ms | 1 / 0 / 33 ms |
| Products 390 | 12 / 6 / 267 ms | 2 / 1 / 67 ms |

Mean frame on every v5 run: 16.7–16.8 ms (60 fps). Software-raster headless runs are noisy (raster tiles of 0.5–0.8 s on both builds) and were not used for the comparison.

**Alignment (`qa/align.mjs`, 360/390/810/1280/1440/1920, all 10 pages):** no sideways scroll; no text or card closer than the inset to a frame line, except the careers hero photo (intended full bleed); no JS errors.

**No-JS:** content now stays visible without JavaScript (`html:not(.js) .rv` shows; the `js` flag is set by an inline script at the top of the nav part, so WordPress keeps it). Bar charts still start empty without JS.

**Side-by-sides:** `qa/shots/r1-sbs-<page>-<n>.jpg` (left r0, right r1; first three viewport bands of each page, desktop). The r0 full-page shots are in `qa/shots/before/`.

**Graphics rebuilt in our Iso Line language:** Calico (non-coherent fabric), Cashmere (cache-coherent), Chiffon-AI (custom-protocol multicast), NeuraScale (scale-up/out switch, also the large home panel), D2D IP (die-to-die), Hardened delivery; technology `scale`, `tiles`, `multicast`; products `stack`. All keep their labels as Plex Mono annotations; only data packets move.

**Not rebuilt yet (still the proposal's art, recoloured):** products `sysmodel.webp` (SystemStudio), the product UI screenshots (`ui_*.webp`, real UI), the software diagrams Cache architecture / Fabric design / SoC integration (kept 2D by the duality rule, flattened to one blue), the unify explainer and radar (restyled, not redrawn), the film scenes (restyled only, by rule), `ns_tile`, `ppa_bars`, `latency`, `topology`, `unified`, `gap`, `fairness`, `d2d`, `neurascale` rasters (not referenced by the 10 pages as `<img>`; some are used inside films).

**Open for the user (not decided here):**
1. Interior floorplan columns: the 4.0 site draws 6/4/2 column lines on every section. v5 r1 draws only the frame lines and the section lines, because the proposal's inset card grids do not register to 6 columns and the lines would cross cards off-grid. Keep it this way, or re-grid the card rows to the columns?
2. Routers on layout crossings: crossings are plain (4.0 decision 24 Nov). The VI open question stands.
3. Eyebrow text colour: white with the Cyber dot (4.0 A10) rather than blue text.
4. Lenis on v5: on for mouse/trackpad only. Keep, or native scroll everywhere?
5. Hover lift: removed per this brief; the 4.0 site still uses a 4 px lift (A9).

**WordPress check (after `python3 wp.py`, one sequential `qa/wpshot.mjs` pass, VP=d,m, :9401):** all 10 pages load with no JS errors, no failed requests and no sideways scroll at 1440 and 390; page heights match `dist/` (within a few px, from the real post covers); the home product grid was checked by eye and matches dist. Scroll timing was measured on `dist/` only, not on WP.

**Known issues left:** Iso labels on phones are still small (about 9 px); "FORKS DEFERRED TO THE LAST ROUTER" overlaps a destination block in the Chiffon diagram; the hero mesh canvas is a second grid next to the frame lines (restyled to white and Cyber, not redrawn); the careers hero photo covers the frame lines; the film and NeuraScale canvases draw nothing until they first scroll into view (by design, so full-page screenshots show them empty); the proposal's type scale is unchanged (the 23 Nov fixed trial scale is not applied yet).
