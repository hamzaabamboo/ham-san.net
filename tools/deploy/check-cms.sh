#!/usr/bin/env bash
set -euo pipefail
image=$1
backups=${CMS_BACKUPS:-$HOME/cms-backups}
network=cms-check
umask 077
mkdir -p "$backups"
log=$backups/last-check.log
: >"$log"

setting() { docker exec strapi printenv "$1" 2>/dev/null || true; }
version() { sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' | head -1; }
manifest=node_modules/@strapi/strapi/package.json
running=$(docker exec strapi cat "$manifest" 2>>"$log" | version)
next=$(docker run --rm --entrypoint cat "$image" "$manifest" 2>>"$log" | version)
test -n "$running"
test -n "$next"

PGPASSWORD=$(setting DATABASE_PASSWORD)
export PGPASSWORD
address=(
  -h "$(setting DATABASE_HOST)"
  -p "$(setting DATABASE_PORT | grep . || echo 5432)"
  -U "$(setting DATABASE_USERNAME)"
  -d "$(setting DATABASE_NAME)"
)
postgres() {
  docker run --rm -i -e PGPASSWORD --network internal-services \
    --add-host host.docker.internal:host-gateway "postgres:$1-alpine" "${@:2}"
}
server=$(docker exec strapi node -e '
  const { Client } = require("pg");
  const { DATABASE_HOST: host, DATABASE_PORT: port, DATABASE_USERNAME: user, DATABASE_PASSWORD: password, DATABASE_NAME: database } = process.env;
  const client = new Client({ host, port: Number(port) || 5432, user, password, database });
  client
    .connect()
    .then(() => client.query("show server_version_num"))
    .then(({ rows }) => console.log(rows[0].server_version_num))
    .then(() => client.end());
' 2>>"$log")
major=$((server / 10000))
dump=$backups/cms-$(date -u +%Y%m%d-%H%M%S)-$running.dump
postgres "$major" pg_dump "${address[@]}" -Fc >"$dump" 2>>"$log"
postgres "$major" pg_restore -l <"$dump" >/dev/null 2>>"$log"
echo "Saved the CMS database: $(basename "$dump"), $(($(wc -c <"$dump") / 1024)) KB."
find "$backups" -name 'cms-*.dump' | sort -r | tail -n +11 | xargs -r rm --

if [ "$running" = "$next" ]; then
  echo "Strapi stays on $running."
  exit 0
fi

echo "Strapi $running to $next: trying it on a copy of the database first."
finish() {
  docker rm -f cms-check-app cms-check-db >/dev/null 2>&1 || true
  docker network rm "$network" >/dev/null 2>&1 || true
}
trap finish EXIT
finish
docker network create "$network" >/dev/null
docker run -d --name cms-check-db --network "$network" -e POSTGRES_PASSWORD=copy \
  -e POSTGRES_DB=cms "postgres:$major-alpine" >/dev/null
query() { docker exec cms-check-db psql -h 127.0.0.1 -U postgres -d cms -tAc "$1" 2>>"$log"; }
for _ in $(seq 1 30); do
  if [ "$(query 'select 1' || true)" = 1 ]; then break; fi
  sleep 1
done
docker exec -i cms-check-db pg_restore -U postgres -d cms --no-owner --no-privileges \
  <"$dump" 2>>"$log"
count() {
  query "select string_agg(name || '=' || (xpath('/row/n/text()', query_to_xml(format('select count(*) n from %I', name), false, true, '')))[1]::text, ' ' order by name) from unnest(array['projects','tags','experiences','kameko_posts','files']) name"
}
before=$(count)
docker run -d --name cms-check-app --network "$network" \
  -e DATABASE_HOST=cms-check-db -e DATABASE_PORT=5432 -e DATABASE_NAME=cms \
  -e DATABASE_USERNAME=postgres -e DATABASE_PASSWORD=copy \
  -e APP_KEYS=copy1,copy2 -e JWT_SECRET=copy -e ADMIN_JWT_SECRET=copy \
  -e API_TOKEN_SALT=copy -e TRANSFER_TOKEN_SALT=copy \
  --tmpfs /usr/src/app/dist/apps/api/public/uploads "$image" >/dev/null
ask() {
  docker exec cms-check-app node -e '
    const [path, body] = process.argv.slice(1);
    fetch(`http://127.0.0.1:1337${path}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body } : {})
      .then(async (answer) => {
        const text = await answer.text();
        if (!answer.ok || text.includes("\"errors\"")) process.exit(1);
        console.log(text.length);
      })
      .catch(() => process.exit(1));
  ' "$@" 2>>"$log"
}
up=
for _ in $(seq 1 90); do
  if ask /_health >/dev/null; then
    up=1
    break
  fi
  sleep 2
done
docker logs cms-check-app >>"$log" 2>&1
if [ -z "$up" ]; then
  echo "Strapi $next did not start on the copy. The live CMS is untouched."
  exit 1
fi
answered=$(ask /graphql '{"query":"{ projects(pagination: { limit: 100 }) { documentId title tags { title } } tags(pagination: { limit: 200 }) { title } }"}')
after=$(count)
echo "Rows before: $before"
echo "Rows after:  $after"
test "$before" = "$after"
test "$answered" -gt 1000
echo "Strapi $next works on the copy."
