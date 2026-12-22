# Tag detail

- **URL:** `/{locale}/tags/{slug}`
- **Source:** `apps/astro/src/pages/[locale]/tags/[slug]/index.astro`
- **Layout:** `MainLayout`

## Purpose

This page shows everything connected to one technology: the jobs where Ham used it and the projects built with it.

## Anatomy

```
← Tags
CSS                                   (room corner behind the title)
Frontend
[Experience 3] [Projects 40]          (jump links)
Experience ───────────────────────────────────────────
dates        role, company, description
Projects ─────────────────────────────────────────────
[tile] [tile] [tile]                  current work
row, row, row                         older work
```

## Data and caching

- `graphQLSdk.getTagBySlug({ slug })` wrapped in `withLastGood('tag:{slug}')`, with a fallback that searches About data for an alternate slug.
- An unknown tag redirects to `/{locale}/404`. Unavailable gives 503 with no-store. Otherwise 86400 s.

## States

- **Unavailable:** `note.status-unavailable` with `project.tag-detail-empty-*`, then a `project.reload` link to the same URL and a Projects link.

## Rules

- Jobs come first, then projects. Projects use `ProjectTile`: tiles for current work, rows for older work.
- A picture only when one exists; otherwise the letter plate.
