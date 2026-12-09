# Iceland — gap-fill round 2 adapters (Voltura Swim)

Research: `../../../gapfill-2026-12-09/round2/iceland.md`
(checked 2026-12-08). Round 1: `../../iceland/`.

**Status: research + adapter code only. No GitHub writes, no wiring into
`scripts/prepare-nordic-catalogue.mjs`, no merges.** Selectors and label
text come from rendered page text captured 2026-12-08; heading levels /
exact table markup are NOT verified — validate against raw HTML on the
Lenovo publisher before any wiring. Edition window for every adapter:
**2026-12-08 → 2027-01-31**, timezone Atlantic/Reykjavik. Re-review
before 2027-01-31.

## Pattern

Round-1 strict fail-closed helpers are copied verbatim into `scripts/`
(`iceland-pool-hours-shared.mjs`, `nordic-source-resilience.mjs`).
Round 2 adds one documented helper section to the shared copy:
**asserted-lines parsing** — each module lists the exact schedule lines
captured from the live page, requires every one of them to be present
verbatim in the fetched page text (`pageLines` + `assertCapturedLines`,
or `pageTables` + `assertCapturedTableRows` for table-shaped sources),
and builds the week from those lines. Any changed line throws instead of
publishing stale hours. Summer blocks are asserted parseable only
(guard) — summer is outside the edition window and may legitimately
change mid-winter; only winter times are published. Christmas is emitted
as `{ unconfirmed: true }` for all six dates unless a module publishes a
table/rules-based exception (see table below).

Run: `node --test tests/*.test.mjs` (Node 24, cheerio ^1.2.0).
Tests use only captured fixtures — no live fetches.
**64 tests, 64 pass (2026-12-08).**

## Adapters (17 modules, 29 venues)

| Module | Venues | Christmas 2026 | Notes |
|---|---|---|---|
| `borgarbyggd-pool-hours.mjs` | Borgarnes indoor, Borgarnes outdoor, Kleppjárnsreykir, Varmaland | unconfirmed | Kleppjárnsreykir + Varmaland are summer-only → closed week in winter. Kleppjárnsreykir end date conflicts (page 14 Aug vs news 18 Aug). |
| `mosfellsbaer-pool-hours.mjs` | Lágafellslaug, Varmárlaug | unconfirmed | Lágafellslaug weekend 21:00 is new/permanent (16 Oct 2026 news); 19:00 on other pages is stale. Summer hours unknown. |
| `vogar-pool-hours.mjs` | Vogar | unconfirmed | Gym/halls have different hours — not parsed. |
| `borg-pool-hours.mjs` | Borg (gogg.is) | unconfirmed | NOT Borgarnes. 10-visit price conflicts (gogg.is 10,000 kr vs sundlaugar.is 7,000 kr). |
| `vesturbyggd-pool-hours.mjs` | Brattahlíð, Tálknafjörður | unconfirmed | Bylta has no pool — excluded. Brattahlíð price list now 1,378 kr (pool page still 1,326 kr). |
| `skeidgnup-pool-hours.mjs` | Neslaug, Skeiðalaug | unconfirmed | Table-shaped sources. Neslaug weekends-only in winter. Skeiðalaug adult 3,000 kr. |
| `rangarthing-ytra-pool-hours.mjs` | Hellu, Laugaland | Hellu: published (standing rules); Laugaland: unconfirmed | Laugaland Tue/Thu 15:00–19:00 only; school site says 20:00 — municipal page wins. |
| `grindavik-pool-hours.mjs` | Grindavík | unconfirmed | Irregular week from 18 Nov 2026 news; Sun closed. Volcanic hazard — hours can change at short notice. |
| `reykjanesbaer-pool-hours.mjs` | Vatnaveröld, Stapalaug | Vatnaveröld: published (standing rules); Stapalaug: unconfirmed | Njarðvíkur excluded — weekend hours unstated. Vatnaveröld address Sunnubraut 230 vs 31 unresolved. |
| `olfus-pool-hours.mjs` | Þorlákshöfn | published (standing table) | 23 Dec close conflicts: 15:00 (standing table) vs 16:00 (2025 notice) — re-check mid-Dec. |
| `hvolsvollur-pool-hours.mjs` | Hvolsvöllur | unconfirmed | Parses sudurlif.is — official site blocked; two independent checks of the official site agree. |
| `laugarvatn-pool-hours.mjs` | Laugarvatn pool, Laugarvatn gym | unconfirmed | PDF-derived asserted table (no HTML parse); wiring must pass extracted PDF text. |
| `fjallabyggd-pool-hours.mjs` | Siglufjörður, Ólafsfjörður | unconfirmed | Ólafsfjörður 2026–27 table from leika.is (sundlaugar.is still 2025–26). Christmas image unread — needs visual read. |
| `hafnarfjordur-pool-hours.mjs` | Ásvallalaug, Suðurbæjarlaug, Sundhöll | published (standing tables) | Replaces the expiring catalogue live adapters (expire 2027-01-06) — do not wire alongside them. 2025 notice differs — standing tables are the 2026 basis. |
| `nordurthing-pool-hours.mjs` | Húsavík, Raufarhöfn | unconfirmed | Húsavík weekends 16:15 (sundlaugar.is summer 17:00 is stale 2025; 17:15 unsupported). |
| `blonduos-pool-hours.mjs` | Blönduós | unconfirmed | Adapter-ready from round-1 research. Phone 455 4780 (not 452 4178). |
| `bolungarvik-pool-hours.mjs` | Bolungarvík | unconfirmed | Adapter-ready from round-1 research. Weekday close 21:00 (22:00 is tourism-mirror only). |

