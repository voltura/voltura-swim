# Denmark — Voltura Swim gap-fill research, ROUND 2

**Checked: 2026-12-08/09. Repo: `voltura/voltura-swim`. NO GitHub writes, no PR changes.**
**Method:** widened web search per facility beyond the catalogue source URL — parent pages,
operator/municipality leisure pages, booking/timetable pages, PDFs, images/posters, Facebook
(via mirrors), price lists. Official sources only as fact; aggregators only as leads.
Cross-checked where possible; conflicts and stale pages flagged. Unknown stays unknown,
never guessed. Round 1 (`../denmark.md`) read first; this file covers ONLY what round 1
left open or got wrong, plus late sources round-1 adapter agents missed.

---

## 1. Sorø Svømmehal / Helsebad — public hours (was: operator-unconfirmed)

**RESOLVED — operator-confirmed: Wednesdays 18:00–20:00, once a week.**
- The operator's own "Offentlig Åben" page (helsebad.dk, WordPress-hosted):
  "Vi har offentlig åben en gang om ugen: **Onsdag mellem kl. 18-20**".
  Round 1's direct fetch failed; retry 2026-12-09 succeeded over plain HTTP
  (https://helsebad.dk/ returns an empty reply; http://www.helsebad.dk/ serves
  the same WordPress site, canonical host
  sld8c5a556b4aec-harnm.wordpress.com). All four subpages fetched 2026-12-09.
- Prices (operator, same page — cash only, "HUSK KONTANT BETALING!"): adult 60 kr;
  child under 12: 45 kr; baby + adult 85 kr; family (2 adults + 2 children) 170 kr;
  student with card 45 kr; 12-clip adult 600 kr / child 450 kr.
- Contact (operator "Kontakt og Find vej" page): Halinspektør Morten Christensen,
  mc@helsebad.dk, tel. 22 58 23 00. Address Ringstedvej 18, 4180 Sorø (unchanged).
- Pool facts (operator front page, unchanged): warm-water basin 24×12.5 m, 1.25 m deep,
  31–33 °C; 2 lanes reserved for lap swimming in public time; max 35 in the water;
  lift chair, walking bars/handgrips around the basin, wide steps, changing
  (nappy-changing room off the ladies' changing room, also in the men's),
  lounge room for brought food/coffee. Baby/children's swimming via club
  "Svøm og Leg Sorø" (svoemogleg.dk); water gymnastics via Gigtforeningen,
  LOF Sorø, FOF Syd- og Vestsjælland, Sorø Sundhedscenter, Fysio Danmark Slagelse.
- **CONFLICT flagged (seed):** svomning.dk directory lists "Sorø Svømmehal …
  25 m 6 baner". The operator's own basin is 24×12.5 m with 2 lanes in public
  time — the directory's 25 m / 6 lanes does not match the operator. Operator wins.
- **Catalogue:** Sorø is NOT in catalog.v1.json (266 facilities, checked 2026-12-09) —
  no catalogue id. Adapter built in round 2 with PROVISIONAL id `dk-soro-svoemmehal`;
  do not wire until the venue is added.
- Sources: http://www.helsebad.dk/ ;
  https://sld8c5a556b4aec-harnm.wordpress.com/offentlig-aben/ ;
  https://sld8c5a556b4aec-harnm.wordpress.com/kontakt/ ;
  http://www.svomning.dk/haller/hallerne.php (25 m / 6 lanes, directory — conflicts).
  Checked 2026-12-09. (Note: the "informaton" subpage returned HTTP 429 once;
  not needed — hours/prices/contact all came from the other three pages.)

## 2. Erritsø Idrætscenter — water temp conflict (was: 27.5 vs 26.5 °C)

**STILL UNRESOLVED — conflict stands on the operator's own site, no way to date it.**
- Re-checked both operator pages 2026-12-09 via search index (both still live):
  main pool page https://eic.dk/svoemmehal-2/ says **27.5 °C**, air 29.5 °C;
  "Generelt" page https://eic.dk/svoemmehal-generelt/ says **26.5 °C**, air 29 °C.
  Both pages agree on 25×10 m, 5 lanes, 0.9–3.9 m, saunas in both changing rooms,
  capacity 150.
- Tried to date the pages: neither sends a Last-Modified header (WordPress dynamic
  pages; only the response Date header). No version/date is printed on either page.
  No third operator source (Facebook, PDF, price page) states a temp.
- Third-party temp: places2swim lists **28 °C** (last reviewed 29 Jun 2020 — stale,
  directory). svømmetider.dk lists the pool with no temp.
