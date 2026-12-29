#!/bin/bash
# Every check on the finished builds, one after the other. Results go to $OUT.
cd "$(dirname "$0")"; mkdir -p "$OUT"; failed=0
serve() { (cd "$APP" && HOST=localhost PORT=5191 exec node dist-next/server/entry.mjs) > "$OUT/server.log" 2>&1 & server=$!; for _ in $(seq 60); do curl -s -o /dev/null http://localhost:5191/en/hobbies/skills && return; sleep 0.5; done; }
check() { name=$1; shift; echo "== $name"; "$@" 2>&1 | grep -v 'asked:' | cut -c1-260 | tee "$OUT/$name.txt"; [ "${PIPESTATUS[0]}" = 0 ] || { failed=$((failed + 1)); echo "   $name failed"; }; }
check from-live node from-live.mjs dist-live dist-next 5201
check new-version node pair.mjs dist-next dist-b 5202
check worker node worker.mjs dist-next 5203
check sheets node sheets.mjs dist-next 5204
serve; check offline node offline.mjs "$server"; kill "$server" 2>/dev/null
serve; export SITE=1 BASE=http://localhost:5191/en/hobbies/skills
check visit node check-visit.mjs
check keys node check-keys.mjs
check tabs node check-tabs.mjs
check clip node check-clip.mjs http://localhost:5191/en/hobbies/skills
check views node check-views.mjs http://localhost:5191
check phone node phone.mjs http://localhost:5191
node shots.mjs http://localhost:5191 "$OUT/new"
kill "$server" 2>/dev/null; echo "checks that failed: $failed"; exit "$failed"
