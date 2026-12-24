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

- `graphQLSdk.getProjectBySlug({ slug })` wrapped in `withLastGood('project:{slug}')`.
- An unknown slug redirects to `/{locale}/404`. Upstream unavailable gives 503 with no-store. Otherwise 86400 s.

## States

- **Unavailable:** `project.status-unavailable`, `project.detail-empty-title` and `-description`, then a `project.reload` link to the same URL and an About me link.

## Interactions

- `ProjectGallery` with `scripts/gallery.ts`: arrows, thumbnails, keyboard, sideways scroll and a full-size viewer. No React island.
- `scripts/back-to-list.ts` sends Back to the list with its filters.

## Rules

- The picture leads at true colour (`--atelier-image-plate`).
- No "Projects" label above the title; the back link names the section.
- The date line also shows the effort tier and work days. Previous and next follow the order of the list.
- Text is read in the page's own language, with English as the fallback.
- `![description](file.mp4)` in the text plays as a video. Private projects have text and no pictures.