- **Recommendation for seed:** do NOT publish a single temp. Publish the range as
  a flagged conflict ("operator states 27.5 °C on one page, 26.5 °C on another")
  or leave temp null. Needs operator clarification (e.g. ask EIC, mail@eic.dk).
- Sources: https://eic.dk/svoemmehal-2/ ; https://eic.dk/svoemmehal-generelt/ ;
  https://www.places2swim.com/locations/errits-idr-tscenter-in-fredericia-denmark/d79cc8a9-3a33-4d87-ada8-845bd0d3eae5 (28 °C, 2020).
  Checked 2026-12-09.

## 3. Fladså Svømmehal, Mogenstrup — hours (was: image-only, source conflict)

**RESOLVED — regular hours read from the operator's own poster image; the
saunologist/exa set was right, danskesvommehaller.dk was wrong.**
- The operator front page (fladsaahallen.dk, fetched 2026-12-09) publishes hours
  as images. The "Fladså Svømmehal – åbningstider" poster
  (https://fladsaahallen.dk/uf/110000_119999/111949/64ca6b2c27041c07258946fa661216f6.png,
  read as an image 2026-12-09) says "Svømmehallen — Offentlige åbningstider.
  Tjek altid hallens forside for ændringer":
  - Mon 06:30–08:00 + 11:30–12:30; Tue 06:30–08:00 + 11:00–17:00;
    Wed 06:30–08:00 + 11:00–13:00; Thu 06:30–08:00 + 11:00–14:00;
    Fri 06:30–08:00 + 11:00–19:00; Sat 06:00–07:00 + 11:00–16:00;
    Sun 10:00–14:00.
  This matches saunologist/exa exactly. danskesvommehaller.dk's Mon/Wed/Thu
  10:00–13:00 is **wrong/stale** — do not use.
- Prices **confirmed on the operator poster** (round 1 had them secondary-only):
  single — child under 14: 30 kr, adult 40 kr, pensioner 65+: 30 kr;
  10-trip 250 / 350 / 250 kr; annual 900 / 1,350 / 900 kr. Payment Visa/Dankort
  or MobilePay, at staff in the swim hall.
- Christmas hours — second poster on the same front page ("Juleåbningstider",
  https://fladsaahallen.dk/uf/110000_119999/111949/daeee7a91a2d2d360198703c00ae8062.png,
  read as an image 2026-12-09): Mon 21 Dec–Wed 23 Dec 09:00–13:00;
  Thu 24 Dec 09:00–12:00 ("Mens vi venter"); Fri 25 Dec + Sat 26 Dec CLOSED;
  Sun 27 Dec–Wed 30 Dec 09:00–13:00; Thu 31 Dec + Fri 1 Jan CLOSED;
  Sat 2 Jan + Sun 3 Jan 09:00–13:00. Sports hall closed 23 Dec–3 Jan 2027.
- Sauna gus: "Fyraftensgus" poster (third image on the front page) — Fridays
  17:00–17:40, 2×15 min, 50 kr, in the last part of Friday's normal public hours
  (next date shown: Friday 11 Dec 2026). Sauna gus needs a separate swim-hall
  ticket (single / 10-trip / annual). Not extra opening hours — do not count as hours.
- **Adapter note:** hours live only as images, so the round-2 parser pins the two
  poster image URLs: it throws if the regular-hours poster URL disappears/changes,
  and applies the dated Christmas exceptions only while the Christmas poster is
  present (throwing inside 21 Dec 2026–3 Jan 2027 if it is absent). See round-2
  adapter README. Catalogue id `dk-fladsaa-svoemmehal` confirmed in catalog.v1.json.
- Sources: https://fladsaahallen.dk/ (front page + the two poster images above).
  Checked 2026-12-09.

## 4. Skansen, Aalborg — new sauna opening date (was: expected in use in 2026, no date)

**RESOLVED — new sauna opened August 2026, confirmed in use by 8 Oct 2026.**
- MyAalborg, 15 Jul 2026: Skansen's new sauna (DKK 2.5 m, ~50% larger than the
  one lost in the 15 Apr 2025 fire, tiered seating, integrated light/sound,
  built for saunagus events) was "originally expected to open earlier" and was
  then "scheduled to open during August" 2026.
- Skansen's own Facebook (via govserv.org mirror, post dated 08/10/2026):
  "🔥 GUSMARATON MED TEMA I OKTOBER 🔥 Vi fortsætter med vores gusmaraton
  i den nye sauna" — themed gusmaraton Fridays in the new sauna (9 Oct "De 4
  Årstider", 23 Oct "Film", …). So the new sauna was in use by 8 Oct 2026 at
  the latest. No exact August opening day was published anywhere found.
