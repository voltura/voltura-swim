# Norway data-quality pass — 2026-12-08

**Repo:** `voltura/voltura-swim`, base `main` at `41bc0b69`. Branch: `norway-data-quality-2026-12-09`. **Draft PR, do not merge.**
**Method:** all venues checked 2026-12-08 against official municipal/operator pages; search widened per facility beyond catalogue URLs. Aggregators used only as leads, labelled low-confidence wherever cited. Unknown = unknown, never guessed.

## Coverage

178 of 216 venues verified in this snapshot; chunk 5 (38 venues) follows as a second commit on this same branch/PR.

| Chunk | Venues | Areas |
|---|---|---|
| 1 | 49 | Oslo, Sandnes, Ålesund, Sula, Time, Lørenskog, Sel, Øvre Eiker, + others |
| 2 | 45 | Bergen, Sola, Hammerfest, Øygarden, Bærum, Aurskog-Høland, Porsgrunn, Nærøysund, + others |
| 3 | 44 | Stavanger, Vestnes, Trondheim, Asker, Midt-Telemark, Fredrikstad, Indre Østfold, Gjesdal, + others |
| 4 | 40 | Hustadvika, Nordre Follo, Lillestrøm, Kristiansand, Drammen, Vestby, Kragerø, Gol, Bardu, Aukra, Flå, Hemsedal, Kvam, Høyanger, Vefsn, Vestvågøy, Nes, Orkland, Hole, Sauda, Stryn, Sykkylven, Vestre Toten, Tønsberg, Vennesla, Årdal |
| 5 | 38 | pending — report to follow on this branch |

Detail per venue is in `reports/norway-chunk-1-2026-12-09.md` … `reports/norway-chunk-4-2026-12-09.md`. Baseline before this pass: 50/216 with current swim hours, contacts on 11/216 sections. This PR changes no catalogue data — seed updates follow the reviewed-seed path.

## Result

- **Closures — do not list as open:** Tingvoll (legionella found 26 Oct 2026, no reopening confirmed — highest risk), Frognerbadet Oslo (rehabilitation), Brattvåg Ålesund (closed, no date), Ålgård Gjesdal (renovation since 13 Apr 2026, no date), Karasjok (closed until autumn 2027), Bjugn Ørland (closed indefinitely). Montebello and Røabadet Oslo are members-only.
- **Reopened / new:** Fauskebadet (3 Nov 2026), Oasen Namsos (3 Mar 2026, booking-only, 40-visitor cap), Rørvikhallen (14 Jan 2026, after storm Ingunn flood), Solabadet Sola (opened 21 Aug 2026), Hovden Fjellbad (27 Sep 2025, after fire rebuild).
- **Sauna-only, no pool (catalogue classification issue):** Fryserie, Kjøle Hæt, Sus Sauna (Vestnes); Bud Sauna, OPPKOK Elnesvågen, Svett & Sjø (Hustadvika); Heit Sunde, Kvile Devoldfabrikken (Sula). Booking-only, no fixed hours.
- **Seasonal:** Bø Sommarland closed until 6 Jun 2027; Badelandet Dyreparken 1 May–31 Aug only; Grimstad 1 Sep–31 May only.
- **Christmas hours published** for Pirbadet, Bølgen, Mjøsbadet, Sørlandsbadet, Ringeriksbadet, Nes, Orklandbadet, Totenbadet, Sarpsborg, Nordnes (Julebadet 24 Dec 09:00–12:00), Trønderhallen, Nordlysbadet, Atlanterhavsbadet, Bybadet Ålesund, Dampsaga, Høyangerbadet, Randaberghallen, Karmøyhallen, Tysværtunet, Grimstad, Øyatun (open 28 + 30 Dec only), Stavanger svømmehall (closed 24–26 Dec), Britannia Spa. Most small halls are closed in school holidays (incl. Christmas) by rule.
- **Big venues verified:** Pirbadet 50 m/8 lanes/27–28 °C, diving tower 1/3/5/7.5/10 m; AdO arena 50 m/10 lanes/27–28 °C; Aquarama 50 m/8 lanes/28 °C; Drammensbadet 50 m/27 °C; Bærum Idrettspark 50 m/27–28 °C; Tøyenbadet 50 m/28 °C; Oasen 50 m, warm pool 36 °C.

## Adapters — verdicts

