#!/usr/bin/env bash
set -euo pipefail
service=$1
image=$2
cd "$(dirname "$0")/../.."
case $service in
  api) container=strapi variable=API_IMAGE health=http://127.0.0.1:1337/_health ;;
  client) container=astro variable=ASTRO_IMAGE health=http://127.0.0.1:4125/en ;;
  *) echo "Unknown service: $service" && exit 1 ;;
esac
repository=${image%:*}
previous=$(docker inspect --format '{{.Image}}' "$container" 2>/dev/null || true)

start() { env "$variable=$1" docker compose up -d --no-deps "$service"; }
healthy() {
  for _ in $(seq 1 60); do
    if curl -fsS -m 5 -o /dev/null "$health" 2>/dev/null; then return 0; fi
    sleep 2
  done
  return 1
}

docker pull -q "$image"
if [ "$service" = api ]; then bash tools/deploy/check-cms.sh "$image"; fi
start "$image"
if ! healthy; then
  echo "$container did not answer on the new image. Going back to the previous one."
  if [ -n "$previous" ]; then start "$previous"; fi
  exit 1
fi
echo "$container answers on the new image."

docker image ls --no-trunc --format '{{.ID}} {{.Repository}}:{{.Tag}}' "$repository" |
  while read -r id name; do
    if [ "$id" != "$previous" ] && [ "$name" != "$image" ]; then
      docker image rm "$name" >/dev/null 2>&1 || true
    fi
  done
