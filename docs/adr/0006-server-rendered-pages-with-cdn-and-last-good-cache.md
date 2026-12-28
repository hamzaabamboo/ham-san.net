# Data pages are server-rendered behind a CDN with a last-good fallback

Astro renders data pages on the server so editors can publish without a deploy. Pages set `CDN-Cache-Control` according to the data they received. Upstream readers can reuse the last successful result during a short outage. Each process starts with empty caches, so a first request during an outage can still show the unavailable state.

## December 2026 · Share finished pages

On 25 December repeated renders filled the queue on the shared server. Even with the data in memory, rendering the same HTML for each request exhausted the proxy's connections and interrupted access to the CMS and registry.

The server now shares compressed public pages and work in progress. It bounds rendering and gives feeds and attachments separate queues so a slow download cannot occupy every page slot. A saturated queue returns a retryable, uncached 503. Startup favours sections and their first links so optional pages cannot hold up the whole site.

Photography has too many combinations to render a full page for each filter. Direct links and script-free forms select from an indexed gallery. Interactive changes stay in the browser. Changes to the gallery markup must preserve the same results on both paths, including after a photo is withdrawn. See [the request path](../architecture.md#request-path-appsastro) and [photo data flow](../architecture.md#the-photos-data-flow) for cache limits and exceptions.
