# Denmark — synthesis (all 266 catalogue venues, checked 2026-12-08)

**Research + draft adapters only. No catalogue seed file is changed in this PR.
No merge. Draft PR for Joakim to review.**

## Baseline (recomputed from `public/pilots/dk/catalog.v1.json`, generated 2026-12-08)

- 266 venues, 95 municipalities; 12 municipalities complete / 86 in review.
- **22 venues have current swim hours** (`kind:"swim"`, valid window covering
  2026-12-08, at least one non-empty weekday slot). This matches the audit
  recount (22/266); the docs' "24" was the older figure. 23 venues have any
  current hours kind; only 44 have any hours at all.
- 248 pools listed across the catalogue; **90 facilities list no pools at all**.
- **7 sections have a contact** — contacts are effectively absent in Denmark.
  Photos: 263/266.
- Amenities are almost entirely unknown: sauna known at 41 sections, hot tub
  at 7, gym at 5, classes at 2; the rest are null.
- Live adapters: 18 venues — Copenhagen 9, KAI, Odense 4, Aarhus 4.
  Aarhus expires **2027-01-03** (most time-critical item in this PR).
- Sources: official municipal/operator pages only; web search widened per
  facility, not limited to catalogue source URLs. Aggregators only as leads,
  flagged where a fact rests on them alone. Unknown = unknown/null, never guessed.

## Coverage — cross-check against the catalogue (done in assembly)

Mechanical name match of all 266 catalogue venues against the 7 regional
files: **245 matched, 21 unmatched by exact name, of which 12 are name
variants** (e.g. `dk-slotsoebadet` researched as "Slotssøbadet",
`dk-skaerbaekcentret-svoemmehal` as "Skærbæk Svømmehal",
`dk-grindsted-svoemmehal` as "MAGION Svømmehal" — a name change to flag,
`dk-sportium-svoemmehal` as "Varde Svømmehal (Sportium)",
`dk-lalandia-billund` / `dk-roedby-svoemmehal` / `dk-rox` / `dk-sommerland-sjaelland`
covered under their operator names).

**9 catalogue venues were not covered by any worker — gaps for a follow-up pass:**
`dk-alsik` (Alsik Spa, Sønderborg), `dk-durup-svoemmehal` (Durup, Skive),
`dk-erritsoe-idraetscenter` (Erritsø, Fredericia),
`dk-fredericia-idraetscenter` (Fredericia),
`dk-herlufmagle-friluftsbad` (Herlufmagle, Næstved),
`dk-kurbad-limfjorden` (Kurbad Limfjorden, Struer),
`dk-skive-badeland` (KCS Badeland, Skive),
`dk-tangsoe-idraetscenter-svoemmehal` (Tangsø, Lemvig),
`dk-tropeland-ved-sandersvig-camping` (Tropeland, Haderslev).

**Bornholm dedupe:** the catalogue has 4 Bornholm venues
(`dk-roenne-svoemmehal`, `dk-gudhjem-svoemmehal`, `dk-griffen`,
`dk-braendesgaardshaven`). Both worker 2 (Zealand/Bornholm) and worker 7
(Capital) covered the same 4 — they are listed once in this PR, not double-counted.

**Regional coverage:** South & West Jutland 30 public indoor halls + 10
outdoor/seasonal + 1 closed; Zealand/Lolland-Falster/Bornholm per worker 2;
Funen 24 in scope + Strib; North Jutland 38 catalogue venues;
Aarhus & East/Central Jutland 55/55; Capital Region 70 catalogue venues.

## Headlines (checked 2026-12-08)

- **Helsingør Svømmearena STILL CLOSED as of 8 Dec 2026** — the expected
  end-of-week-46 reopening did not happen; on 3 Dec the municipality withdrew
  as host of the Danish Short Course Championships 17–20 Dec. No reopening date.
