# Finland batch research — municipalities F–J (69/69 complete)

Research-only documentation. **No catalogue seed changed, no existing file
edited, no script changed in this PR.** All facts were checked
2026-12-08/09 against official municipal/operator pages first, LIPAS
(`api.lipas.fi`) second, operator booking systems third. Aggregator sites
(uinti.info, huts.fi, saunahaaste.fi, VisitFinland, etc.) were used only as
leads, labelled secondary/low-confidence where mentioned. `unknown` means
checked and not published online — nothing was guessed. Every per-venue
entry in the working notes carries its source URL and checked date.

This is the Finland batch-research set on the single Finland branch
(`finland-data-quality-2026-12-09`). PR #3 holds Batch 1/2 (Lahti, Kuopio,
Pori, Tampere, Jyväskylä, Turku), the LIPAS triage, the draft municipal
adapters and the Lenovo deployment guide. The companion files in this PR
hold batches A–E / K–M checkpoint / S–T / U–Ö
(`docs/finland-batch-research-2026-12-09.md`) and N–R
(`docs/finland-batch-n-r-2026-12-09.md`).

## Counts

- **Venues in scope: 69. Done: 69 (100%). Not done: 0.**
- Fully verified: 61. Partial: 7 (Helsinki Fressi Clubhouse,
  Kulttuurisauna, St. George Care, Kämp Spa; Hyvinkää Veteraanitalo;
  Hämeenlinna Aulangon ulkoilumajan sauna; Joutsa Leivonmäki).
  No-online-source: 1 (Helsinki Sotainvalidien sauna — no public
  hours/prices/booking found; needs an operator-site check or phone call,
  not another web search).
- Scope: Haapavesi 1, Hailuoto 1, Hamina 1, Hanko 1, Heinola 3, Heinävesi 1,
  Helsinki 31, Hollola 1, Huittinen 1, Hyvinkää 2, Hämeenkyrö 1,
  Hämeenlinna 6, Iisalmi 2, Iitti 1, Ikaalinen 2, Ilmajoki 1, Ilomantsi 1,
  Imatra 2, Inari 3, Janakkala 1, Joensuu 2, Joutsa 1, Juva 1, Jämsä 2.
- Excluded per scope: Batch 1/2 municipalities, already-reviewed Forssa,
  Haapajärvi, Harjavalta, Isokyrö, Järvenpää, and Espoo/Vantaa/Oulu
  live-adapter venues.

## Key findings

- **Helsinki (31 venues):** city halls share pricing (68+ swim free
  Mon–Fri 11–15; single swim €6.00, Mäkelänrinne €7.20, Vuosaari €6.50)
  and shared Christmas exceptions (24–25.12 closed, 26.12 Sunday hours,
  31.12 close 17.00, 1.1 closed, 6.1 Sunday hours). Mäkelänrinteen
  uintikeskus: 50 m 27 °C (5×50 m + 10×25 m lanes), diving/water-running
  pool, **10 m diving tower**. Itäkeskus: 50 m 27–28 °C, teaching 29 °C,
  therapy 31 °C, cold 15 °C, bubble 33 °C — **hall to close for
  renovation ~2027, reopen est. early 2030 (secondary)**. Yrjönkatu:
  one 25 m 27 °C pool, 3 lanes, **sex-segregated days** (women Mon/Wed/Fri/
  Sun, men Tue/Thu/Sat), swimwear optional. Kumpulan maauimala and
  Uimastadion (50 m, 6 lanes) are summer-only; Uimastadion is under
  tiling renovation, aiming to reopen May 2027. Vuosaari pool area 1
  closed 06/2026–01/2027, reopens 25.1.2027. Allas Pool: outdoor floating
  sea-pool, warm pool 27 °C, seawater pool ~6–7 °C in winter; Christmas
  hours published (24.12 7–17.30, 25.12 9–21, 31.12 6.30–21, 1.1 8–21).
  Sompasauna: **free, 24/7/365**, self-service, 3 wood-heated saunas.
  Membership-only (no day ticket): Forever Töölö, Fressi Clubhouse.
  Treatment/package-only (no day ticket): St. George Care, Kämp Spa.
  Booking-only pools: Kampin liikuntakeskus, Oltermannikeskus (rental
  only). Hamina hall note: closed Oct–Nov 2026 (Pseudomonas), reopened
  6.11.2026.
