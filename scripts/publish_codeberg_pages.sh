#!/usr/bin/env bash
# ------------------------------------------------------------------------------
#+ Authors: 	Ran# <ran.hash@proton.me>
#+ Created: 	2026/12/23 14:48:51.292538
#+ Revised: 	2026/12/23 14:48:51.292538
# ------------------------------------------------------------------------------

# Publishes docs/ of the committed main to the "pages" branch, which Codeberg Pages serves.
# GitHub and GitLab publish docs/ by themselves on every push; run this after pushing main to Codeberg.
set -euo pipefail
cd "$(dirname "$0")/.."

git fetch --quiet codeberg pages
published=$(git rev-parse FETCH_HEAD)
tree=$(git rev-parse main:docs)
if [ "$tree" = "$(git rev-parse "$published^{tree}")" ]; then
  echo "Codeberg Pages is already up to date"
  exit 0
fi
sign=()
if [ "$(git config --type=bool commit.gpgsign || true)" = true ]; then sign=(-S); fi
commit=$(git commit-tree "${sign[@]}" -p "$published" -m "[C] sync docs/ to Codeberg Pages" \
  -m "chore: publish docs/ of $(git rev-parse --short main)" "$tree")
git push codeberg "$commit:refs/heads/pages"
