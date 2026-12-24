#!/usr/bin/env bash
# ------------------------------------------------------------------------------
#+ Authors: 	Ran# <ran.hash@proton.me>
#+ Created: 	2026/12/23 14:48:51.055423
#+ Revised: 	2026/12/24 09:39:42.706676
# ------------------------------------------------------------------------------

# Every check of this repo, side by side. It runs here before each push, and on GitHub for pull requests.
# Usage: scripts/ci.sh [scripts|tests|texts|page]...   (no name: all of them)
set -euo pipefail
cd "$(dirname "$0")/.."

ruff() { uvx ruff@0.17.8 "$@" --preview --line-length 120 scripts tests; }
test_run() { uv run --no-project --python 3.13 --with pytest==9.2.0 --with playwright==1.66.1 "$@"; }

check_scripts() { npx --yes eslint@10.17.0 docs/js; }
check_tests() { ruff check && ruff format --check; }
check_texts() { test_run pytest -q -p no:cacheprovider tests/test_texts.py; }
check_page() {
  test_run playwright install ${CI:+--with-deps} --only-shell chromium &&
    test_run pytest -q -p no:cacheprovider tests/test_page.py
}

[ $# -gt 0 ] || set -- scripts tests texts page
logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT
declare -A jobs=()
for name in "$@"; do
  "check_$name" >"$logs/$name" 2>&1 &
  jobs[$name]=$!
done
failed=0
for name in "$@"; do
  if wait "${jobs[$name]}"; then echo "== $name: ok"; else echo "== $name: FAILED"; failed=1; fi
  cat "$logs/$name"
done
exit $failed
