#!/bin/bash
set -eu
here=$(cd "$(dirname "$0")" && pwd)
base=$1
out=$2
at=$3
shift 3
steps=$(python3 -I - "$@" <<'PY'
import json, sys
plain = ".room-controls,.room-header,.room-hud,[data-room-target-labels],.room-footer,[data-room-reticle],[data-room-hint],[data-room-light-control]{visibility:hidden!important}"
steps = [["go", "/en/room"], ["ready"], ["wait", 6500],
         ["eval", f"document.head.insertAdjacentHTML('beforeend','<style>{plain}</style>');1"]]
for spot in sys.argv[1:]:
    name, values = spot.split(":")
    v = [float(x) for x in values.split(",")]
    fov = v[6] if len(v) > 6 else 40
    steps += [["eval", f"window.roomView={{eye:{v[:3]},aim:{v[3:6]},fov:{fov}}};1"], ["wait", 420], ["shot", name]]
print(json.dumps(steps))
PY
)
LIMIT=${LIMIT:-75} bash "$here/run.sh" walk "$base" "$steps" --at "$at" --out "$out" | grep -v '^> ' || true
