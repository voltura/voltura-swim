# Norway adapters — draft, 2026-12-08/09

Research + code only. **No GitHub writes, no push, no merge, nothing wired
into `scripts/prepare-nordic-catalogue.mjs`.** Status: draft adapters for
PR #7 (`norway-data-quality-2026-12-09`, research docs only — no adapter
code in that PR). Every parser here must be run against live HTML via
`scripts/source-response.mjs` / Playwright on the Lenovo publisher before
the wiring change is merged. A changed page must throw, never publish wrong
hours.

Files:

- `scripts/norwegian-municipal-pool-hours.mjs` — 16 venue parsers + a shared
  strict Norwegian week parser (same contract as
  `scripts/nordic-public-hours.mjs` and the Danish
  `scripts/danish-municipal-pool-hours.mjs`).
- `scripts/nordic-source-resilience.mjs` — shared Sweden-compatible
  resilience helpers (see "Resilience" below).
- `tests/norwegian-municipal-pool-hours.test.mjs` — 20 tests.
- `tests/nordic-source-resilience.test.mjs` — 8 tests.

Run: `node --check scripts/*.mjs tests/*.mjs` and
`node --test tests/norwegian-municipal-pool-hours.test.mjs tests/nordic-source-resilience.test.mjs`
(28 tests, all passing locally 2026-12-08 — local logic only; full lint and
the full test suite still need the Lenovo run). `cheerio` is a repo
dependency already used by the existing Nordic adapters.

## Pattern

Each parser takes `(html, source, id)` and returns `{ hours, exceptions }`
or throws. Rules, all enforced by the tests:

- Exactly one timetable block (`<main><p>` with weekday lines); a changed
  page shape throws.
- A complete 7-day week. Days the operator page is reviewed as omitting
  because the hall is closed there are listed in `closedIfMissing`: a
  missing line is treated as closed, a `Lukket` line is accepted, a line
  with hours for that day throws. Every other missing day throws.
- Session labels (`familiebading`, `voksne`, `morgensvømming`,
  `småbarnsbading`, `pensjonistbading`, `kun svømmere`, `damer`, `herrer`)
  come from a per-venue allow-list; any other label throws. Restricted
  sessions (adults-only, ladies, men, pensioners, small children, swimmers
  only) are returned as `{ restricted: true, note }`, following the Aarhus
  pattern.
- Christmas exceptions are reviewed data attached to the edition, not
  parsed from the page. Schedule-type Christmas blocks must cover every
  date in their range (`requireCoverage`); a hole throws instead of
  silently falling back to regular hours. Closure lists (only closure dates
  published) do not require coverage.
- A dated edition window per venue; a check outside the window throws
  ("needs review for the next edition").
- Selectors are DRAFT placeholders derived from rendered text fetched
  2026-12-08/09, not from raw HTML. Lenovo raw-HTML validation is required
  for every parser before wiring.

## Adapters built — 14 publish, 2 verify-and-refuse

