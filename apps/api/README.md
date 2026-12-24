# CMS

Strapi with Postgres. It holds projects, experience, profile, tags and the photo catalog; the site reads it over GraphQL. Releases, backups and the upgrade rehearsal: [`docs/architecture.md`](../../docs/architecture.md#deploy).

| Command | What it does |
| --- | --- |
| `bun run serve` | Development mode with the content-type builder. Opens the admin in a browser |
| `bun run build` | Compiles the server and the admin into `dist` |
| `bun run start` | Runs the built CMS |

Settings come from `.env`; the names are in `.env.example`.
