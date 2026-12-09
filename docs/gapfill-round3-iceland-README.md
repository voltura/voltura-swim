# Iceland — gap-fill round 3 adapters (Voltura Swim)

Research: `../../../gapfill-2026-12-09/round3/iceland.md`
(checked 2026-12-08). Round 2: `../../round2/iceland/`.
Round 1: `../../iceland/`.

**Status: research + adapter code only. No GitHub writes, no wiring into
`scripts/prepare-nordic-catalogue.mjs`, no merges.** Selectors and label
text come from rendered page text captured 2026-12-08; heading levels /
exact table markup are NOT verified — validate against raw HTML on the
Lenovo publisher before any wiring. Edition window for every adapter:
**2026-12-08 → 2027-01-31**, timezone Atlantic/Reykjavik. Re-review
before 2027-01-31.

## Pattern

Round-2 strict fail-closed helpers are copied verbatim into `scripts/`
(`iceland-pool-hours-shared.mjs`): asserted-lines parsing — each module
lists the exact schedule lines captured from the live page, requires
every one of them to be present verbatim in the fetched page text
(`pageLines` + `assertCapturedLines`), and builds the week from those
lines. Any changed line throws instead of publishing stale hours.
Summer blocks are asserted parseable only (guard) — summer is outside
the edition window and may legitimately change mid-winter; only winter
times are published. Christmas is emitted as `{ unconfirmed: true }`
for all six dates unless a module publishes a table-based exception
(see table below). One module (`laugaskard`) is PDF-derived, following
the round-2 Laugarvatn pattern: it takes extracted PDF text, not HTML.

Run: `node --test tests/*.test.mjs` (Node 24, cheerio ^1.2.0).
Tests use only captured fixtures — no live fetches.
**18 tests, 18 pass (2026-12-08).**

## Adapters (2 modules, 3 venues)

| Module | Venues | Christmas 2026 | Notes |
|---|---|---|---|
| `sudurnesjabaer-pool-hours.mjs` | Garður, Sandgerði | published (Jólin 2026, ig.is) | NEW in round 3 — no round-1/round-2 module covered these. ig.is is the operator's own site. Winter weekday lines carry gym notes in the same line, parsed with strict line regexes (gym interval asserted as a cross-check). 31 Dec: Garður open 06:00–11:00, Sandgerði closed. |
| `laugaskard-pool-hours.mjs` | Laugaskarð | unconfirmed | NEW in round 3. PDF-derived (official municipal document). The same documents contain a PROPOSAL to extend hours (06:30–21:00) — the parser asserts only the current lines (06:45–20:30 / 10:00–17:30) and the fixture proves the proposal is ignored. Weekend line tail confirmed by the xlsx — confirm exact spacing against the extracted PDF on the Lenovo. |

## Resolved in round 3 (see research file for sources)

- Sandgerði + Garður Christmas 2026 confirmed on the operator's own
  ig.is pages; 31 Dec Sandgerði closed beats the 2025 table.
- Laugaskarð winter 06:45 (not 06:30) — official municipal council
  documents; the 06:30 figures in the same documents are a proposal.
- Guðlaug price list (10–17 yrs 1,400 kr) and winter hours Mon–Fri
  16:00–20:00 (2021 Wed+Fri-only news superseded). Christmas still
  unpublished.
- Vatnaveröld address Sunnubraut 230 (official page) — "31" rejected.
- Þorlákshöfn 23 Dec 15:00 (live 2026 page + standing table) — 2025
  notice's 16:00 superseded.
- Hrísey Christmas standing pattern accepted as the 2026 pattern
  (year-agnostic); Akureyri Christmas standing table accepted as best
  2026 basis.
- GeoSea Dec–Feb Fri–Sun 12:00 (not 10:00).
- Húsavík: 3 hot tubs (pool's own page), pool 16.67×6.95 m, temps
  29.5/37/38/41 °C; no Christmas table on the page.
- Borgarnes facilities detail from the pool's own page (no hours on
  that page); Vogar, Bolungarvík, Blönduós, Grindavík, Hvolsvöllur
  corroborated with new conflicts flagged (see research file).
- Kirkjubæjarklaustur: current page found, still contradictory
  (live page vs newest PDF) — phone call needed, no adapter.
- Vök Christmas: fourth version, operator contradicts itself — no
  single publishable value. Forest Lagoon temps still internally
  contradictory. Vík hours live on Facebook only; Njarðvíkur weekends
  still unknown; Sælingsdalslaug / Hjalteyri still no official source.
