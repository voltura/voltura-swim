# Norway adapters — round 5, draft, 2026-12-08/09

Research + code only. **No GitHub writes, no push, no merge, nothing wired
into `scripts/prepare-nordic-catalogue.mjs`.** Round 5 builds on round 4
(`../round4/norway/`, 27 venue parsers): it adds 2 Christmas-exceptions
parsers (Risenga, Holmen — Asker). Every parser here must be run against
live HTML via `scripts/source-response.mjs` / Playwright on the Lenovo
publisher before the wiring change is merged. A changed page must throw,
never publish wrong hours.

Research: `~/workspace/voltura-swim-work/gapfill-2026-12-09/round5/norway.md`
(§0–§11, per venue, source URL + checked date per fact).

Files:

- `scripts/norwegian-municipal-pool-hours.mjs` — 29 venue parsers + the
  shared strict Norwegian week parser (same contract as
  `scripts/nordic-public-hours.mjs` and the Danish
  `scripts/danish-municipal-pool-hours.mjs`).
- `scripts/nordic-source-resilience.mjs` — shared Sweden-compatible
  resilience helpers, unchanged from round 4 (see "Resilience" below).
- `tests/norwegian-municipal-pool-hours.test.mjs` — 43 tests.
- `tests/nordic-source-resilience.test.mjs` — 8 tests.

Run: `node --check scripts/*.mjs tests/*.mjs` and
`node --test tests/norwegian-municipal-pool-hours.test.mjs tests/nordic-source-resilience.test.mjs`
(51 tests, all passing locally 2026-12-09 — local logic only; full lint and
the full test suite still need the Lenovo run). `cheerio` is a repo
dependency already used by the existing Nordic adapters; for the local run
it is resolved via a symlink to the round-4 `node_modules/` (`node_modules`
here is a symlink, not part of the deliverable).

## Round-5 changes

- **`parseAskerChristmasPool` (shared) + `parseRisengaPool` /
  `parseHolmenPool`** — new, Christmas exceptions only (21 Dec 2026–
  1 Jan 2027, building hours) from the official Asker page "Avvikende
  åpningstider Askerbadene". Both halls share the one page and one URL;
  each parser reads the `<ul>` under its own hall heading and validates
  every line (hours + parenthetical label) against the reviewed list,
  with full coverage required over 21 Dec–1 Jan. Like Kippermoen they
  return `hours: []` — the wiring must accept an exceptions-only result
  and must not wire them as week parsers.

| Venue (catalogue id) | Source | Edition window | Covers |
|---|---|---|---|
| Risenga svømmehall (`no-risenga-svommehall`) — NEW | https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/avvikende-apningstider-askerbadene/ | 2026-12-08–2027-01-01 | Christmas building hours: 21–23 Dec 09:00–17:30, 24–25 Dec closed, 26–30 Dec 09:00–17:30, 31 Dec 09:00–15:30, 1 Jan closed |
| Holmen svømmehall (`no-holmen-svommehall`) — NEW | same page | 2026-12-08–2027-01-01 | Christmas building hours: 21–22 Dec 06:00–20:45, 23 Dec 06:00–17:45, 24–26 Dec closed, 27–30 Dec 09:00–17:45, 31 Dec 09:00–15:45, 1 Jan closed |

Round-1–4 parsers (27 publish) are unchanged; see `../round4/norway/README.md`
for their table. The resilience module is byte-identical to round 4.

### Round-5 corrections and flags

- **Asker warm-water PDFs cross-check the Christmas page exactly.**
  The weeks 52–53 warm-water PDFs (published 08.12.2026) show a single
  "Publikum" span per open day covering the full building hours at
  130 cm — the warm-water pool is public for every hour the building is
  open. The PDFs are NOT parsed by the adapters; they are recorded as
  cross-check evidence in the code comments and research notes.
- **25 m pool caveat (flagged, not hidden):** the 25 m PDFs extract as
  time segments without their lane-colour coding, so per-lane public
  hours cannot be derived from captured text — the round-2 PDF
  lane-colour problem stands for the 25 m pool. One exception is
  readable as text: **Risenga Wed 23 Dec 16:30–17:30, whole 25 m pool
  closed for organised training**, while the building stays open to
  17:30. The parsers publish building hours; a per-pool note belongs in
  the seed review.
- **Risenga warm-water PDF mislabels Fri 25 Dec "(2. juledag)"** — 25
  Dec is 1. juledag. Dates/weekday order are correct; only the label is
  wrong. Do not "correct" the Christmas page from the PDF.
- **Ticket-sales rule is now an official-vs-official conflict:** the
  Christmas page says 45 minutes before closing; both hall pages say
  1 hour. Round 4 recorded the official rule as 1 hour; the parsers do
  NOT validate or publish any ticket-sales sentence. Do not seed either
  value until the operator confirms.
