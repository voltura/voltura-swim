# Iceland adapters — voltura/voltura-swim

Research + code only. **No GitHub writes, no push, no merge, nothing wired
into `scripts/prepare-nordic-catalogue.mjs`.** Built 2026-12-08 against repo
base main `41bc0b69`. Iceland draft PR #6 (`iceland-data-quality-2026-12-09`)
is research-only; this directory is the code that PR does not contain.

## Adapters built (8 operator modules, 25 venues)

Edition window for every new adapter: **2026-12-08 → 2027-01-31**,
timezone Atlantic/Reykjavik. Re-review before 2027-01-31. The 13 existing
live adapters (Reykjavík 8, Kópavogur 2, Hafnarfjörður 3) expire
2027-01-06 and are NOT touched here.

| Adapter | Source URL | Venues | Validation status |
|---|---|---|---|
| `scripts/fjardabyggd-pool-hours.mjs` | https://fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar | Stefánslaug Norðfirði, Eskifjörður, Fáskrúðsfjörður, Stöðvarfjörður, Breiðdalur (5) | Fresh crawl 2026-12-08. Christmas unpublished → all 6 dates unconfirmed. |
| `scripts/mulathing-pool-hours.mjs` | https://mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod | Djúpivogur, Egilsstaðir pool, Sundhöll Seyðisfjarðar (3) | Fresh crawl 2026-12-08 (page updated 08 Sep 2026). Egilsstaðir gym (Héraðsþrek) hours asserted exactly, NOT emitted (no "gym" kind in the swim schema). Christmas unpublished → unconfirmed. |
| `scripts/skagafjordur-pool-hours.mjs` | https://skagafjordur.is/moya/page/opnunartimar | Sauðárkrókur, Hofsós, Varmahlíð, Sólgarðar (4) | Fresh crawl 2026-12-08. Hofsós winter starts 28 Sep (page's own date). Christmas unpublished → unconfirmed. |
| `scripts/seltjarnarnes-pool-hours.mjs` | https://seltjarnarnes.is/is/ibuar/ithrottir-og-tomstundir/sundlaug | Seltjarnarneslaug (1) | Fresh crawl 2026-12-08. Full 12-row holiday table asserted exactly. 23 Dec (Þorláksmessa) not in the table → unconfirmed; 24 Dec 09:00–12:30, 25/26 Dec closed, 31 Dec 09:00–12:30, 1 Jan closed. |
| `scripts/gardabaer-pool-hours.mjs` | Pool pages + hub https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae | Ásgarðslaug, Álftaneslaug (2) | Search snippets + fresh hub crawl 2026-12-08. Two fetches required (pool page + hub notice). See Conflicts: 24/31 Dec unconfirmed. |
| `scripts/arborg-pool-hours.mjs` | https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss and https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/ | Sundhöll Selfoss, Sundlaug Stokkseyrar (2) | Search snippets 2026-12-08. Selfoss emits swim + entry timetables (entry closes 15 min before published close). "Opið til HH:MM" holidays → unconfirmed (no start time). |
| `scripts/akureyri-pool-hours.mjs` | https://akureyri.is/ithrottir/sundlaugar/<slug> | Sundlaug Akureyrar, Glerárlaug, Hrísey, Grímsey (4) | Main pool + Glerárlaug: text fetches were STALE (Apr 2025 crawls); values are the Dec 2026 research values (pages updated 24 Nov / 28 Sep 2026). Hrísey/Grímsey pages returned HTTP 403 on re-fetch — do not repeat; their label forms are inferred from sibling pages. |
| `scripts/isafjardarbaer-pool-hours.mjs` | https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar | Flateyri, Suðureyri, Sundhöll Ísafjarðar, Þingeyri (4) | Fresh crawl 2026-12-08 22:01 UTC. Full Christmas blocks parsed per pool (11/12/12/14 rows), weekday of every row verified against the real date. |

Plus `scripts/iceland-closures.mjs` — reviewed closure records (NOT
parsers) for **Bjórböðin** (temporarily closed after the Dec 2025 sale;
hours on bjorbodin.is are stale pre-sale content) and **Reykholtslaug**
(pool+gym closed for renovation, sports hall open). No reopening date for
either. `scripts/iceland-pool-hours-shared.mjs` — shared strict helpers
(interval, weekday labels, season-label guard, edition guard, Christmas
dates). `scripts/nordic-source-resilience.mjs` — see Resilience below.

**Validation status for all adapters:** selectors and label text come from
rendered page text captured 2026-12-08. Heading levels and exact table
markup are NOT verified. **Validate against raw HTML on the Lenovo
publisher before any wiring.** Every module throws on incomplete,
contradictory or missing-day data rather than publishing a guess.
Unpublished Christmas dates are emitted as `{ unconfirmed: true }` —
never as regular hours, never as closed.

