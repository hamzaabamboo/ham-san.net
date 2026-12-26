# About

- **URL:** `/{locale}/about`
- **Source:** `apps/astro/src/pages/[locale]/about/index.astro`
- **Layout:** `MainLayout`

## Purpose

This is the professional profile: what Ham does, where Ham has worked, education, skills, and how to get in touch.

## Anatomy

```
Frontend engineer in Tokyo                  (h1, amber eyebrow chip above)
lede
┌ sidebar ─────────────┐  Experience ─────────────────────
│ Current stack chips  │  ● Frontend Engineer   card
│ Education            │  ○ Software Engineer   card
│ How I work           │  ○ …                   (timeline)
│ Skills / Tools       │
└──────────────────────┘
Closing statement (two paragraphs)
Focus · Location · Availability · Contact (credentials grid)
```

1. The hero: `about-me.hero-title` and `about-me.hero-summary`.
2. The experience timeline (`common.experiences`): company, role, date range, tag chips and a description.
3. The sidebar: current stack (`about-me.current-stack`), education (`common.education`), methodology (`about-me.methodology`), skills and tools.
4. The closing statement (`about-me.bio-integrity`, `about-me.bio-subtractive`).
5. The credentials grid, including a `mailto:hello@ham-san.net` link.

## Data and caching

- The homepage, About, tags and the room shelf share career records. Read Japanese with English fallback and use the English directory for Thai and for tag membership. Keep the last complete result for up to five minutes and refresh after one minute. While a usable copy remains, retry failed refreshes after 30 seconds or at expiry. When there is no usable copy, allow a retry after three seconds.
- Cache complete pages for up to four minutes. Set an explicit expiry so the page cannot extend a saved directory beyond five minutes. Revalidate browser HTML on each visit. Leave missing data and failed refreshes out of both caches. During a slow refresh pages and the shelf can reuse complete records for up to a minute within their original five-minute limit. After five idle minutes the next visitor waits for new records.

## States

- **No experiences:** the timeline shows `about-me.timeline-empty-title` and `-description`.
- **Missing education or skills:** the section shows `common.records-pending`.

## Rules

- The "Profile" eyebrow chip sits above the h1.
- The left column keeps the "Ham / WEB / UI" wireframe name plate (dossier framing, spec 04).
- Availability and focus copy must be Ham's own statement; re-confirm it with Ham before changing it.