- Do not confuse with the SEPARATE Panorama-sauna rebuild: Skansen's history
  page says the Panorama sauna in Relax was renovated with the old electric oven
  replaced by a gas one (400,000 kr), enabling gus in both Kelo and Panorama
  saunas. A 3 Jun 2026 Campanyon gus report already calls Panorama "Skansens
  nyeste og varmeste sauna" — that is the Panorama rebuild, not the 2.5 m DKK
  fire-rebuild sauna.
- Venue facts (operator oplevskansen.dk, checked 2026-12-09): 7 pools incl. 50 m
  basin; 6 saunas + steam bath; wellness/RELAX area 18+ with indoor + outdoor
  warm-water pools, Panorama sauna, Kelo sauna (one of Denmark's largest),
  ~30 saunagus/week; hot yoga; café. 50 m pool water temp: **still unknown**.
  Centre hours (directory, not pool hours): Mon–Thu 06:00–22:00, Fri 06:00–18:00,
  Sat–Sun 09:00–16:00. Address Lerumbakken 11, 9400 Nørresundby, tel. 98 17 43 66.
  Catalogue id `dk-skansen-svoemmehal` (50 m / 8 lanes in catalogue).
- **Recommendation for seed:** sauna = yes (new fire-rebuild sauna in use since
  Aug 2026; exact day unpublished). 50 m temp stays unknown.
- Sources: https://myaalborg.com/new-sauna-project/ (15 Jul 2026) ;
  https://www.govserv.org/DK/N%C3%B8rresundby/159652000741317/Skansen (8 Oct 2026 post) ;
  https://oplevskansen.dk/wellness.aspx ; https://oplevskansen.dk/om-os/historie.aspx ;
  https://www.campanyon.com/da/l/blog/guider/saunagus-hos-skansen-i-aalborg (3 Jun 2026).
  Checked 2026-12-09.

## 5. Hvide Sande "Haw på land" — opening (was: planned ~27 Dec 2026)

**NO CHANGE — still planned 27 Dec 2026; verify after that date.**
- Operator project page (hvidesandehallen.dk/haw-paa-land/, fetched 2026-12-09)
  still lists the timeline: first sod May 2026, build May–Dec 2026,
  "**27. december 2026 — Forventet åbning**". "Med første spadestik i maj 2026
  forventer vi at kunne fylde de nye bassiner op ved nytårstid i slutningen af
  året." No slip, no new date, no opening report yet (it is 8 Dec — opening is
  still 19 days out). Facilities as round 1: outdoor warm-water pool (50 m²),
  cold-water "årstidernes bassin", gus-sauna 35–40 people (district heating +
  electric ovens, saves ~25,000 kWh/year).
- Swim hall closure for the works (16 Nov–26 Dec 2026) and New Year swim
  31 Dec + 1 Jan 11:00–14:00 stand from round 1 (German hours page).
  Catalogue id `dk-hvide-sande-svoemmehal` (25 m / 6 lanes in catalogue).
- **Re-check after 27 Dec 2026** whether the outdoor area actually opened on
  schedule and what its public hours are (no hours for the new outdoor area
  have been published yet).
- Sources: https://hvidesandehallen.dk/haw-paa-land/ . Checked 2026-12-09.

## 6. Aarhus Svømmestadion — next edition (was: window after 2027-01-03 unpublished)

**RESOLVED — the operator page now carries dated changes through 16 Jan 2027.**
- Source: https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider
  (Aarhus Kommune, fetched 2026-12-09). Normal hours UNCHANGED:
  Mon–Fri 07:00–14:00 + 15:00–21:00; Sat 08:00–17:00; Sun 09:00–17:00.
  Ticket sales close 45 min before close; out of the pools 20 min before close;
  out of wet areas 15 min before close. Children 8–14 need a swim pass to come alone.
  50 m pool: long course Mon + Thu–Sun, short course (split) Tue + Wed.
- Changes list (verbatim, 2026-12-09):
  - 7 Dec: short course (lane arrangement only — already past, Mon 7 Dec 2026)
  - 16, 17, 18 and 21 Dec: hall opens 15:00 only
  - 10 Jan 2027: hall CLOSED (Midt Øst Cup)
  - 15 and 16 Jan 2027: pool converted to short course (AGF club championships)
- Christmas hours (verbatim): 23 Dec 09:00–17:00; 24–26 Dec CLOSED;
  27–30 Dec 09:00–17:00; 31 Dec CLOSED; 1 Jan CLOSED.