- **Hämeenlinna (6):** Hämeenlinnan uimahalli 25 m / 8 lanes / 27 °C,
  25 m multipurpose 28 °C, diving pool 4 m, adjustable-bottom 30 °C;
  detailed accessibility (lift, bookable accessible changing room with
  own washroom+sauna, ramp, pool stairs). Lammin uimahalli 25 m / 4 lanes
  27 °C, therapy 29 °C (Sat 31 °C) — operator temps 29/31 °C differ from
  LIPAS 28/30 °C, operator preferred. Ahveniston maauimala: 50 m / 8 lanes
  ~26 °C, **10 m diving tower** (5 platforms), season ended, reopens late
  spring 2027. Scandic Aulanko: 25 m lap ~28 °C, multipurpose ~33 °C,
  lagoon ~37 °C, 7 saunas, **annual maintenance closure 30.3–16.4.2027**.
  Lauteet: ticket + advance booking required (1.5 h sessions, PIN entry).
- **Heinola:** Heinolan uimahalli 25 m / **6 lanes** / 27 °C, children
  30 °C, therapy 30 °C, bubble pool 34 °C. Vierumäki 25 m / 5 lanes
  ~27 °C, teaching 30 °C, paddling 34 °C, cold 7–11 °C; **closed
  14–17.12.2026 maintenance, reopens 18.12**; full Christmas hours
  published. Kumpeli Spa: adults-only, **price discrepancy between two
  operator pages** (€24/€26 vs €23/€25 weekday).
- **Hyvinkää Sveitsin uimala:** indoor 25 m / 6 lanes / 26.5 °C + new wing
  25 m / 5 lanes / 26.8 °C; outdoor (summer) 50×18 m, diving pool 5.5 m
  with 1/3/5/10 m boards; in winter the outdoor diving pool is the
  cold-water pool. Christmas: open 24–26.12 10.30–19, 1.1 10.30–19.
- **Iisalmi Saukko (opened 2023, six pools):** 25 m / 6 lanes / 28 °C,
  diving pool 11.2 m 28 °C, teaching 9.5 m 30 °C, multipurpose 13 m 30 °C,
  hot tub 7.9 m 30 °C, wading 7.9 m 30 °C; **baby swimming yes**
  (€25/session); 3 m tower + 1 m board. Christmas hours unknown (not on
  operator page).
- **Joensuu (2 halls, one city site):** Rantakylä 25 m / 6 lanes / 26 °C
  (operator; LIPAS 27 °C) — **closed 23.12–1.1**. Vesikko 25 m 26 °C,
  diving pool 13 m 26 °C (3.8 m deep), multipurpose 28 °C with slide;
  **sauna unknown — not stated on the operator page (checked-and-absent,
  do not assume)**. Catalogue 23.12 interval 6.30–14.00 was ticket-sales
  end, not closing — operator page 6.30–15 used.
- **Imatra:** Imatran uimahalli 25 m / 5 lanes / 28 °C, covered passage to
  the Vuoksi river (winter open-water swim); **men's steam sauna closed
  due to a fault (2026-12-08)**. Imatran Kylpylä (Taikametsä): 16 pools
  ~1,500 m², temps ~8–38 °C (secondary), 80 m slide; "open every day of
  the year" but exact Christmas hours not published.
- **Inari (3):** Holiday Club Saariselkä spa **closed since 21.3.2024**
  (structural damage); renovation started 19.4.2026; new spa est. spring
  2027 (secondary only). Ivalon uimahalli **closed Feb 2026, est.
  reopening late summer 2027**; catalogue address Leiritie 37 is outdated
  — operator page gives Saarineitamontie 60. Kiilopään savusauna: public
  sessions Mon–Sat in winter, released weekly.
