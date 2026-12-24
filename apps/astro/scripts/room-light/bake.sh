#!/bin/bash
set -eu
here=$(cd "$(dirname "$0")" && pwd)
out=$here/../../src/assets/room
url=${1:-http://127.0.0.1:4321/en/}
export AGENT_BROWSER_SESSION=room-light AGENT_BROWSER_INIT_SCRIPTS=$here/hook.js
export AGENT_BROWSER_ARGS="--use-mock-keychain,--password-store=basic,--mute-audio,--use-angle=metal,--enable-gpu"
ab() { agent-browser "$@" 2>/dev/null; }
kept=$(mktemp -d)
finish() {
  ab close >/dev/null || true
  for phase in day night; do
    [ -f "$out/light-$phase.bin" ] || mv "$kept/light-$phase.bin" "$out/" 2>/dev/null || true
  done
}
trap finish EXIT
curl -sf -o /dev/null "$url" || { echo "Start the dev server first: $url does not answer."; exit 1; }
for phase in day night; do
  if [ -f "$out/light-$phase.bin" ]; then mv "$out/light-$phase.bin" "$kept/"; fi
done
ab open about:blank >/dev/null
ab set viewport 1200 750 >/dev/null
ab open "$url" >/dev/null
ab wait '[data-room-home]' >/dev/null
ab eval "$(cat "$here/bake.js")" >/dev/null
result='""'
for _ in $(seq 1 90); do
  result=$(ab eval "window.bakeResult ?? ''")
  if [ "$result" != '""' ] && [ -n "$result" ]; then break; fi
  sleep 1
done
echo "$result" | python3 -c '
import base64, gzip, json, sys
text = json.loads(sys.stdin.read())
if not text or text.startswith("ERR"): sys.exit(text or "no result")
for phase, item in json.loads(text).items():
    data = gzip.compress(base64.b64decode(item["data"]), 9, mtime=0)
    open(f"{sys.argv[1]}/light-{phase}.bin", "wb").write(data)
    print(phase, item["size"], "mean", round(item["mean"], 3), len(data), "bytes")
' "$out"