- **Bergen (5 halls, `parseBergenPool`): verified, still matches.** Window 2026-12-07–2026-12-22. **Expires 22 Dec 2026 — re-review now time-critical.** No Christmas hours on the page.
- **Stavanger (8 halls, `parseStavangerPool`): verified.** 3-week calendars live on all 8 pages. No change.
- **Oslo (9 baths, `parseOsloPool`): cannot verify from text fetch** — municipal hours pages are JS-rendered. Parser reads `data-ods-dat-*` attributes from raw HTML; needs Lenovo raw-HTML validation. Holmlia weekend hours conflict between secondary sources.
- **Trondheim:** no live adapter. Pirbadet hours + Christmas fully verified, but raw HTML page shape unobserved — no parser written yet.
- **New candidates (not wired, need Lenovo raw-HTML capture + Playwright validation first):** Pirbadet, Bølgen, Sørlandsbadet, Drammensbadet, Aquarama, Solabadet, Kvinabadet, Ringeriksbadet, Orklandbadet, Nes, Totenbadet, Vennesla, Høyangerbadet, Sunnmørsbadet, Randaberghallen, Kjølnesbadet, Furumo, Langhusbadet, Tønsberg.
- **Blocked:** Råholt Bad (two official pages conflict — main page 27.03.2026 says Mon/Tue 10:00–20:00, hours sub-page 22.03.2024 says 11:00–20:00; call reception 909 47 597), Austevollbadet / Holmlia / Grottebadet (JS-rendered), Holmen/Risenga (PDF timetables), Oasen (booking flow), Lofoten Arena (no official hours found), Kippermoen (site unreadable).
- **No code in this PR.** `scripts/prepare-nordic-catalogue.mjs` untouched; `public/pilots/no/catalog.v1.json` untouched. Precedence rule: official municipal/operator page as checked 2026-12-08 wins over aggregators and older seed entries; aggregator-only facts are not seed-grade. Schema gaps from the Finland pass still apply (no validated fields for lanes / length / reservation-only; no accessibility-detail field).

## Catalogue URLs — fixes

- Brattvåg: `bra-svom.com` → `bra-svom.klubbnettside.no`. Oltedal: catalogue URL is a renovation news article, not a pool page (better: Gjesdal svømmehall directory page / friskus booking). Sanitetsbadet Hammerfest: generic index → specific page. Øygarden "Offentleg bading" path changed (`fritid/` → `idrett/`); Straume URL is a physio page. Fýri canonical URL now `fyriresort.com`. Kippermoen: old 2022 page, current site unreadable. Sandnes halls: prefer municipal pages over booking/svom.no URLs. Hokksund: old hall closed, new Loesmoen hall. Ørland entry is Brekstad (Bjugn closed). **Vadsø municipal page is reachable again — the certificate failure noted in `docs/norway-coverage.md` is resolved.** Possible missing venue: Stranda symjehall, Øygarden (Tue/Thu family 17:00–19:00, adults 19:00–21:00).
- Contradictions (official wins; full list in chunk reports): Fýri EN vs NO hours; Råholt Bad (above); Pirbadet Sat/Sun 09:00 vs 10:00; Nordnes temp 30 °C (official) vs 34 °C live reading; Vadsø svom.no wrong (12.5 m, stale Monday hours — confirmed 25 m); Dysjaland/Tananger/Rørvik/Breidablikk/Nadderudhallen/Bølgen/Holmlia/Kongstenbadet/Oasen/Stridsklevhallen/Sunnmørsbadet/Randaberghallen/Grimstad/Sørlandsbadet/Fyresdal/Dampsaga/Karmøyhallen/Lier/Nannestad/Fauske/Vardø/Stord/Tynset/Øyatun/Ortun/AdO/Sola Strand Spa/Austevollbadet + chunk 1/4 items (Bybadet, Hokksund, Kulturbadet, Meløy, Trønderhallen, Ulsteinbadet, Sortland, Sør-Odal, Fron, Holmestrand phone, Jorekstad slide, Drammensbadet, Eknes, Kragerø, Gol, Høyanger, Barduhallen, Kippermoen, Nes, Orklandbadet, Ringeriksbadet, Sauda, Totenbadet, Tønsberg, Flå, Djupet).

## Still needs Lenovo validation

1. Bergen re-review before 22 Dec 2026 expiry (next-season timetable).
2. Oslo parser raw-HTML validation + Holmlia weekend hours.
3. Raw-HTML capture for each candidate above before parsers are written (Pirbadet first).
4. Råholt Bad conflict (live check or call 909 47 597). Tingvoll reopening status. Holmen/Risenga PDF timetables weeks 50–53.
5. Grottebadet + Austevollbadet JS hours pages (Playwright). Oasen booking-flow hours. Lofoten Arena / Kippermoen hours. Sofiemyr + Langevåg re-check (were 429).
6. Full refresh/reseed run on Lenovo after any seed update; verify on the live iOS web app.

## Gaps

- Phones still missing for: Finnøy, Rennesøyhallen, Pirbadet, Østfoldbadet, Fryserie, Kjøle Hæt, Sus Sauna, Tomrefjord, Bø Sommarland, Hovden Fjellbad (phone + email), Nannestad, Remmen, Sarpsborg, Stord, Dampsaga email (masked), Holmen/Risenga email (blank), Elverum phone (partial only).
- Lanes unpublished for most municipal halls (incl. all Stavanger + Bergen halls); temps unpublished for many small halls.
- Chunk 5 (38 venues) to follow on this branch before merge. Sauna-only venues need a catalogue decision (keep vs reclassify).
