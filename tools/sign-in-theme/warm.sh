#!/bin/bash
set -eu
base=$1
page=$(curl -fsS -m 20 "$base/realms/${REALM:-ham-auth}/protocol/openid-connect/auth?client_id=$2&response_type=code&scope=openid&redirect_uri=$3&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256")
folder=$(grep -oE '/resources/[^/"]+/login' <<<"$page" | head -1)
for file in css/ham.css js/ham.js; do
  curl -sS -m 20 -o /dev/null -H 'Accept-Encoding: gzip' -w "%{http_code} $file\n" "$base$folder/ham/$file"
done