- **Ørestad Svømmehal opens to the public 14 Dec 2026** (kk.dk memo 17 Nov):
  25 m×10 lanes, 26.6 °C; teaching pool 28.5 °C; paddling pool 28.5 °C;
  hot-water pool 33.9 °C (separate ticket).
- **Lyngby Svømmehal closes 14 Dec 2026–1 Sep 2027** (roof renovation);
  replacement is municipal subscription swimming + aqua gym in Trongårdens
  Svømmehal from 1 Dec 2026.
- **Kildeskovshallen 50 m pool closed 1 Jul 2026–end Dec 2027** (renovation).
  **Hørsholm Svømmehal reopened 20 Nov 2025** after a 19-month renovation
  (50 m/25 m, 27 °C per club site).
- Other closures: Bov Svømmehal (renovation, no reopening date); Sportspark
  Blåvandshuk badeland closed until May 2027 (swim hall open); Jyllinge
  closed to summer 2027; Herlufsholm closed as a public pool; Hasmark
  Badeland winter-closed 8 Nov 2026–18 Mar 2027; Sankt Annæ school pool
  closed until Sept 2027 (school/club-only anyway).
- **North Jutland: all 38 venues have
  `amenities: {sauna: null, hotTub: null, gym: null, classes: null}`** — no
  expanded fields exist in the catalogue at all for that region; most lap
  pools are sourced only to the Swim Denmark directory, checked 2026-12-07.
  The expanded fields in the 7 regional files are almost entirely new data.
- 50 m pools confirmed include Aarhus Svømmestadion, Water & Wellness
  Randers (50 m/8/27 °C), Aqua Forum Horsens (50 m/8/26.4 °C), Brønderslev
  (50 m/7/27 °C), Svømmecenter Vesthimmerland Aars (50 m/6/28 °C), Vandhuset
  Hjørring (50 m/8/27 °C), Skansen (50 m/8, temp unknown), Roskilde Badet
  (50 m/8/27 °C), Næstved (50 m/8/26.5 °C), Holbæk Sportsby (50 m/10/26 °C),
  and in the Capital: Bellahøj, Vestamager, Ishøj, East Kilbride,
  Hjortespringbadet, Gladsaxe, Farum, Hillerød, Hørsholm, Taastrup (50 m×10).

## Catalogue corrections to apply at seed time

1. **Vandhuset Hjørring** (`dk-vandhuset-hjoerring`) — catalogue lists NO
   pools; official site shows a 50 m/8-lane competition pool (divisible into
   two 25 m pools), 27 °C.
2. **Aars Svømmehal og Friluftsbad** (`dk-aars-svoemmehal`) — obsolete;
   replace with **Svømmecenter Vesthimmerland, Løgstørvej 65, 9600 Aars**
   (opened Aug 2024, 50 m/6/28 °C). Old address Himmerlandsgade 25 is the
   demolished hall. Friluftsbad status unknown.
3. **Sindal Svømmehal `divingTower: true`** — wrong; 1 m/3 m boards only.
4. **Sydthy Svømmebad `divingTower: true`** — not supported; 1 m/3 m boards only.
5. **Løgstør Svømmehal** does not appear on the Vesthimmerland municipal
   list — likely closed/replaced by the Aars centre; verify before treating
   as a gap.
6. Address conflicts to resolve: Ørestad Svømmehal (Hannemanns Allé 30A vs
   Ørestads Blvd. 40 vs Hannemanns Allé 40); Frederikssund Svømmehal
   (Kornvænget 2c vs Bonderupvej 2); Birkerød Svømmehal (Bistrupvej 7 vs 9);
   Ni'mat Spa; Strandpark Wellness (Amager Strandvej 401 vs 397B);
   Kurhotel Skodsborg (Strandvej 139 vs 131).
7. **Grindsted Svømmehal** (`dk-grindsted-svoemmehal`) is researched as
   **MAGION Svømmehal** — confirm the catalogue name change, do not create
   a duplicate venue.

## Venues missing from the catalogue (add after verification)

