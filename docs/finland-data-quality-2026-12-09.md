# Finland data quality — 2026-12-09 (checkpoint 1)

> Research + draft only. No catalogue seed file is changed in this PR.
> All facts below were checked 2026-12-08/09 against official sources.
> Unknown is marked unknown/null — nothing was guessed.
>
> Source rule (Joakim, 2026-12-08): not limited to the catalogue's source
> URLs. Widen per facility to official municipal/operator pages, LIPAS /
> national registry, and operator booking pages, in that order. Aggregator
> sites (places2swim, suomenurheilu.fi, findmysauna, VisitFinland, etc.)
> are NOT a source of fact — only leads to the official page, labelled
> low-confidence/secondary if mentioned at all. Record every source URL
> per fact, with checked date. If a catalogue URL is dead/changed/
> incomplete, find the current official replacement and note the change.

## 1. Where Finland stands

Finland: 366 venues, 176 municipalities in review, 7 complete, 47/366
with current swim hours (docs, not recomputed — the pilot snapshot
`public/pilots/fi/catalog.v1.json` is 1,616,360 bytes and exceeds the
GitHub file-display limit). Only 12 live-adapter venues: Espoo 4,
Vantaa 5, Oulu 3. Sweden, by contrast, is fully dynamic per venue.

This checkpoint covers, in full detail, Batch 1, Batch 2, the LIPAS
triage, and Batch A–E. Batches F–J, K–M, N–R, S–T and U–Ö were in
progress in parallel at the time this PR was opened; their files are in
`~/workspace/voltura-swim-work/finland/` (not in the repo) and will be
added in follow-up PRs, per city batch, with exact done/not-done counts.
Do not treat this document as "all 366 venues done" — see §6.

## 2. Batch 1 — Lahti (4), Kuopio (2), Pori (2): all verified live

All 8 verified live 2026-12-08. Catalogue hours (checked 2026-12-07)
match the live pages, except Kivimaa 26.12 (see open questions).

| Pool | Hours (summary) | Pools | Contact |
|---|---|---|---|
| Lahden uimahalli, Lahti | Entry Mon 13.30–20, Tue 6–20, Wed 13–20, Thu–Fri 6–20, Sat–Sun 11–17; swim +30 min. 24–25.12, 1.1, 6.1, 9.1 closed | Indoor. 25 m main, lanes unknown; children's max 82 cm; therapy; hot tub. Main 27 °C, children's 28 °C, therapy 28 °C, hot tub 32 °C | Kassa +358 44 482 6243; valvojat +358 44 416 3883; no per-hall email |
| Kivimaan uimahalli, Lahti | Entry Mon–Wed 6–20, Thu–Fri 13–20, Sat–Sun 8–14; swim +30 min. 24–25.12, 1.1, 6.1 closed | Indoor. 25 m, 6 lanes; children's max 80 cm; cold pool. Main 27 °C (page) vs 28 °C LIPAS; children's 28 °C; cold 9 °C | Kassa +358 44 482 6245; valvojat +358 44 416 2861 |
| Nastolan uimahalli, Lahti | Entry Mon 6–20, Tue 13–20, Wed 6–20, Thu 13–20, Fri 6–20, Sat 8–14, Sun 12–18; swim +30 min. 24–26.12 closed | Indoor. 25 m, 6 lanes; children's max 100 cm; cold pool. Main 27 °C, children's 28 °C, cold 9 °C | Kassa +358 44 790 9404; valvojat +358 40 179 6366 |
| Saksalan uimahalli, Lahti | Entry Mon 13–20, Tue–Thu 6–20, Fri 13–20, Sat–Sun 12–18; swim +30 min. 24–26.12 closed | Indoor. 25 m, 5 lanes; children's max 80 cm. Main 27 °C, children's 30 °C | Kassa +358 44 416 2859; valvojat +358 44 416 2858 |
| Kuntolaakson uimahalli, Kuopio | Hall Mon–Fri 6–21, Sat–Sun 9–19. 24–25.12 closed, 1.1 closed | Indoor. 50 m, 10 lanes, 27–28 °C; diving; teaching/youth 29 °C; multi/tenava 32 °C; hot tub 35 °C; cold 6–7 °C. No separate 25 m pool on the fetched page — needs verification | 044 718 2522; uimahalli@kuopio.fi |
| Lippumäen uimahalli, Kuopio | Hall Mon/Wed/Fri 8–22, Tue/Thu 6–22, Sat–Sun 8–21. 24–25.12 closed, 1.1 closed. **Closed renovation week 3/2027, reopen by 1 July 2027** | Indoor. 25 m (pool-profile image only), 5 lanes; children's; wading; hot tub; therapy. Big 27 °C; children's/tenava/hot tub 30 °C | 017 182 591; lippumaki@kuopio.fi |
| Porin keskustan uimahalli, Pori | Hall 18.8.2026–3.6.2027: Mon–Wed 6–20.30, Thu 10–22, Fri 6–20.30, Sat 6–18, Sun 10–17. Swim max 2 h, ends 30 min before close | Indoor. 50 m, 8 lanes, 26 °C; diving; youth/teaching/tenava 30 °C; hot tub 34 °C; multi 32 °C; cold 4 °C | 044 701 2734; keskusta.uimahalli@pori.fi |
| Meri-Porin uimahalli, Pori | Hall 1.9.2026–29.4.2027: Mon closed, Tue 6–20, Wed 10–20, Thu 6–20, Fri 8–20, Sat 13–18, Sun 11–18 | Indoor. 25 m, 6 lanes; teaching; wading; slide. Big 27 °C, teaching 30 °C, wading 30 °C | 044 701 1465; meri-pori.uimahalli@pori.fi |

