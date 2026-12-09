# Denmark — gap-fill pool-hour adapters (2nd batch, 2026-12-08/09)

**Status: DRAFT. Research + code only. NO GitHub writes, NO push, NO merge,
NOT wired into `scripts/prepare-nordic-catalogue.mjs`.**

Code for the Denmark draft PR #8 (`denmark-data-quality-2026-12-09`), to be
merged into that one PR when Joakim says go. Extends the existing draft
adapter `scripts/danish-municipal-pool-hours.mjs` (Sønderborg, Esbjerg,
Hjørring, Viborg — read first; this file follows its contract and does not
change it).

## Run

```sh
npm install   # cheerio, test-only
npm test      # node --test on both test files
```

Local result 2026-12-08/09: **37 tests pass, 0 fail** (29 adapter + 8
resilience). Local logic only — full lint and the full test suite still need
the Lenovo publisher, as do all raw-HTML validations below.

## Files

| File | What it is |
|---|---|
| `scripts/danish-gapfill-pool-hours.mjs` | 13 new parsers + `gapfillVenues` registry + `refreshDanishGapfillPools()` batch runner |
| `scripts/nordic-source-resilience.mjs` | Shared Sweden-compatible resilience helpers (see below) |
| `tests/danish-gapfill-pool-hours.test.mjs` | Fixtures from captured page text only + fail-closed + runner tests |
| `tests/nordic-source-resilience.test.mjs` | Retry/timeout/coverage-guard unit tests |
| `../resilience-sweden-verified.md` | Verified Sweden findings this work is based on |

## Adapters built

All parsers are strict and fail-closed: exactly one timetable block, a
complete 7-day week (or an explicitly reviewed closed-day rule), dated
exceptions only from the page, a dated edition window, throw on
incomplete / contradictory / missing-day data rather than publishing a
guess. Selectors are DRAFT, derived from rendered page text fetched
2026-12-08/09 — **every one needs Lenovo raw-HTML validation before
wiring**. `checkedAt` is stamped on success only, never on failure.

