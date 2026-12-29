#!/bin/bash
# run.sh 21|26: starts a throwaway Keycloak with made-up realms and signs in for real.
set -euo pipefail
cd "$(dirname "$0")/.."
common=(start --http-enabled=true --hostname-strict=false --db=dev-file --import-realm)
case $1 in
  21) image=quay.io/keycloak/keycloak@sha256:8ebb3930c41e8a066c4246eaf351ac09cdc984e11b1f607d6ff4ce10d69dc808; common+=(--hostname-strict-https=false --proxy=edge) ;;
  26) image=quay.io/keycloak/keycloak@sha256:d6fa62cdbf02f731d58ecc23d26dc90d3696a7bd839d6452189ad19b454bb165 ;;
esac
TEST_PASSWORD=$(openssl rand -hex 12); export TEST_PASSWORD
results=results-keycloak-$1; mkdir -p "$results"
node keycloak/realms.mjs
finish() { docker logs sign-in-test >"$results/keycloak.log" 2>&1 || true; docker rm -f sign-in-test >/dev/null 2>&1 || true; }
trap finish EXIT
docker run -d --name sign-in-test --memory 2g -p 127.0.0.1:8098:8080 --add-host host.docker.internal:host-gateway \
  -v "$PWD/theme/ham:/opt/keycloak/themes/ham:ro" -v "$PWD/today/ham:/opt/keycloak/themes/ham-today:ro" -v "$PWD/keycloak/import:/opt/keycloak/data/import:ro" \
  "$image" "${common[@]}" >/dev/null
answered=
for ((second = 0; second < 240; second += 2)); do
  if curl -fs -m 2 -o /dev/null http://localhost:8098/realms/open/.well-known/openid-configuration; then answered=yes; break; fi
  [ "$(docker inspect -f '{{.State.Running}}' sign-in-test)" = true ] || break
  sleep 2
done
[ -n "$answered" ] || { echo "Keycloak did not start"; docker logs --tail 40 sign-in-test; exit 1; }
echo "Keycloak answers after about $second s"
theme/warm.sh http://localhost:8098 plain app http%3A%2F%2F127.0.0.1%3A8099%2Fcb
node keycloak/test.mjs "$1" | tee "$results/report.txt"
