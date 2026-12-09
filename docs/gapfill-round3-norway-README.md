# Norway adapters — round 3, draft, 2026-12-08/09

Research + code only. **No GitHub writes, no push, no merge, nothing wired
into `scripts/prepare-nordic-catalogue.mjs`.** Round 3 builds on round 2
(`../round2/norway/`, 23 venue parsers): it resolves the Lustrabadet
Christmas hole and adds 2 venue parsers (Hitrahallen ordinary week,
Kippermoen Christmas-only). Every parser here must be run against live HTML
via `scripts/source-response.mjs` / Playwright on the Lenovo publisher before
the wiring change is merged. A changed page must throw, never publish wrong
hours.

Research: `~/workspace/voltura-swim-work/gapfill-2026-12-09/round3/norway.md`
(§0–§19, per venue, source URL + checked date per fact).

Files:

- `scripts/norwegian-municipal-pool-hours.mjs` — 25 venue parsers + the
  shared strict Norwegian week parser (same contract as
  `scripts/nordic-public-hours.mjs` and the Danish
  `scripts/danish-municipal-pool-hours.mjs`).
- `scripts/nordic-source-resilience.mjs` — shared Sweden-compatible
  resilience helpers, unchanged from round 2 (see "Resilience" below).
- `tests/norwegian-municipal-pool-hours.test.mjs` — 35 tests.
- `tests/nordic-source-resilience.test.mjs` — 8 tests.

Run: `node --check scripts/*.mjs tests/*.mjs` and
`node --test tests/norwegian-municipal-pool-hours.test.mjs tests/nordic-source-resilience.test.mjs`
(43 tests, all passing locally 2026-12-08 — local logic only; full lint and
the full test suite still need the Lenovo run). `cheerio` is a repo
dependency already used by the existing Nordic adapters; for the local run
it was installed in this directory only (`npm install cheerio` —
`node_modules/` + `package.json` here are test scaffolding, not part of
the deliverable).

## Round-3 changes to the shared parser

- **Trailing comma after the day part.** `dayPartPattern` now accepts an
  optional comma between the weekday group and the times ("Mandag og
  torsdag, 15.00–20.30", "Tirsdag, 10.00–20.30" — the form the real
  Lustrabadet page uses). Previously such a line threw. The change only
  loosens the separator after day names; every other strictness is
  unchanged. Covered by the updated Lustrabadet fixture.

## Lustrabadet — RESOLVED, now publishes

Round 1/2 refused to publish: the published Christmas schedule had a hole
(26–27 Dec not published). Round-3 research (§2) resolved it:

- The official hours page lists every December day that deviates from
  ordinary hours — including all closed days (23–25 Dec). 26 Dec is a
  Saturday and 27 Dec a Sunday; ordinary Sat/Sun hours are 10:00–17:00, so
  there is nothing to deviate and no special entry exists. **26–27 Dec are
  therefore ordinary hours, Sat/Sun 10:00–17:00.** This is an inference
  from the page's own pattern, recorded as such in the research and in the
  code comments — confirm with the operator on Lenovo; if 26–27 Dec turn
  out to be closed, the Christmas map in `parseLustrabadetPool` is the one
  place to change.
- **31 Dec corrected to 10:00–17:00** (round 1/2 recorded 10:00–18:00).
- **1 Jan is still unpublished** and outside the Christmas coverage
  (exceptions run 21–31 Dec only). Do not assume it closed.
- The 25 Dec "Bade-disco" listed by Sognasamla is NOT seeded (official page
  says closed 23–25 Dec; the Sognasamla page returned HTTP 403 on
  re-check).

The parser now publishes the week (compared against the reviewed week, so
any change throws) plus full Christmas coverage 21–31 Dec. The real page's
"(morgonsvømming)" label on the Wed/Fri morning slot is allow-listed.

## New parsers — 2 publish

| Venue (catalogue id) | Source | Edition window | Covers |
|---|---|---|---|
| Hitrahallen (`no-hitrahallen-svommebasseng`) | https://www.hitrahallen.com/apningstider/ | 2026-12-08–2026-12-23 | Swim hall Mon–Tue closed, Wed–Fri 16:00–20:00, Sat–Sun 11:00–17:00. Page uses abbreviated weekday ranges (Man-tirs / Ons-fre / Lør-søn), expanded before parsing; scoped to the SVØMMEHALL heading (bowling / activity hall / gym / solarium blocks are not read). Edition ends 23 Dec because Christmas hours live only in a front-page IMAGE (poster), not in HTML — see below |
| Kippermoen (`no-kippermoen-idrettssenter`) | https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-12-01-vare-apningstider-i-julen | 2026-12-08–2027-01-05 | **Christmas exceptions ONLY, no week** (returns `hours: []`). Pool 23 Dec 11:00–15:00; 24–26 Dec closed; 27–30 Dec 12:00–17:00; 31 Dec + 1 Jan closed; 4–5 Jan closed (planning days). 2–3 Jan say "Vanlige åpningstider" with no times — validated but NOT published (ordinary week unknown). Every line of the source list is validated against the reviewed list; weekday names are checked against the real calendar |

Round-1/2 parsers (23 publish) are unchanged except the shared-parser
comma fix above and the Lustrabadet rewrite; see `../round2/norway/README.md`
for their table.

### Verify-and-refuse / research-only (no hours published, by design)

