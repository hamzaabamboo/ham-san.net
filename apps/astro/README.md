# Website

The live site: Astro with React islands, Panda CSS and a three.js room. How it fits together: [`docs/architecture.md`](../../docs/architecture.md).

| Command | What it does |
| --- | --- |
| `bun run dev` | Development server on port 4321 |
| `bun run build` | Type check and production build |
| `bun run lint`, `bun run format`, `bun run compile` | The checks CI runs |
| `bun run codegen:prod` | Data client from the live CMS schema |

`bun run check` and `bun run test` in the repository root run everything.