- **New vs the catalogue snapshot:** the catalogue (validTo 2027-01-03, from the
  PR #8 Aarhus adapter) already has the Dec late-openings and Christmas hours,
  but NOT the 10 Jan 2027 closure or the 15–16 Jan short-course days. Round-2
  adapter extends the edition to **validTo 2027-01-16** (last dated change) and
  adds the 10 Jan closure + 15–16 Jan short-course exceptions (pool split to
  25 m those days: Kortbane group instead of Langbane). Catalogue id
  `dk-aarhus-svoemmestadion` confirmed.
- Sources: https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider .
  Checked 2026-12-09.

## 7. Slagelse Svømmehal — NO adapter (was: 403, re-check after 3 Jan 2027)

**BLOCKED — still 403, and the live day-by-day hours now conflict with the
August-2026 summary in round 1 §4.1. Do not build a parser on the August summary.**
- Live fetch still HTTP 403: curl 2026-12-09 AND browser.open 2026-12-09
  (access denied). The site blocks automated fetches; Lenovo raw-HTML capture
  is the only way to validate selectors.
- The search index DOES return the current hours page text, and it shows a
  PER-DAY timetable that differs from the August-2026 "Ændringer" summary:
  e.g. one day shows "05.30–09.45 + 14.00–17.30", another "05.30–07.40 +
  14.00–17.30", another "05.30–07.40 + 13.30–17.30" — vs the August summary
  (Mon–Wed 05:30–08:00 + 13:30–17:30; Thu 05:30–08:00 + 09:30–17:30;
  Fri 05:30–14:00; Sat–Sun 07:00–15:30). The day blocks carry lane/basin
  reservations (25 m basin lanes taken, diving pool closed for aquafitness,
  warm-water pool closed at times, pensioner/baby-swim windows) and read like
  a specific week's schedule, not a stable weekly pattern. The August summary
  may be stale; round 1 §4.1's hours must NOT be treated as current without a
  fresh capture.
- Renovation (operator Facebook via globgov, 27 Sep 2026 — same dates as round 1,
  re-confirmed): diving pool closed weeks 45–48, reopened week 49; **25 m pool
  closed weeks 48–53, reopens week 1 (4 Jan 2027)**; practice pool closed
  weeks 1–4, reopens week 5. Hall otherwise open; Korsør open as normal.
  (A 15 Oct 2026 power-outage closure was resolved the same day — not relevant.)
- **Re-check after 4 Jan 2027** (25 m reopening) on Lenovo: fresh capture of the
  day-by-day hours page, then build the parser from THAT capture. Catalogue id
  `dk-slagelse-svoemmehal` confirmed.
- Sources: https://svoemmehal.slagelse.dk/breaking/abningstider/slagelse-svoemmehal-aabningstider/
  (403, search-index text used instead) ;
  https://svoemmehal.slagelse.dk/breaking/abningstider/aendringer-i-aabningstider-fra-august-2026-slagelse-svoemmehal/
  (August summary — possibly stale) ;
  https://www.globgov.com/DK/Slagelse/100285126974248/Slagelse-Sv%C3%B8mmehal
  (27 Sep + 15 Oct 2026 posts). Checked 2026-12-09.

## 8. Status re-checks (closures/openings)

### 8.1 Helsingør Svømmearena — reopening?

**STILL CLOSED, no reopening date. No change since round 1.**
- Helsingør Avis (~4 Dec 2026): hall closed since 2 Oct 2026 (poor indoor
  climate); ventilation tests meet requirements; cold-water tub still struggles
  to get cold enough; basement concrete repairs ~21 m DKK (only 14 m extra
  allocated); overspend now 4–5 m DKK; solar panels Nov–Dec. No reopening date.
- Helsingør Svømmeklub site: "Svømmehallen er fortsat lukket. Vi melder ud så
  snart der er nyt." (The 30 Oct hall notice promising phased reopening late
  week 46 did NOT happen; DM Short Course 17–20 Dec moved away, announced 3 Dec.)
- Sources: https://helsingoravis.dk/article/helsingor-svommehal-til-198-millioner-kr-er-lukket---uklart-hvornaar-den-aabner-69396 ;
  https://svommeklubben.dk/ . Checked 2026-12-09.

### 8.2 Lyngby Svømmehal — closure 14 Dec 2026

**CONFIRMED, no change. Last public day 13 Dec 2026; reopening 1 Sep 2027.**
- Operator hours page (checked 2026-12-09): extended hours 1–13 Dec 2026
  (Mon/Wed/Fri 06:30–12:00; Tue/Thu 15:00–20:00; Sat/Sun 10:00–14:00);
  "svømmehallen lukker den 14. december 2026 grundet tagrenovering.
  Svømmehallen forventes at åbne 1. september 2027."
