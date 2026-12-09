# Norway adapters — round 4, draft, 2026-12-08/09

Research + code only. **No GitHub writes, no push, no merge, nothing wired
into `scripts/prepare-nordic-catalogue.mjs`.** Round 4 builds on round 3
(`../round3/norway/`, 25 venue parsers): it rewrites Langhusbadet as a table
parser (page moved, lane column, Christmas now published) and adds 2 venue
parsers (Sofiemyr, Kråkstad). Every parser here must be run against live HTML
via `scripts/source-response.mjs` / Playwright on the Lenovo publisher before
the wiring change is merged. A changed page must throw, never publish wrong
hours.

Research: `~/workspace/voltura-swim-work/gapfill-2026-12-09/round4/norway.md`
(§0–§17, per venue, source URL + checked date per fact).

Files:

- `scripts/norwegian-municipal-pool-hours.mjs` — 27 venue parsers + the
  shared strict Norwegian week parser (same contract as
  `scripts/nordic-public-hours.mjs` and the Danish
  `scripts/danish-municipal-pool-hours.mjs`).
- `scripts/nordic-source-resilience.mjs` — shared Sweden-compatible
  resilience helpers, unchanged from round 3 (see "Resilience" below).
- `tests/norwegian-municipal-pool-hours.test.mjs` — 40 tests.
- `tests/nordic-source-resilience.test.mjs` — 8 tests.

Run: `node --check scripts/*.mjs tests/*.mjs` and
`node --test tests/norwegian-municipal-pool-hours.test.mjs tests/nordic-source-resilience.test.mjs`
(48 tests, all passing locally 2026-12-08 — local logic only; full lint and
the full test suite still need the Lenovo run). `cheerio` is a repo
dependency already used by the existing Nordic adapters; for the local run
it was installed in this directory only (`npm install cheerio` —
`node_modules/` + `package.json` here are test scaffolding, not part of
the deliverable).

## Round-4 changes to the shared parser

- **`tableByHeader(html, header)`** — new helper for table timetables whose
  heading is ambiguous: the Nordre Follo pages carry several "Åpningstider"
  headings, and "Åpningstider julen 2026" also contains the word, so the
  existing `tableRowsAfterHeading` (exactly one heading match) throws on
  them. `tableByHeader` finds the ONE table in `<main>` whose header row
  equals the reviewed header. Anything else throws. Used by the
  Langhusbadet rewrite and the Sofiemyr parser.

## New / rewritten parsers — 3 publish

| Venue (catalogue id) | Source | Edition window | Covers |
|---|---|---|---|
| Langhusbadet (`no-langhusbadet`) — REWRITTEN | https://www.nordrefollo.kommune.no/langhusbad | 2026-12-08–2027-01-03 | Week from the "Dag \| Klokkeslett \| Baner som er åpne" table (Mon 19:00–22:00 lanes 1–3; Tue 16:00–17:25 whole pool + 17:25–18:00 lanes 5–8 only; Wed 06:30–08:00; Thu 16:00–18:00 lanes 1–3; Fri 18:30–21:30 lanes 1–6; Sat–Sun 11:00–14:00). Lane column validated against the reviewed values — any change throws. Christmas: closed 21 Dec–1 Jan (open weekends 19–20 Dec and 2–3 Jan on ordinary hours). The page moved from the catalogue URL (.../svommehaller/langhus-bad/) to the short URL |
| Sofiemyr svømmehall (`no-sofiemyrhallen`) — NEW | https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Sofiemyr-svommehall/ | 2026-12-08–2027-01-03 | Week from the "Dag \| Klokkeslett" table: Mon 15:30–17:00 RESTRICTED (pensioners + reduced mobility only — the only parenthetical allowed), Tue 06:30–08:00, Wed 17:30–20:00, Thu 19:30–22:00, Fri 16:00–20:00, Sat–Sun 10:00–13:00. Christmas: closed 21 Dec–1 Jan except Mon 22 Dec 16:00–17:00 (restricted) — the maintenance closure 06:00–16:00 truncates the ordinary Monday slot; that truncation is a derivation from the two published statements, flagged in the code for Lenovo confirmation |
| Kråkstad bad (`no-krakstad-svommehall`) — NEW | https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Krakstad-bad/ | 2026-12-08–2027-01-03 | Saturday-only 11:00–13:00 (prose sentence, exact-match required), all other days closed. Christmas: open Sat 19 Dec only; Sat 26 Dec and Sat 2 Jan closed |

Round-1–3 parsers (24 publish) are unchanged except the Lustrabadet comment
correction below; see `../round3/norway/README.md` for their table.

### Round-4 corrections

- **Lustrabadet 1 Jan 2027 is NOT published.** The "Januar — 1. januar:
  10:00–17:00" line on the specials page sits under "Spesielle opningstider
  2026", a list of the whole year 2026, so it is 1 Jan 2026 (past). The
  parser's Christmas coverage still ends 31 Dec 2026. Comment corrected in
  the code; no parser change.
- **Risenga ticket-sales rule:** a third secondary (teaterfabrikken.no Nov
  2026 guide) says 45 min; both official Asker pages say 1 hour. Official
  wins — the same guide also gets Manglerud wrong (see below).
