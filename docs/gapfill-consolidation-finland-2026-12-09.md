# Finland — consolidation, gap-fill rounds 1–4
Branch `finland-data-quality-2026-12-09`, PR #3. ONE batched push, draft, no merge, no wiring.

## Files staged (docs/ scripts/ tests/)
- docs/gapfill-round1/2/3/4-finland-2026-12-09.md (4 research files, source URL + checked date per fact)
- docs/images/teuva-christmas-2026.png, ikaalinen-exceptions.webp (round-2 poster evidence)
- scripts: finnish-pool-hours-2.mjs, -st.mjs, -uw.mjs (round 1), finnish-pool-hours-r2.mjs + r2-registry (round 2), -r3.mjs + r3-registry (round 3), -r4.mjs + r4-registry (round 4), finnish-pool-hours-shared.mjs (identical all rounds, staged once), nordic-source-resilience.mjs
- tests: r2/r3/r4, st, uw, nordic-source-resilience + fixtures teuva-christmas-2026.txt, rautalampi-poster-2026-27.txt
- README-round1/2/3/4.md (per-round notes; do not overwrite repo README)

## Test status (as reported by round workers, local node --test; not re-run in consolidation)
- Round 1: 35/35 pass. Round 2: 19/19. Round 3: 15/15. Round 4: 10/10.
- `node --check` clean on all staged .mjs in consolidation.

## Key finds
- Rautalampi 16.6m (LIPAS) vs 8m operator page — conflict open, phone/on-site needed. Luumäki DOES have catalogue id fi-luumaen-palvelukeskuksen-allasosasto (round 1 was wrong). SaniFani Christmas + temps resolved round 4. Kinnula even-Saturday bug fixed round 4. Raahe 5 Jan venue page wins.

## NOT included / still unknown
- Temps Konnevesi therapy pool, Rautalampi, Sysmä — phone-call only after 4 rounds.
- Christmas: Kitee, Piispala, Virkku, Kuhmo 28–30.12, Kinnula gaps, Ikaalinen, Kunnonpaikka 31.12, Uusikaupunki 6.1, Katariina 1.1/6.1, Karhula 6.1, Luumäki all.
- SaniFani demolition blog-only; Tiera Resort operator outcome unpublished. No seed/catalogue changes, no wiring.

## Round 5 (added 2026-12-09, 00:06 CET)
- Files: docs/gapfill-round5-finland-2026-12-09.md, scripts/finnish-pool-hours-r5.mjs + r5-registry, tests/finnish-pool-hours-r5.test.mjs + 5 fixtures, README-round5.md. Tests 13/13 pass locally as reported.
- Resolved: Kuhmo 21–23.12, Karhula 1.1 (31.12 open 06:30–18:00), Ikaalinen 23.12/31.12/1.1/6.1 derived (flagged, Lenovo must check for exception before wiring — supersedes round-4 Ikaalinen), Rautalampi length 16.6m wins (8m is width), Tiera Resort council terminated agreement 1.12.2026, Luumäki pool facts 15x5m, 28.5C.
- Still unknown: Christmas Kitee, Piispala, Virkku, Kuhmo 28–30.12, Kinnula gaps, Uusikaupunki 6.1, Katariina 1.1/6.1, Karhula 6.1, Luumäki all; temps Konnevesi/Rautalampi/Sysmä phone-only; Teuva wash 15 vs 10 min conflict, Teuva Christmas image-only (Lenovo visual read).