- North Jutland: **Sjørring Svømmehal** (Thisted — no detail page found,
  429-limited); **Aalestrup Friluftsbad**, Skolevænget 17B, 9620 Aalestrup
  (on the Vesthimmerland municipal pools page; no detail page found,
  429-limited).
- Capital Region: **Frihedens Idrætscenter** (Hvidovrevej 446, 25 m×8);
  **Pilehaveskolens Svømmehal** (Vallensbæk, 25 m×6, public Sat/Sun
  10:00–14:00, directory-sourced only; closure/conversion planned in budget
  2026–2029); **Trongårdens Svømmehal** (Lyngby, 25 m×5, subscription
  swimming from 1 Dec 2026); **Baunehøj Varmtvandsbassin** (Lyngby, 5×10 m
  therapy pool, 36 °C, class-based only).
- **Gammelbro Camping Badeland** (`dk-gammelbro-camping-badeland`) IS in the
  catalogue but was not covered by any worker — research it in the follow-up pass.

## School-pool triage (28 candidates)

- **1 public:** **Sorø Svømmehal / Helsebad** — limited weekly public
  opening, weekday/time unconfirmed (aggregators say Wed 18–20, unverified,
  do not publish as fact).
- **26 school/club-only, 0 permanently closed.**
- **2 unclear:** Strandby Skole (429) and Hjortebro (no official access evidence).
- Nearest miss: Oure (family-swim event 4 Oct 2026, next event 6 Dec deleted,
  no upcoming session confirmed).
- **Excluded — do NOT re-add without new evidence:** Gammel Lindholm Skole,
  Sofiendal, Damsøbadet, Korsvejens Svømmehal, Svømmehal Syd, Herlevbadet
  (no public hours), Blaagaard (renovation 2026–27), Lemvig Feriecenter
  (guest-only), Vollsmose, former Bogense hall (closed).
- **No public pool found:** Fanø, Christiansfeld, Harboøre, Holsted,
  Gråsten/Augustenborg, Kibæk/Aulum/Sunds, Lejre, Fredensborg.

## Live adapters — re-review

- **Aarhus — VERIFIED, still matches** (all 4 halls, incl. Christmas hours).
  Next edition must start **2027-01-04**; no end date is published — do not
  invent one. Stadion closed 10 Jan 2027 (Midt Øst Cup), short course
  15–16 Jan 2027. Next parser must parse the "Ændringer" list as dated
  exceptions. **Expires 3 Jan 2027 — the most time-critical item in this PR.**
- **KAI — AT RISK, needs raw-HTML check on Lenovo.** Status page matches
  exactly, but the hours page fetched text contains no "KAI holder åbnet hver
  dag kl. …" sentence and no Christmas section — if raw HTML matches,
  `parseKaiPool` throws on next refresh. Harbour pools expected primo 2027.
  KAI Vandkulturhuset Papirøen opened 5 Dec 2026 (motion pool 25×14.4 m/
  27 °C, learning pool 23×6.5 m/29 °C, cascade 32 °C, outdoor Dalbassin,
  Onsen 36 °C, therapy 36 °C, fire pool 42 °C, ice pool 15 °C, harbour swim
  zone 50×12 m free).
- **Copenhagen (SvømKBH) — not directly verified on an individual pool page.**
  Overview table shape still matches; Bellahøj fetch failed with 429.
  Worker 7 now supplies per-hall pool data for all SvømKBH halls to
  cross-check the adapter.
- **Odense — structure unconfirmed, data present.** Bolbro page now shows
  week sections, no visible Bootstrap carousel; parser requires
  `#openinghour #week-carousel`. Verify raw HTML on Lenovo before next
  refresh; if carousel is gone, rewrite to week-section format. Worker 3
  verified the Odense adapter live 2026-12-08 (Bolbro 06:30–19:30,
  Klosterbakken 06:30–20:00, Højme closed Tuesdays, Universitetet
  06:00–08:00, closed 21 Dec–3 Jan; Klosterbakken Sat/Sun "Lukket" week 1–8 flag).