## Resolved in round 2 (see research file for sources)

- Selfoss Mon–Thu close: **22:00** (per-pool page + job ad + 5 mirrors;
  21:00 is a stale hub-page template). Round-1 Árborg adapter already
  correct — no change.
- Ísafjörður Christmas: published Jólaopnun blocks on the official page
  — round-1 adapter already parses them; no rebuild.
- Hafnarfjörður Christmas: standing per-pool holiday tables (new adapter).
- Vatnaveröld Christmas: standing holiday rules (new adapter).
- Þorlákshöfn Christmas: standing table (new adapter; 23 Dec close
  flagged).
- Hellu Christmas: standing rules (new adapter).
- Blue Lagoon Christmas: 24 Dec 08:00–16:00, 31 Dec 08:00–18:00, open
  every day (operator's own page). No adapter (booking engine).
- Hvolsvöllur weekend winter close: **17:00** (three independent checks
  of the official site; 15:00 stale).
- Grímsey: **open** (round-1 403 was transient; current page updated
  4 Sep 2026). Round-1 Akureyri module already covers it.
- Laugarvatn winter PDF (autumn 2026) found — supersedes old pattern.
- Fjallabyggð 2026–27 tables (leika.is, confirmed 14 Nov).
- Húsavík summer weekend conflict: 2026 official = 16:15 all year.
- GeoSea Dec–Feb Fri–Sun: operator contradicts itself (10:00 Icelandic
  About vs 12:00 English About) — no adapter, no single value.
- Vök Baths Christmas: third version in two months (now 10:00–15:00 on
  24/31 Dec, 17:00–22:00 on 25 Dec/1 Jan) — unstable, verify close to
  the date. No adapter.

## Deliberately NOT built

- Vík, Guðlaug (no official hours anywhere; Guðlaug is Facebook-only —
  globgov mirror 403 on fetch, do not retry; Vík opening-times page 404,
  do not retry).
- Lagoons / booking-engine spas: GeoSea, Earth Lagoon, Vök, Forest
  Lagoon, Blue Lagoon, Hvammsvík, Krauma, Laugarás, Fontana, Secret
  Lagoon, Reykjaböð, Hrunalaug (seasonal seed entries only).
- Bjórböðin / Reykholtslaug (closures module already covers, round 1).
- Sælingsdalslaug, Hjalteyri, Reykjafjarðarlaug (no official source);
  Laugaskarði (unconfirmed); Njarðvíkur (weekends unstated); Bylta
  (no pool); Suðurnesjabær/Sandgerði, Kirkjubæjarklaustur (not covered
  this pass — round 3).

## Conflicts log (unresolved, for round 3 / Lenovo)

- Þorlákshöfn 23 Dec close: 15:00 (standing table) vs 16:00 (2025 notice).
- GeoSea Dec–Feb Fri–Sun: 10:00 vs 12:00 (operator's own pages disagree).
- Guðlaug winter: Wed+Fri 16:00–20:00 (2021 official news) vs Mon–Fri
  16:00–20:00 (sundlaugar.is); price 10–17 yrs 1,700 vs 1,400 kr.
- Vík hours: four secondary variants, none official.
- Borg 10-visit: 10,000 kr (gogg.is) vs 7,000 kr (sundlaugar.is).
- Vatnaveröld address: Sunnubraut 230 vs 31.
- Ólafsfjörður address: Tjarnarstíg 1 vs Ólafsvegi 4 (sundlaugar.is).
- Þorlákshöfn address spelling: Hafnarbergi 41 vs Hafnarberg 41.
- Brattahlíð sale-end: 40 min (sundlaugar.is) vs 30 min (westfjords.is).
- Laugaland winter close: 19:00 (municipal) vs 20:00 (school site).
- Hvolsvöllur summer start: 1 May vs 2 May.
- Vök Baths Christmas: unstable (three versions Nov–Dec 2026).
- Forest Lagoon: pool size / temps / opening contradictions.
- Reykjaböð winter end: 30 Apr vs 31 May.
