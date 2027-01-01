<div align="center">

<img src="public/brand.svg" width="280" alt="יש חגיגה!">

# יש חגיגה! · Yesh Hagiga

**Find your next live show, festival or outdoor party in Israel.**

[Live website](https://ofriimor.github.io/yesh-hagiga/) · [Refresh pipeline](https://github.com/ofriimor/yesh-hagiga/actions) · [Report an issue](https://github.com/ofriimor/yesh-hagiga/issues)

[![Refresh event listings](https://github.com/ofriimor/yesh-hagiga/actions/workflows/refresh.yml/badge.svg)](https://github.com/ofriimor/yesh-hagiga/actions/workflows/refresh.yml)

Hebrew · RTL · Responsive · No sign-in · Daily updates

</div>

## Overview

Yesh Hagiga is a non-commercial, independent discovery platform for live music in Israel. It puts Israeli artists, smaller regional shows, free and affordable events, local wine and beer festivals, and outdoor parties in a single searchable catalog. It links directly to the published event rather than selling tickets or collecting payments.

| Discover | Personalize | Verify |
|---|---|---|
| Concerts, festivals, outdoor parties | Favorite artists, saved events, distance and price | Source attribution, last refresh, ticket links |
| Regional and municipal listings | Search, region, time and budget filters | Unknown prices remain unknown |
| Licensed artist portraits | Device-local preferences | Source outages shown explicitly |

## Architecture

```mermaid
flowchart LR
    A[Public event API] --> D[Normalize and validate]
    B[Allowed public event listings] --> D
    C[Verified reference events] --> D
    D --> E[Classify and deduplicate]
    E --> F[Event catalog JSON]
    W[Wikimedia Commons] --> G[Licensed artist images]
    F --> H[GitHub Pages static site]
    G --> H
    I[GitHub Actions daily] --> A
    I --> B
    I --> W
```

The browser reads an immutable JSON snapshot; the ingestion pipeline is independent of the frontend. No LLM, database, paid API key or user account is required.

### Data pipeline

| Integration | Method |
|---|---|
| [מה קורה?](https://www.makore.co.il/developers) | Documented read-only, non-commercial REST API, bounded pagination and throttling. |
| Tickchak Live, Bonire and permitted venue/municipal listings | Public structured event data, respecting robots directives; only factual metadata. |
| Party and festival references | Verified factual links plus the permitted public API; no blocked sites are automatically crawled. |
| Official festivals and organizers | Checked reference listings; the public catalog retains independently verified dates. |
| Wikimedia Commons | Artist portraits with CC BY, CC BY-SA, CC0 or public-domain attribution. |

**Muzi, Popit, PlusParty and MesibaTube restrict automated extraction in their terms.** They are not crawled automatically. Public event links can be included as individually checked references, and further integrations require an approved feed or permission.

The scheduler runs daily at 05:25 UTC. It validates, classifies and deduplicates records, drops expired entries, refreshes covered API records and publishes the resulting catalog. The refresh workflow publishes changed snapshots directly with GitHub Pages; no deployment hook or hosting API key is needed. The API client observes the published 30-request/minute limit and stops on access errors. Provider availability and coverage vary; the catalog is not exhaustive or real-time.

## Images and design

The interface uses Borot with an original hand-lettered wordmark (Gveret Levin, OFL 1.1). The frontend was reviewed using Anthropic's Frontend Design guidance and the UI/UX Pro Max accessibility, responsive-layout and interaction guidelines. The visual system is deliberately photo-led and avoids artificial portraits, gradient posters and decorative badges.

Image priority:

1. The exact event poster or photo, when permission to republish it is documented. Add an entry to `public/event-images.json` keyed by event ID with `url`, `author`, `license`, and `source` (the attribution/permission page). Authorized images may be placed in `public/event-posters/`; external image hosts require an explicit CSP allowlist.
2. A verified Wikimedia Commons photo of an actual named performer, marked as an archive photo, with author and license.
3. A compact text-only listing and a link to the original publication. A public API or an open web page is not a license to republish its images. Never infer permission from an Open Graph URL.

The image refresher checks licenses and exact names; it skips ambiguous names and non-portrait artwork. Photos are not guaranteed for every event.

## Local development

```bash
npm test
npm run dev
npm run refresh
node scripts/artist-images.mjs
```

Open `http://localhost:4173`. Requires Node.js 22+; no runtime dependencies.

To deploy, set the repository’s Pages source to GitHub Actions. The Pages workflow publishes only `public/`; the refresh workflow calls it when the catalog changes. The repository also supports Cloudflare Pages (no build command, output `public`) with the included `_headers` configuration. Never commit deployment credentials.

## Repository layout

```
public/       RTL frontend, event data, image attribution
lib/          source adapters, normalization, classification
scripts/      daily refresh, licensed-image lookup, local server
test/         deterministic unit tests
.github/      CI refresh and deployment automation
```

## Data, accessibility and privacy

- Ticket price, availability, event timing and venue are indicative. Follow the linked source and verify with the organizer.
- Unknown prices are never represented as free. Unknown locations have no fabricated coordinates.
- Distances are approximate straight-line distances. Location permission is optional; the precise GPS value never leaves the browser.
- No account, tracking analytics or location history; local preferences can be cleared.
- Keyboard navigation, semantic controls, labels, reduced-motion preference and mobile layouts are supported. Formal WCAG compliance has not been certified.
- Source data contains only factual event metadata; descriptions and third-party promotional artwork are not reproduced. Portraits retain their specific author and license on the site. The generic concert hero is an original illustrative visual, not an identified artist.
- For corrections, removed listings or rights requests, [open an issue](https://github.com/ofriimor/yesh-hagiga/issues) or contact the source provider.

## Credits & license

Built by **Ofri Mor**. Brand and UI are original to this project. The project uses the Borot font from the author's `el-borot-hamayim` project; digits use Montserrat (SIL OFL 1.1). Individual artist photographs are credited to their respective authors. Third-party data and assets retain their own rights. Public visibility of this repository does not grant a blanket license to redistribute third-party material.

