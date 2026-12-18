# v5 home r2: plan (17 Dec 2026)

Goal: the proposal home, word for word and in its section order, rebuilt by hand on one visible grid.
References (patterns only, no art or code): Sigil (Framer template) and The Decimal Capital. Our visual identity wins every conflict.

## How it is built
- `home/main.html`: the hand-built `<main>` body. Tokens such as `{{emblem:calico}}`, `{{ico:0}}`, `{{cover:0}}`, `{{gap}}` are filled by `brand.py home()` from the processed proposal index, so the proposal's own SVGs (Iso Line emblems, icons, covers) are reused, never copied by hand.
- `home/home.css` is appended to `dist/assets/css/baya-v5.css`; `home/home.js` is appended to `dist/assets/js/site.js`. Every rule uses `h-` classes or `body[data-page=index]`, so the other 9 pages are untouched.
- `home/img/` holds the optimised 3D stills and the scroll sequence; `brand.py` copies them to `dist/assets/img/`. `wp.py` picks everything up unchanged.

## The grid (Decimal: the grid is the whole layout)
- r1 frame kept: gutters 16 / 32 / 40, cap 1840, frame inset 48 / 32 / 20.
- New: six floorplan columns as full-height hairlines through every section and over imagery (under 768 only the frame lines run, because every block is full width there and a centre line would cut through body text). Frame width is rounded to a multiple of 6 px so the lines and the content tracks land on the same pixels.
- Section label (eyebrow, dot + caps) always in column 1; content starts on a column line. Text sits 24 px from an interior column line (48 px between two texts across a line) and 48 px from a frame line.
- Section numbers 01–11 in mono in the left gutter at 1200 and up (static text, never a progress indicator); inline before the label below that.
- Sections are cells, not cards: hairline walls on column lines, no radius. Radius 4 for tags, buttons and covers; 14 for the film.
- Light and dark mix: dark for hero to problem, products, NeuraScale and the final CTA; white for Why Baya, markets, news and partners.

## Section by section
| # | Proposal content (kept word for word) | Pattern | In our language |
|---|---|---|---|
| 01 | Hero: eyebrow, H1, lede, two CTAs, WeaveIP / WeaverPro lockups | Sigil hero + Decimal render hero | H1 two-tone (white, then grey narration). Package render (lid landing) in the right four columns, faded into carbon on the left, grid lines over it, corner brackets. Lockups in a line-to-line strip registered to columns. |
| 02 | Four KPIs | Decimal numbers on vertical ticks, staggered, empty cells | Poppins numbers on a Cyber tick that sits on the column line; four different columns and rows; a tall macro render of a die-to-die link in column 6. |
| 03 | The 30-second story (film) | Label column + framed media | The proposal film unchanged, in columns 2–6. |
| 04 | Explore the problem: gap, energy, paths explorer, specs, time to market, risk | Sigil bento with big numbers + live grid | Cells on the column lines. Energy and time-to-market drawn as dimension lines (not filling bars). Paths explorer stays live (slider + canvas). Specs as a grid of square cells, the open one hatched. |
| 05 | Why Baya: four reasons | Sigil pinned step sequence + Decimal numbered rows | Light section. Pinned on desktop: steps listed at the left (active cell hatched), the Chip Assembly render moves with scroll through die, assembly, package and system. Without JS, on touch widths and under reduced motion: numbered rows (number / still / text). Heading stays inside the pinned stage. |
| 06 | Two pillars: 6 WeaveIP + 3 WeaverPro products, All products | Sigil tabbed platform canvas | Tab list in columns 1–2 (two groups with their logos, badges and tag lines); one canvas with the product's Iso Line diagram, name, line and Explore link. All nine panels stay in the HTML; under 1024 they are a card grid. |
| 07 | NeuraScale feature | Sigil split with corner brackets | Iso Line diagram cell left, headline right; the whole row is the link, as in the proposal. |
| 08 | Markets: five markets, All markets | Decimal full-width numbered rows | Light section. Exploded-stack render (white) beside the heading; rows of number / icon / name / line / arrow. |
| 09 | What's new: three cards, All news | Cells on the grid | Light. Three two-column cells; `<div class="cv">` kept so wp.py swaps in the real post graphics. |
| 10 | Partner ecosystem: 12 partners, awards marquee | Sigil logo row + ticker strip | Light. One partner per column cell, two rows, line to line; awards in a hairline strip. |
| 11 | Final CTA | Sigil big dark CTA | Display-size two-tone headline on the grid, the sealed package in the dark at the right. |
| — | Footer | Shared markup | Unchanged markup; frame lines as r1. |

## 3D family
One object, one camera journey (Chip Assembly v1, existing renders only): die pair → assembly → sealed package → system board. Used in 01, 02, 05, 08 and 11.

## Motion
Only the render scrub (05), the hero render's slow scale, the proposal's own film, the paths explorer, the Iso Line data packets and the awards strip move. No progress bars, rails or trails. Reduced motion: no pin, no scrub, no marquee.
