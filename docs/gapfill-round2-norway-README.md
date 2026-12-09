# Norway adapters — round 2, draft, 2026-12-08/09

Research + code only. **No GitHub writes, no push, no merge, nothing wired
into `scripts/prepare-nordic-catalogue.mjs`.** Round 2 builds on round 1
(`../norway/`, 16 venue parsers, PR #7 research docs only): it resolves
the Pirbadet contradiction and adds 7 venue parsers (Oasen, Horten,
Frolandia, Hjeltefjorden, Straume, Ågotnes, Råholt). Every parser here must
be run against live HTML via `scripts/source-response.mjs` / Playwright on
the Lenovo publisher before the wiring change is merged. A changed page
must throw, never publish wrong hours.

Research: `~/workspace/voltura-swim-work/gapfill-2026-12-09/round2/norway.md`
(§0–§21, per venue, source URL + checked date per fact).

Files:

- `scripts/norwegian-municipal-pool-hours.mjs` — 23 venue parsers + the
  shared strict Norwegian week parser (same contract as
  `scripts/nordic-public-hours.mjs` and the Danish
  `scripts/danish-municipal-pool-hours.mjs`).
- `scripts/nordic-source-resilience.mjs` — shared Sweden-compatible
  resilience helpers, unchanged from round 1 (see "Resilience" below).
- `tests/norwegian-municipal-pool-hours.test.mjs` — 30 tests.
- `tests/nordic-source-resilience.test.mjs` — 8 tests.

Run: `node --check scripts/*.mjs tests/*.mjs` and
`node --test tests/norwegian-municipal-pool-hours.test.mjs tests/nordic-source-resilience.test.mjs`
(38 tests, all passing locally 2026-12-08 — local logic only; full lint and
the full test suite still need the Lenovo run). `cheerio` is a repo
dependency already used by the existing Nordic adapters; for the local run
it was installed in this directory only (`npm install cheerio` —
`node_modules/` + `package.json` here are test scaffolding, not part of
the deliverable).

## Round-2 changes to the shared parser

- **`blockHeading` option on `parseNorwegianWeekPartial`.** Selects the
  timetable block by its preceding h1–h6 heading and takes the following
  `<p>` siblings until the next heading. Throws if the heading is missing
  or not exactly one, or if no lines follow. Without it, the old
  exactly-one-candidate-paragraph behaviour is unchanged. Built for
  Pirbadet, whose page carries three weekday-bearing blocks (pool, café,
  Christmas).
- **Note lines are skipped, timetable-like lines still throw.** A line
  under the selected heading that contains no weekday and no clock time
  (Pirbadet: "Siste inngang er 1 time og 15 minutter før stengetid.") is a
  note, not a timetable row, and is skipped. Any line containing a weekday
  or a clock time that does not parse still throws.
- **`parseClockRange`** — one "HH.MM–HH.MM" / "HH:MM - HH:MM" interval
  (both separators, both dash styles). Throws on anything else.
- **`tableRowsAfterHeading`** — heading, then the first following
  `<table>`, rows as normalised cell-text arrays (header row included).
  Exactly one matching heading and one table; anything else throws.
  Callers validate the rows against their reviewed shape.
- **Parse-then-compare** is the round-2 pattern for table/booking sources
  (Horten, Frolandia, Råholt, Øygarden, Oasen): parse generically, then
  compare the result against the reviewed week/schedule with
  `JSON.stringify`. Any difference throws. Pirbadet gained the same
  comparison (see below).

## Pirbadet — RESOLVED, now publishes

Round 1 refused to publish: page text said Sat/Sun 09:00–19:00, the
structured-data block on the same page said Sat/Sun 10:00–19:00. Round-2
research (§1) resolved it — **the visible text wins**:

- A 2022 news post on pirbadet.no documents the change to 09:00 weekend
  opening; the EN page agrees; all secondary sources agree.
- The structured data is a stale Squarespace SEO block (Mon–Fri agree in
  both, only Sat/Sun differ, and only in the structured data).

The parser now publishes from the visible text only, scoped by
`blockHeading: "Ordinære åpningstider badet"` (the café block under its
own heading is not read), and ignores the JSON-LD entirely — the
contradictory block is kept in the test fixture deliberately to prove
that. The parsed week is compared against the reviewed week, so the page
flipping back to 10:00 throws instead of silently publishing the stale
value. Last entry is a second timetable (closing − 75 min). Christmas
23 Dec–1 Jan is full coverage (see table).

## New parsers — 7 publish

| Venue (catalogue id) | Source | Edition window | Covers |
|---|---|---|---|
| Pirbadet (`no-pirbadet`) | https://www.pirbadet.no/apningstider/ | 2026-12-08–2027-01-31 | Mon/Wed/Fri 06:30–21:00, Tue/Thu 12:00–21:00, Sat/Sun 09:00–19:00; last entry 75 min before closing; Christmas 23 Dec 06:30–16:00, 24–25 closed, 26–27 Dec 09:00–19:00, 28 Dec 06:30–19:00, 29 Dec 10:00–19:00, 30 Dec 06:30–19:00, 31 Dec 10:00–16:00, 1 Jan closed |
| Oasen (`no-oasen-svomme-og-miljosenter`) | https://billett.oasennamsos.no/ | 2026-12-08–2027-01-31 | Pool Mon–Fri 09:00–19:30, Sat–Sun 10:00–15:30. The booking page's three-column table (pool / saunas / hot tub) is parsed and all three columns asserted against the reviewed week — the sauna and hot-tub columns are cross-checks, only the pool is published. Christmas 23 Dec 09:00–11:30 (derived from the page rule "pool closes 30 min before facility" + facility 09:00–12:00), 24–26 closed, 27 Dec 10:00–15:30, 28–30 Dec 09:00–19:30, 31 Dec + 1 Jan closed. Parser reads `$("body").text()` — the booking app's markup is unknown, Lenovo must validate |
| Horten (`no-horten-svommehall`) | https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/ | 2026-12-08–2027-01-31 | Tue/Thu Morgenbad 06:00–08:30 + Fellesbad 15:00–19:00 + Voksenbad 19:00–21:00 (adults-only), Wed Morgenbad + Fellesbad 12:00–17:00, Fri Fellesbad 15:00–21:00, Sat 10:00–15:00, Sun 10:30–15:00, Mon closed. Christmas 24/25/26 closed, 27 Dec 10:30–15:00, 28 closed, 29 Dec Morgenbad + Fellesbad 15:00–21:00, 30 Dec Morgenbad + Fellesbad 12:00–17:00, 31 Dec + 1 Jan closed. Both tables parsed generically and compared; Christmas weekday validated against the real calendar |
| Frolandia (`no-frolandia-bad`) | https://www.froland.kommune.no/frolandia/bad/apningstider/ | 2026-12-08–2026-12-20 | Mon evening 16:00–20:00 adults-only, Tue 06:30–11:00 + 15:00–17:00 public + 17:00–20:00 adults-only (footnote sub-row), Wed 09:00–11:00 + 15:00–20:00, Thu 08:30–11:00 + 15:00–20:00, Fri 15:00–20:00, Sat/Sun 11:00–17:00. Footnote remainders come from an allow-list; any other footnote throws. Christmas unpublished — window ends 20 Dec |
| Hjeltefjorden Arena (`no-hjeltefjorden-arena-svommehall`) | https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/offentleg-bading/ | 2026-12-08–2026-12-20 | Wed 17:00–21:00, Sat–Sun 10:00–15:00. Nynorsk list lines ("Onsdagar kl. 17.00 - 21.00"). Hours follow the school calendar, closed in school holidays — window ends 20 Dec |
| Straume terapibasseng (`no-straume-terapibad`) | same Øygarden page | 2026-12-08–2026-12-20 | Fri 16:00–20:00, Sat–Sun 10:00–15:00. Same parser, different heading |
| Ågotnes (`no-agotnes`) | same Øygarden page | 2026-12-08–2026-12-20 | Tue + Thu 17:30–20:45. Same parser, different heading |
| Råholt Bad (`no-raholt-bad`) | https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/ | 2026-12-08–2026-12-20 | Mon/Fri 06:30–08:30 morning swim + 11:00–20:00, Tue/Thu 14:00–20:00, Wed 06:30–08:30 + 14:00–20:00, Sat/Sun 09:00–17:00. Main page only — the stale sub-page (…/raholt-bad/apningstider/, last changed 22.03.2024) is NOT used. Christmas unpublished — window ends 20 Dec |

Round-1 parsers (14 publish + Lustrabadet verify-and-refuse) are unchanged
except the shared-parser fixes above and the Pirbadet rewrite; see
`../norway/README.md` for their table.

### Verify-and-refuse (no hours published, by design)

- **Lustrabadet (`no-lustrabadet`)** — unchanged from round 1: week
  verified but the published Christmas schedule has a hole (26–27 Dec
  not published); the parser requires full coverage and throws.
  Publishes nothing until 26–27 Dec hours are confirmed on Lenovo.
  Round-2 note: a secondary listing shows a family event at Lustrabadet
  on 25 Dec 2026 18:00 while the official page says closed 23–25 Dec —
  the conflict is NOT seeded; it needs a live check.

## Round-1 corrections found in round 2

- **Råholt Bad hours changed.** The current main page (last changed
  16.11.2026) differs from what round 1 recorded (Mon/Tue 10:00–20:00,
  Wed/Thu 10:00–15:00). The round-2 parser is built from the current
  crawl; the parser throws on any change, and Lenovo raw-HTML validation
  must confirm which reading is live.
- **Asker halls ticket sales end 1 hour before closing**, not 45 min
  (both Holmen + Risenga pages, fetched 2026-12-08 22:22 UTC).
- **Bøler bad address is Bølerlia 3D** (not 3B), 0691 Oslo.
- **Risenga Christmas week Wed 23 Dec public swimming ends 16:30**, not
  17:30 (16:30–17:30 is organised training, whole pool closed to public).

## Deliberately NOT built — needs Lenovo raw-HTML / live-browser capture first

No parser is written for a source whose format cannot be parsed strictly
from what was captured. Inventing selectors for these would publish guesses.
(Research §9–§21; round-1 list in `../norway/README.md` still applies.)

- **Polarbadet (Bardufoss)** — ordinary hours still unresolved; five
  secondary versions disagree. Christmas 2026 IS verified (ordinary
  until 22 Dec; closed 23–26 Dec; open 27–30 Dec 10:00–15:00; closed
  31 Dec–1 Jan; ordinary from 2 Jan 2027) but there is no verified
  ordinary week to attach it to. New datapoint: Friday morning swim
  06:45 exists (operator Facebook post 01/10/2026). Needs a live-browser
  check of the week-plan page.
- **Austevollbadet** — hours still secondary-only (svom.no Tue/Thu
  16–20, Sat/Sun 11–16, Mon/Wed/Fri closed vs exa.ai Fri 10–14, Sat/Sun
  10–16). Courses confirmed on the official page; the operator points
  visitors to Facebook/Instagram for hours. Needs a live-browser check.
- **Grottebadet (Harstad)** — Christmas extended (23 Dec 11:00–15:00,
  24 Dec closed, 25 Dec closed, 26–30 Dec 11:00–18:00) but still missing
  21, 22, 31 Dec and 1–3 Jan; ordinary hours still secondary-only.
  Morning-swim conflict unresolved (svom.no: none; Facebook mirror:
  Mon 06:30–09:00 + Thu 06:30–11:00). Needs a live-browser check.
- **Kippermoen (Mosjøen)** — hours still secondary-only. svom.no now
  fuller (Tue–Fri 16:00–19:00, Sat/Sun 12:00–17:00) and aligns with the
  official Easter 2026 hours; enjoy.ly / BarnasNorge still show
  pre-renovation hours/text — stale. The official homepage renders no
  extractable text (do not re-fetch `https://www.kippermoen.no/` in a
  text fetch). Needs a live-browser check.
- **Oslo municipal baths (Bøler, Manglerud, Stovner + the other 6)** —
  still JS-rendered; Bøler's page renders only the rule text, no times.
  Manglerud weekend conflict persists (svom.no 09–17 vs BarnasNorge
  09–16 vs norskesvommehaller 10–16). Needs Lenovo raw-HTML validation
  of the existing `parseOsloPool` (`data-ods-dat-*` attributes).
- **Holmen + Risenga (Asker)** — weeks 52–53 PDFs read as text (dated
  08.12.2026), but PDF text extraction loses the lane colour coding
  (Publikum / Trening / Skole / Reservert), so the segments are
  overlapping lane blocks, not public hours — and the pipeline parses
  HTML, not PDFs. No parser until the PDF-parsing decision is made.
- **Barentsbadet (Tromsø)** — 27–30 Dec still unextractable (the table
  row's time cell truncates in every crawl); 31 Dec + 1 Jan not visible.
  Ordinary hours fully re-confirmed. Needs a direct table read.
- **Hitrahallen** — Christmas still image-only (front page has only the
  heading "Åpningstider julen 2026", no extractable times). Needs an
  image read or live browser.
- **Smia (Leksvik)** — folkebad Sundays 12:00–15:00 confirmed, but
  weekly vs fortnightly (every other Sunday) unresolved across three
  sources. No parser.
- **Bergen** — no spring timetable and no Christmas hours published;
  existing adapter expires 22 Dec 2026. Re-review on Lenovo before then.
- **Tingvoll** — re-checked, still closed (legionella, indefinite until
  documented safe; press release 10.11.2026 stands, no reopening notice
  found). No parser, by instruction.
- **Stranda symjehall (Øygarden)** — full field set gathered (Tue+Thu
  family 17:00–19:00, adult 19:00–21:00; Tveitane 13, 5379 Steinsland;
  Øyane svømmeklubb post@oyanesvomming.no, 476 43 583) but **no
  catalogue id exists** — confirmed absent from the 216-venue list. No
  parser is built and no id is invented; the Øygarden parser extends to
  it once a seed id exists. Pool length/lanes/temp unpublished.
- **Førdehuset, Ankerskogen, Frolandia, Lofoten Arena Christmas 2026** —
  still unpublished; editions end 20 Dec. **Horten lanes** unknown.
  **Lanes/temps for most small halls** still unknown (see research §21).

## Resilience

Unchanged from round 1 — `scripts/nordic-source-resilience.mjs` was
copied verbatim and not touched, so no re-verification was needed. Summary
of the Sweden-verified rules (full detail + file/line refs:
`~/workspace/voltura-swim-work/adapters-2026-12-09/resilience-sweden-verified.md`):

- `src/availability.ts:6`: `staleMs = 3*60*60*1000` (3 h); `fresh()`
  counts a source as fresh iff checked within 3 h. Last-good hours stay
  in the catalogue, they are just no longer trusted as fresh.
- Per-venue try/catch + last-good retention; retries (16 s timeout, up to
  3 attempts, retry on 408/429/500/502/503/504 + transient network errors,
  Retry-After capped 15 s). (The 75% coverage guard was removed
  2026-12-09 — no percentage threshold may block publication.)
- Nordic refresh lacks retries/coverage guard — the resilience module is
  built per country, not wired yet. **Do NOT edit
  `scripts/prepare-nordic-catalogue.mjs` in this round** (wiring/merge
  waits for Joakim + Lenovo validation).

## Validation status

- `node --check` passes on all four files.
- `node --test` on both test files: **38 tests, 38 pass** (local logic
  only; 28 round-1 + 10 new round-2 tests).
- NOT validated: live HTML on Lenovo (all selectors are draft — in
  particular the Oasen `$("body").text()` parse, the Pirbadet
  "Siste inngang" note line's exact DOM position, and the Råholt
  round-1/round-2 discrepancy), full lint, full test suite. The Bergen
  22 Dec 2026 expiry is the most time-critical follow-up.
