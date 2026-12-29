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
[All] [Long-running] [Sprints] [Ad-hoc] [One-shots]  (counts follow filters)
[All] [TypeScript] [React] ...
Long-running ───────────────────────────────────────
The ones I keep coming back to.
[screenshot tile] [screenshot tile]
Sprints ────────────────────────────────────────────
[screenshot tile] [screenshot tile]
Ad-hoc / One-shots ─────────────────────────────────
two columns of rows: picture left, name and text right
```

Each project is a ticket: days of work on the stub (the year when the days are unknown), then name, one line, year, Inactive when it applies and technologies, and the cover picture on the right. Tickets take turns in paper, sky blue and tangerine. The two filter rows are named Effort and Technology.

## Effort

- `effort` and `workDays` are CMS fields. Tiers: `long_running` (kept going over months or years), `sprint` (a few focused days or weeks), `ad_hoc` (one event, joke or request), `one_shot` (a sitting or two).
- `workDays` counts distinct days with hand-written commits. Automated data commits do not count. Leave it empty when the history is not available.
- Within a tier, projects with a published link come first. Sort each set by work days, then newest first. The previous and next links follow the same order in each language. A project without a tier appears last under More projects.
- Filters stay above the list. The shared instant list remembers the search, effort and technology in `q`, `effort` and `tech`. The return link restores all three.

## Data and caching

- `readProjects` shares the published catalog with project detail pages. Complete lists can be cached for five minutes. Recent fallback data uses `no-store`.
- When the first read takes longer than 2.5 seconds, show the loading state and try again. An unavailable list returns 503 with `no-store`.

## States

- **No projects:** `project.empty-title` and `project.empty-description`, then a `project.reload` link to the same URL and an About me link.

## Rules

- Copy stays short. The card is one line of about ten words, and the body does not repeat it. Most bodies are a sentence or two plus at most six bullets, without headings.
- Notes about sample data, credits and unfinished work stay, however short the rest is.
- Long-running and Sprints are large tickets, one in a row. Ad-hoc and One-shots stand in two columns on wide windows. On phones the first visible ticket of a large group shows its picture above. Below 17.25rem of content width every picture stands above its title.
- Pictures wider than the frame are cut on the right, never on the left, so app titles stay readable.
- A project without a screenshot renders a grid-line plate with its display-face monogram (spec 03 fallback art).
- On a failed download the image drops away to reveal the monogram.
- Screenshots are shown at true colour.
