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
- Recount from the saved calendar at each scheduled start in Tokyo. Use the end if only that is known, or the end of the Tokyo date if neither time is known. Keep later shows out of the attended and missed counts. Recount again at midnight and refresh the source in the background. Preserve the time the calendar was fetched. Use the same clock for the year filter.
- On a cold visit, spend up to 550 ms waiting for the first report. Show the normal navigation immediately after that. As soon as the calendar is available, show the total, next event and most seen artist. With a profile, show the charts and year filter while up to three artist histories load at once. Keep the attendance table and highest rate out until the histories are complete.
- The browser asks for `/{locale}/events/report` while the page is open. A 202 can include the calendar summary. On completion, only the records, attendance table and source time need updating. Match the year, calendar timestamp, Tokyo date and next scheduled change before updating. If a show has started, keep the original totals and show the retry notice. Drop replies for other years or pages. Keep pending pages and all fragments out of both caches.
- Complete pages can stay at the CDN for up to an hour. Saved reports from a previous day and incomplete attendance get at most a minute. Home, Events and the room feed expire by the next show or midnight, whichever comes first. Errors are not stored.
- At startup, warm other pages while attendance loads. Check one shared report for up to 55 seconds before retrying the pending languages. A failed provider does not hold up other pages.

## Layout notes

- Below 1080px the Sections and Years rail is a collapsed `<details>`, so data starts on the second screen.
- Charts sit in horizontal scroll containers on narrow screens so tick labels stay at least 11px, and every chart has a `<desc>` with its values.
- Highlight cards: "Ham's style", most-seen artist, highest attendance rate (complete histories only, minimum 20 events), home venue, longest streak. Facts already in the summary are not repeated.
- The hero's gutter rule is transparent at 1024px and wider, beside the rail border.
- Upcoming shows "10 of N" with a link to the full list on Eventernote.

## States

- **Waiting:** Keep the source link available. Without JavaScript, show a reload link and instructions.
- **Fetch failed:** `common.events-empty-title` and `common.events-report-fetch-error`.
- **Year with no events:** shows the year label, `common.events-report-empty-year`, and a link back to all years.

## Interactions

- A year change preserves the current section, language and embed mode. The year links and form work without JavaScript. Skip speculative reads on touch and slow connections and while results are pending. Give up after two consecutive transport failures and offer a reload if the report is missing.
- The heatmap scrolls to its newest edge on load.
- Month labels recalculate on scroll.
- Event items open Eventernote in a new tab.

## Rules

- The total stands on sky blue, the next three shows are tickets on tangerine. Everything below is on paper.
- Bars are stacked printed lines, one line for five events when the highest bar is above 60, otherwise one for each event. Artist lines are dark and blue in five dash patterns, with number and name at the end of the line on wide screens. The calendar shows a small dot for no event and squares of three sizes, so that nothing depends on shade.
- Japanese artist and venue names rely on the system CJK fallback stack. Never letter-space or uppercase them.
