# Denmark — gap-fill pool-hour adapters, ROUND 2 (2026-12-08/09)

**Status: DRAFT. Research + code only. NO GitHub writes, NO push, NO merge,
NOT wired into `scripts/prepare-nordic-catalogue.mjs`.**

Code for the Denmark draft PR #8 (`denmark-data-quality-2026-12-09`), to be
merged into that one PR when Joakim says go. Extends the round-1 gap-fill
file (`../denmark/scripts/danish-gapfill-pool-hours.mjs`, 13 venues) and the
PR #8 Aarhus adapter (`scripts/nordic-public-hours.mjs`, `parseAarhusPool`).
Follows the same strict fail-closed contract; see the header of the adapter
file. Research in `../../gapfill-2026-12-09/round2/denmark.md`.

## Run

```sh
npm test      # node --test on the round-2 test file
```

Local result 2026-12-08/09: **11 tests pass, 0 fail** (8 parser + 3 runner).
`node_modules` here is a symlink to `../denmark/node_modules` (cheerio,
test-only — no second install). Local logic only — full lint and the full
test suite still need the Lenovo publisher, as do all raw-HTML validations
below. The round-1 suite is untouched and still passes on its own
(37 tests, 2026-12-08/09).

## Files

| File | What it is |
|---|---|
| `scripts/danish-gapfill-round2-pool-hours.mjs` | 3 parsers + `gapfillRound2Venues` registry + `refreshDanishGapfillRound2Pools()` batch runner |
| `tests/danish-gapfill-round2-pool-hours.test.mjs` | Fixtures from captured page text / poster URLs only + fail-closed + runner tests |
| `../denmark/scripts/nordic-source-resilience.mjs` | Shared resilience helpers, reused (not copied) |

## Adapters built

All parsers are strict and fail-closed: exactly one timetable block, a
complete 7-day week (or an explicitly reviewed closed-day rule), dated
exceptions only from the page, a dated edition window, throw on
incomplete / contradictory / missing-day data rather than publishing a
guess. Selectors are DRAFT, derived from rendered page text / page
images fetched 2026-12-08/09 — **every one needs Lenovo raw-HTML
validation before wiring**. `checkedAt` is stamped on success only,
never on failure.

