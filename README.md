# יש חגיגה! · Yesh Hagiga

A Hebrew, RTL, responsive live-music and festival discovery catalog for Israel.
No login, database, API key or paid dependency is needed.

## Run locally

```sh
npm test
npm run dev
```

Open http://localhost:4173. For Vercel, import this Git repository as an **Other** framework project, using `vercel.json` and the `public` output directory.

## Catalog & refresh

The initial catalog contains sourced upcoming events checked on 28 December 2026. Each event contains a source URL and last-check date. Missing price is `null`, free is exactly `0`. Ticket availability is not assumed; always check the source. Distance is an approximate Haversine distance between city coordinates (or an optional browser-local GPS position).

`npm run refresh` checks configured public listings (Muzi, Barby, Zappa, Ticketmaster, municipal sites, cultural venues), discovers allowlisted detail links, extracts public structured Event JSON-LD and recognized factual page layouts, normalizes and deduplicates events, and preserves upcoming records if a source is unavailable. It respects robots directives, avoids redirects and rate-limit/denial retries, and never uses credentials or bypasses access controls. Source failure is reflected in the status panel; a date is not claimed as updated when no data changed. Site markup, permissions and source coverage can change; confirm the source's terms and permission before commercial/public-scale collection. Disabled or blocked providers are not circumvented. Add licensed APIs/feeds or additional approved public sources under `lib/sources.mjs`.

A daily GitHub Actions workflow refreshes the catalog, commits changed records, and triggers a production deployment using the project-scoped `VERCEL_DEPLOY_HOOK` stored as an encrypted repository Actions secret. No hook URL is stored in source code. GitHub schedule and source availability can affect the refresh; monitor the Actions and Vercel dashboards. No fabricated event or price is generated.

## Preferences and accessibility

Artist preferences and saved events stay in localStorage. GPS remains client-side and is opt-in; no analytics are included. The app uses the original Borot typeface from ofriimor/el-borot-hamayim. The concert image is an original AI-generated generic concert scene, not a photograph of a named artist. The app has basic keyboard accessibility, screen-reader labels, reduced-motion support and responsive CSS; formal conformance testing is still required.

## Tests

Catalog filters, date overlap, free-vs-unknown prices, distance, deduplication, robots rules and JSON-LD extraction are covered by Node's built-in test runner.
