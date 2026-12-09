# Denmark — Voltura Swim gap-fill research, ROUND 3

**Checked: 2026-12-08/09. Repo: `voltura/voltura-swim`. NO GitHub writes, no PR changes.**
**Method:** widened web search per facility beyond the catalogue source URL — parent pages,
operator/municipality leisure pages, booking/timetable pages, PDFs, images/posters, Facebook
(via mirrors), price lists. Official sources only as fact; aggregators only as leads.
Cross-checked where possible; conflicts and stale pages flagged. Unknown stays unknown,
never guessed. Round 2 (`../round2/denmark.md`) and round 1 (`../denmark.md`) read first;
this file covers ONLY what round 2 left open, plus re-verification of the round-1/2
adapters it touches.

---

## 1. Erritsø Idrætscenter — water temp conflict (was: 27.5 vs 26.5 °C)

**STILL UNRESOLVED — no third operator source exists; the conflict stands on the
operator's own site. New: a weak dating hint, and the hours adapter re-verified.**

- Re-checked both operator pages live 2026-12-09 (browser.open, fresh crawls):
  main pool page https://eic.dk/svoemmehal-2/ still says **27.5 °C**, air 29.5 °C;
  "Generelt" page https://eic.dk/svoemmehal-generelt/ still says **26.5 °C**, air 29 °C.
  Both agree on 25×10 m, 5 lanes, 0.9–3.9 m, saunas in both changing rooms, capacity 150.
- Prices page https://eic.dk/svoemmehal-priser/ (fetched 2026-12-09) has NO temp —
  clip cards adult 45 kr / 10-clip 400 kr, child <15 30 / 250 kr, student/65+ 40 / 350 kr;
  hall hire from 190 kr (Fredericia clubs) / 569 kr (others), lifeguard extra.
  No temp on any other eic.dk page found; no EIC Facebook post states a temp;
  no Fredericia Kommune page states one.
- **Dating hint (weak, NOT proof):** the "Generelt" page's three photos are
  uploads from **April 2020** (`/wp-content/uploads/2020/04/…`), while the main
  pool page uses a newer Elementor thumbnail build. That suggests the "Generelt"
  page's content is the older of the two — but page text can be edited without
  touching the photos, so this does NOT settle which temp is current. Do not
  publish 27.5 °C on the strength of it.
- Wayback: snapshots exist for both pages (main 20 Jul 2026, Generelt 6 Jun 2026)
  but could not be read from this machine (web.archive.org returned 403 to the
  fetcher, 2026-12-09). Worth one check on Lenovo — if the July snapshot already
  says 27.5 °C and the June snapshot 26.5 °C, the conflict predates both and
  neither page is "the new one".
- Third-party temps (directories, not fact): places2swim 28 °C (reviewed 29 Jun 2020,
  stale). Nothing newer.
- **Hours re-verified (new in round 3):** the round-1 Erritsø adapter's timetable
  matches BOTH live pages fetched today — the dedicated hours page
  https://eic.dk/svoemmehal-aabningstider/ AND the main pool page list identical
  hours: Tue 06:00–08:00; Wed 18:30–20:30 (no under-15s); Thu 06:00–08:00;
  Fri 10:00–12:00 (no under-15s) + 18:30–20:00; Sun 10:00–12:30; Mon/Sat closed.
  No new hours adapter needed. Main page also confirms: sauna on during all public
  hours, chip wristband lockers, pool hire with lifeguard for birthdays, café.
- **Recommendation for seed (unchanged):** do NOT publish a single temp. Publish
  the flagged conflict or leave temp null. Needs operator clarification
  (mail@eic.dk, tel. 24 96 55 89 / 75 94 22 20).
- **Adapter built in round 3:** a temp-conflict monitor (see
  `../../adapters-2026-12-09/round3/denmark/`) that requires 27.5 °C on the main
  page AND 26.5 °C on the "Generelt" page and throws if either changes — so a
  convergence (i.e. the operator fixing one page) surfaces as a re-review
  signal instead of silently publishing a stale value.
- Sources: https://eic.dk/svoemmehal-2/ ; https://eic.dk/svoemmehal-generelt/ ;
  https://eic.dk/svoemmehal-aabningstider/ ; https://eic.dk/svoemmehal-priser/ .
  Checked 2026-12-09.

## 2. Slagelse Svømmehal — 403, timetable conflict, 25 m pool closed to week 1 2027

