# Denmark — consolidation, gap-fill rounds 1–4
Branch `denmark-data-quality-2026-12-09`, PR #8. ONE batched push, draft, no merge, no wiring.

## Files staged
- docs/gapfill-round1/2/3/4-denmark-2026-12-09.md; docs/erritsoe-wayback-temps.txt (11 snapshots), docs/slagelse-wayback-20260120-hours.txt
- scripts: danish-gapfill-pool-hours.mjs (r1), danish-gapfill-round2/3/4-pool-hours.mjs, nordic-source-resilience.mjs
- tests: matching .test.mjs per round + nordic-source-resilience.test.mjs
- README-round1/2/3/4.md

## Test status (as reported, local; not re-run in consolidation)
- Round 1: 37/37 pass. Round 2: 11/11. Round 3: 10/10. Round 4: 8/8 (round-3 suite re-run 10/10).
- `node --check` clean on all staged .mjs in consolidation.

## Key finds
- Ørestad opening confirmed 14 Dec 2026. Sorø operator-confirmed Wed 18:00–20:00, not in catalogue. Fladså hours from poster images. Aarhus next edition through 16 Jan 2027 (replaces PR #8 edition). Helsingør still closed (municipality page stale, says opened spring 2026). Lyngby 1 Sep 2027 reopening NOT re-confirmed — operator says ~9 months, "in 2027".

## NOT included / still unknown
- Erritsø temp 27.5 vs 26.5 °C (operator clarification only; Wayback shows 28 °C 2020–Jan 2022, 26.5 from 19 Jan 2023). Slagelse hours 403 + stale snapshot. Skansen 50m temp (operator only, 4 rounds). Sjørring Thursday free swim. Helsingør/Lyngby reopening dates. Hvide Sande — re-check after 27 Dec 2026. Slagelse — after 4 Jan 2027. Aarhus — after 16 Jan 2027. No seed changes, no wiring.

## Round 5 (added 2026-12-09, 00:06 CET)
- Files: docs/gapfill-round5-denmark-2026-12-09.md, scripts/danish-gapfill-round5-pool-hours.mjs, tests/danish-gapfill-round5-pool-hours.test.mjs, README-round5.md. Tests 6/6 pass locally as reported.
- Resolved: Lyngby reopening 1 Sep 2027 — operator hours page now states it ("forventes at åbne 1. september 2027"). Round-5 Lyngby parser SUPERSEDES round-3 Lyngby closure adapter — do not wire both. The round-3 Lyngby parser, registry entry and tests were DELETED 2026-12-09 (independent review); round 5 is the only live Lyngby adapter. +2.5m DKK council decision still NOT found. Helsingør still closed, no date (ventilation tests pass, cold-water tub trouble).
- Still unknown: Erritsø temp, Helsingør date, Sjørring Thursday, Skansen 50m temp (phone-only), Slagelse (after 4 Jan 2027), Hvide Sande (after 27 Dec 2026), Aarhus after 16 Jan 2027.
