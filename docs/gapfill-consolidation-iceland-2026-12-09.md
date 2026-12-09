# Iceland — consolidation, gap-fill rounds 1–4
Branch `iceland-data-quality-2026-12-09`, PR #6. ONE batched push, draft, no merge, no wiring.

## Files staged
- docs/gapfill-round1/2/3/4-iceland-2026-12-09.md
- scripts: 8 round-1 operator modules + iceland-closures.mjs, 17 round-2 modules, laugaskard + sudurnesjabaer (round 3), kirkjubaejarklaustur (round 4), iceland-pool-hours-shared.mjs (round-2+ version, supersedes round 1), nordic-source-resilience.mjs
- tests: matching .test.mjs per module + shared round2/round3 tests + resilience test
- README-round1/2/3/4.md

## Test status (as reported, local; not re-run in consolidation)
- Round 1: 64/64 pass. Round 2: 64/64 pass (29 venues, Iceland now 54/149 with adapters). Round 3: 18/18. Round 4: 9/9.
- `node --check` clean on all staged .mjs in consolidation.

## Key finds
- Bjórböðin closed indefinitely (site stale). Selfoss Mon–Thu 22:00 (21:00 stale). Christmas published Ísafjörður, Hafnarfjörður, Sandgerði/Garður, Blue Lagoon. Kirkjubæjarklaustur Mon–Sat 11:00–19:00 resolved round 4 (2023 PDF wins). Blönduós winter hours DO publish online. GeoSea Fri–Sun 12:00. Húsavík 3 hot tubs, temps corrected.

## NOT included / still unknown
- Vík hours (Facebook-only, phone 487 1174). Guðlaug (phone 833 7736). Vök Christmas — 4th version, operator contradicts itself, live-browser check close to Christmas. Forest Lagoon temps contradictory. Jaðarsbakki 3 versions. Christmas unpublished for Húsavík, Guðlaug, Vík, Hvolsvöllur, Borg, Borgarnes, Mosfellsbær, Vogar, Vesturbyggð, Grindavík, Laugarvatn, Blönduós, Bolungarvík, Laugaskarð, Kirkjubæjarklaustur. Sælingsdalslaug/Hjalteyri no official source. No seed changes, no wiring.

## Round 5 (added 2026-12-09, 00:06 CET)
- Files: docs/gapfill-round5-iceland-2026-12-09.md, scripts/jadarsbakki-pool-hours.mjs, kirkjubaejarklaustur-pool-hours.mjs (ROUND-5 REPLACEMENT — supersedes round-4 version in staging), tests for both, README-round5.md. Tests 17/17 pass locally as reported.
- Resolved: Kirkjubæjarklaustur daily 10:00–19:00 from 2 Nov 2026 (round-4 PDF adapter is dead — Sun-closed/11:00 superseded; phone 487 4840 main). Jaðarsbakki weekdays 06:30–22:00, weekends 09:00–19:00, Christmas published. Reykjaböð winter ends 31 May. Laugaskarð round-3 adapter vindicated.
- Still unknown: Christmas for 15 venues (re-sweep ~19–22 Dec, 2025 editions landed then); Vök Christmas live-browser only; Forest Lagoon temps now 3 versions; Guðlaug 16:00 vs 12:00 phone/Facebook-only; Vík phone-only (487 1147 vs 487 1174 conflict).
