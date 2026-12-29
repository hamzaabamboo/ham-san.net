# Project detail

- **URL:** `/{locale}/projects/{slug}`
- **Source:** `apps/astro/src/pages/[locale]/projects/[slug]/index.astro`
- **Layout:** `MainLayout`

## Purpose

This page covers one project: what it is, why it exists, its features, screenshots, and links to the live site and the source.

## Anatomy

```
← Back to projects                     (returns to the filtered list)
┌ picture gallery ──────────────┐  Title
│ banner and screenshots,       │  dates
│ true colour                   │  description
└───────────────────────────────┘  [Visit site] [Source code]
  thumbnails, arrows, full view     tags
markdown content
screenshots gallery and features
← Previous project                                     Next project →
```

A project with no picture shows its letter plate in the gallery's place.

## Data and caching

- Load the published catalog for the adjacent links alongside the article. If the article query fails, use the matching published article when the catalog includes it and arrives within the 2.5 second wait. The GraphQL list fallback has previews only. Only use English when the translation is absent. A confirmed removal takes priority over a catalog request that started earlier.
- The article and its catalog fallback use up to 100 published pictures in CMS order. Previews keep the first ten. Show the cover once even if it also appears in the gallery.
- An unknown slug redirects to `/{locale}/404`. An unavailable article gives 503 with `no-store`. An article less than a minute old can be cached for five minutes with a fresh list. Older fallback articles, stale lists and incomplete navigation use `no-store`.

## States

- **Unavailable:** `project.detail-empty-title` and `project.detail-empty-description`, then a `project.reload` link to the same URL and an About me link.

## Interactions

- `ProjectGallery` with `scripts/gallery.ts`: arrows, thumbnails, keyboard, sideways scroll and a full-size viewer. No React island.
- `scripts/back-to-list.ts` sends Back to the list with its filters.

## Rules

- The title and the facts stand on a tangerine head. Paper begins beside and behind the picture, with the line, links and tags on it.
- The picture leads at true colour (`--atelier-image-plate`).
- No "Projects" label above the title; the back link names the section.
- The date line also shows the effort tier and work days. Previous and next follow the order of the list.
- Text is read in the page's own language, with English as the fallback.
- `![description](file.mp4)` in the text plays as a video. Private projects have text and no pictures.
