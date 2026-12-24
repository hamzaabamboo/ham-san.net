#!/bin/bash
set -eu
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../../.." && pwd)
site=${1:-http://127.0.0.1:4321}
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
curl -sf -o /dev/null "$site/en/namecard/all" || { echo "Start the site first: $site does not answer."; exit 1; }
"$root/tools/room-harness/browser/run.sh" ../../../apps/astro/scripts/namecards/shoot "$site" "$out"
python3 "$here/pack.py" "$out" "$here/../../src/assets/cards"
