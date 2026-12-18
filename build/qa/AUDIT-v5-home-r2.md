# Baya v5 home audit, round 2 (17 Dec 2026)

Scope: the home page only (`dist/index.html` over file://, then WordPress on :9401). The other nine pages are unchanged.
Checked at 360, 390, 768, 1280×720, 1440×900 and 1920×1080 against VI v2.1 + MVA v2.0 + decisions, the r1 container system, and the two references (Sigil, The Decimal Capital; patterns only).
Plan: `home/PLAN.md`. Tools added: `qa/homeshot.mjs` (full-page shots at the six widths), `qa/homeview.mjs` (viewport shots at a scroll target, `RM=1` for reduced motion), `qa/homealign.mjs` (text closer than 15 px to a hairline, frame continuity, tap targets, heading order, images without size).

## What r1 left on the home (the reasons for r2)

| # | Rank | Where | Issue | Why it matters | Fix in r2 |
|---|---|---|---|---|---|
| 1 | Blocker | Whole page | Passes the rules but plain: eleven centred or left blocks of dotted cards on one dark ground, no brand image, no change of rhythm. | A first-time architect or investor sees a template, not a silicon company. | Rebuilt by hand on one visible grid with a 3D family, light and dark sections and four different section patterns. |
| 2 | Major | Whole page | The floorplan was only two frame lines; content was not registered to anything. | Our core layout idea was not visible. | Six full-height column hairlines through every section and over imagery; label in column 1; content on column lines. |
| 3 | Major | Hero | Abstract mesh canvas; no silicon. | The product is physical; the hero showed none of it. | Package render (lid landing) from Chip Assembly v1 in the right four columns. |
| 4 | Major | KPIs | Four equal boxes in a strip. | Same-y; the numbers do not land. | Numbers on Cyber ticks on the column lines, staggered over rows, with empty cells and a macro render in column 6. |
| 5 | Major | Problem | Time-to-market and energy were tracks with a fill. | They read as progress bars (never used on Baya web). | Drawn as dimension lines with end ticks; lengths keep the same data. |
| 6 | Major | Why Baya | Four icon cards. | The four reasons carried no image and no moment. | Pinned step sequence on desktop with the render scrubbing through die, assembly, package and system; numbered rows elsewhere. |
| 7 | Major | Products | Nine small cards; the Iso Line diagrams were thumbnail size. | Our best diagrams were unreadable. | One tabbed canvas: the diagram at four columns wide, the tab list in two groups. |
| 8 | Major | Markets | 2×2 icon cards plus an odd fifth. | Uneven, generic. | Five full-width numbered rows on the grid, with the exploded-stack render beside the heading. |
| 9 | Minor | What's new | `h4` under `h2`. | Heading order skipped a level. | `h3`. |
| 10 | Minor | Nav | 78 % carbon over a white section reads grey. | Looks washed out. | 94 % on the home. |

## Findings on the r2 build, and what was done

| # | Rank | Where (viewport) | Issue | Fix |
|---|---|---|---|---|
| A1 | Blocker | Why Baya, pinned (all desktop) | Column lines inside the pinned stage were drawn 40 px in from the frame (width resolved against the stage, not the section). | Stage lines use the stage's own width. |
| A2 | Major | Markets (1024 and up) | Auto-placement pushed the heading under the rows; the grey narration line ran over the render. | Explicit rows; the render fades out across column 4, so the heading stays on white. |
| A3 | Major | Hero (1024 and up) | The render's top edge showed as a hard grey band. | Masks moved onto the image (left and top fade into carbon). |
| A4 | Major | Hero (under 1024) | The render came first and sat under the nav, with a gap before the headline. | Order: copy, render, product strip. |
| A5 | Major | Final CTA | The render showed as a lighter rectangle (its black is darker than carbon, its top lighter). | Lighten blend plus a top fade. |
| A6 | Major | Why Baya, inactive steps | 36 % opacity text failed contrast. | Inactive steps use the `--dim` colour (about 4.9:1 on white); the active one is black on the hatched cell. |
| A7 | Major | Frame (all) | The six-column frame is rounded to a multiple of 6 px, so it sat 2 px off the nav and footer frame. | The home sets `--fw` once; nav, footer and sections share it (logo, labels and footer all start at x = 90 at 1440). |
| A8 | Major | Phone (under 768) | A centre column line ran through every paragraph and chart. | Frame lines only under 768; two-up blocks (product strip, partner wall) carry their own divider. |
| A9 | Minor | What's new (768 and up) | The middle card was 24 px wider, so covers and titles did not line up. | Equal card widths. |
| A10 | Minor | What's new (WordPress) | 2:1 cover box cropped the real post graphics. | Box uses the graphics' own ratio (1920:1158). |
| A11 | Minor | "All news" link, film play button | 22 px and 36 px tap targets. | 44 px. |
| A12 | Minor | Products (short laptop) | Product name and line sat at the bottom of the canvas, below the fold. | Top of the text column. |
| A13 | Minor | Products card mode | Corner brackets drew on a `display:contents` wrapper. | Brackets only in tab mode. |

## VI ten checks

| # | Check | Result |
|---|---|---|
| 01 | One band field, one direction | Pass: no band fields on the page. |
| 02 | Content in the dies, channels carry only the fabric | Pass, with one decision to confirm: display headings (H1, H2) may cross an interior column line (the lines run under type, over imagery). Body text is held inside its columns except ledes that span two columns. |
| 03 | 60 / 30 / 10, one yellow at most | Pass: no yellow on the home. Blue is small (ticks, dots, links, data); the page is neutral-led. |
| 04 | Teal only for connections, orange only for warnings | Pass: no teal; orange only on the 5 % first-silicon bar. |
| 05 | Ordered texture | Pass: 16 px mesh fill and the 7 px hatch only. |
| 06 | Photos | Not applicable. |
| 07 | Partner pieces | Not applicable (partner wall keeps the proposal's marks). |
| 08 | 3D: bare dies, one scale, data only in silicon | Pass for the renders used (existing Chip Assembly v1 frames). The board frame (step 04) shows data only inside the package. |
| 09 | Poppins headlines, Manrope body and eyebrows, Plex Mono technical only | Pass: mono is used for section numbers, values, dates, chart labels and partner categories. |
| 10 | Real copy only | Pass: proposal copy word for word; no label added beyond section numbers. Image alt texts are new (descriptive, no claims). |

Later decisions: one blue (pass; the tabs' product marks and renders are graphics); no `+` corners (corner brackets are L shapes); no progress bars, rails or trails (pass: the section numbers and step numbers are static text; the film's scene squares are r1's); no-tagline logo (pass).

## Measured

- Sideways scroll: 0 at all six widths. JS errors: none (dist and WordPress). Failed requests on WordPress: none.
- Heading order in `<main>`: `1 2 2 3×6 2 3×4 2 2 2 3×5 2 3×3 2 2` (one H1, no skipped level). Images without width/height: 0.
- Text within 15 px of the left of a hairline: 0 at 390, 1440 and 1920 (one headline wrap at 1920 starts 9 px after a column line; headings may cross).
- Scroll (scripted wheel, 100 px steps, GPU raster; frames over 17 / 33 / 50 ms, worst): final run desktop 1440 = 0 / 0 / 0, worst 16.8 ms (430 frames); phone 390 = 0 / 0 / 0, worst 16.8 ms (816 frames); mean 16.7 ms on both. r1 was 2 / 0 / 0, worst 33 ms (desktop) and 1 / 0 / 0 (phone). Earlier r2 runs: two more desktop runs at 0 / 0 / 0, one with a single 67 ms frame and two with a single 33 ms frame (not reproduced).
- Reduced motion: no pin, no sequence download (0 frame requests), no marquee, no hero scale.
- No JavaScript: all content visible; Why Baya is numbered rows; products are a grouped card grid with all nine links.
- Keyboard: product tabs follow the tab pattern (arrows, Home, End); every panel keeps its link.

## Open (not fixed in r2)

| # | Rank | Item |
|---|---|---|
| O1 | Major | CacheStudio's 2D diagram (proposal art) still uses bars on tracks that can read as progress. Now shown large in the product canvas, so it is more visible than in r1. Needs a redraw in `v5_art.py` or `brand.py`. |
| O2 | Major | The white exploded-stack render in Markets comes from a file still being worked on today (`hero_loop/chip-exploded-stack-hero.png`). Confirm it may be used, or swap the still. |
| O3 | Minor | The product marks in the tab list (`ic-*.webp`, hue-shifted in r1) are soft at 34 px and look alike. Final marks are an r1 open item. |
| O4 | Minor | At 768–1023 the six column lines run behind two-up cells; chart labels inside a cell can sit 6–10 px from a page line. |
| O5 | Minor | The footer keeps the shared five-group layout and is not registered to the six columns (shared markup; a home-only regrid would need the brand block to span two columns). |
| O7 | Minor | The second WordPress shot pass timed out once (single-worker server busy); a single request and the repeat pass were clean. The `r2-home-after-*` dist shots predate one 1-line fix (film play button no longer shrinks at 360). |
| O6 | Minor | Step pictures in Why Baya are the camera journey of one film; they illustrate the section as a whole rather than each claim. Dedicated stills per claim would need new renders. |