- **Holmen pool facts now official:** main pool 25 × 21 m, 8 lanes,
  27.5 °C, 200 cm; warm-water pool 12.5 × 12.5 m, ~34 °C, 133 cm.
  **Risenga warm-water pool now official:** 12.5 × 8 m, 33 °C. These go
  via the reviewed seed, not via these parsers.
- **Asker ordinary week NOT parsed:** the hall pages' ordinary-hours
  blocks were seen only in the search index, not in a direct text fetch,
  so no strict selector can be written from captured HTML. Hours are
  recorded in the research notes as search-indexed only; confirm on
  Lenovo raw HTML first.
- **Kippermoen ordinary week now has a THIRD secondary version**
  (enjoy.ly: Tue–Fri 15:00–20:00, Sat/Sun 12:00–18:00, morning swim
  Tue/Thu 06:30–08:30) — still not seedable. Official phone
  75 10 17 30 confirmed.
- **Smia negative evidence strengthened:** no folkebad on the
  municipality's events aggregator for 10 Dec 2026–26 Feb 2027. Still
  negative evidence only — do not seed a weekly slot.

## Deliberately NOT built — needs Lenovo raw-HTML / live-browser capture first

No parser is written for a source whose format cannot be parsed strictly
from what was captured. Inventing selectors for these would publish guesses.
(Research §2–§10; round-1–4 lists in `../norway/README.md`,
`../round2/norway/README.md`, `../round3/norway/README.md` and
`../round4/norway/README.md` still apply.)

- **Bergen** — no spring timetable and no Christmas hours published;
  existing adapter expires 22 Dec 2026. Re-review on Lenovo before then.
  **Most time-critical follow-up.**
- **Asker ordinary week (Holmen + Risenga)** — hours search-indexed
  only; need Lenovo raw-HTML confirmation. 25 m per-lane hours need the
  PDF lane-colour decision.
- **Polarbadet (Bardufoss)** — ordinary hours still unresolved; six
  secondary versions disagree. Christmas 2026 IS verified but there is
  no verified ordinary week to attach it to. Needs a live-browser check
  of the week-plan page.
- **Austevollbadet** — hours still secondary-only; operator publishes
  hours only on social media. Needs a live-browser check.
- **Grottebadet (Harstad)** — Christmas still missing 21, 22, 31 Dec and
  1–3 Jan; ordinary hours still secondary-only, morning swim now has
  THREE conflicting secondary versions. Needs a live-browser check.
- **Oslo municipal baths (Bøler, Manglerud, Stovner + the other 6)** —
  still JS-rendered. Manglerud weekend conflict is still four-way.
  Christmas hours still unpublished. Needs Lenovo raw-HTML validation of
  the existing `parseOsloPool`.
- **Barentsbadet (Kirkenes)** — 27–30 Dec still unextractable; both the
  municipal page and barentshallene.no render as stubs. Needs a direct
  table read.
- **Smia (Leksvik)** — folkebad Sundays 12:00–15:00 confirmed, but weekly
  vs fortnightly unresolved; ~2.5 months of the Indre Fosen events
  aggregator lists no folkebad at all. No parser.
- **Kippermoen** — ordinary week still secondary-only, now THREE
  versions. Needs a live-browser check of kippermoen.no or a phone call.
- **Tingvoll** — still closed (legionella, indefinite until documented safe;
  round 2 re-check stands). No parser, by instruction.
- **Stranda symjehall (Øygarden)** — no catalogue id exists; no parser
  is built and no id is invented. Pool length/lanes/temp unpublished.
  **Anleggsregisteret is live-browser-only** — try it on Lenovo for
  Stranda, Ågotnes, Finnøy/Rennesøy and other small halls.
- **Førdehuset, Ankerskogen, Frolandia, Lofoten Arena Christmas 2026** —
  still unpublished; editions end 20 Dec. **Finnøy/Rennesøy hall phone
  numbers** still not found on any official source. **Lanes/temps for
  most small halls** still unknown (see research §10).

## Resilience

Unchanged from round 4 — `scripts/nordic-source-resilience.mjs` was
copied verbatim and not touched (verified byte-identical by diff), so no
re-verification was needed. Summary of the Sweden-verified rules (full
detail + file/line refs:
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
- `node --test` on both test files: **51 tests, 51 pass** (local logic
  only; 48 round-4 + 3 new round-5 tests: Risenga publish, Holmen
  publish, Asker throws on changed line / missing day / wrong label /
  wrong id / expired edition).
- Diff vs round 4: resilience module byte-identical; the venue script
  differs only by the header rewrite and the appended Asker block (the
  Kippermoen tail was re-verified intact after the edit).
- NOT validated: live HTML on Lenovo (all selectors are draft — in
  particular the Asker Christmas `<ul>`-under-`<h3>` lookup and the
  building-hours framing), full lint, full test suite. The Bergen
  22 Dec 2026 expiry is the most time-critical follow-up.