- **Hitrahallen Christmas (24 Dec–1 Jan)** — RESOLVED in research (§1)
  from the operator's poster image (24–25 Dec closed, 26–30 Dec 11:00–17:00,
  31 Dec + 1 Jan closed), but the image is not HTML, so no Christmas
  exceptions are published. The ordinary-week parser's edition ends 23 Dec.
  Do not extend it past Christmas without an HTML source for the Christmas
  hours (or an image-OCR step in the pipeline). The Wed morning swim
  06:30–08:00 (round 1) is NOT on the current hours page and is not seeded;
  if the live page carries such a line, the parser throws.
- **Kippermoen ordinary week** — still secondary-only (svom.no Tue–Fri
  16:00–19:00, Sat/Sun 12:00–17:00). The Christmas-only parser returns
  `hours: []`; **the wiring must accept an exceptions-only result**, or this
  parser must be paired with an ordinary-week parser later. Do not wire it
  as a week parser.

## Round-3 corrections found in round 3

- **Lustrabadet 31 Dec is 10:00–17:00**, not 10:00–18:00 (official hours
  page, fetched 2026-12-08 22:39 UTC).
- **Risenga 25 m pool has 6 lanes** (official Asker PDF timetable, lane
  columns 1–6). **Grottebadet sports pool has 6 lanes + 1/3/5 m diving
  tower** (official activity-calendar page). **Horten pool has 6 lanes**
  (Norwegian Swimming Federation meet invitations 2017–2026, secondary but
  corroborated; temp conflict ~27 °C vs official 28.5 °C — official wins).
- **Bergen Ortun: training pool 25 × 12.5 m, teaching pool 16.75 × 10.6 m**
  (official municipal page).
- **Ankerskogen refurbishment (status 6 Dec 2026):** 50 m pool + warm pool
  closed to end Mar 2027, main changing rooms/saunas closed to end Jan 2027,
  family department closes week 2 for 6–8 weeks; therapy pool + 25 m pool
  open with weekly timetables. Christmas hours still unpublished.

## Deliberately NOT built — needs Lenovo raw-HTML / live-browser capture first

No parser is written for a source whose format cannot be parsed strictly
from what was captured. Inventing selectors for these would publish guesses.
(Research §4–§18; round-1/2 lists in `../norway/README.md` and
`../round2/norway/README.md` still apply.)

- **Polarbadet (Bardufoss)** — ordinary hours still unresolved; six
  secondary versions disagree. Christmas 2026 IS verified (ordinary until
  22 Dec; closed 23–26 Dec; open 27–30 Dec 10:00–15:00; closed 31 Dec–1 Jan;
  ordinary from 2 Jan 2027) but there is no verified ordinary week to attach
  it to. The price-list image (priser.png) was read in round 3 and contains
  NO prices. Needs a live-browser check of the week-plan page.
- **Austevollbadet** — hours still secondary-only. The operator points
  visitors to Facebook/Instagram for hours. Needs a live-browser check.
- **Grottebadet (Harstad)** — Christmas still missing 21, 22, 31 Dec and
  1–3 Jan; ordinary hours still secondary-only, and morning swim now has
  THREE conflicting secondary versions. Needs a live-browser check.
- **Oslo municipal baths (Bøler, Manglerud, Stovner + the other 6)** —
  still JS-rendered. Manglerud weekend conflict persists (svom.no 09–17 vs
  BarnasNorge 09–16 vs norskesvommehaller 10–16); round 3 adds a weak
  datapoint for 16:00 (diving tower/slide Sat/Sun 11–16). Needs Lenovo
  raw-HTML validation of the existing `parseOsloPool`.
- **Holmen + Risenga (Asker)** — no weeks 52–53 warm-water PDF found; the
  PDF lane-colour problem stands. No parser until the PDF-parsing decision
  is made.
- **Barentsbadet (Kirkenes)** — 27–30 Dec still unextractable; both the
  municipal page and barentshallene.no render as stubs. Needs a direct
  table read.
- **Smia (Leksvik)** — folkebad Sundays 12:00–15:00 confirmed, but weekly
  vs fortnightly unresolved; the operator page renders no schedule text.
  No parser.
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
  once a seed id exists. Pool length/lanes/temp unpublished. NEW LEAD:
  Anleggsregisteret (anleggsregisteret.no/finn-anlegg) holds per-venue
  measurements — try it on Lenovo for Stranda, Sofiemyr, Ågotnes and other
  small halls.
- **Førdehuset, Ankerskogen, Frolandia, Lofoten Arena Christmas 2026** —
  still unpublished; editions end 20 Dec. **Horten lanes** now known (6,
  secondary). **Lanes/temps for most small halls** still unknown (see
  research §18).

## Resilience

Unchanged from round 2 — `scripts/nordic-source-resilience.mjs` was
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
- `node --test` on both test files: **43 tests, 43 pass** (local logic
  only; 38 round-2 + 5 new round-3 tests).
- NOT validated: live HTML on Lenovo (all selectors are draft — in
  particular the Hitrahallen abbreviation expansion + heading scoping, the
  Kippermoen list structure on the Vefsn news page, and the Lustrabadet
  comma/(morgonsvømming) line forms), full lint, full test suite. The
  Bergen 22 Dec 2026 expiry is the most time-critical follow-up.
