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

- Use the English directory shared with About for both counts and tag membership. Choose localized versions when showing linked records.
- Unavailable pages return 503. Keep missing answers, failed reads and stale project data out of cache. Complete lists and details last up to four minutes, or at most one minute during a directory refresh. A job can never stay beyond the directory’s five-minute deadline.

## States

- **Unavailable:** `note.status-unavailable` with `common.tags-empty-*`, then a `project.reload` link to the same URL and a Projects link.
- **Empty:** `common.tags-status-empty` with `common.tags-empty-none-*`.

## Rules

- Typing narrows the list in place; Enter opens the first match.
- Tags stay grouped by domain, and each name's size follows its real count.
- Keep each project's date and outside links with its title. When less than 17.25rem is available, give the picture its own line, as in the project list.
