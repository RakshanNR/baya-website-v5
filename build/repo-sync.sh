#!/bin/zsh
# Copies the latest v5 build into the team repo (Repo/baya-website-v5): the deployable theme + the build pipeline.
# Leaves out generated/heavy folders (dist, QA screenshots, scratch, deploy zip). Commit + push are done by hand.
set -e
W=~/DevSandbox/"Projects/Baya Systems 4.0/WordPress"
R=~/DevSandbox/"Projects/Baya Systems 4.0/Repo/baya-website-v5"
rsync -a --delete --exclude .DS_Store "$W/site-v5/wp-content/themes/baya-systems/" "$R/theme/baya-systems/"
rsync -a --delete --exclude .DS_Store --exclude dist --exclude 'qa/shots' --exclude .work --exclude .bak-r2 --exclude deploy/baya-systems.zip --exclude __pycache__ "$W/v5/" "$R/build/"
echo "synced to $R"