| Venue (catalogue id) | Source | Edition window | Covers |
|---|---|---|---|
| Tromsøbadet (`no-tromsobadet`) | https://www.tromsobadet.no/apningstider | 2026-12-08–2027-01-31 | Mon–Fri 06:15–21:00, Sat–Sun 09:00–18:00; last-entry 1 h before close; 24–25 Dec closed |
| Jessheimbadet (`no-jessheimbadet`) | https://www.jessheimbadet.no/apningstider/ | 2026-12-08–2027-01-31 | Mon–Wed & Fri 06:00–20:30, Thu 10:00–21:30, Sat–Sun 09:00–16:30; 24–26 Dec closed, 27–31 Dec 09:00–17:00, 1 Jan closed |
| Moldebadet (`no-moldebadet`) | https://www.moldebadet.no/apningstider/ | 2026-12-08–2027-01-31 | Mon 14:00–20:00, Tue–Fri 11:00–20:00, Sat–Sun 11:00–17:00; 23 & 26–31 Dec 11:00–17:00, 24–25 Dec + 1 Jan closed. Morning swim Tue/Thu 06:30–09:00 NOT included — it does not run in school holidays, so it cannot be a fixed weekly slot |
| Bakkenteigen (`no-bakkenteigen-svommehall`) | https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold | 2026-12-08–2027-01-31 | Mon/Wed 07:00–08:30 + 15:30–17:00, Fri 07:00–08:15; Tue/Thu/Sat/Sun closed; closed 15 Dec–3 Jan (last swim day 14 Dec, back 4 Jan). Resolves the chunk-5 contradiction (afternoons confirmed on the official SSN page) |
| Langevåg Røde Kors (`no-langevag-rode-kors-basseng`) | https://www.rodekors.no/lokalforeninger/more-og-romsdal/langevag/ | 2026-12-08–2026-12-20 | Tue family/adults, Thu morning/small-children/family/adults, Fri pensioners; Mon/Wed/Sat/Sun closed. Christmas unpublished — window ends 20 Dec |
| Lofoten Arena (`no-leknes-svommehall`) | https://www.lofotenarena.com/apningstider | 2026-12-08–2026-12-20 | Mon–Fri 16:00–19:00 family + 19:00–21:00 swimmers only; Tue pensioners 14:00–15:30; Wed/Fri morning swim 06:30–08:00; Sat 10:00–17:00, Sun 11:00–17:00 family. Catalogue id is the old Leknes hall (replaced 25 Oct 2025) — kept until the seed is reviewed. Christmas unpublished — window ends 20 Dec |
| Osbadet (`no-osbadet`) | https://www.osbadet.no/opningstider | 2026-12-08–2026-12-20 | Mon/Tue/Thu 08:30–21:00, Wed 06:30–21:00, Fri 08:30–20:00, Sat–Sun 10:00–17:00. Holiday hours differ and were not captured — window ends 20 Dec |
| Voldabadet (`no-voldabadet`) | https://www.volda.kommune.no/voldabadet/aktuelt/opningstider-2026.202677.aspx | 2026-12-08–2027-01-03 | Mon closed; Tue morning + evening, Wed afternoon + ladies 18+, Thu morning + men 18+, Fri 16:00–20:00, Sat 11:00–15:00, Sun 11:00–17:00; full Christmas schedule 22 Dec–3 Jan. Closure rumours unconfirmed — parser publishes official hours and throws on any change |
| Nes (`no-nes-svommehall`) | https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/ | 2026-12-08–2027-01-31 | Mon/Wed 06:00–21:00, Tue/Thu 09:00–21:00, Fri 06:00–19:00, Sat–Sun 09:00–17:00; Christmas 21–23 Dec special hours, 24–25 closed, 26–30 Dec 09:00–17:00, 31 Dec–1 Jan closed |
| Orklandbadet (`no-orklandbadet`) | https://www.orklandbadet.no/ | 2026-12-08–2027-01-31 | Mon–Fri 11:00–20:00 + Tue/Thu morning swim 06:30–08:00, Sat–Sun 09:00–17:00; Christmas 23 Dec 09:00–17:00, 24–25 closed, 26–30 Dec 09:00–17:00, 31 Dec–1 Jan closed (21–22 Dec are regular days) |
| Ringeriksbadet (`no-ringeriksbadet`) | https://ringeriksbadet.no/ | 2026-12-08–2027-01-31 | Mon 06:00–21:00, Tue 08:30–21:00, Wed 07:00–21:00, Thu 12:00–21:00, Fri 06:00–20:00, Sat–Sun 10:00–17:00; closed 14–20 Dec, Christmas week 21–23 Dec special, 24–26 closed, 27–30 Dec 10:00–17:00, 31 Dec–1 Jan closed |
| Langhusbadet (`no-langhusbadet`) | https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/langhus-bad/ | 2026-12-08–2026-12-20 | Mon 19:00–22:00, Tue 16:00–18:00, Wed 06:30–08:00, Thu 16:00–18:00, Fri 18:30–21:30, Sat–Sun 11:00–14:00. Christmas unpublished — window ends 20 Dec |
| Høyangerbadet (`no-hoyangerbadet`) | https://www.hoyanger.kommune.no/hoyangerbadet/ | 2026-12-08–2027-01-31 | Tue–Fri 17:00–21:00, Sat 10:30–16:30, Sun 12:00–18:00, Mon closed; 24, 25, 26, 31 Dec closed. 1 Jan is NOT published and is not invented here |
| Vennesla (`no-vennesla-svommehall`) | https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/ | 2026-12-08–2026-12-20 | Tue/Wed/Fri 15:00–20:30, Thu 06:00–07:45 + 15:00–20:30, Sat–Sun 11:00–17:30, Mon closed. Christmas unpublished — window ends 20 Dec |