**BLOCKED — still 403; the Tuesday conflict is now corroborated by a third source,
but even the secondary sources disagree with each other. No parser. Re-check after
4 Jan 2027 on Lenovo.**

- Live page still HTTP 403: curl 2026-12-09 AND browser.open 2026-12-09 (access
  denied). The site blocks automated fetches; Lenovo raw-HTML capture is the only
  way to validate selectors.
- **Tuesday conflict, corroborated:** a places listing (svoemmehal.slagelse.dk as
  a place record, crawled 2026-12-09) lists Tue **05:30–07:30 + 14:00–17:30**,
  while the August-2026 operator summary says Tue 05:30–08:00 + 13:30–17:30.
  Round 2's search-index day blocks said Tue 05:30–**07:40** + 14:00–17:30.
  So the live day-by-day page differs from the August summary on Tuesdays — but
  the two secondary sources disagree on the morning end (07:30 vs 07:40), and
  neither is the operator page. All other days in the listing match the August
  summary (Mon/Wed 05:30–08:00 + 13:30–17:30; Thu 05:30–08:00 + 09:30–17:30;
  Fri 05:30–14:00; Sat–Sun 07:00–15:30). Do NOT publish the listing's hours:
  it is directory data for a page that is itself day-by-day, not a stable week.
- Renovation dates stand from round 2 (operator Facebook, 27 Sep 2026):
  diving pool closed weeks 45–48, reopened week 49; **25 m pool closed weeks
  48–53, reopens week 1 (4 Jan 2027)**; practice pool closed weeks 1–4, reopens
  week 5. No newer renovation notice found in round 3; no Christmas hours
  published anywhere found.
- Prices (secondary, saunologist.com, last checked Nov 2026): adult day entry
  52 kr (also children 4+ and pensioners), Friday morning saunagus +20 kr,
  no booking needed. Contact: Antvorskov Allé 133, 4200 Slagelse,
  tel. +45 51 31 99 90, slagelsesvommehaller@slagelse.dk.
- Side note: Mercell tender records show a "Nyt 50-meters bassin Slagelse
  svømmehal" was tendered in 2021–2022 (basin 25×50 m). That is old background
  only — no evidence the 50 m pool was built; the hall today is described
  everywhere as 25 m + diving + warm-water pool. Do not seed a 50 m pool.
- **Re-check after 4 Jan 2027** (25 m reopening) on Lenovo: fresh capture of the
  day-by-day hours page, then build the parser from THAT capture. Catalogue id
  `dk-slagelse-svoemmehal` confirmed.
- Sources: https://svoemmehal.slagelse.dk/breaking/abningstider/slagelse-svoemmehal-aabningstider/
  (403, search-index/places-listing text used instead) ;
  https://svoemmehal.slagelse.dk/breaking/abningstider/aendringer-i-aabningstider-fra-august-2026-slagelse-svoemmehal/
  (August summary — stale on Tuesdays at least) ;
  https://saunologist.com/establishments/slagelse-svommehal/ (prices, Nov 2026).
  Checked 2026-12-09.

## 3. Hvide Sande "Haw på land" — opening 27 Dec 2026

**NO CHANGE — still planned 27 Dec 2026; no hours for the new outdoor area published.**
- Operator project page (hvidesandehallen.dk/haw-paa-land/, fetched 2026-12-09)
  still lists the timeline unchanged: first sod May 2026, build May–Dec 2026,
  "**27. december 2026 — Forventet åbning**". "Med første spadestik i maj 2026
  forventer vi at kunne fylde de nye bassiner op ved nytårstid i slutningen af
  året." No slip, no new date, no opening report yet (it is 8 Dec — opening is
  still 19 days out). Facilities as rounds 1–2: outdoor warm-water pool (50 m²),
  cold-water "årstidernes bassin", gus-sauna 35–40 people (district heating +
  electric ovens, ~25,000 kWh/year saved). Contact for the project: chairman
  Jens Ole Engberg Pedersen, tel. 23 29 95 55.
- Swim hall closure for the works (16 Nov–26 Dec 2026) and New Year swim
  31 Dec + 1 Jan 11:00–14:00 stand from round 1 (German hours page).
  Catalogue id `dk-hvide-sande-svoemmehal` (25 m / 6 lanes in catalogue).
- **Re-check after 27 Dec 2026** whether the outdoor area actually opened on
  schedule and what its public hours are (no hours for the new outdoor area
  have been published yet).