- **Hamina Linnoituksen uimahalli:** 25 m 28 °C, 11 m 28 °C,
  multi-purpose 7×7 m 30–31 °C (pool lift), bubble pool 30–31 °C, cold
  8 °C; outdoor 12.5×5 m + outdoor bubble pool. Full Christmas hours.
- **Hanko Regatta Spa:** 25 m 27 °C, therapy 32 °C, cold 6 °C; day ticket
  outside summer only (summer 19.6–16.8 guests/shareholders only; Sat
  public 10–14 only); spa open 24–26.12 10–16.
- **Ilmajoki Pore:** 25 m / 4 lanes / 28 °C, therapy 10 m 30 °C, teaching
  5 m 28 °C, wading 5 m 30 °C, cold 10 °C; baby swimming yes (regular
  schedule not published).
- **Ilomantsi:** 25 m / 4 lanes / 26 °C (operator; LIPAS 27 °C), therapy
  5 m 31.9 °C, hot tub 31.9 °C; **maintenance closure 11–17.1.2027**.
- **Janakkala Tervakoski:** 25 m / 5 lanes / 29 °C, teaching 8×5 m 30 °C,
  hot tub 33 °C; Christmas hours secondary only (uinti.info) — **verify
  on operator page**.
- **Juva Sampola:** big pool 4×25 m lanes 27 °C, therapy 32 °C, hot tub
  32 °C, cold pool, wading 32 °C; **5 traditional saunas**; baby swimming
  yes (guided Sun 9–11, €15, not in summer).
- **Jämsä Koskikara:** 25 m / 3 lanes / 27.5 °C, therapy 10×6 m 32 °C,
  children's 6×6 m 32 °C; summer lake swim, winter ice hole.
- **Jämsä Saunakylä:** 20+ historical smoke saunas (world's largest
  collection); **catalogue id "fi-jyvaskylan-saunakyla" looks like a typo
  (Jyväskylä vs Jämsä) — flag for catalogue fix**; Christmas sauna
  19.12 15–17, €30, advance registration, min 20 participants.
- **Heinävesi allasosasto:** one 12×6 m 29 °C pool; **booking-only, no
  drop-in, no lifeguard**; min 2 people, 1.5 h slots, door code by SMS/email.
- **Hollola:** 25 m / 4 lanes / 27 °C, curved/therapy 17×7 m 30 °C (pool
  lift), children's 28 °C, cold pool (new 2026); reopened 2.2.2026 after
  renovation. **31.12 close discrepancy: 6–15 (PDF) vs 6–14 (hollola.fi
  page).**
- **Huittinen:** 25 m 28 °C / 4 lanes (secondary), children's 30 °C,
  leisure 30 °C, cold 5–6 °C; chair lift + wheelchair lift.

## Adapter candidates (11 distinct sites)

1. **Helsinki — liikunta.hel.fi / palvelukartta.hel.fi** — 4 city halls +
   2 outdoor pools + Kampin pool; one stable municipal system, structured
   hours. **Strongest.**
2. **Helsinki — urheiluhallit.fi** — all 7 Urheiluhallit halls, per-hall
   hours pages (JS-rendered "Näytä aukioloajat" buttons — parseability to
   verify on the Lenovo).
3. **heinola.fi** (single venue), 4. **hyvinkaa.fi** (Sveitsin uimala,
   single venue), 5. **hameenlinna.fi** (two hall pages + one shared
   exceptions page), 6. **iisalmi.fi** (Saukko, single venue),
   7. **ilmajoki.fi** (Pore page + exceptions PDF), 8. **imatra.fi**
   (hall page, hours + exceptions on one page), 9. **janakkala.fi**
   (single venue), 10. **joensuu.fi** (both halls, one city site —
   strongest in chunk 9), 11. **jamsa.fi** (Koskikara, single venue).
   Low value: Heinävesi Asio booking calendar (booking availability, not
   hours).

