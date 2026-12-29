#!/bin/bash
# cold.sh [docker options]: starts the image from nothing and says how Events looks from the first answer on
docker rm -f site >/dev/null 2>&1; docker run -d --name site -p 4321:4321 "$@" site >/dev/null
for _ in $(seq 100); do curl -fs -o /dev/null http://localhost:4321/en/about && break; sleep 0.3; done
from=$(date +%s)
for _ in 1 2 3 4 5 6; do
  for l in en ja th; do curl -s -m 20 "http://localhost:4321/$l/events" > page.html
    echo "$(($(date +%s) - from)) s $l list $(grep -c data-event-report page.html) waits $(grep -cE 'data-report-(wait|failed)' page.html) links $(grep -oE 'eventernote\.com/events/[0-9]+' page.html | sort -u | wc -l) total $(tr '\n' ' ' < page.html | sed 's/.*data-event-report//' | grep -oE '>[[:space:]]*[0-9]{3,4}[[:space:]]*<' | head -1 | tr -dc 0-9) table rows $(grep -oE 'role=.row.' page.html | wc -l) notice $(sed 's/<[^>]*>/ /g' page.html | grep -cE 'Incomplete data|unavailable')"
  done; sleep 6
done
docker logs site 2>&1 | tail -3; docker rm -f site >/dev/null
