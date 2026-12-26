# Notes

- Open `/{locale}/notes` in `MainLayout`. The source is `apps/astro/src/pages/[locale]/notes/index.astro`.
- All public notes appear on one page. Keep a link with a legacy `page` parameter working by redirecting to the same address without that parameter. Preserve the other filters.

## Reading and finding notes

The room shows the notes corner. Search the titles, collections, excerpts and dates or choose a collection. The result count, group counts and clear action follow the filters. The latest note has a larger title and a longer excerpt. An unnamed note uses the local word for Untitled. Use the document date when valid, then the share date. Leave an unknown date blank. Earlier notes appear under their year in Tokyo time. Each title links to its shared note. Use the script of the text for the title, with no added spacing in Japanese.

## Data and caching

- Home, search, RSS, the shelf, the directory and links between notes share the same Outline `shares.list` read. Home and search use the first verified page in source order (up to 100 shares). RSS takes up to 25 shares from that page. The directory and shelf continue from there and order a complete copy by document creation time. A slow or failed later page does not hold up the first.
- Retry a failed read once. Keep the last complete list during refresh. Its one-minute lifetime starts with the first page, even if the directory opens later. Give Home and search up to 50 ms to replace a saved page. When the first page has more to follow, start a complete read at offset zero so a change since the preview cannot shift the later pages. After a cold failure, wait three seconds before retrying. Do not replace the list with an incomplete or repeated page.
- The CDN can keep a fresh directory for five minutes. Send `no-store` when serving saved notes during a refresh or outage, including on the shelf. Without a usable list, show the temporary failure and a retry link and send `no-store`. A successful empty list has its own message.
