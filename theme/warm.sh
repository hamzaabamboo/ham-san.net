#!/bin/bash
set -euo pipefail
base=$1 realm=$2 client=$3 back=$4
page=$(curl -fsS -m 20 "$base/realms/$realm/protocol/openid-connect/auth?client_id=$client&response_type=code&scope=openid&redirect_uri=$back&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256")
files=$(grep -oE '/resources/[^"]+/ham/(css|js)/[^"]+' <<<"$page" | sort -u) || { echo "the sign-in page does not load the ham theme" >&2; exit 1; }
while read -r file; do
  curl -sS -m 20 -o /dev/null -H 'Accept-Encoding: gzip' -w "%{http_code} ${file##*/}\n" "$base$file"
done <<<"$files"