- New since round 1: Lyngby-Taarbæk Dagblad (~5 Dec 2026) — the roof project
  may get 2.5 m DKK extra (total 42 m DKK); contractor bids came in over budget;
  council decision pending; without it the contract cannot be signed. Work still
  planned to start Dec 2026 as scheduled. No change to closure/reopening dates.
- Sources: https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal ;
  https://lyngby-taarbaekdagblad.dk/article/svommehal-og-hal-3-i-lyngby-idraetsby-kan-faa-25-millioner-kr-ekstra-til-tage-70543 .
  Checked 2026-12-09.

### 8.3 Sjørring Svømmehal — hours page stale?

**NO CHANGE — still contradictory, still no day/time for the Thursday free swim.**
- Operator hours page (re-checked 2026-12-09 via search index) still lists only
  Mon 17:00–17:45 public swim (20 kr). The 22 Oct 2026 notice ("Fri svømning
  starter igen torsdag i uge 43") still has no day/time anywhere found; the
  centre's front page and globgov mirror show nothing newer. A sportogfitness.dk
  listing shows "Bemanding i uge 43" Thu 16:00–18:00 — that is STAFFING, not pool
  hours; do not use it as hours. Needs a fresh check of the centre's
  Facebook/notice board. No catalogue id (not in catalog.v1.json).
- Sources: https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal ;
  https://www.globgov.com/DK/Thisted/592344447290924/Sj%C3%B8rring-Idr%C3%A6ts--%26-Kulturcenter .
  Checked 2026-12-09.

### 8.4 Strandby Skole / Hjortebro Svømmehal — no re-check needed

- Both were RESOLVED in round 1 as not public (Strandby: dormant, closure
  decision pending 31 Mar 2027; Hjortebro: club/school-only). Nothing in round 2
  suggests either changed; no adapter for either. Re-check Strandby after 31 Mar 2027.

## 9. Venues that remain truly unknown after round 2

*(venue, what was tried in round 2, what is still missing)*

- **Erritsø Idrætscenter** — temp conflict 27.5 vs 26.5 °C on the operator's own
  site; pages carry no dates/Last-Modified; no third operator source. Needs
  operator clarification.
- **Slagelse Svømmehal** — live page 403s; search-index day-by-day hours conflict
  with the August-2026 summary; 25 m pool closed until week 1 2027. Re-check
  after 4 Jan 2027 on Lenovo with a fresh capture.
- **Skansen, Aalborg** — 50 m pool water temp still unknown (no source states it).
  New sauna opening day in Aug 2026 unpublished (only "during August" + in use
  by 8 Oct 2026).
- **Hvide Sande "Haw på land"** — opening planned 27 Dec 2026; not yet open.
  No public hours for the new outdoor area published yet. Verify after 27 Dec.
- **Sjørring Svømmehal** — Thursday free-swim day/time still unknown; hours page
  may be stale since 22 Oct 2026.
- **Sorø Svømmehal / Helsebad** — RESOLVED in round 2 (hours operator-confirmed),
  but: not in the catalogue (no id — adapter uses provisional
  `dk-soro-svoemmehal`); svomning.dk's "25 m / 6 baner" conflicts with the
  operator's 24×12.5 m / 2 lanes (operator wins).
- **Fladså Svømmehal** — RESOLVED in round 2 (hours + prices from operator
  posters). Diving facilities still unknown (none stated). Sauna gus is
  Fridays 17:00–17:40 (50 kr) — confirmed.
- **Aarhus Svømmestadion** — next edition resolved through 16 Jan 2027; the
  window after 16 Jan is unpublished — re-check for the next edition then.

### Carry-forward (unchanged from round 1 — not attempted in round 2)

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
- Round-2 resolutions: Sorø hours (operator-confirmed), Fladså hours + prices
  (operator posters read as images), Skansen new sauna (in use by 8 Oct 2026),
  Aarhus next edition (through 16 Jan 2027), Lyngby/Helsingør re-confirmed unchanged.
- Round-2 adapters built (see `../../adapters-2026-12-09/round2/denmark/`):
  Sorø (new), Fladså (new, image-pinned), Aarhus Svømmestadion next edition
  (extends the PR #8 Aarhus adapter's window 2027-01-03 → 2027-01-16).
  Slagelse deliberately NOT built (403 + conflicting hours + renovation closure).
- No GitHub writes were made. No branches, pushes, PRs or catalogue edits.