- Sources: https://hvidesandehallen.dk/haw-paa-land/ . Checked 2026-12-09.

## 4. Sjørring Svømmehal — Thursday free swim still unknown; pool facts recovered

**NO CHANGE on the Thursday question — still no day/time anywhere. But the operator
hours page (fetched live 2026-12-09) now yields solid seed facts.**

- Hours page https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal (fetched
  2026-12-09) is UNCHANGED: only Mon 17:00–17:45 public swim (20 kr). The
  22 Oct 2026 notice ("Fri svømning starter igen torsdag i uge 43") still has no
  day/time anywhere found — not on the centre's front page, not in search, and
  the globgov Facebook mirror returned 403 to the fetcher in round 3 (was readable
  in round 2 and showed nothing newer then). The sportogfitness.dk "Bemanding i
  uge 43" Thu 16:00–18:00 is STAFFING, not pool hours — do not use it as hours.
- **New seed facts from the operator page (2026-12-09):** pool **8×20 m,
  28.5 °C**; sauna in direct connection to the changing rooms; good access for
  all including elderly and disabled; **handicap lift in both the pool hall and
  the changing rooms**; handicap groups can reserve times by agreement.
  Tue 11:00–12:00 senior swimming (SGF); Sun 10:00–12:00 football club members,
  12:00–14:00 handball club members (both member-only, not public).
  Contact: tel. +45 97 97 12 17, sjoerring-hallen@mail.dk.
- No catalogue id (not in catalog.v1.json). No adapter built: the hours page is
  known-stale (Thursday free swim missing since the 22 Oct notice), so a parser
  publishing "Mon only" would enshrine a possibly-stale page. Needs a fresh check
  of the centre's Facebook/notice board, or a phone call.
- Sources: https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal .
  Checked 2026-12-09.

## 5. Skansen, Aalborg — 50 m pool temp still unknown; operator centre hours + baby-pool temp recovered

**50 m temp: STILL UNKNOWN — no source anywhere states it, after a third round of
searching (operator site, directories, tourism pages). New operator-confirmed facts
below do not include it.**

- Operator front page https://oplevskansen.dk/ (fetched 2026-12-09):
  - **Babysvømning in a 34 °C warm-water pool** (operator-confirmed — new seed fact).
  - **Bad & Wellness centre hours (operator-confirmed, new):** Mon 06:00–21:00;
    Tue–Thu 06:00–22:00; Fri 06:00–18:00; Sat–Sun 09:00–16:00. These are
    CENTRE hours, not 50 m pool hours — do not wire them as pool hours.
    (Fitness hours differ: Mon–Thu 06:00–22:00, Fri 06:00–20:30,
    Sat 06:30–17:30, Sun 06:30–16:30; reception Mon–Thu 06:00–20:00,
    Fri 06:00–17:00, Sat–Sun 09:00–15:00.)
  - Aalborg's only 50 m pool; FUN department with slide for the smallest;
    RELAX indoor + outdoor wellness area; water aerobics and hot yoga classes;
    café; Danhostel 29 rooms. Contact: info@oplevskansen.dk, tel. 98 17 43 66,
    Lerumbakken 11, 9400 Nørresundby.
  - No temp stated for the 50 m pool anywhere on the operator site.
- Searched again for the temp: "Skansen" + vandtemperatur/grader, danskesvommehaller.dk,
  svømmetider.dk, VisitAalborg, Trustpilot reviews — nothing states a 50 m temp.
  (A Trustpilot review mentions adult entry 93 kr — a user review, not an official
  price; do not seed it.)
- New sauna (fire-rebuild, DKK 2.5 m) stands resolved from round 2: in use by
  8 Oct 2026; exact August opening day unpublished.
- Catalogue id `dk-skansen-svoemmehal` (50 m / 8 lanes in catalogue).
- **50 m temp stays unknown.** Only the operator can answer it
  (info@oplevskansen.dk). No hours adapter built: centre hours ≠ pool hours.
- Sources: https://oplevskansen.dk/ ; https://oplevskansen.dk/wellness.aspx ;
  https://oplevskansen.dk/om-os/historie.aspx . Checked 2026-12-09.

## 6. Helsingør Svømmearena — still closed, no reopening date; operator source found

**STILL CLOSED, no reopening date. New in round 3: the arena's OWN booking site
confirms the closure (ventilation) — that is now the operator source, replacing
the club site as the primary closure signal. The municipality page is STALE.**

