# Facility registry discovery

Run from the repository root with Node 26 and `npm ci`. Use a private, persistent output directory shared by consecutive runs.

```sh
node scripts/registry-discovery.mjs --market=no --out=reports/research
node scripts/registry-discovery.mjs --market=ax --out=reports/research --catalogue=path/to/ax.json
```

Choose one of `no`, `dk`, `is`, `ax`, `fi` or `se`. The default comparison uses the checked-in catalogue. Supply a current single-market snapshot with `--catalogue` when evaluating live coverage. The command never updates venue data. Norway requires headless Chrome on Windows or Playwright Chromium on Linux. No browser is needed to rematch cached records.

## Sources and attribution

* Norway uses [Kultur- og likestillingsdepartementet, Anleggsregisteret](https://data.norge.no/en/datasets/e493b1c8-57ea-33c2-a7ee-7094b47d78e4/anleggsregisteret) under NLOD 2.0. On [Finn anlegg](https://www.anleggsregisteret.no/finn-anlegg/), the public list export is filtered to **Svømme- og stupeanlegg** and **Eksisterende**. Search by the number after `anlegg-` to inspect a particular entry. Individual basins can have separate numbers. The export can include school and other restricted facilities. It can also return inactive rows despite the status filter; only rows explicitly marked Eksisterende are retained. The export does not provide numerical basin dimensions.
* All markets use [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the Open Database License (ODbL). One bounded Overpass query requests named swimming pools, public baths, water parks and swimming sports centres. Finland excludes the Åland query results. Records link to the OSM object. Coverage depends on tagging and may include private, seasonal or out-of-date facilities.
* Keep source-specific caches and reports private. Retain the source credits and license links in any display. Assess redistribution and share-alike requirements before publishing extracts or derivative databases.

## Reading the report

`registry-no.json` (or the selected market) contains `market`, `generatedAt`, `sources` and `candidates`. Each source has its own check time, count, attribution and optional error. The report time only indicates when the comparison ran. Candidate IDs identify source records. Names, operator, municipality, coordinates and available OSM clues are leads.

| Classification | Review guidance |
| --- | --- |
| `likely-listed` | One match within 150 m with a matching normalized facility or section name, possibly embedded in a longer source name. Check individual basins before adding details. |
| `possible-duplicate` | Multiple matches, proximity alone, a similar name within 650 m or a name and municipality match with missing coordinates. Check the linked facility and alternatives. |
| `investigate-access` | No local match and missing coordinates, a potentially restricted name or an access restriction. Look up admission rules. |
| `potential-new` | No local match or obvious warning. Group nearby source records before counting venues. |

Confirm venue identity, access, current opening hours and filter facts independently on official municipal or operator pages. A new venue still needs an attributed photo, working local thumbnail and gallery evidence. Never promote an unmatched registry entry automatically.

## Reliability

The command reuses `registry-cache/` for seven days per source and market. On download or validation failure it keeps the last successful rows and check time, records the error, and waits a day before retrying. The CLI writes a partial report and exits nonzero if any source reports an error. Do not retry with a new output directory to bypass this cooldown. Stagger markets and avoid parallel Overpass requests.

Responses are limited to 8 MB when parsed. The register reader checks the first worksheet checksum, headers and category, and requires at least one valid record with existing status. Other statuses do not qualify as discovery leads. Overpass truncation, error remarks and empty responses are rejected. The Norwegian export and Overpass can describe the same installation. Counts are records, not unique public venues.

Run `node --test tests/registry-discovery.test.mjs` for offline regression checks.
