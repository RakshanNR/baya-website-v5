# Baya Systems website v5 (WordPress)

> **This is the latest version of the v5 site.** Treat `main` as the single source of truth and don't keep separate copies.
>
> | | |
> |---|---|
> | Latest build | 18 Dec 2026 (changes 1–17) |
> | Staging | https://v4baya.wpenginepowered.com/ (WP Engine v4) |
> | On staging | Changes 1–12. Changes 13–17 (split section head, radar isolate, partner logos, footer type, floorplan trial) are in this repo and go live with the next upload. |
>
> Update this box with every deploy.

## What's here
- `theme/baya-systems/`: the WordPress theme exactly as deployed. Upload this folder to `wp-content/themes/` (SFTP, Overwrite), then clear the WP Engine cache.
- `build/`: the build pipeline that produces the theme.
  - The agency proposal (`src/`, never edited) plus our changes: `brand.py`, `changes.css`, `changes.js`, `type.css`, `header.css` and `floorplan-problem.css`.
  - The deploy scripts are `wp.py` and `deploy-local.py`.
  - The QA scripts and the release checklist are in `qa/` (see `qa/CHECKLIST.md`).
  - Note: `brand.py` also reads brand fonts, logos and the radar from the wider Baya 4.0 project folder, so a full rebuild runs on the build machine.

## Switches (for quick reverts)
These are at the top of `build/brand.py`. Set one to `False`, rebuild and redeploy to undo that change on its own.
- `RECOLOR`: brand colours (#0086FF, #09DEAB, #EE5023) in place of the zip's colours.
- `FLOORPLAN_PROBLEM`: the floorplan grid trial on Home "The numbers behind the bottleneck".

## How to contribute
- **Comments and requests:** open an Issue. Include the page, the section, the screen width and a screenshot.
- **Changes:** work on a branch, then open a Pull Request against `main`. Describe what changed and attach before/after screenshots. Run `qa/CHECKLIST.md` before asking for review.
- **Merging and deploying:** only the site owner merges to `main` and uploads to staging. Update the box at the top when you do.

## Rules
- Brand: Baya Visual Identity v2.1, plus the type sheet. Use Poppins 600 for headings, Manrope for body, eyebrows and buttons, and IBM Plex Mono only for technical values. Use one blue only, #0086FF.
- Never commit passwords, SFTP details or `.env` files.
