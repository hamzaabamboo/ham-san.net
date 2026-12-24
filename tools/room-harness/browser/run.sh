#!/bin/bash
set -eu
here=$(cd "$(dirname "$0")" && pwd)
script=$1
shift
for _ in $(seq 1 60); do
  agent-browser session list 2>/dev/null | grep -q room-check || break
  sleep 1
done
export AGENT_BROWSER_SESSION=room-check-$$
export AGENT_BROWSER_ARGS="--use-mock-keychain,--password-store=basic,--mute-audio,--use-angle=metal,--enable-gpu"
[ -z "${NO3D:-}" ] || AGENT_BROWSER_ARGS="$AGENT_BROWSER_ARGS,--disable-3d-apis"
unset AGENT_BROWSER_HEADED || true
trap 'agent-browser close >/dev/null 2>&1 || true' EXIT
for _ in 1 2 3; do
  agent-browser open about:blank >/dev/null 2>&1 && break
  sleep 1
done
limit=$(command -v timeout || command -v gtimeout || true)
CDP_URL=$(agent-browser get cdp-url 2>/dev/null) ${limit:+"$limit" "${LIMIT:-60}"} node "$here/$script.mjs" "$@"