## Draft adapter notes (in this PR, not wired — see `scripts/danish-municipal-pool-hours.mjs`)

- Follow the existing Danish pattern (`scripts/copenhagen-pool.mjs`,
  `scripts/odense-pool.mjs`, `scripts/nordic-public-hours.mjs`
  `parseAarhusPool`): strict parsing, fail-closed, dated edition windows.
- **Sønderborg Humlehøj** (`dk-humlehoej-svoemmehal`): Tue 06–07:45 +
  14–20, Wed 14–16:30, Thu 06–07:45 + 14–21:30, Fri 06–07:45 + 11–16,
  Sat 08:30–16:30, Sun 09–13; closed 24 Dec–1 Jan, normal from 2 Jan 2027.
  Monday is not listed on the operator page — parser treats Monday as closed
  and throws if a Monday line appears.
- **Esbjerg Svømmestadion Danmark** (`dk-svoemmestadion-danmark`):
  Mon–Thu 06–21, Fri 06–18, Sat/Sun/holidays 09–18.
- **Hjørring Vandhuset** (`dk-vandhuset-hjoerring`): full hours + prices on
  the operator page, incl. Thu 20–22 adult evening (16+). The full weekday
  timetable was NOT captured in the research (only morning swim Mon–Thu
  06–08, Fri 06–10, Sat 07–09 is recorded) — the draft parser parses generic
  Danish weekday lines and throws if any day is missing; verify the full
  timetable on Lenovo before wiring.
- **Viborg Svømmehal** (`dk-viborg-svoemmehal`): Mon 10–20, Tue–Thu 06–21,
  Fri 10–18, Sat/Sun/holidays 09–17; closed 24, 25, 31 Dec + 1 Jan.
- **Aarhus next edition** (change to `scripts/nordic-public-hours.mjs`,
  NOT in this PR — draft only, in the Lenovo guide §5): startDate
  `2027-01-04`, no end date until the site publishes one; replace the
  hardcoded Christmas parser with a generic "Ændringer"-list parser
  producing dated exceptions; keep the 45-min/20-min ticket rule and the
  Spanien Tue/Thu-18:00 adult-evening check; re-verify Spanien +
  Gellerupbadet live first.
- **KAI** (`scripts/copenhagen-pool.mjs`): do not loosen the regex until raw
  HTML is checked. If the opening sentence is gone, replace the main-p
  regex with the page's actual current element and add a harbour-pool
  exception path for the primo-2027 opening; keep Driftsinfo + the two
  notices unchanged.
- **Odense** (`scripts/odense-pool.mjs`): if raw HTML confirms the carousel
  is gone, rewrite to iterate "Uge: N" sections (parse `mandag (DD/MM)
  HH:MM–HH:MM` / `Lukket` lines, derive each week's Monday from the dates
  in the lines), keep the 3-week output shape and Lukket → `[]` mapping;
  keep the Odense URL regex in `scripts/prepare-nordic-catalogue.mjs` unchanged.
- **Wiring** (follow-up, not in this PR): in
  `scripts/prepare-nordic-catalogue.mjs`, import the URL helpers and parsers
  from `./danish-municipal-pool-hours.mjs` alongside the existing
  Copenhagen/Odense imports, add market-gated detection
  (`snapshot.market === "dk" && sonderborgPoolUrl(facility.id)`, etc.),
  extend the `if (!shared && …) continue;` guard, extend URL selection, and
  add a dispatch branch inside the existing `try { … } catch` — a failed
  parse logs a warning and keeps the previous hours and
  `sources.hours.checkedAt`.
- **Do not wire any new adapter until selectors are verified against live
  HTML on the Lenovo publisher** (rendered-text-derived selectors are
  placeholders). Proposed edition window for new adapters:
  **2026-12-08 → 2027-01-31**. Re-review before 2027-01-31.

## Open questions / unconfirmed items (consolidated)

