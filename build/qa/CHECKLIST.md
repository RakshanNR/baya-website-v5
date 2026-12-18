# v5 pre-release checklist (run every round)

Started 18 Dec 2026. Run every item before a v5 build goes anywhere beyond the local sites. Paths are relative to `WordPress/v5/`.
Browser scripts: `PLAYWRIGHT_BROWSERS_PATH=~/DevSandbox/Tools/screenshot/browsers node qa/<script>`.

## Build and deploy
- [ ] `python3 brand.py` → `python3 wp.py` → `python3 deploy-local.py` all run without an assertion. The asserts guard the zip markup we patch.
- [ ] `node qa/v4check.mjs http://127.0.0.1:9401/`: all 10 pages `ok`, with no JS errors, no 4xx responses and no failed requests. The radar shows 11 chips and the nav frame is present.
- [ ] The served files are the new build: `assets/v5/css/baya-v5.css` on :9401 contains the latest change comment.

## Content accuracy
- [ ] **Award names and years in the footer match the official award or press release (Frost & Sullivan wording).**
  - Source used on 18 Dec: Frost & Sullivan's own press release, "Baya Systems receives Frost & Sullivan's 2025 Global Semiconductor IP Interconnect Solutions Technology Innovation Leadership Recognition" (frost.com, linked from the live /awards/ page; copy in `Website/content/live/awards.md`).
  - Baya's press-release boilerplate agrees: "Frost & Sullivan's 2025 Technology Innovation Leader award in semiconductor IP interconnect" (`Website/_work/posts/_list-press.json`).
  - The logo's "2025 Best Practices Award" is Frost & Sullivan's programme name, not the award name. The caption must not say "Innovation 2025".
  - The full official name goes in the alt and title text: `AWARDS` in `brand.py`.
- [ ] Every award in the footer is also on the live /awards/ page, with the same year. On 18 Dec there were 7: Elektra 2026, EPDT 2025, Frost & Sullivan 2025, EE Times Silicon 100, Andes Partner of the Year 2025, SBT Top 13 AI/ML Startups 2026 and ISO 9001:2015.
- [ ] Award tiles are real logos from our own files, never redrawn or faked. Sources are listed in the `AWARDS` comment.
- [ ] Logos: the header and footer both use our no-tagline white logo (`baya-logo-white.svg`), and the favicon is the Baya mark (`favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`). The WeaveIP icon is not the favicon.

## Type (Website/docs/Typography Rules.md)
- [ ] `node qa/typecheck.mjs 390,1024,1440` reports:
  - exactly 1 H1 on each page;
  - one H2 size per width (44, 38 or 28);
  - only Poppins, Manrope and IBM Plex Mono in use;
  - nothing under 13 px, apart from the footer bar's 12 px legal text.
- [ ] **Footer type** (`node qa/foottype.mjs http://127.0.0.1:9401 390,1024,1440` reports "mismatched styles: 0" on all 10 pages):
  - column titles and the Recognition tag = Caption, Manrope 700 13 uppercase .06em;
  - menu links = Nav / Button-link, Manrope 600 15 / 1.2 (never Label 14, never Mono);
  - the blurb under the logo and the newsletter input = Body (500, 17/16/15, 1.55); award captions = Label 14; legal bar = 12;
  - no Inter, JetBrains Mono or inline px sizes win in the footer. Rules: change 14 at the end of `type.css`.
- [ ] Mono is used only for values, codes, counters and chart or diagram labels. Allowed today: "MOESI" (protocol) and the Products ".fb" diagram blocks.
- [ ] The hero WeaveIP | WeaverPro captions sit on the wordmark baseline, within 0.5 px. `qa/baseline.mjs` measures this. The offset lives in changes.css and depends on the caption font.

## Layout
- [ ] `node qa/layoutaudit.mjs` at 360, 390, 768, 1024, 1280, 1440 and 1920:
  - `sx:0` everywhere, so no page scrolls sideways;
  - no new clips or overlaps. Known and accepted: the Products code sample scrolls inside its window.
