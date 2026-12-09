# Denmark — gap-fill status adapters, ROUND 3 (2026-12-08/09)

**Status: DRAFT. Research + code only. NO GitHub writes, NO push, NO merge,
NOT wired into `scripts/prepare-nordic-catalogue.mjs`.**

Code for the Denmark draft PR #8 (`denmark-data-quality-2026-12-09`), to be
merged into that one PR when Joakim says go. Extends the round-1 gap-fill
file (`../denmark/scripts/danish-gapfill-pool-hours.mjs`, 13 venues) and the
round-2 file (`../round2/denmark/scripts/danish-gapfill-round2-pool-hours.mjs`,
Sorø/Fladså/Aarhus). Follows the same strict fail-closed contract; see the
header of the adapter file. Research in
`../../gapfill-2026-12-09/round3/denmark.md`.

## Run

```sh
npm test      # node --test on the round-3 test file
```

Local result 2026-12-08/09: **10 tests pass, 0 fail** (8 parser + 2 runner).
`node_modules` here is a symlink to `../../denmark/node_modules` (cheerio,
test-only — no second install). Local logic only — full lint and the full
test suite still need the Lenovo publisher, as do all raw-HTML validations
below. The round-1 suite (37 tests) and round-2 suite (11 tests) are untouched
and still pass on their own.

## Why status adapters, not hours parsers

Round 3's three venues have no publishable hours this round — a temp conflict,
a long closure, a closure with no reopening date — but each has a
machine-checkable fact that must keep being true. Each parser asserts the exact
reviewed sentence(s) on the operator's own page and returns a status record;
if the operator changes the page (a temp fix, a reopening announcement), the
parser throws, which is the re-review signal. Nothing here publishes opening
hours, and no parser ever resolves a conflict or a closure on its own.

| Venue (catalogue id) | Source (operator) | What is asserted | Expiry window | Validation status |
|---|---|---|---|---|
| Erritsø Idrætscenter (`dk-erritsoe-idraetscenter`) — TEMP-CONFLICT MONITOR | https://eic.dk/svoemmehal-2/ + https://eic.dk/svoemmehal-generelt/ (two pages, both fetched) | Main page 27.5 °C AND Generelt page 26.5 °C; returns a `conflict` record, never a single temp | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated. A fix on either page throws (re-review signal) |
| Lyngby Svømmehal (`dk-lyngby-svoemmehal`) — CLOSURE | https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal | "Lyngby Svømmehal lukker den 14. december 2026 pga. tagrenovering"; closed from 14 Dec 2026, **no reopening date asserted** | 2026-12-08 → 2027-01-31 (the check expires, not the closure) | Rendered text captured; raw HTML unvalidated |
| Helsingør Svømmearena (`dk-helsingoer-svoemmearena`) — CLOSURE | https://helsingor.halbooking.dk/newlook/default.asp?pid=02 (the arena's own booking site) | Ventilation-closure notice + "Vi melder ud, når der er klarhed om dato for genåbning."; closed since 2 Oct 2026 (date from Helsingør Avis, not this page), reopening unknown | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |

## Files

| File | What it is |
|---|---|
| `scripts/danish-gapfill-round3-pool-hours.mjs` | 3 status parsers + `gapfillRound3Venues` registry + `refreshDanishGapfillRound3Status()` batch runner |
| `tests/danish-gapfill-round3-pool-hours.test.mjs` | Fixtures from captured page text only + fail-closed + runner tests |
| `../denmark/scripts/nordic-source-resilience.mjs` | Shared resilience helpers, reused (not copied) |

## Deliberately NOT built in round 3 — and why

| Source / venue | Why no parser |
|---|---|
| Slagelse Svømmehal | Live page still HTTP 403 (curl AND browser fetch, 2026-12-09); a places listing corroborates the Tuesday conflict but disagrees with round 2's search-index text on the morning end (07:30 vs 07:40). 25 m pool closed for renovation until week 1 2027 (reopens 4 Jan 2027). Re-check after 4 Jan 2027 on Lenovo with a fresh capture. |
| Sjørring Svømmehal | Hours page unchanged (Mon 17:00–17:45 only); Thursday free-swim day/time still unknown and the page is known-stale since the 22 Oct 2026 notice. Pool facts recovered (8×20 m, 28.5 °C, sauna, handicap lift, contact) go via the seed. No catalogue id. |
| Skansen, Aalborg | 50 m pool temp still unknown after three rounds. Baby swimming is 34 °C (operator) and Bad & Wellness CENTRE hours are operator-confirmed — but centre hours are not pool hours, so no hours adapter is built from them. |
| Hvide Sande "Haw på land" | Opening still planned 27 Dec 2026; no hours for the new outdoor area published yet. Re-check after 27 Dec. |
| Erritsø hours | No new adapter: the round-1 adapter's timetable was re-verified 2026-12-09 against both live pages (hours page + main pool page, identical). Only the temp monitor is new. |

## Truth-checking catches (do not paper over these)

- **Lyngby reopening 1 Sep 2027 is NOT confirmed.** The operator news page says
  "cirka 9 måneder" from 14 Dec 2026 (≈ mid-Sep 2027) and "i løbet af 2027".
  Round 2's date must be re-verified before seeding. The Lyngby adapter
  deliberately asserts no reopening date.
- **Helsingør municipality page is stale** — says the arena opened spring 2026,
  no closure mention. The arena's own halbooking page is the status source.
- **Lyngby per-basin tables are stale** — the same hours page carries old normal
  hours (published 2024-09-25) below the Dec 2026 extension. Do not use them.
- **Slagelse secondary sources disagree with each other** — places listing says
  Tue morning ends 07:30, round 2's search-index text said 07:40. Neither is
  the operator page.
- **Erritsø dating hint is weak** — 2020 photo uploads on the "Generelt" page
  suggest older content but prove nothing about the temp text. Wayback snapshots
  exist (Jun/Jul 2026) but were unreadable from this machine (403); check on Lenovo.

## Wiring notes (for the PR, not applied here)

- Do not wire until Lenovo raw-HTML validation passes per venue.
- These are STATUS records, not hours: the wiring must accept a `status` section
  (closed / conflict) alongside the hours sections, and must never render a
  `conflict` temp as a single value or a `closed` venue as open.
- Erritsø: the runner downloads TWO URLs for one venue; the wiring must support
  a multi-URL venue entry.
- Lyngby: when the operator announces a reopening, this parser throws — that is
  the intended signal to write the next edition, not a failure to suppress.
- `prepare-nordic-catalogue.mjs` still needs (proposed, not applied):
  retries, a coverage guard, and a failure count/summary — the helpers
  in `../denmark/scripts/nordic-source-resilience.mjs` are written for
  that patch and are reused by the round-3 runner.