## How the parsers work

- Strict, fail-closed, same pattern as the existing
  `scripts/finnish-icelandic-pool-hours.mjs`: `interval()` accepts
  `HH:MM`, integer hours (`7-8`), `til`, en/em dashes; `splitIntervals()`
  for `og`-joined ranges; `icelandInterval()` for `Lokað` (any case).
- Summer blocks are asserted parseable only (a garbled summer block means
  the page changed shape) — summer is outside the edition window, so
  summer times are never published.
- Two assertion styles: most parsers emit what they parse (with
  structural guards). Glerárlaug, Hrísey, Grímsey and Stokkseyri assert
  the exact expected week — Glerárlaug/Hrísey/Grímsey because their pages
  could not be re-fetched (stale crawl / 403), Stokkseyri because its
  page lists open days only (Fri/Sun closed by omission).
- Every module exports `*VenuesForRefresh()` descriptors
  (`{ slug, url, parse, extraUrl? }`) consumed by the resilience runner.
  Garðabær needs two fetches (pool page + hub notice) via `extraUrl`.
- Catalogue IDs are NOT in these modules — they live in
  `public/pilots/is/catalog.v1.json` and must be mapped at wiring time.
  Keys are operator pool slugs, never invented catalogue IDs.

## Deliberately NOT built

| Source / venue | Why no parser |
|---|---|
| Spas and lagoons with booking engines (GeoSea, Earth Lagoon, Vök, Forest Lagoon, etc.) | No public timetable to parse — manual/seasonal seed entries, not adapters. |
| Bjórböðin | Closed (see closures module). Do not publish hours until the operator publishes new ones after reopening. |
| Fjallabyggð (Ólafsfjörður, Siglufjörður) | Hours only in a PDF, 2025–26 edition, no 2026–27 PDF found; Siglufjörður columns jumbled in the PDF. |
| Laugarvatn | Winter hours in a PDF, no HTML parser possible. |
| Vík í Mýrdal | Facts confirmed, hours still unconfirmed. |
| Guðlaug (Akranes) | Price confirmed, hours officially unpublished. |
| Hvolsvöllur | Official site still blocked. |
| Borgarbyggð, Vesturbyggð, Reykjanesbær, Vogar, Suðurnesjabær/Sandgerði, Mosfellsbær, Skeiða- og Gnúpverjahreppur, Ölfus, Rangárþing ytra, small-municipality singles | No verified HTML timetable found in this round — needs a second research pass (or Lenovo raw-HTML capture) before a parser can be written. Sandgerði also has an open `ig.is` domain question; Mosfellsbær has a desk-ambiguity (which desk publishes the hours). |

## Conflicts log (unresolved — flagged, not papered over)

- **Garðabær 24/31 Dec:** hub notice says both pools 06:30–11:30;
  per-pool tables say Ásgarð 08:00–11:30 / Álftanes 09:00–11:30.
  Adapter emits those two dates as unconfirmed; agreed dates
  (23 Dec 06:30–22:00, 25/26 Dec closed, 27–30 Dec regular, 1 Jan closed)
  are emitted. Any other disagreement throws.
- **Árborg Selfoss Mon–Thu close:** pool page 22:00 vs overview page
  21:00. Parser trusts the dated per-pool page.
- **Árborg Stokkseyri:** overview page + leisure-centre subsite say
  Tue/Thu 16:30–19:30, Sat–Sun 11:00–15:00; the dated per-pool page
  (16 Aug 2026–31 May 2027) says Mon–Thu 16:30–20:00, Sat 11:00–15:00.
  Parser trusts the per-pool page and throws on the overview variant.
- **Glerárlaug Sunday:** Apr 2025 crawl says 09:00–12:00; Dec 2026
  research says 09:00–14:30. Parser requires 14:30 and throws on 12:00.
- **Ísafjörður Christmas:** the synthesis said Christmas 2026 was
  unpublished — it is published (fresh crawl 2026-12-08). The synthesis
  claim is superseded; the adapter parses the full blocks.
- **Akureyri stale crawls:** main-pool and Glerárlaug text fetches
  returned Apr 2025 crawls (prices 2025, Easter 2025 tables). Winter
  window 29 Aug–30 May (research) vs 24 Aug–31 May (crawl) — both
  variants are accepted as season labels.
- **Hrísey / Grímsey 403s:** both pages returned HTTP 403 on re-fetch
  in this session. Do not repeat the fetch. Their label forms are
  inferred from the sibling akureyri.is pages (same table shape).
  Grímsey open status: pool closed 24 Oct 2025 for maintenance,
  reopening "expected Nov 2025" — phone-verify (461 3155) before relying
  on winter 2026/27 hours.
- **Akureyri Christmas table layout:** reconstructed from the Easter-table
  format (name | date | time) — flag for Lenovo confirmation. The parser
  only reads rows under a "Jól 2026" group heading, so a stale "Jól 2025"
  group on the same page cannot be read as 2026.
