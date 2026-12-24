#!/bin/bash
set -eu
here=$(cd "$(dirname "$0")" && pwd)
done=$here/../../src/assets/stills
out=$(mktemp -d)
site=${1:-http://127.0.0.1:4321}
export AGENT_BROWSER_SESSION=room-models
export AGENT_BROWSER_ARGS="--use-mock-keychain,--password-store=basic,--mute-audio,--use-angle=metal,--enable-gpu"
ab() { agent-browser "$@" 2>/dev/null; }
trap 'ab close >/dev/null || true; rm -rf "$out"' EXIT
curl -sf -o /dev/null "$site/en" || { echo "Start the dev server first: $site does not answer."; exit 1; }
for _ in 1 2 3; do ab open "$site/en/contact?roomEmbed=1" >/dev/null && break; done
begin() { ab eval 'window.making = true; import("/scripts/room-models/stills.ts").catch((error) => (window.failed = String(error))); 1' >/dev/null; }
state() { ab eval 'window.failed ?? (window.take ? "ready" : window.making ? "" : "reloaded")'; }
begin
for _ in $(seq 1 240); do
  case $(state) in
    '""') ;;
    '"reloaded"') begin ;;
    *) break ;;
  esac
  sleep 0.5
done
[ "$(state)" = '"ready"' ] || { echo "The room did not open: $(state)"; exit 1; }
save() {
  case $1 in
    missing) call="lost($2)" ;;
    hobby-*) call="closeup('${1#hobby-}', $2)" ;;
    *) call="take('$1', $2)" ;;
  esac
  ab eval "$call" | python3 -c '
import base64, io, json, sys
from PIL import Image
text = sys.stdin.read().strip()
if not text.startswith("\"data:image"): sys.exit(1)
image = Image.open(io.BytesIO(base64.b64decode(json.loads(text).split(",", 1)[1])))
name, light, out = sys.argv[1:4]
kinds = {"front": ((900, 1700), 42, (1280, 80)), "missing": ((960, 1904), 44, (1280, 76)), "hobby": ((640, 1280), 48, (960, 78))}
wide, fine, spare = kinds.get(name.split("-")[0], ((600, 1200), 46, (800, 76)))
at = lambda width: image.resize((width, round(width * image.height / image.width)), Image.LANCZOS)
for width in wide:
    at(width).save(f"{out}/{name}-{light}-{width}.avif", quality=fine, speed=4, subsampling="4:4:4")
at(spare[0]).save(f"{out}/{name}-{light}.webp", quality=spare[1], method=6)
' "$1" "$3" "$out"
}
hobbies=$(ab eval 'Object.keys(closeups).map((name) => `hobby-${name}`).join(" ")' | tr -d '"')
for name in ${NAMES:-front projects photos notes events hobbies about contact tags missing $hobbies}; do
  for light in day night; do
    night=$([ $light = night ] && echo true || echo false)
    for try in 1 2 3 4; do
      if save "$name" "$night" "$light"; then break; fi
      [ $try = 4 ] && { echo "No picture for $name, $light."; exit 1; }
      sleep 2
    done
  done
done
cp "$out"/* "$done"/