| Venue (catalogue id) | Source (operator) | Hours parsed | Expiry window | Validation status |
|---|---|---|---|---|
| Durup Idræts- & Svømmehal (`dk-durup-svoemmehal`) | https://durup-hallen.dk/svommehal | Mon 18:30–20:00, Tue/Thu 05:30–07:30, Wed 09:30–11:00 + 18:30–20:00, Sat/Sun 12:30–15:00; **Fri closed** (not listed) | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |
| Erritsø Idrætscenter (`dk-erritsoe-idraetscenter`) | https://eic.dk/svoemmehal-aabningstider/ | Tue/Thu 06:00–08:00, Wed 18:30–20:30 (no under-15s), Fri 10:00–12:00 (no under-15s) + 18:30–20:00, Sun 10:00–12:30; **Mon/Sat closed** | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |
| Fredericia Idrætscenter (`dk-fredericia-idraetscenter`) | https://www.fic.dk/da/aabningstider | Swim hall (3 slots/day; Thu evening 50 m lanes, 15+ only) + Tropisk Badeland as a 2nd group | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |
| Kurbad Limfjorden (`dk-kurbad-limfjorden`) | https://kurbadlimfjorden.dk/abningstider/ | Spa week; Mon 19:00–22:00 AftenRo pre-book only; Christmas: 23 Dec normal, 24/25 Dec closed, 26 Dec 10:00–15:00, 31 Dec + 1 Jan closed, 27–30 Dec normal | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |
| KCS Badeland (`dk-skive-badeland`) | https://kcskive.dk/badeland/ | Mon–Thu 06:00–21:00, Fri 06:00–19:00, Sat/Sun + holidays 07:00–17:00; Christmas 23 Dec–1 Jan (10 dated lines); entry group close−60 | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |
| Tangsø Idrætscenter (`dk-tangsoe-idraetscenter-svoemmehal`) | https://tangsoecentret.dk/aabningstider/ | Public swim Tue/Thu 18:00–20:30, Sat/Sun 13:00–16:00 + Wellness (16+) as a 2nd group; baby swim verified present but NOT counted as hours | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |
| Strib / Lillebælt Svømmehal (`dk-strib-svoemme-og-motionscenter`) | https://lsok.dk/lsok-sport-kultur/organisation/aabningstider/ | UNION of Morgensvømning + Banesvømning + Leg for alle; pensioner/baby sections verified present, not counted; **no Christmas exceptions** (see below) | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |
| Alsik Spa (`dk-alsik`) | https://alsik.dk/alsik-spa/aabningstider/ | SpaDag day guests only: Spa Pool Mon–Sun 07:30–20:30, Nordisk Spa 07:30–20:00; Christmas exceptions **Spa Pool only** (12 days) | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |
| Ørestad Svømmehal (`dk-oerestad-svoemmehal`) | https://svoemkbh.kk.dk/en/swimming-facilities/swimming-centres/orestad-svommehal | **Opens 14 Dec 2026** (parser throws before that date): Mon 09:00–18:30, Tue–Fri 06:00–18:30, Sat/Sun 09:00–15:00 | 2026-12-14 → 2027-01-31 | Rendered text captured; Danish page variant not captured; re-check after opening |
| Haderslev Svømmehal (`dk-haderslev-svoemmehal`) | https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal | Public swim ONLY Tue 18:00–21:00, Wed 18:00–20:00; school-holiday rule verified, no dated exceptions (holidays named, not dated) | 2026-12-08 → 2027-01-31 | **Weakest validation**: built from search-index text of the operator page (direct fetch failed once), corroborated by the backoffice mirror + club site. Full raw-HTML capture on Lenovo required |
| Hasle Vandland (`dk-hasle-vandland` — **PROVISIONAL, no catalogue id yet**) | https://www.haslecamping.dk/index.php/haslecamping/pladsen/vandland | Seasonal: daily 11:00–19:00, 1 Jun–1 Sep; hours carry the 2027 season window | Review before 2027-09-01 | Rendered text captured; do not wire until the venue is added to the catalogue |
| Borup Varmtvandssal (`dk-borup-varmtvandsbassin` — **PROVISIONAL, no catalogue id yet**) | https://svoemmeland.dk/borup | 6 fixed weekly times with sub-restrictions (adults-only / women-only / families); Christmas 24 Dec–1 Jan closed; hours `validTo` **2027-02-21** (day before ISO week 8, the first closure the page does not date) | 2026-12-08 → 2027-01-31 (hours to 2027-02-21) | Rendered text captured; do not wire until the venue is added to the catalogue |
| Maribo Svømmehal (`dk-maribo-svoemmehal`) | https://maribohallerne.dk/svoemmehallen/ | Mon–Sun incl. Thu pensioner swim (restricted); **Wed SaunaGus evening is NOT swimming** (verified, excluded); entry group close−45 | 2026-12-08 → 2027-01-31 | Rendered text captured; raw HTML unvalidated |

## Resilience (verified against Sweden — see `../resilience-sweden-verified.md`)

