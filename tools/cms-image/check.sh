#!/usr/bin/env bash
set -euo pipefail

image=${1:?expected the local image tag}
root=$(dirname "$0")
temp=$(mktemp -d)
network=
db=
store=
app=
uploads=

finish() {
  for id in "$app" "$store" "$db"; do
    if [ -n "$id" ]; then docker rm -fv "$id" >/dev/null || true; fi
  done
  if [ -n "$network" ]; then docker network rm "$network" >/dev/null || true; fi
  if [ -n "$uploads" ]; then docker volume rm "$uploads" >/dev/null || true; fi
  rm -f "$temp/minio"
  rmdir "$temp"
}
trap finish EXIT

docker image inspect --format 'Image size in bytes: {{.Size}}' "$image"
exportBytes=$(docker image save "$image" | gzip -n -3 | wc -c)
echo "Gzipped export in bytes: $exportBytes"
docker run --rm --network none --entrypoint sh "$image" -ec '
  test -s node_modules/@strapi/strapi/package.json
  node node_modules/@strapi/strapi/bin/strapi.js --version
  node -e "require(\"pg\")"
  du -sk /usr/src/app/node_modules /usr/src/app/apps/api/node_modules build
  du -sb /usr/src/app/node_modules /usr/src/app/apps/api/node_modules build
  du -sk /usr/src/app/node_modules/.bun/* | sort -rn | head -25
'

release=RELEASE.2025-09-07T16-13-09Z
curl --fail --silent --show-error --location --retry 3 --max-time 90 \
  "https://github.com/minio/minio/releases/download/$release/minio.linux-amd64.$release" -o "$temp/minio"
echo "7c5bd8512c6e966455b1d198209358b2d191c77a83ab377c4073281065fb855f  $temp/minio" | sha256sum --check
chmod 755 "$temp/minio"

secret() { openssl rand -hex 18; }
network=$(docker network create --internal "cms-test-$(secret)")
export POSTGRES_PASSWORD=$(secret)
export MINIO_ROOT_USER=$(openssl rand -hex 8)
export MINIO_ROOT_PASSWORD=$(secret)
db=$(docker run -d --network "$network" --network-alias cms-db \
  -e POSTGRES_PASSWORD -e POSTGRES_DB=cms postgres:17-alpine)
store=$(docker run -d --network "$network" --network-alias cms-store \
  -e MINIO_ROOT_USER -e MINIO_ROOT_PASSWORD -e MINIO_BROWSER=off \
  -v "$temp/minio:/minio:ro" --entrypoint /minio "$image" server /data)
for _ in {1..45}; do
  if docker exec "$db" pg_isready -h 127.0.0.1 -U postgres -d cms -q; then break; fi
  sleep 1
done
docker exec "$db" pg_isready -h 127.0.0.1 -U postgres -d cms

uploads=$(docker volume create)
settings=(
  --network "$network" -v "$uploads:/usr/src/app/dist/apps/api/public/uploads"
  -v "$PWD/apps/api/scripts:/checks:ro"
  -e CMS_IMAGE_TEST=1 -e DATABASE_HOST=cms-db -e DATABASE_NAME=cms
  -e DATABASE_USERNAME=postgres -e DATABASE_PASSWORD="$POSTGRES_PASSWORD"
  -e APP_KEYS="$(secret),$(secret)" -e JWT_SECRET="$(secret)" -e ADMIN_JWT_SECRET="$(secret)"
  -e API_TOKEN_SALT="$(secret)" -e TRANSFER_TOKEN_SALT="$(secret)"
)
storage=(
  -e S3_ENDPOINT=http://cms-store:9000 -e S3_REGION=us-east-1 -e S3_BUCKET=cms
  -e S3_PUBLIC_BASE_URL=http://cms-store:9000/cms -e S3_ROOT_PATH=tests/media
  -e S3_ACCESS_KEY_ID="$MINIO_ROOT_USER" -e S3_SECRET_ACCESS_KEY="$MINIO_ROOT_PASSWORD"
)
app=$(docker run -d "${settings[@]}" "${storage[@]}" "$image")
healthy() {
  docker exec "$app" node -e '
    fetch("http://127.0.0.1:1337/_health", { signal: AbortSignal.timeout(2000) })
      .then(response => process.exit(response.status === 204 ? 0 : 1))
      .catch(() => process.exit(1))
  ' 2>/dev/null
}
for _ in {1..90}; do
  if healthy || [ "$(docker inspect -f '{{.State.Running}}' "$app")" != true ]; then break; fi
  sleep 1
done
if ! healthy || docker logs "$app" 2>&1 | grep 'Failed to load command'; then
  docker logs "$app" 2>&1 | tail -60
  exit 1
fi
export CMS_TEST_PASSWORD="Aa1!$(secret)"
docker exec -i -e CMS_TEST_PASSWORD "$app" node --input-type=module < "$root/smoke.mjs"
browserStatus=0
bash "$root/admin.sh" "$app" "$store" || browserStatus=$?
unset CMS_TEST_PASSWORD
docker exec -i -e CMS_CHECK_ACCESS=1 "$app" node --input-type=module < "$root/maintenance.mjs"
docker stop "$app" >/dev/null
maintenance() {
  docker run --rm -i "${settings[@]}" "$@" \
    --entrypoint node "$image" --input-type=module < "$root/maintenance.mjs"
}
maintenance
maintenance "${storage[@]}"
exit "$browserStatus"