- Arena's own site https://helsingor.halbooking.dk/newlook/default.asp?pid=02
  (fetched 2026-12-09, "DRIFTSINFORMATION"): "Kære gæster — Svømmearenaen har
  desværre lukket på grund af udfordringer med ventilationen. Vi melder ud, når
  der er klarhed om dato for genåbning." Period cards are extended automatically
  by the number of closed days, at reopening. **No reopening date.**
- Club site https://svommeklubben.dk/ (fetched 2026-12-09): "NY OPDATERING:
  Svømmehallen er forsat lukket. Vi melder ud så snart der er nyt. Vi er i tæt
  dialog med hallen og kommunen." (typo "forsat" is theirs). New season 2026/2027
  has started, 25% discount on the rest of the season. No date.
- **STALE PAGE FLAGGED:** the municipality page
  https://www.helsingor.dk/borger/idraets-og-foreningsliv/helsingoer-svoemmearena
  (fetched 2026-12-09) still says "Helsingørs nye svømmearena er åbnet i foråret
  2026" with NO mention of the closure. Do not use it as a status source.
  Contact on that page: Borgmester P. Christensens Vej 14, 3000 Helsingør,
  tel. 49 28 12 80, hi@helsingor.dk.
- DM Short Course 17–20 Dec: Helsingør Municipality withdrew as host
  (DR/TV 2, 3 Dec 2026; swimmersdaily.com) — the championships cannot be held
  in Helsingør as planned. This corroborates the closure but gives no reopening date.
- Background (round 2, unchanged): closed since 2 Oct 2026 (poor indoor climate);
  ventilation tests meet requirements; cold-water tub still struggles to get cold
  enough; basement concrete repairs ~21 m DKK (only 14 m extra allocated);
  overspend now 4–5 m DKK; solar panels Nov–Dec. The 30 Oct hall notice promising
  phased reopening late week 46 did NOT happen.
- Catalogue id `dk-helsingoer-svoemmearena` confirmed.
- **Adapter built in round 3:** a closure-status assertion on the arena's own
  halbooking page (requires the ventilation-closure notice verbatim; throws if
  it disappears or changes — i.e. any reopening announcement surfaces as a
  re-review signal, it is never silently published as open).
- Sources: https://helsingor.halbooking.dk/newlook/default.asp?pid=02 ;
  https://svommeklubben.dk/ ; https://www.helsingor.dk/borger/idraets-og-foreningsliv/helsingoer-svoemmearena
  (stale — do not cite as open) ;
  https://www.swimmersdaily.com/2026/12/danish-short-course-championships-in-jeopardy-just-two-weeks-before-event/ .
  Checked 2026-12-09.

## 7. Lyngby Svømmehal — closure details confirmed; reopening date now CONTESTED

**Closure confirmed in detail. NEW IN ROUND 3: the "1 September 2027" reopening date
from round 2 is NOT confirmed by the operator's own news page — the operator says
"cirka 9 måneder" (≈ mid-September 2027) and "i løbet af 2027". Do not seed
1 Sep 2027 as fact.**

- Operator hours page https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal
  (fetched 2026-12-09): extended hours **1–13 Dec 2026** (Mon/Wed/Fri 06:30–12:00;
  Tue/Thu 15:00–20:00; Sat/Sun 10:00–14:00); "Lyngby Svømmehal lukker den
  14. december 2026 pga. tagrenovering"; roof over 50 years old; work planned to
  begin Dec 2026. The per-basin tables further down the SAME page are the OLD
  normal hours (page "Published: 2024-09-25") — 50 m basin Mon 06:45–08:00 +
  13:00–18:00 etc. — **stale, do not use as current hours**. Ticket sales close
  30 min before the stated closing times. Address Lundtoftevej 53a, 2800 Kgs.
  Lyngby, tel. 45 97 39 60. Facilities per the page: 50 m basin, diving basin,
  baby basin.
- Operator news page https://www.lyngbyidraetsby.ltk.dk/nyheder/renovering-af-tag-i-lyngby-svoemmehal-2026-2027
  (fetched 2026-12-09; published 2025-12-09 — announced a year in advance):
  "svømmehallen … bliver … nødt til at holde helt lukket fra den 14. december
  2026 og **cirka 9 måneder frem**"; "ser frem til at byde alle velkommen tilbage
  til en svømmehal med nyrenoveret tag **i løbet af 2027**". Annual-card sales
  stopped already Dec 2025; half-year cards at half price instead; users are
  referred to public pools in neighbouring municipalities during the closure;
  the municipality is in dialogue with clubs/schools about rehousing.
  **No 1 September 2027 date on this page.** 9 months from 14 Dec 2026 is
  ≈ 14 Sep 2027. Round 2's 1 Sep 2027 came from the operator hours page as
  fetched then; today's fetch of that page does not show it in the extracted
  text. Treat 1 Sep 2027 as **unconfirmed** until it is seen again on an
  operator page.
