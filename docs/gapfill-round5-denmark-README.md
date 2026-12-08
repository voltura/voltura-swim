# Denmark — gap-fill status adapters, ROUND 5 (2026-12-09)

**Status: DRAFT. Research + code only. NO GitHub writes, NO push, NO merge,
NOT wired into `scripts/prepare-nordic-catalogue.mjs`.**

Code for the Denmark draft PR #8 (`denmark-data-quality-2026-12-09`), to be
merged into that one PR when Joakim says go. Extends the round-1 gap-fill
file (`../denmark/scripts/danish-gapfill-pool-hours.mjs`, 13 venues), the
round-2 file (`../round2/denmark/scripts/danish-gapfill-round2-pool-hours.mjs`,
Sorø/Fladså/Aarhus), the round-3 file
(`../round3/denmark/scripts/danish-gapfill-round3-pool-hours.mjs`, Erritsø
temp-conflict monitor, Lyngby + Helsingør closure assertions) and the
round-4 file (`../round4/denmark/scripts/danish-gapfill-round4-pool-hours.mjs`,
Hvide Sande pre-opening watch, Sjørring Thursday watch). Follows the same
strict fail-closed contract; see the header of the adapter file. Research in
`../../gapfill-2026-12-09/round5/denmark.md`.

## Run

```sh
npm test      # node --test on the round-5 test file
```

Local result 2026-12-09: **6 tests pass, 0 fail** (4 parser + 2 runner).
`node_modules` here is a symlink to `../../denmark/node_modules` (cheerio,
test-only — no second install). Local logic only — full lint and the full
test suite still need the Lenovo publisher, as do all raw-HTML validations
below. The round-1 suite (37 tests), round-2 suite (11 tests), round-3 suite
(10 tests) and round-4 suite (8 tests) are untouched and still pass on their
own.

## Why a status adapter (watch), not a hours parser

Lyngby is closed until 1 Sep 2027, so there are no publishable hours — but
the operator has now published an expected reopening date, and that date is
a machine-checkable fact that must keep being true. The parser asserts the
exact reviewed sentences on the operator's own hours page and returns a
status record; if the operator changes the page (a slip, an earlier opening,
a withdrawn date), the parser throws, which is the re-review signal.
Nothing here publishes opening hours.

| Venue (catalogue id) | Source (operator) | What is asserted | Expiry window | Validation status |
|---|---|---|---|---|
| Lyngby Svømmehal (`dk-lyngby-svoemmehal`) — CLOSED, expected reopening 1 Sep 2027 | https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal | Closure sentence "lukker den 14. december 2026" + "forventes at åbne 1. september 2027"; returns a `closed` record, never hours | 2026-12-09 → 2027-01-31 | Raw HTML captured via curl 2026-12-09; Lenovo Playwright validation still needed. A change (slip, earlier opening, withdrawn date) throws (re-review signal) |

## Files

| File | What it is |
|---|---|
| `scripts/danish-gapfill-round5-pool-hours.mjs` | 1 status parser + `gapfillRound5Venues` registry + `refreshDanishGapfillRound5Status()` batch runner |
| `tests/danish-gapfill-round5-pool-hours.test.mjs` | Fixtures from captured page text only + fail-closed + runner tests |
| `../denmark/scripts/nordic-source-resilience.mjs` | Shared resilience helpers, reused (not copied) |

## What round 5 resolved in research (one new adapter — see below)

| Finding | Detail |
|---|---|
| Lyngby reopening date RESOLVED (operator-published) | Hours page, "Lukkedage 2026/2027": "svømmehallen lukker den 14. december 2026 grundet tagrenovering. Svømmehallen forventes at åbne 1. september 2027." (raw HTML, curl 2026-12-09). Caveat: the date sits in a collapsed accordion the round-4 fetcher may never have expanded, so it may have been on the page earlier than round 5 — verified now, not necessarily new on the page. |
| Lyngby +2.5 m DKK decision STILL NOT FOUND | No decision document anywhere. The 5 Nov 2026 Kultur- og Fritidsudvalget case proves only the ORIGINAL anlægsbevilling for the roofs. Do not infer funding resolved from the reopening date. |
| Helsingør 4 Dec press | Closure confirmed, ventilation tests pass requirements, cold-water tub trouble getting cold enough; still no reopening date. Earlier "end of week 46" hope is now stale (week 46 passed, arena still closed). Round-3 closure adapter re-verified verbatim. |
| Erritsø / Sjørring / Aarhus unchanged | Re-verified live 2026-12-09, no new facts. Round-3 Erritsø monitor and round-4 Sjørring watch stand. Aarhus window still ends 16 Jan 2027. |
| Hvide Sande / Slagelse / Skansen confirmed gated | Hvide Sande opening still 27 Dec 2026 (project page re-fetched, unchanged); Slagelse hours page still HTTP 403; Skansen 50 m temp phone-only. Not chased. |

## Wiring note — Lyngby supersedes round 3

The round-5 Lyngby parser **supersedes** the round-3 Lyngby closure
adapter (`parseLyngbyClosure` in `../round3/denmark/scripts/…`, which
asserted the closure with no reopening date). Its "pga. tagrenovering"
sentence still appears on the page, so the round-3 parser still passes —
but the two must NOT both be wired as separate Lyngby entries. When
merging into PR #8, wire the round-5 parser instead of the round-3 one
for `dk-lyngby-svoemmehal`.

## Deliberately NOT built in round 5 — and why

| Source / venue | Why no parser |
|---|---|
| Erritsø temp conflict | No new adapter: the round-3 monitor already guards the live values (27.5 / 26.5) and throws on change. No operator clarification found. |
| Helsingør Svømmearena | Round-3 closure adapter re-verified unchanged 2026-12-09 (same sentences, same page). Nothing new to assert — still no reopening date. |
| Sjørring Svømmehal | Round-4 Thursday-watch adapter stands (same Monday line, same page). Thursday time still unknown. |
| Hvide Sande "Haw på land" | Round-4 pre-opening adapter stands (project page re-fetched, unchanged). Opening still 27 Dec 2026. |
| Slagelse Svømmehal | Live page still HTTP 403 (curl, browser UA, 2026-12-09); the Wayback snapshot is a pre-change baseline (Jan 2026 vs August 2026 summary) and cannot be parsed as current hours. 25 m pool closed for renovation until week 1 2027 (reopens 4 Jan 2027). Re-check after 4 Jan 2027 on Lenovo with a fresh capture. |
| Skansen, Aalborg | 50 m pool temp still unknown after five rounds. Baby swimming is 34 °C (operator) and Bad & Wellness CENTRE hours are operator-confirmed — but centre hours are not pool hours, so no hours adapter is built from them. |
| Aarhus Svømmestadion | No new edition published (window still ends 16 Jan 2027). The page's "Ændringer" list sheds past dates, so a status assertion on it would throw spuriously. |
