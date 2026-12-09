# Iceland — gap-fill round 4 adapters (Voltura Swim)

Research: `../../../gapfill-2026-12-09/round4/iceland.md`
(checked 2026-12-08). Round 3: `../../round3/iceland/`.
Round 2: `../../round2/iceland/`. Round 1: `../../iceland/`.

**Status: research + adapter code only. No GitHub writes, no wiring into
`scripts/prepare-nordic-catalogue.mjs`, no merges.** Selectors and label
text come from rendered page/PDF text captured 2026-12-08; heading levels /
exact table markup are NOT verified — validate against raw HTML on the
Lenovo publisher before any wiring. Edition window for every adapter:
**2026-12-08 → 2027-01-31**, timezone Atlantic/Reykjavik. Re-review
before 2027-01-31.

## Pattern

Round-2/round-3 strict fail-closed helpers are copied verbatim into `scripts/`
(`iceland-pool-hours-shared.mjs`): asserted-lines parsing — each module
lists the exact schedule lines captured from the live source, requires
every one of them to be present verbatim in the fetched text
(`assertCapturedLines` / PDF order assertion), and builds the week from
those lines. Any changed line throws instead of publishing stale hours.
Christmas is emitted as `{ unconfirmed: true }` for all six dates unless
a module publishes a table-based exception. The round-4 module is
PDF-derived, following the round-3 Laugaskarð pattern: it takes extracted
PDF text, not HTML.

Run: `node --test tests/*.test.mjs` (Node 24, cheerio ^1.2.0).
Tests use only captured fixtures — no live fetches.
**9 tests, 9 pass (2026-12-08).**

## Adapters (1 module, 1 venue)

| Module | Venue | Christmas 2026 | Notes |
|---|---|---|---|
| `kirkjubaejarklaustur-pool-hours.mjs` | Kirkjubæjarklaustur | unconfirmed | NEW in round 4. PDF-derived (Dec 2023 municipal price list, newest dated source). Mon–Sat 11:00–19:00, Sun closed — resolves the round-3 live-page vs PDF conflict (the 07:00–20:00 live-page crawl is ~Jan 2023, superseded). Asserts the four hours lines in document order plus the "Frá 1. janúar 2023" price-list date as a provenance guard. PDF prices are 2023, not 2026. Live facility page not re-crawled since ~Jan 2023 — re-validate on the Lenovo before wiring. |

## Resolved in round 4 (see research file for sources)

- Kirkjubæjarklaustur Mon–Sat 11:00–19:00, Sun closed (Dec 2023 PDF
  wins over the stale Jan-2023 live-page crawl and the 2022 news).
- Blönduós winter timetable IS published on the operator site imb.is
  (direct fetch) — FAR Travel's "not published online" rejected;
  round-2 adapter vindicated (Mon–Thu 06:30–22:00, Fri 06:30–20:00,
  Sat–Sun 10:00–17:00).
- Borg winter 09:30–21:30 (operator gogg.is + FAR Travel) — Ferdalag's
  14:00–22:00 / Fri-closed table is stale. Round-2 adapter stands.
- Bolungarvík weekday close 21:00 (operator + Google Maps 11/24/2026)
  — Ferdalag 22:00 rejected. Round-2 adapter stands.
- Hveragerði "25 m pool" is the pre-1963 length, not a second pool —
  Laugaskarð is 50 m, sole municipal pool.
- Laugarvatn winter hours re-confirmed from the round-2 PDF (FAR
  agrees); Ferdalag still stale.
- Vík hours still officially unpublished; phone 487 1174 recorded.
  Njarðvíkur weekends still unknown; phones 420-1515/1516 recorded.
- Vök Christmas still split two ways on the operator's own page
  (10:00–15:00/17:00–22:00 vs 11:00–15:00/16:00–22:00) — needs a
  fresh booking-engine check by a live-browser agent.
- Forest Lagoon temps narrowed to two operator versions (home page
  both ~37 °C vs FAQ larger 37–39 °C / smaller 39–40/41 °C) — still
  no single publishable per-pool value.
- Jaðarsbakki: three versions, operator contradicts itself
  (06:15 vs 06:00 weekday open; 21:00 vs 22:00 close; weekend close
  18:00 vs 19:00) — phone call needed (433 1100). No Akranes
  adapter exists; none built.
- Sælingsdalslaug / Hjalteyri: still no official source.
- Christmas 2026 still unpublished for Húsavík, Guðlaug, Vík,
  Hvolsvöllur, Borg, Borgarnes, Mosfellsbær, Vogar, Vesturbyggð,
  Grindavík, Laugarvatn, Blönduós, Bolungarvík, Laugaskarð,
  Kirkjubæjarklaustur.

## Not built in round 4

- No rebuilds of round-1/round-2/round-3 modules (Blönduós, Borg,
  Bolungarvík, Laugarvatn, Laugaskarð adapters all stand as-is).
- No adapter for Vík, Guðlaug, Jaðarsbakki (no official hours /
  operator contradicts itself), Njarðvíkur (weekends unstated),
  Sælingsdalslaug, Hjalteyri (no official source), or any lagoon /
  booking-engine spa (Vök, Forest Lagoon, GeoSea, Blue Lagoon).
- Not touched: the catalogue, `scripts/prepare-nordic-catalogue.mjs`,
  any GitHub branch/PR. No merges.