- Lyngby-Taarbæk Dagblad, 5 Dec 2026: roof renovation of the swim hall and Hal 3
  may get 2.5 m DKK extra (total 42 m DKK); contractor bids came in over budget;
  council decision pending; without the extra money the contract cannot be signed.
  "Med pengene kan arbejdet gå i gang i december 2026 som planlagt. Svømmehallen
  og Hal 3 lukker på skift, mens tagene bliver lavet." Hal 3 renovation planned
  end of 2027. Cause: vapour barriers defectively executed, large amounts of
  condensation collected in the roof structures, roofs (50 years old) leaking;
  local repairs cannot fix it, the whole roof structure must be renovated.
  The extra 2.5 m DKK would come in 2027 from the contingency pool, leaving a
  15% reserve (rules normally say 20% at this stage).
- Catalogue id `dk-lyngby-svoemmehal` confirmed.
- **Adapter built in round 3:** a closure-status assertion on the operator hours
  page (requires the "lukker den 14. december 2026 pga. tagrenovering" sentence;
  throws if it disappears — any reopening announcement surfaces as re-review).
  The adapter deliberately asserts NO reopening date: reopening is recorded as
  unknown, "operator says approx. 9 months, back in the course of 2027".
- Sources: https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal ;
  https://www.lyngbyidraetsby.ltk.dk/nyheder/renovering-af-tag-i-lyngby-svoemmehal-2026-2027 ;
  https://lyngby-taarbaekdagblad.dk/article/svommehal-og-hal-3-i-lyngby-idraetsby-kan-faa-25-millioner-kr-ekstra-til-tage-70543 .
  Checked 2026-12-09.

## 8. Venues that remain truly unknown after round 3

*(venue, what was tried in round 3, what is still missing)*

- **Erritsø Idrætscenter** — temp conflict 27.5 vs 26.5 °C stands on the operator's
  own site; prices page has no temp; no third operator source; Wayback snapshots
  exist (Jun/Jul 2026) but unreadable from this machine — check on Lenovo.
  Weak hint only: "Generelt" photos are Apr 2020 uploads, main page is a newer
  build. Needs operator clarification (mail@eic.dk). Hours re-verified — the
  round-1 adapter timetable matches both live pages.
- **Slagelse Svømmehal** — live page 403s (curl AND browser fetch); Tuesday
  conflict now corroborated by a places listing (05:30–07:30 + 14:00–17:30 vs
  August summary 05:30–08:00 + 13:30–17:30) but the listing and round 2's
  search-index text disagree on the morning end (07:30 vs 07:40). 25 m pool
  closed until week 1 2027. Re-check after 4 Jan 2027 on Lenovo with a fresh
  capture. No Christmas hours found.
- **Skansen, Aalborg** — 50 m pool water temp still unknown (no source states it
  after three rounds). New sauna opening day in Aug 2026 unpublished (only
  "during August" + in use by 8 Oct 2026). New in round 3: baby swimming in a
  34 °C warm-water pool (operator); Bad & Wellness centre hours operator-confirmed
  (Mon 06:00–21:00, Tue–Thu 06:00–22:00, Fri 06:00–18:00, Sat–Sun 09:00–16:00)
  — centre hours, NOT 50 m pool hours.
- **Hvide Sande "Haw på land"** — opening planned 27 Dec 2026; not yet open.
  No public hours for the new outdoor area published yet. Verify after 27 Dec.
- **Sjørring Svømmehal** — Thursday free-swim day/time still unknown; hours page
  unchanged since 22 Oct 2026. New in round 3: pool 8×20 m, 28.5 °C, sauna by
  changing rooms, handicap lift in pool hall + changing rooms, contact
  +45 97 97 12 17 / sjoerring-hallen@mail.dk. No catalogue id.
- **Helsingør Svømmearena** — still closed, no reopening date (operator's own
  booking site confirms ventilation closure, no date). Municipality page is
  STALE (says opened spring 2026, no closure mention) — do not cite as open.