Amenities/access (Batch 1, summary): all 8 have sauna and gym (Lahti/
Kuopio/Pori gyms mostly separate fee or included — see per-venue notes
in the research files); hot tub at Lahden, Kuntolaakso, Lippumäki and
Pori Central; classes at all 8; baby swim confirmed at Kuntolaakso only
(Sat–Sun 9–11.15); diving at Lahden, Kuntolaakso and Pori Central;
cafés at most; accessibility: Pori Central detailed (fixed lift, movable
lift, separate disabled changing, inva saunas, assistant free with EU
Disability Card), others partial — inva parking/changing, no lift stated
in several cases. All 8: public, no booking for general swim.

Sources: lahti.fi, kuopio.fi, pori.fi official hall pages, checked
2026-12-08. Full per-venue tables (including amenities, accessibility
detail, prices, Christmas exceptions) are in the research handoff for
Batch 1/2, not reproduced in full here — ask for them if needed, or
see the follow-up seed PR.

## 3. Batch 2 — Tampere, Jyväskylä, Turku (17 venues)

Checked 2026-12-08. Key corrections: Tampere temps are now official
(city-wide rule: children's pools 30 °C, all other pools 27 °C, cold
pool 7 °C). Kupittaa temp: catalogue 26 °C vs official minimum 27 °C —
prefer 27 °C minimum. Samppalinna: same, prefer ≥27 °C.

- **Tampere (7):** Uintikeskus 50 m×8 + 25 m×6; Pyynikin 25 m×6;
  Hervannan 25 m×6; Tesoman 25 m×6; Maauimala outdoor 50 m (season
  closed); Kehräämö (Holiday Club, day visitors, main 33 m catalogue-only);
  Viola-koti 12×5 m, **no public swim hours — rental/group-only**.
- **Jyväskylä (3):** AaltoAlvari 50 m×8 (halved 20.10–18.12.2026,
  restored 18.12) + 25 m diving; Wellamo 25 m×5 (closed 6.1, unlike
  AaltoAlvari); Scandic Laajavuori spa pools, temps published per pool
  (fitness 29 °C, Panorama 32 °C, lagoon 37 °C, cold 7 °C).
