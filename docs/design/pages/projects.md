# Projects

- **URL:** `/{locale}/projects`
- **Source:** `apps/astro/src/pages/[locale]/projects/index.astro`
- **Layout:** `MainLayout`

## Purpose

This is the catalogue of Ham's projects, ordered by how much work each one took.

## Anatomy

```
Things I've built                            (h1)
[search]
[All 93] [Long-running 21] [Sprints 30] [Ad-hoc 13] [One-shots 29]
[All] [TypeScript] [React] ...
Long-running 21 ────────────────────────────────────
The ones I keep coming back to.
[screenshot tile] [screenshot tile]
Sprints 30 ─────────────────────────────────────────
[screenshot tile] [screenshot tile]
Ad-hoc 13 / One-shots 29 ───────────────────────────
two columns of rows: picture left, name and text right
```

Each project shows its cover picture, else its first picture, else a letter plate, with its title, work days, Inactive when it applies, year and description.

## Effort

- `effort` and `workDays` are CMS fields. Tiers: `long_running` (kept going over months or years), `sprint` (a few focused days or weeks), `ad_hoc` (one event, joke or request), `one_shot` (a sitting or two).
- `workDays` counts distinct days with hand-written commits. Automated data commits do not count. Leave it empty when the history is not available.
- Within a tier, most work days come first, then the newest. A project without a tier appears last under More projects.
- The filter uses the shared instant list and keeps its choice in `?effort=`.

## Data and caching

- `graphQLSdk.fetchProjects({ limit: PROJECT_LIMIT })` via `requireProjects`, wrapped in `withLastGood('projects')`.
- When unavailable: HTTP 503 with `no-store`. Otherwise 86400 s.

## States

- **No projects:** `project.status-unavailable`, `project.empty-title` and `project.empty-description`, then a `project.reload` link to the same URL and an About me link.

## Rules

- Copy stays short. The card is one line of about ten words, and the body does not repeat it. Most bodies are a sentence or two plus at most six bullets, without headings.
- Notes about sample data, credits and unfinished work stay, however short the rest is.
- Pictures wider than the frame are cut on the right, never on the left, so app titles stay readable.
- A project without a screenshot renders a grid-line plate with its display-face monogram (spec 03 fallback art).
- A screenshot that fails to load removes its frame (`onerror`).
- Screenshots sit in the graphite rest treatment and come to colour on hover (`--atelier-image-rest` and `--atelier-image-hover`).
