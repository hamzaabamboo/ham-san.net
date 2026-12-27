#!/usr/bin/env bash
set -euo pipefail

address() {
  docker inspect --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' "$1"
}
app=$(address "${1:?expected the test app container}")
store=$(address "${2:?expected the test store container}")
test -n "$app"
test -n "$store"
temp=$(mktemp -d)
session="cms-$RANDOM-$$"
browser() { "$temp/agent-browser" --session "$session" "$@"; }
finish() {
  if [ "$?" -ne 0 ] && declare -F summary >/dev/null; then summary; fi
  if [ -x "$temp/agent-browser" ]; then browser close >/dev/null || true; fi
  rm -f "$temp/browser.tgz" "$temp/agent-browser"
  rmdir "$temp"
}
trap finish EXIT

curl -fsSL --retry 3 --max-time 60 \
  https://registry.npmjs.org/@agent-browser/cli-linux-x64-gnu/-/cli-linux-x64-gnu-0.45.1.tgz \
  -o "$temp/browser.tgz"
checksum=$(openssl dgst -sha512 -binary "$temp/browser.tgz" | openssl base64 -A)
test "$checksum" = 'Qx8QtvN/t893L5IlOCPhM5N36k0687ER++Ha+z/80i7k9WiFbEwYM/uPbBuJIRntuoc6mHI5TSxeBNFm4RaQvA=='
tar -xzf "$temp/browser.tgz" -O package/bin/agent-browser > "$temp/agent-browser"
chmod 700 "$temp/agent-browser"

export DO_NOT_TRACK=1 AGENT_BROWSER_NO_VERSION_CHECK=1 AGENT_BROWSER_DEFAULT_TIMEOUT=15000
AGENT_BROWSER_EXECUTABLE_PATH=$(command -v google-chrome)
export AGENT_BROWSER_EXECUTABLE_PATH
export AGENT_BROWSER_ARGS="--use-mock-keychain,--password-store=basic,--mute-audio,--disable-background-networking,--host-resolver-rules=MAP cms-store $store, MAP * ~NOTFOUND, EXCLUDE $app"
origin="http://$app:1337"
curl -fsS --max-time 5 "$origin/_health" >/dev/null
browser open "$origin/admin/"
browser set viewport 1440 960
summary() {
  browser eval '({
    path: location.pathname,
    headings: [...document.querySelectorAll("h1,h2,[role=alert]")].map(e => e.innerText.slice(0,100)),
    inputs: [...document.querySelectorAll("input")].map(e => e.name),
    images: [...document.images].filter(e => e.src.includes("cms-store")).map(e => [new URL(e.currentSrc || e.src).pathname, e.complete, e.naturalWidth]),
    tables: [...document.querySelectorAll("table")].map(e => e.innerText.slice(0,200)),
    links: [...document.querySelectorAll("a[href]")].filter(e => e.getClientRects().length && e.origin === location.origin).map(e => e.pathname).slice(0,25),
    failed: performance.getEntriesByType("resource").filter(r => r.responseStatus >= 400 && r.name.startsWith(location.origin)).map(r => [new URL(r.name).pathname,r.responseStatus])
  })' || true
}
browser wait 'input[name="email"]'
browser fill 'input[name="email"]' cms@example.invalid
browser fill 'input[name="password"]' "$CMS_TEST_PASSWORD" >/dev/null 2>&1
browser click 'button[type="submit"]'
browser wait --fn '!location.pathname.includes("/auth/") && !!document.querySelector("a[href=\"/admin/content-manager\"]")'
echo 'Admin signed in through the browser.'
browser open "$origin/admin/content-manager/collection-types/api::project.project"
browser wait --fn 'document.querySelector("tbody tr")?.innerText.includes("Test project")'
project=$(browser get attr 'tbody tr a' href)
[[ "$project" =~ ^/admin/content-manager/collection-types/api::project\.project/[a-z0-9]+(\?.*)?$ ]]
browser open "$origin$project"
browser wait --fn 'document.querySelector("input[name=title]")?.value === "Test project"'
browser wait --fn 'document.querySelector("input[name=slug]")?.value === "test-project"'
echo 'Admin loaded the content manager, project editor and published fields.'
browser open "$origin/admin/plugins/upload?_q=smoke"
browser wait --text 'smoke.png'
browser wait --fn '[...document.images].some(image => image.currentSrc.includes("cms-store:9000/cms/tests/media/") && image.complete && image.naturalWidth > 0)'
echo 'Admin loaded the media library and uploaded image.'
