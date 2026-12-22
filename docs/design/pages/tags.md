# Tags

- **URL:** `/{locale}/tags`
- **Source:** `apps/astro/src/pages/[locale]/tags/index.astro`
- **Layout:** `MainLayout`

## Purpose

This page gives an overview of Ham's skills and technologies, grouped by domain, each with a count of related experiences and projects.

## Anatomy

```
Tags                                  (masthead over a room corner)
[ search ]   n tags
FRONTEND
React 28   Vue 3   Next.js 13 …
BACKEND
…
```

## Data and caching

- `graphQLSdk.fetchAboutMe({ locale: 'en' })`, which is always English because tag data is locale-independent, wrapped in `withLastGood('about:en')`.
- When unavailable: 503 with no-store. Otherwise 86400 s.

## States

- **Unavailable:** `note.status-unavailable` with `common.tags-empty-*`, then a `project.reload` link to the same URL and a Projects link.
- **Empty:** `common.tags-status-empty` with `common.tags-empty-none-*`.

## Rules

- Typing narrows the list in place; Enter opens the first match.
- Tags stay grouped by domain, and each name's size follows its real count.
