# Finland — gap-fill round 2 adapters (2026-12-08/09)

DRAFT. Not wired into `scripts/prepare-nordic-catalogue.mjs`, not verified
against live raw HTML on the Lenovo publisher. Research:
`../../gapfill-2026-12-09/round2/finland.md`.

- `scripts/finnish-pool-hours-r2.mjs` — 13 parsers, strict fail-closed
  (exact exit rule, exactly 7 weekdays, dated exceptions only from an
  allow-list, dated edition window). Shared helpers live in the same
  directory: `finnish-pool-hours-shared.mjs` and
  `nordic-source-resilience.mjs` are verbatim copies of the round-1 files
  (same content, 2026-12-08) so this directory is self-contained; on merge,
  copy only the r2 files into `scripts/` and do not merge two copies of the
  shared modules.
- `scripts/finnish-pool-hours-r2-registry.mjs` — `finnishRound2Pools`
  (13 ids) + refresh entry points, same shape as the batch-2 registry.
- `tests/finnish-pool-hours-r2.test.mjs` — fixtures reproduce ONLY lines
  captured from the live pages 2026-12-08, or, where a parser comment says
  so, the 2026-12-08 research notes.
- `tests/fixtures/teuva-christmas-2026.txt` — transcription of the Teuva
  Christmas image. No parser consumes it yet.

Run: `npm install && npm test` (cheerio).

## Edition window

2026-12-08 → 2027-01-31, except Kitee (ends 2027-01-01). Re-review before
the window ends.

## Per-venue status

| Venue (id) | Parser | Notes / flags for Lenovo |
| --- | --- | --- |
| Kotkan uimala Katariina (`fi-kotkan-uimala-katariina`) | `parseKatariinaPool` | Swim only (entry not encoded — wristband early-entry rule is partial). The 2026-12-06 text crawl does NOT render the "Aukioloajat" header block (search index does) — confirm the raw HTML. Club timetable block is ignored. Outdoor pool (`fi-katariinan-maauimala`) NOT covered. |
| Karhulan uimahalli (`fi-karhulan-uimahalli`) | `parseKarhulaPool`, 2 pages | Week + exceptions from the Suomi.fi directory (city-authored, updated 1.12.2025 — may be stale; cross-check against the kotka.fi Karhula page). Eve closes 23.12/31.12 18:00 are the shared Kotka rule, verified on the Katariina page only. Cold-pool temp conflict: kotka.fi +7 °C vs Suomi.fi +5 °C (kotka.fi wins). Round-1 "cold pool closed (technical fault)" not in the 2026-12-08 crawl — re-check. |
| Uimahalli PikkuSaimaa (`fi-uimahalli-pikkusaimaa`) | `parsePikkuSaimaaPool` | Week IS swim time. Entry start is assumed = swim start (not printed). 26.12/6.1 read as normal hours on the page; adapter emits unconfirmed per contract. Fixture guard wordings reproduce research notes — confirm raw HTML. |
| Seinäjoen uimahalli (`fi-seinajoen-uimahalli`) | `parseSeinajokiPool` | Swim −15, entry −45. 11.12 candle swim is an event — deliberately not encoded, not required. Fixture wordings reproduce research notes — confirm raw HTML. |
| Someron uimahalli Loiske (`fi-someron-uimahalli-loiske`) | `parseSomeroPool` | Swim only (entry 6–8 wristband-only). 11.12 big-pool-closes-20 is partial — deliberately not encoded. The 2026-12-08 text crawl renders only the contact sidebar — hours/exceptions reproduce research notes; confirm raw HTML. |
| Wintterin uimahalli (`fi-wintterin-uimahalli`) | `parseWintteriPool` | Verbatim lines captured 2026-12-08. Catalogue website differs (`…/uimahalli?p=liikunta`) — check both pages. Research notes listed 6.12 closed; the crawl's closed list does not show it (pre-window, not encoded). |
| Savitaipaleen uimahalli (`fi-savitaipaleen-uimahalli`) | `parseSavitaipalePool` | Exceptions verbatim. Week NOT in the 2026-12-08 text crawl — week lines reproduce research notes; confirm raw HTML. Page typo "pe 1.1.2026" encoded as 1.1.2027 (Friday matches). 23.12/31.12 unlisted → unconfirmed. |
| Äänekosken uimahalli VesiVelho (`fi-aanekosken-uimahalli-vesivelho`) | `parseVesiVelhoPool` | Table-driven, verbatim. Tue kassa conflict: table 14–20:30 wins over contact line 7–20:30. 26.12 not in the exceptions line → unconfirmed (page implies normal Saturday). Seed fixes needed: address is Koulunmäenkatu 2 (not Koulumäenkatu 2); main pool 27.5 °C (not LIPAS 27 °C). |
| Suolahden uimahalli (`fi-suolahden-uimahalli`) | `parseSuolahtiPool` | Table-driven, verbatim. Christmas exceptions NOT separately confirmed — all holiday days unconfirmed. If Lenovo confirms the shared VesiVelho exceptions apply, copy the dated records from `parseVesiVelhoPool`. |
| Kiteen uimahalli VesPeli (`fi-kiteen-uimahalli-vespeli`) | `parseKiteePool` | Secondary feed only; window ends 2027-01-01; Friday closed. WARNING: the 2026-12-08 text crawl of the feed URL renders only the Kesälahden service-point block, not the VesPeli block — week/exceptions reproduce an earlier rendering and MUST be re-confirmed on Lenovo. The parser requires the VesPeli week lines, so a page without them throws. |
| Ilomantsin uimahalli (`fi-ilomantsin-uimahalli`) | `parseIlomantsiPool` | Verbatim. Maintenance closure 11–17.1.2027 encoded. 31.12 unlisted → unconfirmed (page implies normal Wednesday). |
| Ikaalisten kylpylä (`fi-ikaalisten-kylpyla`) | `parseIkaalinenPool`, 2 pages | Programme times 24/25/26.12 read as HALL hours (programme does not say hall vs pool times). Exceptions image file is a marketing photo, not data — never cite it. 23.12/31.12/1.1/6.1 unknown. |
| Luumäen palvelukeskuksen allasosasto (`fi-luumaen-palvelukeskuksen-allasosasto`) | `parseLuumakiPool` | Week IS the swim week (no early-close rule; leave changing room by shift end). Catalogue id EXISTS (round 1 was wrong). Page labels shifts "YLEISET VUOROT 2026" — confirm they run into Jan 2027. Seed temp conflict: municipal 28.5 °C vs LIPAS 28 °C (municipal wins). |

## Deliberately NO parser

- **Teuva** — source is an image; transcription kept at
  `tests/fixtures/teuva-christmas-2026.txt`. Lenovo must re-transcribe
  before any parser is built. Open conflict: Wed 13–20 (text + image) vs
  13–17:30 (page table).
- **Sysmä** — round-1 adapter already encodes the public-holiday rule.
- **Piispala / Virkku / Kuhmo / Kinnula** — no Christmas hours published,
  no week change.
- **Kankaanpää / Raahe / Haikko / Kunnonpaikka / Hollola** — research-only
  fills, no new parser in round 2.
- **Solbacka** — group rental, no public hours.
- **SaniFani** — no change; demolition still blog-only.