All are candidates only: one adapter per city site, not per pool, and
**HTML selectors must be verified against live HTML on the Lenovo
publisher with Playwright before any adapter is wired** into
`scripts/prepare-nordic-catalogue.mjs` (see PR #3's Lenovo guide).
No adapter in this PR is wired, and no existing adapter guard was touched.

## Open questions

- **Christmas hours still unknown:** Kumpeli Spa; Saukko (Iisalmi);
  Ikaalinen spa (image-only notices — needs a live-browser check); Runni;
  Rantasauna (Iitti); Sampola (Juva); Lauteet; Scandic Aulanko;
  Kulttuurisauna; Löyly; Uusi Sauna; Forever Töölö; Heinävesi slots;
  Leivonmäki; Haapavesi (beyond 24.12); Kauhtuan sauna; Aulangon sauna;
  Tervakoski 1.1/6.1 (secondary only); Vesikko 6.1; Koskikara 6.12;
  Ilomantsi 31.12 (assumed normal).
- **Price discrepancies to resolve:** Kumpeli Spa (€24/€26 vs €23/€25
  operator pages); Hollola 31.12 close 6–14 vs 6–15; Aulangon sauna
  slot/price (1 h €9/€6 vs 1.5 h €12); Iitti Rantasauna €10/€5 operator
  vs €12.50/€6 secondary; Lammi operator temps 29/31 °C vs LIPAS 28/30 °C
  (operator preferred); Joensuu halls operator temps 26 °C vs LIPAS 27 °C
  (operator preferred).
- **Prices only from secondary sources:** Ilmajoki Pore (uinti.info),
  Koskikara adult €9.15 (saunahaaste.fi), Kauhtuan sauna (huts.fi),
  Huittinen 4 lanes (myhuittinen.fi), Hyvinkää baby swim
  (matkakohteet.fi), Saukko diving tower 3 m (uinti.info).
- **Sauna unknown:** Vesikko (not stated on operator page — verify, do
  not assume); SYK and Lauttasaari halls (sauna existence); Kampin pool.
- **No-online-source:** Sotainvalidien sauna (everything); Saunakylä
  operator phone/email; Villa Vihta operator phone/email; Saukko email.
- **Catalogue fixes flagged:** Ivalon uimahalli address Leiritie 37 →
  Saarineitamontie 60; Saunakylä id "fi-jyvaskylan-saunakyla" typo (Jämsä,
  not Jyväskylä); Vesikko catalogue 23.12 interval was ticket-sales end,
  not closing time.
- **Browser-only follow-ups:** Ikaalinen spa Christmas hours (image-only
  notices); urheiluhallit.fi JS-rendered hours parseability; Sotainvalidien
  sauna operator-site check.

## What this PR does NOT do

- **No catalogue seed changed** (`public/pilots/fi/catalog.v1.json`
  untouched). Pool facts, contacts and amenities in this document are
  research notes for the reviewed-seed path; applying them to the seed
  needs the schema decisions from PR #3 (validator lines for `lanes` and
  `reservationOnly`, `swimLength` vs `length` drift, accessibility detail
  storage, source-precedence rule) and a route for editing the 1.6 MB seed.
- **No scripts changed.** The draft adapters in PR #3 are unchanged; the
  11 adapter candidates above are not implemented or wired here.
- **No HTML selectors verified.** Every adapter candidate needs Lenovo
  Playwright validation against live HTML before wiring.
- **No live-publisher state verified.** Timers, last successful run per
  market and `publication.json` can only be checked on the Lenovo machine
  (see `docs/lenovo-finland-deployment.md` in PR #3).
- **Not covered here:** K–M has 54 venues left (resume list in
  `docs/finland-batch-research-2026-12-09.md`). Per-venue working notes
  for this batch are kept in the workspace and can be added under `docs/`
  in a follow-up if wanted.

## Method note

Sources in priority order: 1) municipal/operator official page,
2) LIPAS / national registry, 3) operator booking system. Aggregators are
leads only, labelled low-confidence/secondary when mentioned. LIPAS was
fetched for 50 unique IDs in this batch; LIPAS has no lane counts — lanes
only where an operator page states them. One oddity: LIPAS pool lengths
sometimes disagree with the operator (e.g. Mäkelänrinne 52 m vs operator
50 m) — operator figure used. Catalogue URLs that were dead, changed or
incomplete were replaced with the current official page and the change
noted per venue. Facts carry source URL + checked date in the working
notes; this document summarises them.