- **Lyngby Svømmehal** — closure 14 Dec 2026 confirmed in detail (roof 50+ yrs,
  faulty vapour barriers, condensation, leaks; +2.5 m DKK proposed, total 42 m,
  council decision pending; hall and Hal 3 close in turn). **Reopening date now
  contested:** round 2's 1 Sep 2027 not re-confirmed; operator news page says
  "cirka 9 måneder" (≈ mid-Sep 2027), "i løbet af 2027". Do not seed 1 Sep 2027.
- **Aarhus Svømmestadion** — next edition resolved through 16 Jan 2027 (round 2);
  the window after 16 Jan is unpublished — re-check for the next edition then.

### Carry-forward (unchanged from rounds 1–2 — not attempted in round 3)

- Lane/temp unknowns: Korsør, Vig, Nykøbing Sj, Sakskøbing, Stevnsbadet, Haslev,
  Faxe, Nordfalster, Gudhjem (temp tourism-only), Slangerup, Hillerød warm-water
  pool, Engholm 6-vs-5 lanes, Hvidovre Friluftsbad lanes, Brande hours/prices,
  Vildbjerg timetable, Egtved hours (Facebook), Solbjerg/Tilst/Spektrum Odder
  schedule conflicts, Lübker spa hours, Snejbjerg Christmas dates, Durup
  length/lanes/temp, KCS 50 m lanes/temp (directory-only), Fredericia depth
  conflicts + main-pool temp, Herlufmagle lanes/temp, Kurbad Limfjorden pool sizes.
- Løgstør Svømmehal — verify closure/replacement by Svømmecenter Vesthimmerland.
- Absence confirmations still open: Skælskør, Høng, Espergærde, Hornbæk,
  Gilleleje/Græsted, Nexø, Aakirkeby, Svaneke, Stubbekøbing, Marielyst, Dianalund,
  Fanø hotel/campsite pools.
- Nibe public hours (Facebook only), Østervrå, Hadsund sauna detail, Sæby slide
  length (50 m vs 60 m), DGI Aabybro temp (25.8 °C official vs ~27 °C tourism),
  Skagen prices (~2018), Jetsmark price differences, Terndrup warm-pool
  renovation, Vadum sauna (operator-adjacent sources only), Landal Rønbjerg
  hours (app-only), Børkop future (1977 hall, renovation vs new build).
- Klemensker Svømmebad (Bornholm), Rødby municipal pool / Holeby — still unknown.

---

## Notes on this file

- All facts checked 2026-12-08/09. "Checked" dates are per-section.
- Round-3 resolutions: Helsingør closure now has an OPERATOR source (arena's own
  halbooking page); Lyngby closure details confirmed (cause, cost, council pending);
  Sjørring pool facts recovered (8×20 m, 28.5 °C, sauna, handicap lift, contact);
  Skansen baby-pool temp 34 °C + operator centre hours; Erritsø hours re-verified
  against both live pages.
- Round-3 truth-checking catches (do not paper over these):
  - **Lyngby reopening 1 Sep 2027 is NOT confirmed** — the operator news page says
    "cirka 9 måneder" from 14 Dec 2026 (≈ mid-Sep 2027) and "i løbet af 2027".
    Round 2's date must be re-verified before seeding.
  - **Helsingør municipality page is stale** — says the arena opened spring 2026,
    no closure mention. The arena's own booking site is the status source.
  - **Lyngby per-basin tables are stale** — the same hours page carries old normal
    hours (published 2024-09-25) below the Dec 2026 extension. Do not use them.
  - **Slagelse secondary sources disagree with each other** — places listing says
    Tue morning ends 07:30, round 2's search-index text said 07:40. Neither is
    the operator page.
  - **Erritsø dating hint is weak** — 2020 photo uploads on the "Generelt" page
    suggest older content but prove nothing about the temp text.
- Round-3 adapters built (see `../../adapters-2026-12-09/round3/denmark/`):
  Erritsø temp-conflict monitor (throws if either temp changes — a fix surfaces
  as re-review); Lyngby closure-status assertion (no reopening date asserted);
  Helsingør closure-status assertion (arena's own booking site).
  Slagelse deliberately NOT built (403 + conflicting hours + renovation closure);
  Sjørring NOT built (hours page known-stale); Skansen NOT built (centre hours ≠
  pool hours); Hvide Sande NOT built (not open until 27 Dec 2026).
- No GitHub writes were made. No branches, pushes, PRs or catalogue edits.