- **Turku (7):** Impivaara **pool area CLOSED to public** — gyms open,
  25 m + children's pools open to named groups only from week of
  7.12.2026, **no public reopening date** (city: "around turn of year
  2026–27"); Petrelius cash-desk hours verified, **Christmas/New Year
  hours NOT published**; Kupittaa outdoor (season closed, fitness pool
  3–4 lap lanes, not "25 m ×6"); Samppalinna outdoor (season closed
  2.11.2026); Caribia (Holiday Club, day visitors); Ruissalo spa
  (29 °C / 35 °C, no lengths published — correct URL is
  `https://ruissalospa.fi/?p=7732`, the catalogue URL 404s);
  JukuPark outdoor water park (season closed, 2027: 10.6–10.8.2027).

Turku Impivaara — confirmed vs unconfirmed (do not guess): renovation
since May 2026, 50 m pool overflow-channel concrete far more
deteriorated (~2 months delay); 25 m Juhani + children's pools open
only to named groups from week of 7.12.2026 once systems pass testing
and water samples are clean; gyms open since 22.9./Oct 2026. Exact
public reopening day unconfirmed; Juhani temp unconfirmed (27 °C
catalogue vs 28 °C secondary — official page states no temp).

## 4. LIPAS — 68 leads triaged (68/68)

Counts: public **18**, school/club-only **28**, hotel/spa **7**,
closed **10**, unclear **5**. Of the 20 previously unconfirmed, 16
resolved, 4 left unclear (Hopearinne Joensuu, Malax Maalahti,
Summassaari Saarijärvi, Tainuskylä Kurikka — all need a call/operator
confirmation; do not list until confirmed).

Most promising public venues enriched (16): Lylyn Pisara (Toholampi,
18 m pool, sauna/gym/classes/café, public €7), Luumäki allasosasto,
Kihniö terapia-allas (not enriched — municipal page has no pool info),
Rateva (Miehikkälä, page stale 2026-03-12 — re-check before use),
Kilon uimahalli Espoo (just under 25 m, 4 lanes, 27–28 °C, **booking-only**),
Kampin liikuntakeskus Helsinki (~7×12 m, 30 °C weekdays / 32 °C Sat,
**booking-only, planned closure Jun 2027–Aug 2028**), Heinäveden
allasosasto (booking-only, min 2, code lock), Pohjanrannan kylpylä
Keminmaa (day visitors, sauna + hot tub), Sulvan maauimala (not
enriched — municipal page effectively empty), Pirttikylän maauimala
Närpiö (outdoor, free entry, summer), Rauman maauimala Makis
(outdoor, sauna, café, diving tower not in use), Närvijoen maauimala
Kurikka (outdoor 7×19 m, sauna, café), Niemenkylän / Sarvijoen
maauimala Kurikka (existence only, all fields null), Tapioland
Kalajoki (outdoor, sauna, kiosk), Keinonkankaan maauimala Siikalatva
(outdoor, winter ice-swimming place), Eskolan maauimala Kannus
(outdoor, diving tower), Hotelli Tallukka Asikkala (**access unclear —
contradiction, do not list as public day-visit**).

## 5. Batch A–E — 15/15 venues checked

File: `~/workspace/voltura-swim-work/finland/batch-A-E.md` (636 lines,
checked 2026-12-08, official sources only).

Municipalities: Akaa (2), Alajärvi (2), Alavieska (1), Alavus (4),
Asikkala (1), Askola (1), Enontekiö (1), Eura (2), Eurajoki (1).
Espoo excluded (already dynamic).

Highlights / corrections: Alajärven uimahalli 25 m/5 lanes/27 °C,
therapy 31 °C, sauna/gym/classes/baby swim/café confirmed;
Alavuden uimahalli (Kunto-Lutra) 25 m/4 lanes/27 °C, therapy 32 °C,
bubble + cold 12 °C, accessibility fully documented;
Euran uimahalli lap temp **26 °C on the operator page, correcting
catalogue/LIPAS 27 °C**; AISTI Sauna & Spa (Asikkala) adults 18+ only,
advance booking required, infinity pool 29 °C; Lehtimäen Opisto —
**booking-only/hire, no public sessions currently**.
Live-adapter candidates: Alavus city site (1 site, 4 venues),
Alajärvi city pool pages, Eura, Askola maauimala (seasonal caveat).
Open questions: Christmas sessions unconfirmed at 7 small saunas;
Eura Sunday hours unpublished; Eura hall email LIPAS-sourced only;
Simpukka hours rest on a 4.12.2025 notice.

## 6. What is NOT done yet (resume list)

- Batches F–J, K–M, N–R, S–T, U–Ö: research in progress at PR time.
  Their checkpoint files are in `~/workspace/voltura-swim-work/finland/`.
  Follow-up PRs, per city batch, will state exact done/not-done counts.
  Known partial counts at checkpoint: F–J at least 39/69, K–M 34/88
  (usage-aware stop, resume list in that file), N–R 34/54, S–T 33/34,
  U–Ö 24 venues researched.
- Turku: needs a live-browser/Playwright check of turku.fi and
  Impivaara's reopening announcement before any parser is written.
- Schema decisions before writing pool/contact/amenity data to the
  seed (see §7).
- HTML selectors in `scripts/finnish-municipal-pool-hours.mjs` need
  Lenovo Playwright verification (see the Lenovo guide, step 5).
- Iceland hours discrepancy (47 by recount vs 33 in docs) is still
  unresolved — out of scope for this Finland PR.

## 7. Schema decisions (documented, not silently changed)

Verified from `src/catalogue-schema.mjs` and `src/model.ts`:

- Pool length: validated field is `pools[].swimLength` (number > 0).
  `pools[].length` is model-only. Finland sampled venues use `length:
  25/11/7`, no `swimLength` — drift to fix in the seed PR.
- Lanes (numeric): `pools[].lanes` is model-only; only
  `pools[].lanesSource` is validated. **Decision needed:** add a
  validator line for `pools[].lanes` (integer ≥ 0) before seed data
  using it is published. Not changed in this PR.
- Indoor/outdoor: `section.environment` ("indoor"|"outdoor"|"mixed"),
  section-level, required. No per-pool field. Mixed venues need 2 sections.
- Temperature: `pools[].temperature` (number or [min,max]),
  `temperatureApproximate`, `temperatureMinimum` + source — all validated.
- Amenities: `sauna/hotTub/gym/classes` required keys, `{available:
  boolean|null, source}`; `babysim/divingTower/cafe/accessible/
  relaxArea` optional. `null` = unknown.
- Baby swimming: `facility.babysim` (source + `validTo`) first;
  `amenities.babysim` only as per-section fallback.
- Diving tower: boolean only — heights (1/3/5/7.5/10 m) have no home.
- Café / relaxation: boolean only — hours, kiosk vs café, no home.
- Spa: `section.spaSource` (https URL) + `section.spaName` (only if
  spaSource present). No spa boolean.
- Accessibility: `amenities.accessible` boolean only. **Schema gap —
  detail.** No field for lift, hoist, accessible changing, etc. Put
  specifics in `section.visit.notes[]` for now.
- Member vs non-member: `section.memberSwimming` literal `true` only.
  No public/non-member flag, no enum. Public = default.
- Booking required / booking-only: `section.reservationOnly` boolean,
  **model-only, unvalidated. Schema gap — validation.** Closest
  "booking-only" signal; needs a validator line before use.
- Booking links: `section.booking[]` `[{title, url}]` — links only.
- Admission: `section.admission[]`, sourced, `checkedAt` required.

What `prepare-nordic-catalogue.mjs` merges on refresh
(`applyReviewedSections`, gated by `newerSource` on `checkedAt`):
hours/holidays/exceptions/visit + `sources.hours`; whole `pools[]`
+ `sources.poolMeasurements`; amenities per-key when that amenity's
source is newer. **Not merged: `contact`, `booking`,
`memberSwimming`, `reservationOnly`, `admission`, `schedules`,
`closure`/`notices`, `spaSource`/`spaName`, `environment`.** Contact
is only picked up on a **reseed** (`addReviewedVenues`). Photos are
additive-only via `applyReviewedPhotos()`.

**Source-precedence rule (proposed, to confirm):** pool facts stay
seed-only; hour adapters return hours/exceptions only (except
Ortun's `poolLength` precedent). Do not mix the two paths without
this rule. If adapters are later allowed to return pool facts, that
needs a separate decision and a precedence rule in the PR description.

## 8. Draft adapters (in this PR, not wired)

`scripts/finnish-municipal-pool-hours.mjs`, window
2026-12-08 → 2027-01-31, one adapter per city site:

- Lahti (4 halls), Kuopio (2), Pori (2), Tampere (4 halls),
  Jyväskylä (2). Turku not wired (see §3).
- Existing Espoo/Vantaa/Oulu adapters expire 2027-01-06/07 —
  untouched, guards not loosened.
- Wiring (follow-up, after Lenovo HTML verification): import in
  `scripts/prepare-nordic-catalogue.mjs`, market-gated detection,
  guard + URL selection + dispatch branch inside the existing
  `try/catch` (failed parse logs and keeps previous hours).
