# How Voltura Swim is hosted

[Download the architecture presentation](voltura-swim-architecture.pptx) (PowerPoint, 13 slides). The coverage figures are a snapshot from 11 December 2026.

Opening [Voltura Swim](https://swim.voltura.se/) downloads the app from GitHub Pages. The browser then asks one.com for the current pool catalogue. A privately operated Ubuntu publisher gathers official source data, prepares translations and uploads each release to one.com. Visitors can use the published data while the publisher is offline.

| Component | Responsibility |
| --- | --- |
| Public DNS | one.com hosts the DNS zone for `voltura.se`. The `swim` CNAME points to `voltura.github.io`, where GitHub Pages serves the custom domain over HTTPS. The public data and PHP URLs use the separate `voltura.se` website on one.com. |
| GitHub Pages | Serves the application, service worker, images and shareable facility pages. A push to `main` or a manual deployment builds these from the public repository. Production builds use the validated Swedish catalogue and facility index from a single one.com release. An hourly workflow compares both languages in the live sitemap with that index and requests a new build on drift. Local builds use the repository snapshot unless `SWIM_HOSTED_SWEDEN=1` is set. Other Nordic markets retain their reviewed inventory checks. |
| Ubuntu publisher | A systemd timer starts the importer at 08 and 38 minutes past each hour UTC. Node.js reads official sources, Playwright drives Chromium for browser-based timetables, and Python prepares the source-text translations. The publisher initiates the SFTP upload. |
| one.com | Serves the release pointer, immutable data files and two PHP endpoints. Ratings are stored in a private SQLite database. Missing-pool reports are delivered by the host’s mail service. |
| Visitor’s browser | Loads the catalogue and the selected language over HTTPS. While the app is visible, it checks for a new release every five minutes. The service worker and local cache support offline use after a successful visit. |

## App updates

**Update now** requests activation of the installed service worker and dismisses the prompt as soon as the request is sent. The current directory stays usable while the browser switches workers. The app reloads when the new worker has activated, with reload deferred during the welcome tour or while a report form is open. The outgoing worker cancels pending app downloads on request and can still serve new requests if the handoff takes longer.

## Public URLs

| Address | What you get |
| --- | --- |
| [swim.voltura.se](https://swim.voltura.se/) | The app. A facility has its own shareable address, for example [Bålsta simhall](https://swim.voltura.se/bad/medley-balsta-simhall/). |
| [Current release](https://voltura.se/swim/data/current.v1.json) | A small JSON file. Its `release` identifies the active directory, `generatedAt` dates the catalogue, and `publishedAt` records when the publisher activated it. |
| [Ratings](https://voltura.se/swim/swim-ratings.php) | The app reads rating totals and submits vote changes here. PHP validates the facility against the active release’s ID index. |
| [Missing-pool reports](https://voltura.se/swim/swim-report.php) | The app submits its report form here using HTTP POST. |

To find a release file, take the exact `release` value from the pointer. Under `https://voltura.se/swim/data/releases/<release>/`, the publisher writes the following files.

| File | Contents |
| --- | --- |
| `catalog.v1.json` | Facilities, opening hours, notices, schedules, source links and check times. |
| `catalog.v1.json.br` | Optional Brotli copy of the same catalogue, advertised by `catalogueEncoding: "br"` on the pointer. |
| `facility-ids.v1.json` | Facility IDs from that catalogue, used to validate ratings. |
| `source-text/<locale>.v1.json` | A dictionary for one language when available. For example, `source-text/nb.v1.json` contains Norwegian Bokmål translations of source excerpts. |

For Åland, Denmark, Finland, Iceland and Norway, insert the market code (`ax`, `dk`, `fi`, `is` or `no`) after `data/`. The same layout applies to the current pointer and release directories. The Swedish release includes source dictionaries. Nordic releases use their own facility catalogues and ID indexes.

`cardThumbnails` maps source photo URLs to content-addressed paths under each market’s `thumbs/` directory. Append `-400.webp` to the stored path for the 400 × 300 card image. The hosted thumbnails stay available across catalogue releases while clients update.

### Serving compressed catalogues

The publisher always verifies `catalog.v1.json` first. It also uploads a precompressed copy, then checks the HTTP encoding, JSON content type, cache policy, allowed origin and decoded bytes. Only a successful check adds `catalogueEncoding: "br"` to the new pointer. The app requests the explicit `.br` URL for those releases. If that request fails or the data fails validation, it reads the ordinary JSON from the same release. Both use the existing offline cache key. Older apps keep using the ordinary URL.

Install [the data rules](../hosting/swim-data.htaccess) as `.htaccess` on the one.com staging data directory first, then on the production data directory after verification. The rules apply to all six markets. Check a fresh release with the publisher and a browser. Missing files must still return HTTP 404 with `no-store`. Keep the rules in place while any advertised copies remain available. A rollback must retain support for cleaning up `catalog.v1.json.br` in old releases.

## Ratings and the database

The public PHP handlers live alongside the data directory under `/swim/`. The shared website routes requests from older app installations to the same handlers, preserving their HTTP method and body. The company website repository maintains the root rewrite rule.

Production and staging each have their own SQLite file in a dedicated private Swim folder on one.com. PHP opens the appropriate file through the PDO SQLite driver. A test vote in staging changes only the staging database.

Each facility can receive one to five stars. The browser keeps a randomly generated voter identifier and the last rating it submitted for each facility. Using the same browser, a visitor can change or remove their vote. Clearing the browser’s local storage removes its link to that vote.

The ratings endpoint on one.com checks the facility ID against the active release, then writes the vote to a **private SQLite database on one.com, outside the public web directory**. It stores one vote per facility and voter identifier, updates each facility’s totals, and records information for rate limiting. The public response exposes the vote count and average. Publishing or rolling back a catalogue updates the JSON release files and preserves the ratings database.

The pool catalogue and translation dictionaries are JSON files. Missing-pool reports go through a separate PHP endpoint that sends email. [Browser voting logic](../src/ratings.ts) · [Ratings endpoint](../hosting/swim-ratings.php) · [Report endpoint](../hosting/swim-report.php)

## From an official source to the app

1. The publisher starts with the last confirmed catalogue, reads the sources and records successful check times. A Stockholm City booking maintenance page can leave previously checked same-day classes available with their original timestamp. Its appearance does not make old classes fresh.
2. The publisher reuses validated translations of unchanged text and runs translation models locally for eligible new excerpts. The app can show the original Swedish where a translation is missing. Access rules use reviewed translations. Times, dates and lane counts come from structured data.
3. The publisher uploads to a new release directory, checks the public HTTPS bytes of the catalogue, facility index and included dictionaries, then replaces the pointer in one operation. This activates a complete release without a GitHub build.
4. The browser revalidates the pointer and fetches files from the same release. The pointer must be revalidated, while successfully served release files can be cached as immutable. The data host allows the app’s origin to read the files across domains.

The publisher downloads selected card photos over HTTPS, limits each download to 12 MiB and encodes a centred 400 × 300 WebP in a separate process. The encoder reads the first frame of JPEG, PNG, GIF, WebP or AVIF input, applies the camera orientation and strips metadata. It accepts up to 24 million pixels, with a 40 million pixel ceiling for JPEG sources that can shrink during decoding. The publisher uploads the result to the shared one.com data directory under `thumbs/`. A thumbnail enters the catalogue after its SFTP upload succeeds. Identical thumbnails keep their URL. Each refresh processes the outstanding photos within the service's time budget. The original source URL and attribution appear in the facility photo gallery.

## Delays, cleanup and recovery

The pointer is the public place to check publication time. Individual facilities carry their own source timestamps. During an outage, a returning visitor can browse the last validated catalogue. A first-time visitor’s app retries. If an older release has been pruned while the browser is loading, the app checks the pointer again.

After confirming a publication, the publisher can prune public releases more than ten minutes older than the newest publication. The active release stays available. The publisher retains the current and previous validated snapshots for rollback. Rolling back publishes a new release ID while preserving the previous catalogue’s original data timestamps. If the publisher cannot confirm which release became active, it pauses further writes and cleanup for reconciliation.

The [Pages workflow](../.github/workflows/refresh-and-deploy.yml), [catalogue loader](../src/live-catalogue.ts), [translation requirements](../scripts/translation-requirements.txt) and [public data caching rules](../hosting/swim-data.htaccess) describe the implementation. The [coverage guide](sweden-rollout.md) explains how facilities and sources are selected.
