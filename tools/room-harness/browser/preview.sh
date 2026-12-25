#!/bin/bash
set -eu
port=${1:-4392}
root=$(cd "$(dirname "$0")/../../.." && pwd)
app=$root/apps/astro
copy=${TMPDIR:-/tmp}/room-preview-$port
heavy=$HOME/.awesome-agent/meta/heavy
[ -x "$heavy" ] || heavy=
cd "$app"
[ -f .env ] && set -a && . ./.env && set +a
export PUBLIC_ROOM_FREE_VIEW=${FREE_VIEW-1} ASTRO_TELEMETRY_DISABLED=1 DO_NOT_TRACK=1
$heavy ./node_modules/.bin/astro build >"$copy.log" 2>&1 || { tail -15 "$copy.log"; exit 1; }
old=$(lsof -tnP -iTCP:"$port" -sTCP:LISTEN || true)
[ -n "$old" ] && kill $old
mkdir -p "$copy"
rsync -a --delete dist "$copy/"
sed '/^warm()/,$d' server.mjs >"$copy/server.mjs"
cp "$root/tools/room-harness/browser/preview-front.mjs" "$copy/"
cd "$copy"
HOST=127.0.0.1 PORT=$port NODE_ENV=production perl -MPOSIX -e 'fork and exit; POSIX::setsid(); open STDIN, "<", "/dev/null"; open STDOUT, ">", $ARGV[0]; open STDERR, ">&STDOUT"; exec "node", "preview-front.mjs"' "$copy.serve.log"
for _ in $(seq 1 40); do
  curl -s -m 5 -o /dev/null "http://127.0.0.1:$port/en" && echo "http://127.0.0.1:$port/en" && exit 0
  sleep 0.3
done
exit 1
