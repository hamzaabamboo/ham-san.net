#!/bin/bash
set -eu
here=$(cd "$(dirname "$0")" && pwd)
public=$here/../../public
site=${1:-http://127.0.0.1:4321}
export AGENT_BROWSER_SESSION=room-models
export AGENT_BROWSER_ARGS="--use-mock-keychain,--password-store=basic,--mute-audio,--use-angle=metal,--enable-gpu"
ab() { agent-browser "$@" 2>/dev/null; }
trap 'ab close >/dev/null || true' EXIT
curl -sf -o /dev/null "$site/en" || { echo "Start the dev server first: $site does not answer."; exit 1; }
for _ in 1 2 3; do ab open "$site/en/contact?roomEmbed=1" >/dev/null && break; done
ab eval 'import("/scripts/room-models/stills.ts").catch((error) => (window.failed = String(error))); 1' >/dev/null
state() { ab eval 'window.failed ?? (window.take ? "ready" : "")'; }
for _ in $(seq 1 240); do
  [ "$(state)" = '""' ] || break
  sleep 0.5
done
[ "$(state)" = '"ready"' ] || { echo "The room did not open: $(state)"; exit 1; }
save() {
  ab eval "take('$1', $2)" | python3 -c '
import base64, io, json, sys
from PIL import Image
text = sys.stdin.read().strip()
if not text.startswith("\"data:image"): sys.exit(1)
image = Image.open(io.BytesIO(base64.b64decode(json.loads(text).split(",", 1)[1])))
if sys.argv[1] == "front":
    for wide in (2400, 1280):
        scaled = image.resize((wide, wide * 4 // 5), Image.LANCZOS)
        scaled.save(f"{sys.argv[3]}/models/home/front-{sys.argv[2]}-{wide}.webp", quality=80, method=6)
else:
    image.save(f"{sys.argv[3]}/images/room/model-{sys.argv[1]}-{sys.argv[2]}.webp", quality=84, method=6)
' "$1" "$3" "$public"
}
for name in ${NAMES:-front projects photos notes events hobbies about contact tags}; do
  for light in day night; do
    night=$([ $light = night ] && echo true || echo false)
    for try in 1 2 3 4; do
      if save "$name" "$night" "$light"; then break; fi
      [ $try = 4 ] && { echo "No picture for $name, $light."; exit 1; }
      sleep 2
    done
  done
done
