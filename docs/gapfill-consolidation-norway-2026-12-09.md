# Norway — consolidation, gap-fill rounds 1–4
Branch `norway-data-quality-2026-12-09`, PR #7. ONE batched push, draft, no merge, no wiring.

## Files staged
- docs/gapfill-round1/2/3/4-norway-2026-12-09.md
- scripts: norwegian-municipal-pool-hours.mjs — ROUND-4 CUMULATIVE ONLY (83,623 bytes, supersedes rounds 1–3 versions, NOT staged), nordic-source-resilience.mjs
- tests: norwegian-municipal-pool-hours.test.mjs (round-4 cumulative), nordic-source-resilience.test.mjs
- README-round1/2/3/4.md

## Test status (as reported, local; not re-run in consolidation)
- Round 1: 28/28 pass. Round 2: 38/38. Round 3: 43/43. Round 4: 48/48 (cumulative suite).
- `node --check` clean on all staged .mjs in consolidation.

## Key finds
- Pirbadet Sat/Sun 09:00 (10:00 stale). Hitrahallen Christmas from poster image 26–30 Dec 11:00–17:00. Kippermoen Christmas from Vefsn news. Sofiemyr, Langhusbadet (rewritten table parser), Kråkstad new in round 4. Stranda symjehall Øygarden missing from catalogue (full field set gathered, no id invented). Tingvoll closed 26 Oct 2026 legionella (verified, PR #7 commit f8fa914).

## NOT included / still unknown
- Polarbadet ordinary hours (6 secondary versions), Austevollbadet, Grottebadet ordinary + Christmas gaps, Smia frequency, Manglerud weekend close, Oslo JS + Christmas, Barentsbadet 27–30 Dec, Lustrabadet 1 Jan 2027, Bergen spring timetable — adapter expires 22 Dec 2026, most time-critical. Holmen/Risenga warm-water PDFs. Kippermoen ordinary week. Lanes/temps most small halls. Phone-call items and Lenovo live-browser items listed in round docs. No seed changes, no wiring.

## Round 5 (added 2026-12-09, 00:06 CET)
- Files: docs/gapfill-round5-norway-2026-12-09.md, scripts/norwegian-municipal-pool-hours.mjs (ROUND-5 CUMULATIVE — supersedes round-4 version in staging), tests/norwegian-municipal-pool-hours.test.mjs, README-round5.md. Tests 51/51 pass locally as reported (48 round-4 + 3 new Asker).
- Resolved: Asker Christmas — Holmen + Risenga, published 08.12.2026 (round 4 couldn't find them, they didn't exist yet). Holmen/Risenga pool facts official. New conflict, do not seed either side: ticket sales 45 min (Christmas page) vs 1 hour (hall pages).
- Still unknown: Bergen spring/Christmas (expiry 22 Dec — urgent), Polarbadet/Austevollbadet/Grottebadet, Smia, Manglerud, Oslo Christmas, Barentsbadet 27–30 Dec, Lustrabadet 1 Jan, Førdehuset/Frolandia/Ankerskogen/Lofoten Christmas, Kippermoen ordinary, Asker ordinary-week parsers (Lenovo raw HTML), Finnøy/Rennesøy phones, Stranda facts.