### Verify-and-refuse (no hours published, by design)

- **Pirbadet (`no-pirbadet`)** — https://www.pirbadet.no/apningstider/.
  Page text says Sat–Sun 09:00–19:00, the structured-data block on the same
  page says Sat–Sun 10:00–19:00; Mon–Fri agrees in both. The parser
  extracts both sources (visible week + JSON-LD
  `openingHoursSpecification`) and throws on ANY disagreement, so the
  contradiction can never be published as fact. It also throws when the
  structured-data block is missing. Publishes nothing until the
  contradiction is resolved on Lenovo (live check, or the operator
  confirming one value). The fully captured Christmas schedule (23 Dec
  06:30–16:00, 24–25 closed, 26–27 Dec 09:00–19:00, 28 Dec 06:30–19:00,
  29 Dec 10:00–19:00, 30 Dec 06:30–19:00, 31 Dec 10:00–16:00, 1 Jan closed)
  is kept as reviewed data in the parser for the day the contradiction
  resolves — note the 26–27 Dec 09:00 opening inherits the same dispute.
  Last entry 1 h 15 min before closing is not modelled until the regular
  week is resolvable.
- **Lustrabadet (`no-lustrabadet`)** — https://www.lustrabadet.no/opningstider.
  Week verified (Mon/Thu 15:00–20:30, Tue 10:00–20:30, Wed/Fri 06:30–08:30
  + 12:00–20:30, Sat–Sun 10:00–17:00) but the published Christmas schedule
  has a hole: 21–22 Dec 10:00–18:00, 23–25 Dec closed, 28–31 Dec
  10:00–18:00 — **26–27 Dec are not published**. The parser requires full
  coverage of the 21–31 Dec range and throws. Publishes nothing until
  26–27 Dec hours are confirmed on Lenovo.

## Bergen — no next edition (time-critical, expires 22 Dec 2026)