1. The 9 uncovered catalogue venues (§ Coverage) — research in a follow-up pass.
2. Sjørring / Aalestrup detail; Gammelbro Camping research; Sorø weekday/time;
   Strandby / Hjortebro access; Oure re-check.
3. Lane-count conflicts: Slotssøbadet per-pool lanes, Holstebro 25 m pool
   4 vs 5 lanes, Struer 5 vs 6 lanes.
4. Address conflicts (§ Catalogue corrections, item 6) and temp conflicts:
   Holbæk Sportsby 50 m 26 °C (operator) vs 27 °C (federation); DGI Aabybro
   25.8 °C (official) vs ~27 °C (tourist site); Sæby slide 50 m vs 60 m;
   Næstved/Holbæk/Køge per-pool temps where secondary sources differ.
5. Hvide Sande "Haw på land" expansion (fill expected ~New Year 2026/27 —
   re-check before this PR is finalised); Skansen 50 m status after the 2025
   fire/renovation; Hørsholm 50 m/25 m temps are club-site only.
6. 429-limited follow-ups (fresh web search, not Lenovo): Strandby Skole,
   Sjørring, Aalestrup, Strib, Gymnastikhøjskolen i Ollerup, Oure,
   Bernstorffsminde, Hasle/Dueodde (Bornholm), Nørregårdshallen, Hillerød
   operator page, Gammelbro Camping.
7. Schema gaps (from the Finland work, still apply): validator missing
   `lanes`/`length`/`reservationOnly`; accessibility detail has no validated
   field (use `section.visit.notes[]` for now); `pools[].length` is
   model-only, validated field is `swimLength`; `section.environment` is
   section-level, required; `memberSwimming` is literal `true` only.
   Pool facts/contacts/amenities go via the reviewed seed path
   (`applyReviewedSections` in `scripts/prepare-nordic-catalogue.mjs`),
   which merges hours/pools/amenities/photos from the reviewed seed when
   newer — it does **not** merge contact/booking/memberSwimming/
   reservationOnly/admission/schedules/closure/spa/environment. Contact
   only on reseed. No precedence rule has been decided — flag at seed time.

## What still needs Lenovo validation

1. Raw HTML checks before any refresh runs: KAI hours page; Odense Bolbro
   page (carousel vs week sections); Copenhagen overview table shape
   (Bellahøj 429'd).
2. Aarhus next edition from 2027-01-04 (no published end date — do not
   invent one); parser must handle "Ændringer" as dated exceptions.
3. Draft adapters (Sønderborg, Esbjerg, Hjørring, Viborg) — HTML selectors
   unverified on Lenovo; validate before wiring in.
4. Re-check before the PR is finalised / before refresh: Helsingør
   reopening; Hvide Sande expansion; Ørestad opening 14 Dec 2026; Lyngby
   closure 14 Dec 2026; Skansen 50 m status after 2025 fire/renovation.
5. Run the refresh scripts on the Lenovo publisher, verify publication, and
   check the live iOS web application — Joakim validates scripts himself
   on the Lenovo.

## Files in this PR

- This synthesis (`docs/denmark-research-2026-12-09.md`).
- Regional research: `docs/denmark-south-west-jutland-2026-12-09.md`,
  `docs/denmark-zealand-bornholm-2026-12-09.md`,
  `docs/denmark-funnen-2026-12-09.md`,
  `docs/denmark-school-pool-triage-adapters-2026-12-09.md`,
  `docs/denmark-north-jutland-2026-12-09.md`,
  `docs/denmark-aarhus-east-central-jutland-2026-12-09.md`,
  `docs/denmark-capital-region-2026-12-09.md`.
- `docs/lenovo-denmark-deployment.md` — Lenovo SSH deployment guide.
- `scripts/danish-municipal-pool-hours.mjs` — DRAFT adapters (not wired).
- `tests/danish-municipal-pool-hours.test.mjs` — fixture tests for the draft parsers.
