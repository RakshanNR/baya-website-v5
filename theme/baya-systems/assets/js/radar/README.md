# Benefits radar (BayaRadar)

Copied 2026-11-17 from the staging embed (rakshannr.github.io/Why-Baya-Better); redesigned 2026-11-25 in the 4.0 web language (one blue for Baya, grey outlines for the alternatives, hairlines on the floorplan, design chips, grow-in on enter, morph on switch, reduced-motion = final state).
Mounts natively into any `.c-radar` element (no iframe). Audited: no network calls, fonts come from the page. Styles: `assets/css/baya-pages.css` (Benefits radar).
Numbers live in `data.js` only. Loaded by functions.php on pages that contain the radar (filter `baya_radar_pages`).
`fallback.html` is the static no-JS view (all designs), generated from `data.js` by `setup/pages/technology.py` on every build and printed into `.c-radar` by `inc/patterns.php`. Rebuild the page after changing `data.js`.