- [ ] The header mirrors the content:
  - the logo's left edge and the Contact us CTA's right edge sit on the content edges (0 px at 768 to 2560, measured by `qa/headeredges.mjs`);
  - the menu fits on one line from 981 px.
- [ ] `node qa/capsules.mjs`: every capsule (sub-nav links, tabs, pills, chips, radar chips) holds its content with at least 12 px of clearance on each side and centred vertically. This includes the WeaveIP and WeaverPro logo links in the Products sub-nav.
- [ ] Products dropdown: the WeaveIP and WeaverPro logos read at the same letter height (WeaverPro box = 0.979 × WeaveIP).
- [ ] Products CacheStudio table: values never wrap, and from 600 px up the table fits its card. Under 600 px it scrolls inside the card, as the zip does.
- [ ] Home "Risk" chart: the "~30% norm" rule sits at 86% (30 of 33), and no value label touches it.

## Animated diagrams
- [ ] **Moving dots ride on their lines.**
  - `node qa/dotsync.mjs after 360,768,1024,1440,1920` samples 40 frozen frames per dot, at every width, and must report "over 1px: 0". Each dot's centre has to be within 1 px of its connector, or inside a node box.
  - `python3 qa/dotpaths.py dist` runs the same check on the geometry alone, with no browser.
  - On 18 Dec there were 86 dots (41 distinct) on Home, Products, Markets and News, all SMIL `animateMotion`. There is no Lottie on the v5 pages.
  - Fixed that day: CACHE-COHERENT FABRIC (yellow dot) and SCALE-UP/OUT SWITCH (white and yellow dots), in `DOT_PATHS` in brand.py.
- [ ] Dot timing is unchanged from the zip: same `dur` and `begin`. Dots start and end inside their nodes.

## Brand
- [ ] Colours: `RECOLOR = True` in brand.py.
  - Only #0086FF blue, #09DEAB teal and #EE5023 orange, plus the zip's amber, violet, pale tints and navies.
  - To check: `python3 qa/colours.py <before-dist> dist` gives 0 for every source colour in BRAND_MAP.
- [ ] Eyebrows use the 6 px square #0086FF dot: no rotation, no glow.
- [ ] No progress bars, timers, rails or scroll bars have been added, and no new glows or shadows.
- [ ] Motion:
  - the radar cycles every 3.5 s while it is on screen, pauses on hover or focus, and stops after a click;
  - nothing moves under reduced motion (`node qa/radarauto.mjs`).

## Interactions
- [ ] **Radar isolate works** (`node qa/radarisolate.mjs after 390,768,1024,1440 http://127.0.0.1:9401` → "radar isolate: all ok"):
  - each of the 5 corners has a bubble with a hit area of at least 24 px on screen;
  - clicking a corner (or its axis label, or a metric row) shows that metric alone: blue spoke, bubble and label, a flat tint on
    its slice, and the panel lists the selected design's numbers per alternative; clicking it again, or "All metrics", goes back;
  - the design chips still isolate one design, and with a metric open they keep it;
  - Enter and Space work on a focused corner, with a visible focus ring; the auto-cycle stops after any of these;
  - no overflow, no clipped axis labels, no JS errors. Source: `radar/baya-radar.js` (v5 copy; the 4.0 theme file is untouched).

## Brand assets
- [ ] **Partner logos are official** (`node qa/partners.mjs after` → "partners: all ok" at 360-1920 on Home and Company):
  - every partner logo comes from the partner's own kit or site, unchanged (white versions only where the partner publishes
    one); sources in `partners/SOURCES.md`; never redrawn or recoloured;
  - alt text = the partner name; each logo is centred in its tile and fits it; heights are set optically by `partner_logos()`.
  - Partners with no official dark-ground file stay as the zip's text wordmark until we get one (list in SOURCES.md).

## Shots
- [ ] Before and after shots go in `qa/shots/<date>/` (`node qa/round1218.mjs before|after`): home hero, an eyebrow section, the footer, the header at 1024, 1440 and 1920, the Products dropdown, the CacheStudio table at 1024, the risk chart and the radar.
