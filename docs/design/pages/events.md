# Events

- **URL:** `/{locale}/events`, with an optional `?year=YYYY` filter
- **Source:** `apps/astro/src/pages/[locale]/events/index.astro`, styles in `src/styles/events-report.css`
- **Layout:** `MainLayout`

## Purpose

This is Ham's attendance analytics from Eventernote: how many events, which artists and venues, when, and streaks. It's the data-heavy page of the site.

## Anatomy

```
[Attendance analytics]  Events            ┌ HamP_punipuni card ┐
lede                                      │ period / attended  │
                                          │ upcoming / top     │
                                          │ Eventernote source │
┌ rail: cache note, section links, Years ┐  Attendance snapshot
│                                        │  Notable peaks
│                                        │  Trends & distribution (charts)
│                                        │  Pace & cadence
│                                        │  Activity heatmap
│                                        │  Upcoming & recent events
└────────────────────────────────────────┘  Artists & venues rankings
```

The sections use the `common.events-report-*` keys: overview, highlights, charts (yearly bar, monthly bar, cumulative artist lines, venue and artist rank lists), rhythm (weekday and month-of-year), activity (calendar heatmap), events (next and recent), and rankings.

## Data and caching

- The room and Events share the calendar. Parse list rows as the HTML is read. A failed profile waits a minute before another attempt. If only artist histories are missing, retry those from the same calendar without discarding the others.
- At midnight in Tokyo, recount from the saved calendar and refresh the source in the background. Preserve the time the calendar was fetched. Use the same counting date for the year filter.
- Complete pages can stay at the CDN for up to an hour. Saved reports from a previous day and incomplete attendance get at most a minute. Neither the page cache nor the CDN may extend these copies beyond midnight. Errors are not stored.

## Layout notes

- Below 1080px the Sections and Years rail is a collapsed `<details>`, so data starts on the second screen.
- Charts sit in horizontal scroll containers on narrow screens so tick labels stay at least 11px, and every chart has a `<desc>` with its values.
- Highlight cards: "Ham's style", most-seen artist, highest attendance rate (complete histories only, minimum 20 events), home venue, longest streak. Facts already in the summary are not repeated.
- The hero's gutter rule is transparent at 1024px and wider, beside the rail border.
- Upcoming shows "10 of N" with a link to the full list on Eventernote.

## States

- **Fetch failed:** `common.events-empty-title` and `common.events-report-fetch-error`.
- **Year with no events:** shows the year label, `common.events-report-empty-year`, and a link back to all years.

## Interactions

- The heatmap scrolls to its newest edge on load.
- Month labels recalculate on scroll.
- Event items open Eventernote in a new tab.

## Rules

- The "Attendance analytics" eyebrow stays; it adds context the title doesn't.
- Chart colours use the line styles defined in the page (accent, accent-soft, muted, outline, fg). No new hues.
- Japanese artist and venue names rely on the system CJK fallback stack. Never letter-space or uppercase them.