- **Garðabær stale Sunday table:** the embedded "Almennir opnunartímar"
  table still says Sunday 22:00 (expired summer extension). The parser
  publishes the summary (18:00) and accepts the table's Sunday cell only
  as 18:00 (fixed) or the known-stale 22:00.

## Resilience

Verified against Sweden (repo voltura/voltura-swim, main, 2026-12-08;
see `../resilience-sweden-verified.md` for file/line refs).

- **The 3-hour rule is correct and app-side** (`src/availability.ts:6`,
  `staleMs = 3*60*60*1000`; `fresh()` = checked within 3h, 5-min
  clock-skew allowance). Last-good hours stay in the catalogue but stop
  counting as fresh after 3h. No adapter code change was needed for that
  — adapters stamp `checkedAt` on the success path only, never on
  failure, so `fresh()` keeps working.
- **`scripts/nordic-source-resilience.mjs`** (shared helper, used by the
  adapters via their `*VenuesForRefresh()` descriptors):
  - `tryNordicSource(name, run, report, failures)` — per-venue try/catch;
    logs `venue · source URL · error · ISO time`; records the failure;
    returns `undefined` on failure. A parser throw fails ONLY that venue.
  - `fetchNordicSource(url, { fetchImpl, sleepImpl, timeoutMs, retries, maxDelayMs })`
    — Sweden's rules: 16s timeout per attempt (the brief's 15000 was
    superseded by the verified 16s), up to 3 attempts, retry on
    408/429/500/502/503/504 + transient network errors, backoff honouring
    `Retry-After` capped at 15s.
  - `assertNordicCoverage(refreshed, failed, baseline)` — the 75% guard:
    if any source failed AND freshly-checked venues are < 75% of the
    previous best baseline, refuse to publish (throw — the caller must
    not write the snapshot; the last deployed catalogue remains live).
  - `refreshNordicVenues(venues, { download, prior, report, now, baseline, enforceCoverage })`
    — batch runner: one venue's fetch/parse failure never stops the
    batch; a failed fetch keeps the prior section VERBATIM (last-good
    hours + old `checkedAt`); a venue with no prior data stays absent —
    never fabricate an empty section. `checkedAt` is stamped on the
    success path only.
- **`scripts/prepare-nordic-catalogue.mjs` was NOT edited.** It already
  has per-venue try/catch + last-good retention, but it has NO retries,
  NO coverage guard and NO failure count/summary, and its shared-page
  downloads (Reykjavík shared page, Bergen page) are a single point of
  failure for all venues sharing them. The wiring step should adopt
  `nordic-source-resilience.mjs` there instead of editing it in this round.
- Tests in `tests/nordic-source-resilience.test.mjs` cover the three
  required cases: a fetch throw in one venue does not stop the others;
  a failed fetch leaves the prior section untouched (old `checkedAt`
  kept); 429 then success on retry. Plus 404 no-retry, 503 give-up after
  3 attempts, and the coverage guard (pass and throw).

## Tests

`node --check` passes on every file. `node --test tests/*.test.mjs`:
**64 tests, 64 pass, 0 fail** (local logic only — full lint and the full
repo test suite still need the Lenovo).

The tests caught real bugs during this build, all fixed here (not in the
fixtures): dative plural weekday forms (`Lokað á sunnudögum`); group
labels (`Virka daga`, `Helgar`, `Helgar og rauðir dagar`) in
`parseDayValuePairs`; `Lýðveldisdagurinn` missing from the known-holiday
list; an Akureyri group-year capture-index bug (`group[1]` vs `group[2]`);
Stokkseyri's open-days-only winter format (Fri/Sun closed by omission);
Akureyri Christmas comparison by interval, not by dash style; a leading
space breaking the Ísafjörður "Opið alla daga" summer check.

## Wiring notes (for the PR / Lenovo step)

1. Validate every adapter's selectors against raw HTML on the Lenovo
   publisher first — rendered-text-derived selectors are placeholders
   until then.
2. Map operator slugs to catalogue IDs from
   `public/pilots/is/catalog.v1.json` (do not invent IDs).
3. Wire the `*VenuesForRefresh()` descriptors into the refresh loop via
   `refreshNordicVenues()` (or adopt the helper in
   `prepare-nordic-catalogue.mjs`); do not wire parsers directly.
4. Garðabær needs the hub notice fetch (`extraUrl`) alongside each pool
   page; Ísafjörður, Fjarðabyggð, Múlaþing and Skagafjörður share one
   download across their pools.
5. Re-review before 2027-01-31 (edition expiry). The 13 existing live
   adapters expire 2027-01-06 — a separate review.
6. Do not merge — this is research + code for PR #6, awaiting Joakim's
   review and Lenovo validation.