| Venue (catalogue id) | Source (operator) | Hours parsed | Expiry window | Validation status |
|---|---|---|---|---|
| Sorø Svømmehal / Helsebad (`dk-soro-svoemmehal` — **PROVISIONAL, no catalogue id yet**) | https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/ (helsebad.dk's WordPress host; helsebad.dk serves the same site over http only, https returns an empty reply) | Wed 18:00–20:00 only; all other days closed (reviewed: page says public once a week) | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated; do not wire until the venue is added to the catalogue |
| Fladså Svømmehal (`dk-fladsaa-svoemmehal`) | https://fladsaahallen.dk/ (front page; hours live ONLY as poster images) | Regular week from the poster (Mon 06:30–08:00 + 11:30–12:30, Tue 06:30–08:00 + 11:00–17:00, Wed 06:30–08:00 + 11:00–13:00, Thu 06:30–08:00 + 11:00–14:00, Fri 06:30–08:00 + 11:00–19:00, Sat 06:00–07:00 + 11:00–16:00, Sun 10:00–14:00) + dated Christmas exceptions 21 Dec 2026–3 Jan 2027 (21–23 Dec 09:00–13:00, 24 Dec 09:00–12:00, 25–26 Dec closed, 27–30 Dec 09:00–13:00, 31 Dec + 1 Jan closed, 2–3 Jan 09:00–13:00) | 2026-12-08 → 2027-01-31 | **Image-pinned, not text-parsed**: parser requires the regular-hours poster image URL on the front page and throws if it is replaced; Christmas exceptions apply only while the Christmas poster is present (throws inside 21 Dec–3 Jan if it is absent). Poster images read as images 2026-12-09; raw HTML unvalidated |
| Aarhus Svømmestadion (`dk-aarhus-svoemmestadion`) — NEXT EDITION | https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider | Entry group (close−45) + Kortbane 25 m (Tue/Wed) + Langbane 50 m (Mon/Thu/Fri/Sat/Sun), pool-exit close−20; exceptions: 7 Dec short course, 16/17/18/21 Dec open from 15:00, Christmas 23 Dec 09:00–17:00 / 24–26 Dec closed / 27–30 Dec 09:00–17:00 / 31 Dec + 1 Jan closed, **10 Jan 2027 closed (Midt Øst Cup), 15–16 Jan 2027 short course** | 2026-12-08 → **2027-01-16** | Rendered text captured; raw HTML unvalidated. Replaces the PR #8 Aarhus edition (validTo 2027-01-03) when wired — do not run both |

## Deliberately NOT built in round 2 — and why

| Source / venue | Why no parser |
|---|---|
| Slagelse Svømmehal | Live page still HTTP 403 (curl AND browser fetch, 2026-12-09); the search-index day-by-day timetable now conflicts with the August-2026 summary (round-1 gap-fill §4.1 may be stale); 25 m pool closed for renovation until week 1 2027 (reopens 4 Jan 2027). Re-check after 4 Jan 2027 on Lenovo with a fresh capture. |
| Erritsø temp conflict | Seed fact, not an hours parser: 27.5 °C vs 26.5 °C on the operator's own site, pages undated. Needs operator clarification. |
| Hvide Sande "Haw på land" | Opening still planned 27 Dec 2026; no hours for the new outdoor area published yet. Re-check after 27 Dec. |
| Helsingør Svømmearena | Still closed, no reopening date (re-checked 8 Dec 2026). |
| Lyngby Svømmehal | Closes 14 Dec 2026–1 Sep 2027 (re-checked 8 Dec 2026, unchanged). |
| Sjørring Svømmehal | Hours page still lists only Mon 17:00–17:45; the 22 Oct 2026 Thursday free-swim notice still has no day/time. |
| Strandby / Hjortebro | Resolved in round 1 as not public; nothing suggests a change. |

## Truth-checking catches (do not paper over these)

- **Fladså source conflict resolved:** the operator's own poster matches
  saunologist/exa exactly; danskesvommehaller.dk's Mon/Wed/Thu 10:00–13:00
  is wrong/stale. The Fladså parser pins poster image URLs because the
  hours exist only as images — a replaced poster throws rather than
  publishing possibly-changed hours.
- **Sorø directory conflict:** svomning.dk lists "25 m / 6 baner"; the
  operator's basin is 24×12.5 m with 2 lanes in public time. Operator wins.
- **Aarhus short-course days are lane arrangements, not hour changes:**
  on 7 Dec, 15 Jan and 16 Jan the intervals move between the Kortbane and
  Langbane groups; the entry group is untouched. The parser requires the
  already-past "7. december" line verbatim — when the operator removes it,
  the edition throws and must be re-reviewed.
- **Slagelse August summary may be stale:** the live day-by-day page shows
  different hours (e.g. Mon 05:30–09:45 + 14:00–17:30) than the August
  summary (Mon 05:30–08:00 + 13:30–17:30). Do not build on the August
  summary.

## Wiring notes (for the PR, not applied here)

- Do not wire until Lenovo raw-HTML validation passes per venue.
- Sorø: add the venue to the catalogue first (no id yet).
- Aarhus: this edition REPLACES the PR #8 Aarhus hours (validTo
  2027-01-03) — wire it as an update, not an additional venue.
- Fladså: the wiring must accept an image-pinned parser; if the operator
  ever publishes hours as text, replace the pin with a text parser.
- `prepare-nordic-catalogue.mjs` still needs (proposed, not applied):
  retries, a coverage guard, and a failure count/summary — the helpers
  in `../denmark/scripts/nordic-source-resilience.mjs` are written for
  that patch and are reused by the round-2 runner.
