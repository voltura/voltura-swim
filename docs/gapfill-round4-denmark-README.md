# Denmark — gap-fill status adapters, ROUND 4 (2026-12-08/09)

**Status: DRAFT. Research + code only. NO GitHub writes, NO push, NO merge,
NOT wired into `scripts/prepare-nordic-catalogue.mjs`.**

Code for the Denmark draft PR #8 (`denmark-data-quality-2026-12-09`), to be
merged into that one PR when Joakim says go. Extends the round-1 gap-fill
file (`../denmark/scripts/danish-gapfill-pool-hours.mjs`, 13 venues), the
round-2 file (`../round2/denmark/scripts/danish-gapfill-round2-pool-hours.mjs`,
Sorø/Fladså/Aarhus) and the round-3 file
(`../round3/denmark/scripts/danish-gapfill-round3-pool-hours.mjs`, Erritsø
temp-conflict monitor, Lyngby + Helsingør closure assertions). Follows the
same strict fail-closed contract; see the header of the adapter file.
Research in `../../gapfill-2026-12-09/round4/denmark.md`.

## Run

```sh
npm test      # node --test on the round-4 test file
```

Local result 2026-12-08/09: **8 tests pass, 0 fail** (6 parser + 2 runner).
`node_modules` here is a symlink to `../../denmark/node_modules` (cheerio,
test-only — no second install). Local logic only — full lint and the full
test suite still need the Lenovo publisher, as do all raw-HTML validations
below. The round-1 suite (37 tests), round-2 suite (11 tests) and round-3
suite (10 tests) are untouched and still pass on their own.

## Why status adapters (watches), not hours parsers

Round 4's two venues have no publishable hours this round — a not-yet-open
outdoor area, a hours page known to be missing its Thursday free swim — but
each has a machine-checkable fact that must keep being true. Each parser
asserts the exact reviewed sentence(s) on the operator's own page and returns
a status record; if the operator changes the page (an opening, a slip,
Thursday hours appearing), the parser throws, which is the re-review signal.
Nothing here publishes opening hours, and no parser ever resolves an unknown
on its own.

| Venue (catalogue id) | Source (operator) | What is asserted | Expiry window | Validation status |
|---|---|---|---|---|
| Hvide Sande Svømmehal (`dk-hvide-sande-svoemmehal`) — PRE-OPENING | https://hvidesandehallen.dk/haw-paa-land/ | Timeline "27. december 2026 — Forventet åbning" + build period "maj–december 2026"; returns a `pre-opening` record, never outdoor hours | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated. A change (opening, slip, published hours) throws (re-review signal) |
| Sjørring Svømmehal (NO catalogue id — not in catalog.v1.json) — THURSDAY WATCH | https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal | Pool-facts line "8x20 m. bassin med 28,5 grader varmt vand" + exact Monday line "Mandag: Off. svømning 17:00- 17:45 pris 20 kr. pr. gang." + NO "Torsdag:" hours line; returns a `watch` record, never hours | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated. The site is JS-rendered (curl returns near-empty HTML). Thursday hours appearing throws (re-review signal) |

## Files

| File | What it is |
|---|---|
| `scripts/danish-gapfill-round4-pool-hours.mjs` | 2 status parsers + `gapfillRound4Venues` registry + `refreshDanishGapfillRound4Status()` batch runner |
| `tests/danish-gapfill-round4-pool-hours.test.mjs` | Fixtures from captured page text only + fail-closed + runner tests |
| `../denmark/scripts/nordic-source-resilience.mjs` | Shared resilience helpers, reused (not copied) |

## What round 4 resolved in research (no new adapter — see below)

| Finding | Detail |
|---|---|
| Erritsø temp conflict DATED via Wayback | Main page 27.5 °C since at least Jun 2020; "Generelt" page 28 °C (≤2021–2022) → 26.5 °C in an edit dated 19 Jan 2023 — the same day both pages were edited minutes apart. Three values over time; the live 27.5 vs 26.5 conflict has coexisted since 19 Jan 2023. The "one page is just older" theory is dead. Evidence in `../../gapfill-2026-12-09/round4/erritsoe-wayback-temps.txt`. No new adapter: the round-3 monitor remains the live guard. |
| Slagelse Wayback snapshot found | Exactly one snapshot (20 Jan 2026) of the 403'd day-by-day hours page: Tue 05:30–07:40 + 14:00–17:30, corroborating round 2's search-index text and refuting the places listing's 07:30. But it predates the August 2026 hours change (August summary has no snapshots), so no parser. Extracted text in `../../gapfill-2026-12-09/round4/slagelse-wayback-20260120-hours.txt`. Re-check after 4 Jan 2027 on Lenovo. |
| Skansen history confirmed | Skansebadet (1968) → Svømmeland (1993) → renovated 2022 → Skansen. VisitAalborg's "Svømmeland" page is the same venue under its old name and also states no temp. 50 m temp still unknown after four rounds — operator only. |
| Helsingør DM move confirmed | DM Kortbane 17–20 Dec officially moved to Gladsaxe (SvømDanmark, 6 Dec 2026). Still closed, no reopening date. Round-3 closure adapter re-verified. |
| Lyngby council decision NOT found | No decision on the +2.5 m DKK (total 42 m) found anywhere as of 8 Dec — still pending or unpublished. Do not assume funding granted or work started on schedule. 1 Sep 2027 reopening still unconfirmed. Round-3 closure adapter re-verified. |
| Aarhus: no next edition | Operator page still lists changes only through 16 Jan 2027. Re-check after 16 Jan 2027. |

## Deliberately NOT built in round 4 — and why

| Source / venue | Why no parser |
|---|---|
| Erritsø temp conflict | No new adapter: the Wayback timeline is research, not a live-fetchable check, and the round-3 monitor already guards the live values (27.5 / 26.5) and throws on change. |
| Slagelse Svømmehal | Live page still HTTP 403 (curl, browser UA, 2026-12-09); the Wayback snapshot is a pre-change baseline (Jan 2026 vs August 2026 summary) and cannot be parsed as current hours. 25 m pool closed for renovation until week 1 2027 (reopens 4 Jan 2027). Re-check after 4 Jan 2027 on Lenovo with a fresh capture. |
| Skansen, Aalborg | 50 m pool temp still unknown after four rounds. Baby swimming is 34 °C (operator) and Bad & Wellness CENTRE hours are operator-confirmed — but centre hours are not pool hours, so no hours adapter is built from them. |
| Helsingør Svømmearena / Lyngby Svømmehal | Round-3 closure adapters re-verified unchanged 2026-12-09 (same sentences, same pages). Nothing new to assert. |
| Aarhus Svømmestadion | No new edition published (window still ends 16 Jan 2027). The page's "Ændringer" list sheds past dates, so a status assertion on it would throw spuriously. |