- **Polarbadet contact + facilities now official** (77 83 27 70,
  firmapost@polarbadet.no; sports pool, therapy pool, hot tubs in/out,
  Turkish steam sauna, traditional sauna, diving tower, café). Hours still
  unresolved — six secondary versions disagree.
- **Barentsbadet new contact** 404 55 769 / barentshallen@svk.no. Hours
  still unextractable.
- **Langhusbadet lanes now official: 8** (25 × 21 m). **Sofiemyr pool facts
  now official:** main pool 12.5 × 25 m, 90 cm–3.2 m, ≥28 °C; teaching pool
  75 cm, ≥32 °C; saunas; gym.

## Deliberately NOT built — needs Lenovo raw-HTML / live-browser capture first

No parser is written for a source whose format cannot be parsed strictly
from what was captured. Inventing selectors for these would publish guesses.
(Research §2–§16; round-1–3 lists in `../norway/README.md`,
`../round2/norway/README.md` and `../round3/norway/README.md` still apply.)

- **Polarbadet (Bardufoss)** — ordinary hours still unresolved; six
  secondary versions disagree. Christmas 2026 IS verified (ordinary until
  22 Dec; closed 23–26 Dec; open 27–30 Dec 10:00–15:00; closed 31 Dec–1 Jan;
  ordinary from 2 Jan 2027) but there is no verified ordinary week to attach
  it to. Needs a live-browser check of the week-plan page.
- **Austevollbadet** — hours still secondary-only. The operator points
  visitors to Facebook/Instagram for hours. Needs a live-browser check.
- **Grottebadet (Harstad)** — Christmas still missing 21, 22, 31 Dec and
  1–3 Jan; ordinary hours still secondary-only, and morning swim now has
  THREE conflicting secondary versions (Mon+Thu long / Tue+Thu short /
  none). Needs a live-browser check.
- **Oslo municipal baths (Bøler, Manglerud, Stovner + the other 6)** —
  still JS-rendered. Manglerud weekend conflict is now FOUR-way (svom.no
  09–17 vs BarnasNorge 09–16 vs norskesvommehaller 10–16 vs teaterfabrikken
  09–17 ticket sales); the teaterfabrikken guide is the same source that
  gets Risenga ticket sales wrong, so it carries little weight. Christmas
  hours still unpublished. Needs Lenovo raw-HTML validation of the existing
  `parseOsloPool`.
- **Holmen + Risenga (Asker)** — no weeks 52–53 warm-water PDF found; the
  PDF lane-colour problem stands. No parser until the PDF-parsing decision
  is made.
- **Barentsbadet (Kirkenes)** — 27–30 Dec still unextractable; both the
  municipal page and barentshallene.no render as stubs. Needs a direct
  table read.
- **Smia (Leksvik)** — folkebad Sundays 12:00–15:00 confirmed, but weekly
  vs fortnightly unresolved; a month of the Indre Fosen events aggregator
  lists no folkebad at all. No parser.
- **Bergen** — no spring timetable and no Christmas hours published;
  existing adapter expires 22 Dec 2026. Re-review on Lenovo before then.
  **Most time-critical follow-up.**
- **Tingvoll** — still closed (legionella, indefinite until documented safe;
  round 2 re-check stands). No parser, by instruction.
- **Stranda symjehall (Øygarden)** — full field set gathered (Tue+Thu
  family 17:00–19:00, adult 19:00–21:00; Tveitane 13, 5379 Steinsland;
  Øyane svømmeklubb post@oyanesvomming.no, 476 43 583) but **no
  catalogue id exists** — confirmed absent from the 216-venue list. No
  parser is built and no id is invented; the Øygarden parser extends to it
  once a seed id exists. Pool length/lanes/temp unpublished.
  **Anleggsregisteret was attempted in round 4 via text fetch and is
  live-browser-only** (JS/map search, no text-fetchable results) — try it
  on Lenovo for Stranda, Ågotnes, Finnøy/Rennesøy and other small halls.
- **Førdehuset, Ankerskogen, Frolandia, Lofoten Arena Christmas 2026** —
  still unpublished; editions end 20 Dec. **Finnøy/Rennesøy hall phone
  numbers** still not found on any official source (the Brønnøysund unit
  exists but lists no phone). **Lanes/temps for most small halls** still
  unknown (see research §16).

## Resilience

Unchanged from round 3 — `scripts/nordic-source-resilience.mjs` was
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
- `node --test` on both test files: **48 tests, 48 pass** (local logic
  only; 43 round-3 + 5 new round-4 tests: Langhusbadet table publish +
  throws, Sofiemyr publish + throws, Kråkstad publish + throws — the
  Langhusbadet publish test replaces the round-1 paragraph test).
- NOT validated: live HTML on Lenovo (all selectors are draft — in
  particular the Nordre Follo table-header lookup, the Sofiemyr 22 Dec
  truncation derivation, and the Kråkstad prose-sentence match), full lint,
  full test suite. The Bergen 22 Dec 2026 expiry is the most time-critical
  follow-up.