The existing Bergen adapter (5 halls, `parseBergenPool`, window
2026-12-07–2026-12-22) was re-verified 2026-12-08: the municipal page still
matches the parser's expected shape and the Slåtthaug 17 December exception
is present verbatim. **No next-season timetable and no Christmas hours are
published on the page** — there is no verified next-edition source, so no
new Bergen adapter is written here. The existing adapter stands until its
22 Dec 2026 expiry and then throws ("holiday or next season timetable
requires review"). Re-review on Lenovo before 22 Dec 2026: capture the next
season's timetable from the Bergen municipal hours page and extend the
window only from that capture.

## Deliberately NOT built — needs Lenovo raw-HTML capture first

No parser is written for a source whose format cannot be parsed strictly
from what was captured. Inventing selectors for these would publish guesses.

- **Oslo municipal baths (Bøler, Manglerud, Stovner + the other 6)** —
  hours pages are JS-rendered; the existing `parseOsloPool` reads
  `data-ods-dat-*` attributes from raw HTML and still needs Lenovo
  raw-HTML validation. Gap-fill verified facilities (pools, sauna, hot
  tub, café, accessibility) but the hours themselves are secondary
  (svom.no) and Manglerud weekend hours conflict across three secondary
  sources. No new parser.
- **Grottebadet (Harstad)** — official hours page is JS-rendered, no
  timetable text; ordinary hours are secondary-only (Facebook mirror +
  svom.no). Christmas day-by-day list is incomplete (23, 25, 27, 30 Dec,
  1 Jan only). Needs a live-browser check of grottebadet.no/apningstider/.
- **Austevollbadet** — official hours page is a JS/shop page with no
  timetable text; hours are secondary-only with a conflict (svom.no vs
  exa.ai Fri/Sat/Sun). Needs a live-browser check.
- **Polarbadet (Bardufoss)** — ordinary hours live behind a JS week-plan /
  calendar; three secondary copies disagree. Christmas 2026 IS verified
  (ordinary hours until 22 Dec; closed 23–26 Dec; open 27–30 Dec
  10:00–15:00; closed 31 Dec–1 Jan; ordinary from 2 Jan 2027) but without
  verified ordinary hours there is no week to attach it to. Needs a
  live-browser check of the week-plan page.
- **Holmen + Risenga (Asker)** — hours live in weekly PDF timetables
  (weeks 50–53). Pool-area hours and Christmas weeks 52–53 were captured
  from search-indexed PDF text (Holmen: Mon 06:00–20:45, Tue 06:00–16:45,
  Wed 06:00–20:45, Thu 06:00–20:00, Fri 06:00–20:45, Sat/Sun 09:00–17:45;
  Risenga: Mon/Wed/Fri 09:00–20:45, Tue/Thu 06:30–20:45, Sat/Sun
  09:00–17:30), but the refresh pipeline parses HTML, not PDFs, and the
  per-pool session timetables inside the PDFs (warm-water pool sessions,
  diving-pool reservations, school swimming) are too granular to reduce to
  a weekly table without a PDF-parsing decision. No parser until Lenovo
  captures the PDFs as text and the pipeline question is settled.
- **Oasen (Namsos)** — booking-flow hours only (reopened 3 Mar 2026,
  booking-only, 40-visitor cap); Wed/Fri opening conflicts between
  sources (09:00 vs 10:00). No parser.
- **Totenbadet** — two pool areas with different timetables (Badeland
  Mon–Fri 16:00–20:30, Sat–Sun 11:00–18:30; swim hall Mon 09:00–20:30,
  Tue–Fri 06:00–20:30, Sat–Sun 11:00–18:30) and a Christmas block
  (24–25 closed, 26–30 Dec 11:00–19:00, 31 Dec–1 Jan closed) that does not
  say which area it covers; plus a known internal footer-vs-hours-page
  contradiction. No parser until Lenovo confirms which area the Christmas
  hours cover.
- **Tingvoll** — closed 26 Oct 2026 (legionella in showers), indefinite
  until documented safe; closure verified 2026-12-08, fixed in PR #7
  commit f8fa914. No parser, by instruction.
- **Aquarama, Drammensbadet, Skien fritidspark, Råholt Bad, Kippermoen,
  Lofoten Arena (old Leknes hours — superseded), Fýri, Bø Sommarland,
  and the remaining prior-research candidates** (Solabadet, Kvinabadet,
  Sunnmørsbadet, Randaberghallen, Kjølnesbadet, Furumo, Tønsberg,
  Nordlandsbadet, AdO arena, Vannkanten, etc.) — hours verified in
  research, but the page structure/anchor text was not captured in a form
  a strict parser can be built from, or the source has an unresolved
  contradiction (Råholt Bad: two official pages conflict; Fýri: EN vs NO
  hours conflict; Skien: week-49-only timetable that varies by week).
  These need Lenovo raw-HTML capture before parsers are written — the
  shared `parseNorwegianWeek` helper in this directory is built for
  exactly that follow-up.

## Resilience

Verified against Sweden on repo `voltura/voltura-swim`, main 2026-12-08
(full detail + file/line refs:
`~/workspace/voltura-swim-work/adapters-2026-12-09/resilience-sweden-verified.md`).

- **The 3-hour rule is real and app-side, no code change needed.**
  `src/availability.ts:6`: `staleMs = 3*60*60*1000`. `fresh()` counts a
  source as fresh iff checked within 3 h (5 min clock-skew allowance).
  After 3 h without a successful re-check a venue drops out of verified
  availability and the app shows it as unconfirmed — the last-good hours
  stay in the catalogue, they are just no longer trusted as fresh.
  Refresh cadence that keeps data inside the window: Sweden timer
  `*:08,38:00 UTC`, Nordic timer `*:15,45:00 UTC`. Every adapter here
  stamps `checkedAt` on success only, never on failure, so `fresh()`
  keeps working.
- **Per-venue isolation.** Sweden's `trySource` (import.mjs ~193–205)
  catches a source failure, logs it, records it, returns `undefined`,
  and the run continues. `scripts/nordic-source-resilience.mjs` provides
  the same for Nordic: `tryNordicSource(name, run, failures, report)`
  logs `venue · source URL · error · ISO time` and returns `undefined`
  on failure; `refreshNordicBatch` runs a batch of venue fetches +
  parses and never lets one venue stop the others. Tested: a fetch throw
  in one venue leaves the other venues parsed, and a parser throw keeps
  the prior section.
- **Last-good retention.** Sweden keeps the prior section verbatim when a
  venue's fetch/parse fails (import.mjs ~222–243); only a venue with no
  prior data gets an empty section. `refreshNordicBatch` does the same:
  on failure the prior section is returned untouched, old `checkedAt`
  kept. A failed fetch must never wipe last-good hours to unknown.
  Tested: failed fetch leaves the prior section untouched (identity
  check), and a venue with no prior gets `null`, not invented hours.
- **Retries.** Sweden's `downloadOfficial` (import.mjs ~144–192): 16 s
  timeout per attempt, up to 3 attempts, retry on HTTP 408/429/500/502/
  503/504 with backoff honouring `Retry-After` (capped 15 s) and on
  transient network errors (`EAI_AGAIN`, `ECONNRESET`, `ECONNREFUSED`,
  `ETIMEDOUT`, `UND_ERR_CONNECT_TIMEOUT`, `UND_ERR_SOCKET`,
  `TimeoutError`). `fetchNordicSource` in
  `scripts/nordic-source-resilience.mjs` matches these rules exactly.
  Tested: 429 then success on retry (Retry-After honoured), transient
  errors retried up to 3 attempts, non-retryable status (404) throws at
  once.
- **Coverage guard.** Sweden's `assertOpeningHoursCoverage`
  (catalog-snapshot.mjs) refuses to publish the snapshot when any source
  failed AND freshly checked venues are below 75% of the baseline — the
  last deployed catalogue stays live. The Nordic equivalent in the
  resilience helper was the same rule, tested at the boundary (7/10
  with failures threw, 8/10 passed); it was removed 2026-12-09 and no
  percentage threshold may block publication of Nordic data.
- **What prepare-nordic-catalogue.mjs already has / lacks.**
  It already has per-venue try/catch + last-good retention (failure is
  logged as `facility · url · diagnostic` and the loop continues). It does
  NOT have retries (single attempt, 15 s timeout), a coverage guard, or a
  failure count/summary. **Do NOT edit prepare-nordic-catalogue.mjs in
  this round** (wiring/merge waits for Joakim + Lenovo validation).
  Proposed patch note for that file (not applied): wrap its `download()`
  calls in `fetchNordicSource`, collect failures in a Map via
  `tryNordicSource`, publish whatever refreshed (no coverage check —
  the guard was removed 2026-12-09), and emit `nordicFailureSummary` (Sweden's
  `::warning title=Partial catalogue refresh::` equivalent). Also note
  the shared-page single point of failure: `sharedDownload` (Reykjavík)
  and `bergenPage ??= download(url)` cache one promise — if that one
  fetch fails, 8 Reykjavík / 5 Bergen venues fail together; the log
  should say so.
- **Atomic publish** stays the caller's job (write temp file, then
  rename), as in Sweden's import.mjs.

## Sweden import.mjs — what was studied

`scripts/import.mjs` (read-only, main 41bc0b69) shows the diversity the
task pointed at: per-operator modules (`stockholm.mjs`, `medley.mjs`,
`registered.mjs`, `babysim.mjs`, `classes.mjs`, `lanes.mjs`,
`admission.mjs`, …) each digesting a different presentation — municipal
directories, JSON APIs, HTML tables, PDF lane timetables
(`parseDivingPdf` / `parseLanePdf`), browser-collected fallbacks
(Sala / Karlskrona / Åminne) for JS-rendered pages, and Lenovo-collected
fallback pages — all behind `fetchOfficial` (shared cache, per-host
concurrency limits: max 32 active, max 5 per host, BookVisit host 1 with
1.5 s spacing) and `trySource` (per-source isolation + last-good
retention). The Norway parsers here follow the same shape: one strict
parser per operator presentation, pure functions that return data or
throw, with the caller owning fetch, retry, isolation and publication.

## Validation status

- `node --check` passes on all four files.
- `node --test` on both test files: 28 tests, 28 pass (local logic only).
- NOT validated: live HTML on Lenovo (all selectors are draft), full
  lint, full test suite. The Bergen 22 Dec 2026 expiry is the most
  time-critical follow-up.