- **3-hour rule (verified, Joakim's recall was correct):**
  `src/availability.ts:6` `staleMs = 3*60*60*1000`. Last-good hours stay in
  the catalogue but stop counting as fresh after 3 h. No adapter code
  change was needed — but every adapter stamps `checkedAt` on success
  only, never on failure.
- **What Sweden does** (`scripts/import.mjs`): per-source `trySource`
  logs + continues; per-venue failure keeps the prior section verbatim;
  16 s timeout, up to 3 attempts, retry on 408/429/500/502/503/504 +
  transient network errors, backoff honouring `Retry-After` capped at
  15 s; max 32 concurrent / 5 per host; a 75% coverage guard
  (`assertOpeningHoursCoverage`) refuses to publish when failures exist
  and fresh coverage is < 75% of baseline.
- **What the Nordic refresh already does** (`prepare-nordic-catalogue.mjs`):
  per-venue try/catch + last-good retention — yes. Retries, coverage
  guard, failure count/summary — no.
- **What was added here (do NOT edit `prepare-nordic-catalogue.mjs`):**
  `scripts/nordic-source-resilience.mjs` with `fetchNordicSource`
  (Sweden's timeout/retry rules; default 16 s, matching Sweden — the
  Nordic refresh currently uses 15 s), `tryNordicSource` (per-venue
  try/catch, logs `venue · source URL · error · ISO time`, records
  failures, returns `undefined` on failure). `refreshDanishGapfillPools()` in the adapter file runs
  every venue through these: one venue's failure is logged and the
  batch continues, the prior section is kept verbatim with its old
  `checkedAt`. (The 75% guard was removed 2026-12-09 — no percentage
  threshold may block publication.)
- **Tests prove it:** a fetch-throw in one venue does not stop the
  other venue; a failed fetch leaves the prior section untouched
  (old `checkedAt` kept); a 429 is retried and then succeeds (real
  `fetchNordicSource`, stub fetch).

## Deliberately NOT built — and why

| Source / venue | Why no parser |
|---|---|
| Sorø Svømmehal / Helsebad | Hours (Wed 18:00–20:00) rest on two aggregators + a 2021 club-site comment; the operator page states no time, and a direct helsebad.dk fetch failed. Not operator-confirmed. Also not in the catalogue. |
| Strandby Skole | Not public; dormant; closure decision pending 31 Mar 2027. Exclude as public venue. |
| Hjortebro Svømmehal, Haderslev | Club/school-only, no public drop-in. Do not confuse with Haderslev Svømmehal, Clausensvej 1 (built above). |
| KAI (`kai.kk.dk/vand`) | Hours page fetched 2026-12-08/09 contains NO "KAI holder åbnet hver dag kl. …" sentence and no Christmas section — `parseKaiPool` will throw on next refresh. Needs Lenovo raw-HTML capture first. |
| Aarhus next edition | Next window after 2027-01-03 is unpublished (no end date — do not invent one); the "Ændringer" list (Stadion closed 10 Jan 2027, short course 15–16 Jan 2027) is not verified against a published next-edition page. Pending. |
| Herlufmagle Friluftsbad | Outdoor seasonal; 2026 season over (30 May–30 Aug 2026), 2027 dates unpublished. |
| Aalestrup Friluftsbad | Outdoor seasonal; reopens ~1 June 2027 (approximate — no exact date). Also no catalogue id. |
| Sjørring Svømmehal | Contradictory: hours page lists only Mon 17:00–17:45 public, but a 22 Oct 2026 notice says free swimming restarted Thu week 43 with no day/time. Page may be stale; re-check the centre's Facebook/notice board first. Also no catalogue id. |
| Tropeland ved Sandersvig Camping | Closed until Easter 2027; exact opening date unpublished. In-season daily 08:00–21:00 is verified for when it reopens. |
| Gammelbro Camping Badeland | Closed for winter, reopens 20 Mar 2027. The current page is the closed-season shape (reception tables + a 2-row pool table); the open-season page shape is unknown, and peak-season guest-only dates are unpublished. Re-capture after 20 Mar 2027. In-season hours verified: morning/lane swim 07:00–09:00 (card) + general 09:00–18:00 daily. |
| Dueodde pool (Bornholm) | **CONFLICT found:** gap-fill §3.7 calls it open to non-guests, but the operator page itself says "POOLEN ER IKKE OFFENTLIG TILGÆNGELIG". No parser until the operator clarifies. Also no catalogue id. |
| Fladså Svømmehal, Mogenstrup | Operator publishes hours as an image, not text; aggregators conflict (saunologist/exa agree on one set, danskesvommehaller.dk shows different midday hours). Needs the operator's image/PDF read. |
| Sct. Jørgensbadet, Roskilde | Morning swim Mon–Fri 06:30–07:50, **school days only**, closed in all school holidays. "School days only" is not datable without a school-holiday calendar. Needs dated exceptions or a calendar. Also no catalogue id. |
| Slagelse Svømmehal | Page fetch returned HTTP 403 (not retried); AND the 25 m pool is closed weeks 48–53 2026 (23 Nov 2026–3 Jan 2027) with the practice pool closing weeks 1–4 2027. Re-check after 3 Jan 2027. Regular week verified in gap-fill §4.1 for the next pass. |
| Rønne Svømmehal, Bornholm | Hours (valid 19 Oct–31 Dec 2026 + Christmas hours) are in gap-fill §4.3, but the fetched front page contains no hours text (testimonials only) — subpage/JS shape unknown. Needs Lenovo raw-HTML / subpage capture. |
| Oure Skolernes Svømmehal | Monthly family swim (event-based, min. 20 participants), no fixed hours. List as limited-public; do not publish fixed hours. |
| Ollerup / Bernstorffsminde | School-only, no public drop-in. |
| Lyngby Svømmehal | Closes 14 Dec 2026–1 Sep 2027 (roof renovation); last public day 13 Dec. No adapter for a closing hall. |
| Helsingør Svømmearena | Still closed as of 8 Dec 2026, no reopening date. |
| Hvide Sande ("Haw på land") | Swim hall closed 16 Nov–26 Dec 2026; expansion opening ~27 Dec 2026. Re-check after 27 Dec. |
| Skansen, Aalborg | 50 m pool reopened 24 Sep 2025; no hours captured in this round. |

## Truth-checking catches (do not paper over these)

- **Strib Christmas closure is likely misattributed in gap-fill §3.3.**
  The "lukket fra d. 23. December til den 1. Januar" line sits under
  **Administration**, not the swim hall; bowling has its own dates
  (24, 25, 26, 31 Dec + 1 Jan). The Strib parser emits NO Christmas
  exceptions and throws if Christmas text ever appears inside a swim
  section. Needs operator confirmation before any closure is published
  for the swim hall.
- **Dueodde conflict** (see table above): operator page says the pool
  is NOT publicly accessible; gap-fill §3.7 says open to non-guests.
- **Alsik Christmas hours** are applied to the Spa Pool only — whether
  Nordisk Spa follows the same Christmas hours is unstated on the page.
- **Kurbad Limfjorden "Time slots"** (Fri 14:00–19:00 AND 17:00–22:00,
  etc.) are booking slots, not opening hours; the parser never reads
  that section.
- **Operator typos read as written, flagged in code:** Ørestad table
  says "Mondag"; Alsik Christmas list says "07-00 – 21.00". Both
  parsers match the typo exactly and throw if the site fixes it.
- **Seed-fact conflicts (not adapter decisions):** Erritsø temp 27.5 °C
  vs 26.5 °C on the operator's own site; Fredericia 25 m depth 2.1 m
  vs 1.8 m, diving pool 4.1 m vs 4.5 m; KCS 50 m lanes (8) / temp
  (28 °C) directory-only; Hasle ticket 70 kr vs 65 kr (Danish vs
  English operator page).

## Wiring notes (for the PR, not applied here)

- Do not wire until Lenovo raw-HTML validation passes per venue.
- Spa venues (Alsik, Kurbad Limfjorden) return spa-pool hours labelled
  as such — the wiring must confirm the section/kind mapping for spa
  hours before use; do not present spa bathing as lap swimming.
- Fredericia returns two groups (swim hall + Tropisk Badeland),
  Tangsø two groups (swim + Wellness 16+), KCS and Maribo a swim group
  plus an entry group (close−60 / close−45 respectively).
- Hasle Vandland and Borup Varmtvandsbassin have PROVISIONAL ids and
  no catalogue entry — add the venues to the catalogue first.
- `prepare-nordic-catalogue.mjs` still needs (proposed, not applied):
  retries, a coverage guard, and a failure count/summary — the helpers
  in `scripts/nordic-source-resilience.mjs` are written for that patch.
- **CI context (2026-12-08 23:04–23:05):** PR #3 Finland CI was failing
  (`npm test` exit 1); root cause was a case-sensitive exit-rule check
  in the Finnish adapter. Lesson applied here: weekday/interval matching
  is case-insensitive (`/iu`) wherever the live page's casing is not
  guaranteed; exact-match heading checks are deliberate and will throw
  (fail-closed) if the live casing differs — re-check on Lenovo.
