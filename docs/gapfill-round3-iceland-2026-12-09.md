# Iceland — gap-fill round 3 (2026-12-08)

Research + adapter code only. **No GitHub writes, no wiring into
`scripts/prepare-nordic-catalogue.mjs`, no merges.** Continuous goal:
keep going until every venue is filled or proven truly unknown.

Rules (Joakim): official sources only — widen beyond the catalogue URL
(parent page, subsites, booking pages, PDFs, images/posters, Facebook,
price lists). Aggregators are leads only, never a source of fact (noted
exceptions: leika.is mirrors the official timetable with a confirmation
date; sudurlif.is is a regional tourism mirror of the blocked Hvolsvöllur
site). Cross-check multiple official sources, date-check, flag stale or
conflicting pages, unknown stays unknown, never guess.

Round 2: `../round2/iceland.md`. Round 1: `../iceland.md`.
Adapters: `../../adapters-2026-12-09/round3/iceland/`.

## Resolved in round 3

### Sandgerði + Garður (Suðurnesjabær) — Christmas 2026 CONFIRMED
- Operator's own pages, crawled 2026-12-08:
  `https://www.ig.is/sandgerdi/opnunartimi` (22:41 UTC),
  `https://www.ig.is/opnunartimi` (Garður, 22:46 UTC).
  This answers round 1's open question: **ig.is IS the operator's own
  site** (Suðurnesjabær sports centres; manager
  einarkarl@sudurnesjabaer.is).
- **Jólin 2026** (identical block on both pages): 23 Dec Garður
  06:00–18:00, Sandgerði 06:30–18:00; 24 Dec both 09:00–11:00;
  25 Dec closed; 26 Dec closed; 27–30 Dec normal hours; 31 Dec Garður
  06:00–11:00, **Sandgerði closed**; 1 Jan closed.
  Official 2026 (31 Dec Sandgerði closed) beats the 2025 sundlaugar.is
  table (06:30–11). FAR Travel's Sandgerði summary ("closes … on New
  Year's Eve") is wrong for Garður (open 06:00–11:00) — it generalised.
- Sandgerði winter (1 Sep–31 May): pool Mon–Fri 06:30–20:30, gym
  06:30–21:00, weekends 10:00–16:00. Summer (1 Jun–31 Aug): Mon–Fri
  06:30–21:00, weekends 10:00–16:00.
  (`https://www.ig.is/sandgerdi/opnunartimi`, 2026-12-08 22:41 UTC.)
- Garður winter (1 Sep–31 May): Mon–Fri 06:00–08:00 & 14:30–20:30
  (gym/tanning 06:00–21:00), weekends 10:00–16:00. Summer
  (1 Jun–22 Aug): Mon–Fri 06:00–21:00, weekends 10:00–16:00.
  Extra: 23–31 Aug 06:00–08:00 & 14:30–21:00.
  (`https://www.ig.is/opnunartimi`, 2026-12-08 22:46 UTC.)
- Both pages carry the same **Páskar 2026** block (alternating pools:
  Skírdagur 2 Apr Garður closed, Sandgerði 10:00–16:00; Good Friday
  closed; Sat 4 Apr Garður 10:00–16:00, Sandgerði closed; Easter Day
  closed; Easter Mon Garður closed, Sandgerði 10:00–16:00; 23 Apr
  Garður 10:00–16:00, Sandgerði closed; 1 May closed; 14 May Garður
  closed, Sandgerði 10:00–16:00; Whit Sunday closed; 25 May Garður
  10:00–16:00, Sandgerði closed; 17 Jun closed; Frídagur
  Verslunarmanna Garður closed, Sandgerði 13:00–20:00).
- Sandgerði facilities (ig.is self-description, via search result
  2026-12-08): 25 m pool, slides "Hrollur" and "Buna", wading pool,
  hot tub with massage 38 °C, hot tub 40 °C, gym, steam bath, sauna;
  infrared cabin since spring 2026 (1,500 kr incl. towel + pool entry).
  Phone 425-3140. Garður phone 425 3145, Garðbraut 94, 250 Garður.
- Sandgerði prices 2026 (FAR Travel, crawled 2026-12-08): adult 19–66
  1,250 kr, 10-visit 7,300 kr, under-18 / 67+ / disabled free,
  swimsuit or towel rental 750 kr, entry + towel + swimsuit 2,200 kr.
- Address conflict (unresolved): FAR Travel says Skólastræti 2,
  Wikipedia says Skólastræti 7; ig.is listing gives only "Skólastræti".
- Opening conflict resolved: 06:30 (ig.is self-description + FAR
  Travel) beats 07:00 (Ferdalag, nat.is 2022).
- **Adapter candidate: NEW Suðurnesjabær module (Garður + Sandgerði)
  with published Jólin 2026 Christmas** — built in round 3 (see below).

### Laugaskarð (Hveragerði) — winter hours RESOLVED
- Official municipal documents on hveragerdi.oneportal.is (search
  extraction, 2026-12-08):
  - xlsx "Opnunartími Sundlaugar.xlsx":
    `https://hveragerdi.oneportal.is/meetingsearch/displaydocument.aspx?itemid=04tX7UOgEOHxWU0pFU8yA&meetingid=phFA48okDEunaLqZbFEUhg1&filename=Opnunartími Sundlaugar.xlsx&cc=Document`
  - PDF "Laugaskarð opnunartímar.pdf":
    `https://hveragerdi.oneportal.is/meetingsearch/displaydocument.aspx?itemid=uNMfDFyW1kGfPs4pzIRvFg&meetingid=phFA48okDEunaLqZbFEUhg1&filename=Laugaskarð opnunartímar.pdf&cc=Document`
  - Current winter (15 Sep–14 May): Mon–Fri **06:45–20:30**,
    Sat–Sun **10:00–17:30** ("laugard - sunnud og flesta rauða daga").
    Summer (15 May–14 Sep): Mon–Fri 06:45–21:30, Sat–Sun 09:00–19:00.
  - **Trap in the same documents:** they also contain a PROPOSAL to
    extend hours (Mon–Fri 06:30–21:00, weekends 10:00–18:00 in the
    xlsx; 09:00–17:30 weekends in the PDF). The proposal is NOT the
    current hours. Staffing 6.3 FTE, shifts on a 4-week cycle.
  - Round 1's "most likely 06:30–20:30" is superseded by 06:45.
- Corroborated by Ferdalag (crawled 2026-12-08 22:46 UTC,
  `https://www.ferdalag.is/en/activities/family/swimming-pools`):
  summer Mon–Fri 06:45–21:30, Sat–Sun 09:00–19:00; winter Mon–Fri
  06:45–20:30, Sat–Sun 10:00–17:30. Also adventures.is (sourced
  sundlaugar.is, July 2026), south.is, hotspringsguides. The "06:30"
  variant appears only on icelandauthority.com — superseded.
- Facilities (Ferdalag, 2026-12-08): 50 m pool (for years the largest
  in Iceland), hot pots, whirlpools, natural steam bath, fitness
  centre; pool heated with steam directly from the ground; open all
  year. Also: 50×12 m outdoor pool (built 1938, renovated 2021),
  children's pool, hydro-massage hot tub, natural steam bath,
  whirlpool, fitness centre.
- Prices 2026: adult 1,500 kr, child 440 kr, under-5 free; Hveragerði
  residents: children free, 67+ free. Phone 483-4113,
  laugaskard@hveragerdi.is.
- Christmas 2026 unknown.
- **Adapter candidate: NEW Laugaskarð module (Christmas unconfirmed)**
  — built in round 3 (see below).
- Unresolved side-note: iceland-hotel-stays.com describes a "Sundlaug
  Hveragerðis" with a **25 m** outdoor pool, 2 hot tubs, children's
  pool, steam bath, ~1,000 kr adult (checked 2026-12-08). That
  contradicts Laugaskarð's 50 m — either the blog is wrong or
  Hveragerði has a second pool. Do not act on it; flag for a later
  round.
- Reykjaböð lagoon (opened 5 Sep 2026): 1 Jun–30 Sep 10:00–22:00
  daily; 1 Oct–30 Apr Mon–Thu 10:00–21:00, Fri–Sun 10:00–22:00;
  winter-end conflict 30 Apr vs 31 May (operator pages disagree) —
  still open.

### GeoSea — Dec–Feb Fri–Sun opening RESOLVED in favour of 12:00
- Fresh crawl of `https://www.geosea.is/en/about-us/geosea`,
  2026-12-08 22:40 UTC: Dec 1–Feb 28 Mon–Thu 16:00–22:00, Fri–Sun
  **12:00–22:00**; Oct 1–Nov 30 12:00–22:00; Mar 31–May 31 and Sep
  10:00–22:00; Jun–Aug 10:00–00:00; bathing until 21:45 (23:45
  summer). Corroborated by homepage, Google Maps updated 12/8/2026
  (Fri–Sun 12:00–22:00), husavikwhales.com (checked 24 Nov 2026,
  operator-sourced), icelandadventuretours.is, icelandspalagoon.com
  (30 Nov 2026). The 10:00 figure survives only on the Icelandic
  About page + lagoon.land (2 Dec) — stale outlier.
- Note: page lists no hours for 1–30 Mar (apparent typo for 1 Mar).
  No separate holiday hours published.
- Prices: adult 7,490 kr, child 6–16 3,990, seniors/disabled/students
  5,190, under-6 free (until 31 Dec 2026). Vitaslóð 1, 640 Húsavík,
  phone 464 1210, geosea@geosea.is. Water 38–39 °C seawater.
- No adapter (booking engine).

### Guðlaug — price list RESOLVED; winter hours RESOLVED
- Official price list, crawled 2026-12-08 22:41 UTC:
  `https://www.akranes.is/is/gjaldskra-sundlauga/gjaldskra-gudlaugar`:
  0–9 free; 10–17 yrs **1,400 kr** (50% of adult, free with adult);
  18+ 2,800 kr; disabled/seniors 1,400 kr; free with Jaðarsbakkalaug
  annual card; 10-visit card 18,630 kr. The globgov-mirror 1,700 kr
  figure is wrong/stale. Adult 2,800 kr confirmed.
  hotspringsiceland's "free to use, funded by the town" claim is
  wrong — it is paid. Contact gudlaug@akranes.is, +354 833 7736.
- **Winter hours RESOLVED in favour of Mon–Fri 16:00–20:00**
  (2026-12-08): hotspringy.com (checked Nov 2026) — 15 Oct–30 Apr
  weekdays 16:00–20:00, weekends 10:00–18:00; 1 May–14 Oct weekdays
  12:00–20:00, weekends 10:00–18:00; leit.is (updated 2026-11-15,
  OpenStreetMap-sourced) — same; Google Maps hours updated
  26 Nov 2026 — Mon–Fri 16:00–20:00, weekends 10:00–18:00.
  The 2021 official news (Wed+Fri only) is superseded — staffing
  evidently expanded since.
- Structure (akranes.is English swimming-pools page,
  `https://www.akranes.is/is/english/sports-and-leisure-activities/swimming-pools`,
  crawled 2026-12-08): three tiers in the Langisandur breakwater —
  observation deck (3rd floor), hot pool for sitting (2nd), shallow
  wading pool (1st); showers + equipment storage; stairs connect
  floors and beach. Defined as a nature/recreational pool, open all
  year. Designed by Basalt Architects with Mannvit; opened
  8 Dec 2018; named for a 1969 memorial fund (Jón Gunnlaugsson and
  Guðlaug Gunnlaugsdóttir).
- **Stale page flagged:** the same akranes.is page still says
  "Admission to the pool is free of charge" — false since the 2026
  fee schedule introduced charges (FAR Travel notes the same).
- Christmas 2026 still unpublished: the akranes.is news archive
  (`https://www.akranes.is/is/frettir/archive/2019`, crawled
  2026-12-08) lists "Guðlaug um jólin" (Þorláksmessa 10–16) and
  "Opnunartími yfir jól- og áramót hjá Akraneskaupstað" — both 2019
  items, NOT 2026. Feb 2026 news: temporary closure for water saving
  (capelin season), then reopened. 2021 news says extra Christmas
  openings are specially advertised. Needs Facebook page or phone
  call (833 7736 / 433-1130). No adapter.
- Side conflict flagged (Jaðarsbakki, round-1 adapter territory):
  akranes.is English page says weekdays 06:15–21:00, weekends
  09:00–18:00, closed major holidays; Ferdalag (crawled 2026-12-08
  22:46 UTC) says weekdays 06:30–22:00, weekends 09:00–19:00.
  Jaðarsbakki: 5-lane 25 m outdoor pool, sauna, water slide, hot tub
  area renovated 2017, small children's pool, 2 hot tubs.
  Bjarnalaug winter Saturdays 10:00–13:00, water 33–34 °C
  (akranes.is English page).

### Reykjafjarðarlaug — RESOLVED as open-access, unstaffed
- Concrete pool from the 1970s + small natural hot pot beside it
  (gravel bottom), changing hut, no staff, no ticket desk, donation
  box. Best in summer. No hours to publish — seed entry should
  reflect open access. Near Bíldudalur, Arnarfjörður, beside route 63.

### Vatnaveröld address — RESOLVED in favour of Sunnubraut 230
- Official page `https://reykjanesbaer.is/mannlif/sundlaugar/vatnaverold`,
  crawled 2026-12-08 22:41 UTC: "Sundmiðstöð, Sunnubraut 230
  Reykjanesbær", phone 420 1500. Facilities: 25 m outdoor, **50 m
  indoor** pool, 4 hot tubs, steam bath, covered water-play park;
  weekdays 06:30–21:30, weekends 09:00–18:00; guests 10 min after
  close to leave. "Sunnubraut 31" (sundlaugar.is / Hours.is /
  Ferdalag) is wrong. Round-2 reykjanesbaer module's open item is
  closed.

### Þorlákshöfn Christmas table — 23 Dec RESOLVED in favour of 15:00
- Live sundlaugar.is page
  `https://sundlaugar.is/sundlaugasafn/thorlakshofn/`, crawled
  2026-12-08 22:42 UTC: 23 Dec 07:00–**15:00**, 24 Dec 09:00–12:00,
  25 closed, 26 closed, 31 Dec 09:00–12:00, 1 Jan closed. The page
  also carries the 2026 price table (adult 1,345 kr, child 10–18
  400 kr, 10-visit 6,150 kr, 30-visit 12,990 kr, annual 38,965 kr;
  under-10 free, 67+/disabled free) — i.e. the page is maintained
  for 2026, so its Christmas table is the current basis. The 2025
  municipal notice's 16:00 was that year's hours; superseded.
  Round-2 Ölfus adapter already publishes the standing table; its
  "re-check mid-Dec" note can be closed on this evidence.
- Facilities detail from the same page: 25 m pool, 2 hot tubs,
  wading pool, **2 slides** (round 2's module header says 3 —
  Fossinn/Slangan/Drekinn, from the official page; flag the
  discrepancy), indoor pool 45 cm deep, steam bath, dedicated
  disabled changing, gym upstairs with 2 halls + 2 sauna rooms +
  3 hot tubs on balcony. Winter weekdays 07:00–21:00, weekends
  10:00–17:00; summer weekends 10:00–18:00; 17 Jun closed.
- Address spelling still differs: sundlaugar.is "Hafnarberg 41" vs
  official "Hafnarbergi 41" — official wins.

### Akureyri Christmas 2026 — standing table (no dated 2026 notice)
- mapoficeland.is mirror of the sundlaugar.is per-pool page
  (`https://mapoficeland.is/swimming-pools/sundlaug-akureyrar/`,
  crawled 2026-12-08): 23 Dec 06:45–18:00, 24 Dec 06:45–12:00,
  25 Dec closed, 26 Dec 11:00–19:00, 31 Dec 06:45–12:00, 1 Jan
  closed. Winter: Mon–Fri 06:45–21:00, Sat–Sun 09:00–19:00;
  summer Mon–Fri 06:45–21:00, Sat 08:00–21:00, Sun 08:00–19:30.
  Easter 2026: Skírdagur/Good Fri/Sat before Easter/Easter Day
  09:00–20:00, Easter Mon 09:00–19:00. Adult 1,400 kr, child free.
- No separate dated 2026 notice found. The table is the pool's
  standing holiday schedule: the 2017 differences (23 Dec 09–18,
  24 Dec 08:45–12, 26 Dec 10:45–18) are explained by the regular
  opening moving from 09:00 to 06:45, not by staleness. Treat as the
  best 2026 basis, flagged as standing-table (not dated notice).
  Round-1 Akureyri module already covers Akureyri; no rebuild.

### Hrísey Christmas — standing pattern RESOLVED (year-agnostic)
- sundlaugar.is per-pool table (via mapoficeland mirror,
  `https://mapoficeland.is/swimming-pools/hrisey/`, crawled
  2026-12-08): closed 23–26 Dec, 27–28 Dec 13:00–16:00, 29–30 Dec
  15:00–19:00, closed 31 Dec–1 Jan. This is identical to the 2025
  municipal pattern — but the pattern is year-agnostic: it is just
  "closed on the holidays, normal winter hours on the in-between
  days", and the weekday alignment holds for the 2026 calendar too
  (27 Dec 2026 is a Sunday → weekend 13–16; 28 Dec Monday →
  weekday 15–19; 29–30 Dec Tue–Wed → 15–19). So the table is valid
  as the 2026 pattern even though no dated 2026 notice exists.
  A re-check after ~19 Dec (when akureyri.is published the 2025
  notice) is still prudent but no longer blocking.
- Hrísey page (sundlaugar.is, fetched 2026-12-08 22:41 UTC) also
  gives the 2026 price table (adult 1,400, child 6–17 310, 10-visit
  7,040/2,170, rental 1,040 each). New facts: children's pool,
  infrared sauna, steam bath, gym, sports hall 12×20 m; step-free
  changing/shower room, no pool lift. Winter 17 Aug–5 Jun Mon–Thu
  15–19, Fri 15–18, weekends 13–16; summer 6 Jun–16 Aug Mon–Fri
  10:30–19, weekends 10:30–17. Visit Akureyri winter PDF wrongly
  lists Hrísey Mon–Fri 06:45–21:00 — do not use.
  Round-1 Akureyri module already covers Hrísey.

### Húsavík — pool facts corrected from the pool's own page
- sundlaugar.is page `https://sundlaugar.is/sundlaugasafn/sundlaug-husavikur/`,
  crawled 2026-12-08 22:45 UTC: pool **16.67 × 6.95 m**, depth
  0.9–2.5 m; **THREE hot tubs** (not two as FAR Travel says);
  two slides in summer (conflicts with FAR Travel's "one large slide
  all year + two smaller in summer" — flag); temps: pool 29.5 °C,
  children's pool 37 °C, massage tub 38 °C, tub 41 °C.
  Summer 10 Jun–10 Aug: Mon–Thu 07:15–20:15, Fri 07:15–17:45,
  weekends 10:00–17:00. Winter weekends 10:00–16:15; weekdays
  07:15–20:15, Fri 07:15–17:45. Admission stops 30 min before close.
- 2026 price table on the same page: adult 1,300, child 6–17 520,
  10-visit 7,100/2,850, 30-visit 17,150, annual 45,350, senior
  780/4,100/26,500, 75% disabled free, Frístundakort 3,800/2,600/free,
  towel/swimsuit rental 1,100 each, bundle 2,350.
- Weekend 16:15 re-confirmed: Google Maps updated 12/1/2026 and
  12/3/2026 (hotspringsiceland). FAR Travel's 17:15 is the leika.is
  conflation — do not use. ~76,000 visits/yr incl. school swimming.
  Laugabrekka 2. No sauna/steam.
- **No Christmas table on the sundlaugar.is Húsavík page at all** —
  Christmas 2026 still unpublished. Council minutes say closed only
  1 May, Christmas Day, New Year's Day, so 24/26/31 Dec are open
  with unpublished special hours. 2025 notice is reference only.
  Round-2 nordurthing adapter already covers Húsavík; no rebuild.

### Borgarnes — facilities detail from the pool's own page
- sundlaugar.is page
  `https://sundlaugar.is/sundlaugasafn/ithrottamidstodin-borgarnesi-2/`,
  crawled 2026-12-08 22:45 UTC: 25×12.5 m outdoor pool, 3 slides,
  children's wading pool, 2 hot tubs (one with special power
  massage), a whirlpool ("iðulaug") with excellent massage,
  12.5×8 m indoor pool, steam bath direct from Deildartunguhver,
  sauna, sunbathing area. Gym: fitness room, gymnastics hall,
  sports hall. Disabled access: special changing rooms, lift between
  all floors. Staff: 9 full-time + a sports scientist giving free
  gym instruction, water aerobics and baby swimming; personal
  trainer for a fee. ~160,000 visitors/yr.
- **The page carries NO hours, NO prices and NO Christmas table.**
  Hours from FAR Travel + Google Maps updated 12/1/2026 + west.is:
  Mon–Fri 06:30–22:00, Sat–Sun 09:00–18:00. Prices 2026 (FAR
  Travel): adult/seniors 1,600 kr, 10–17 400 kr, under-10 free;
  towel/swimsuit rental 1,100 each, bundle 2,500. Visitor review
  (hotspringsiceland) reports 3 hot tubs at 36–38/38–40/41–43 °C —
  conflicts with sundlaugar.is's 2 tubs + whirlpool; flag.
  Closed 1 May and 17 June. Þorsteinsgata 1, 310 Borgarnes;
  sundlaug@borgarbyggd.is; phone 437 1444 (Wikivoyage, old).
- Christmas 2026 unpublished. Round-2 borgarbyggd adapter stands.

### Vogar — facilities and prices confirmed
- FAR Travel (`https://www.fartravel.is/iceland/attractions/vogar-swimming-pool`,
  crawled 2026-12-08): 16.66×8 m pool, massage hot tub 41 °C, cold
  tub, wading pool, sauna, gym (GYM Heilsa), large sports hall;
  overnight groups up to 50 in the sports hall. Hours Mon–Fri
  06:15–21:00, Sat–Sun 10:00–16:00; leave the water 15 min before
  close. Prices 2026: adult 18–66 1,000, under-18 free, 67+ free,
  10-visit 5,900, 30-visit 14,000, towel/swimsuit rental 690/430.
  Hafnargata 17, 190 Vogar; phone +354 440 6220; vogar.is.
  Christmas unpublished. Round-2 vogar adapter stands.

### Bolungarvík — facilities and sauna regime confirmed
- FAR Travel (`https://www.fartravel.is/iceland/attractions/bolungarvik-swimming-pool`,
  crawled 2026-12-08): indoor pool 16.66×8 m; sauna from 15:00
  (mixed weekdays/Sundays; Sat women 13:00–15:30, men 16:00–18:00;
  front desk can start it earlier on request); gym + sports hall in
  the same building, addable to the ticket. Hours Mon–Fri
  06:00–21:00, Sat–Sun 10:00–18:00 year-round, no summer/winter
  split. Adult 1,390 kr (tariff as of 23 Aug 2026). Höfðastígur 1,
  415 Bolungarvík; phone 456 7381; sundlaug@bolungarvik.is.
  Official name "Musteri vatns og vellíðunar".
- New conflict flagged: Ferdalag (crawled 2026-12-08 22:46 UTC)
  says weekdays 06:00–**22:00**. Keep 21:00 (FAR Travel, municipal
  tariff, round-2 adapter agree); Ferdalag 22:00 is the outlier.
  Christmas unpublished. Round-2 bolungarvik adapter stands.

### Blönduós — summer hours documented; winter publication disputed
- FAR Travel (`https://www.fartravel.is/iceland/attractions/blonduos-swimming-pool`,
  crawled 2026-12-08): summer weekdays 08:00–21:00, weekends
  10:00–20:00. **Winter timetable "not published online, phone ahead
  between September and May"** — this conflicts with round 1's claim
  that the operator site (imb.is) publishes winter hours. Needs a
  direct imb.is re-check before the round-2 adapter's winter hours
  are trusted further.
- Facilities: 25×8.5 m outdoor pool, 2 hot tubs, cold tub, 2 slides,
  wading pool, newly added infrared sauna inside, Technogym gym,
  23×40 m sports hall, step-free from parking to pool deck.
  Prices: adult 1,560, 8–18/seniors/disabled 780, under-8 free with
  adult (2026 Húnabyggð tariff). Admission stops 30 min before
  close; out within 15 min. Melabraut 2.
- Mon–Thu 22:00 kept (Google Maps updated 12/2/2026 + operator
  imb.is per round 1); the 21:00 variant (Instagram/Google Business)
  is flagged. Christmas unpublished.

### Grindavík — reduced timetable confirmed; stale "closed" blog
- FAR Travel (`https://www.fartravel.is/iceland/attractions/grindavik-swimming-pool`,
  crawled 2026-12-08): reduced timetable, phone the sports centre
  before driving; facilities 25×12.5 m pool, 2 hot tubs (one
  massage), children's pool with mushroom fountain, slide, cold tub,
  sauna. Town reopened July 2025, school back fall 2026.
  hotspringsiceland blog claims the pool is closed/evacuated —
  flatly wrong. TripAdvisor/Google "10:00–22:00" is ancient/wrong.
- Official 18 Nov 2026 news wins over FAR Travel's September
  version (Mon 14:00–21:00, Tue 08:00–18:00, Wed 08:00–21:00,
  Thu 08:00–18:00, Fri 08:00–18:00, Sat 12–17, Sun closed).
  Round-2 adapter already correct. Christmas unpublished (2025
  pattern reference only: 23 Dec closed, 24 Dec 09–12, 25/26
  closed, 31 Dec 09–12, 1 Jan closed).

### Hvolsvöllur — hours and tariff corroborated
- FAR Travel (`https://www.fartravel.is/iceland/attractions/hvolsvollur-swimmingpool`,
  crawled 2026-12-08): weekdays 06:00–21:00 all year; weekends
  10:00–19:00 (1 May–31 Aug), 10:00–17:00 (Sep–Apr); school swimming
  midday on winter weekdays. Tariff 2026 (in force 1 Jan 2026):
  adult 16+ 1,500, child 12–16 600, under-12 free, seniors/disabled
  600, towel+swimsuit+admission bundle 2,500. Vallarbraut,
  860 Hvolsvöllur; phone 488 4295; olafurorn@hvolsvollur.is.
- Christmas 2026 still unpublished. The Búkolla community paper
  (17 Dec 2025–7 Jan 2026 issue,
  `https://cdnc.heyzine.com/files/uploaded/v3/2b5230ed1d1c45ee72032586b46d8647bfdd16ed.pdf`)
  carries the **2025** table (23 Dec 06:00–21:00, 24 Dec 08:00–11:00,
  25/26 closed, 27–28 Dec 10:00–17:00, 29–30 Dec 06:00–21:00,
  31 Dec 08:00–11:00) — reference only. The 2026 edition is
  expected ~17 Dec 2026; re-check then.

### Reykjavík Christmas 2026 — re-confirmed
- icelandforless.com (checked 29 Nov 2026): all 8 city pools
  23 Dec 06:30–18:00, 24/31 Dec 08:00–13:00, 25 Dec closed,
  26 Dec 11:00–17:00, 1 Jan 2027 13:00–17:00. (Round-1 adapter
  territory; no round-3 work.)
- Árborg/Selfoss "Frídagar 2026" (same source): 23 Dec open until
  18:00; 24/31 Dec open until 11:00; 25/26 Dec closed; 1 Jan 2027
  not listed. Secret Lagoon: winter daily 10:00–19:00, summer
  10:00–20:00, 24/31 Dec 10:00–18:00 (secretlagoon.is, Nov 2026).

### Kirkjubæjarklaustur — current page found, still contradictory
- Current klaustur.is page "Swimming Pool and Gym" (search result,
  2026-12-08; page content dates from ~Jan 2023): Mon–Fri
  07:00–20:00, Sat–Sun 10:00–18:00; prices from 1 Jan 2023: adult
  16+ 1,100, 7–15 300, seniors 550; 10-visit 5,900/2,400/2,950;
  30-visit 13,200/5,400/6,600; annual 35,000/14,500/17,500.
  Admission stops 30 min before close; out 30 min after; under-10s
  only with a swimmer 15+.
- But the newest dated source, the 2023 price-list PDF
  (`https://www.klaustur.is/static/files/svstj/485/ska_060122_i-thro-ttamidsto-d-gjaldskra-.pdf`
  is the 2022 one; ska_191223 is the Dec 2023 one), says Mon–Sat
  11:00–19:00, Sun closed. And the 2022 news (26 Jan 2022) says
  Mon–Fri 12:00–19:00, Sat 14:00–19:00, Sun closed.
  Three versions, none clearly current — the live page and the
  newest PDF disagree. **No adapter. Needs a phone call
  (487-4656).** Christmas unknown. Address Klausturvegur 4,
  880 Kirkjubæjarklaustur.

### Vík — hours live on Facebook, not on the web
- vik.is sport page (`https://www.vik.is/is/moya/page/sport`,
  crawled 2026-12-08): sports centre at Mánabraut 3 with pool, hot
  tub, sauna, gym, sports hall; hours change twice a year; the
  opening-times page is
  `www.vik.is/is/mannlif/ithrottastarf/opnunartimar-ithrottamidstodvar`
  (404s — do not retry unchanged). The Katla Youth Club makes the
  winter/summer activity schedules, published on its Facebook page.
  Ferdalag's Vík entry also lists no hours. Prices: adult 1,500 kr
  (2025 tariff, listed for 2026), gym+swim 2,000 kr. Facilities:
  16.7 m pool 28–29 °C, children's pool 37–38 °C, hot tub 40–42 °C,
  cold tub, sauna, gym, sports hall. Contact 487 1174,
  ithrottamidstod@vik.is. Easter 2026 (sundlaugar.is PDF): Skírdagur
  10–17, Good Fri closed, Sat 09–18, Easter Day closed, Easter Mon
  10–17. Hours + Christmas still officially unpublished. No adapter.

### Njarðvíkur weekend hours — still unknown
- visitreykjanes.is (`https://www.visitreykjanes.is/en/service/njardvik-swimming-pool`,
  crawled 2026-12-08) just links out to the municipal page for hours.
  Icelandic Times snippet confirms weekdays 06:30–21:30. The
  municipal page (eldri.reykjanesbaer.is) lists weekday hours only
  (mornings Mon–Fri 06:30–08:00; Tue 17:15–20:30, Wed 16:00–20:30,
  Fri 16:00–20:00). Facilities: 16 m indoor pool, hot tubs, sauna;
  Norðurstígur 2, 260 Reykjanesbær; phones 420-1515 / 420-1516.
  No adapter.

### sundlaugar.is central Christmas list — no 2026 edition yet
- The frettir archive (`https://sundlaugar.is/frettir/`, crawled
  2026-12-08 22:44 UTC): newest items are April/May 2026 hours and
  Easter 2026. The Christmas items are previous years; **no
  "Jólin 2026" PDF/news item exists yet**. Pools publish individually.
  Consequence: sundlaugar.is per-pool "Jól og áramót" tables are
  standing tables of unverified edition — usable where the pattern
  is year-agnostic (Hrísey) or corroborated by a maintained 2026
  page (Þorlákshöfn, Akureyri), not as dated 2026 notices.
- mapoficeland.is pool pages show hours inconsistently: the Akureyri
  and Hrísey pages include the Christmas table; the Borgarnes
  (`https://mapoficeland.is/swimming-pools/ithrottamidstodin-borgarnesi/`)
  and Húsavík
  (`https://mapoficeland.is/swimming-pools/sundlaug-husavikur/`)
  pages (both crawled 2026-12-08 22:42–22:44 UTC) show admission
  only, no hours section at all. Do not rely on mapoficeland for
  hours coverage.

## Still unresolved / unknown after round 3

- **Vök Baths Christmas — FOURTH version; genuinely unresolved,
  operator contradicts itself internally.** lagoon.land (2 Dec 2026,
  operator-sourced) + icelandtravelinformation (checked 28 Nov 2026,
  booking engine sold matching slots): 24/31 Dec 10:00–15:00,
  25 Dec/1 Jan 17:00–22:00, bistro closed all four dates.
  icelandspalagoon.com (checked 24–25 Nov 2026): 31 Dec 11:00–15:00,
  1 Jan 16:00–22:00, noting "Vök's own hours page shows two versions
  (10:00–15:00 and 17:00–22:00 in one section)".
  iceland-dream.com + guidetoiceland.is: 24/25/31 Dec 11:00–15:00,
  1 Jan 16:00–22:00. Do NOT publish a single value; needs a fresh
  booking-engine check close to the date. Regular: 16 Sep–14 Jun
  daily 12:00–22:00; 15 Jun–15 Sep 10:00–23:00; last entry 45 min
  before close; bistro Fri–Sun only in winter. No adapter.
- **Forest Lagoon — mostly resolved, temps still internally
  contradictory.** Pool sizes 530 m² + 330 m² (the "53 m²" was a
  typo; FAQ "830 m²" is a combined/typo figure — 530+330=860, not
  830). Operator home page (read 6 Dec 2026): both pools ~37 °C,
  cold pool 11 °C. FAQ: 830 m² at 37–39 °C, warmer pool 39–41 °C,
  cold ~12 °C. Terms: 37–40 °C. Record home-page values as best
  basis. Opening: current operator listing (read 6 Dec 2026) daily
  10:00–midnight, out of water 23:30, last reservation 22:30;
  Guide to Iceland says 2026 daily 09:00–midnight; 2027 seasonal:
  Jan–May & Sep–Dec 10:00–23:30, Jun–Aug 09:00–23:30. Children
  under 16 with adult; last entry ≤12 yrs 18:30. Prices: Warm
  7,490, Calm 10,150, Delight 11,210; ages 6–15 3,790; under-6 free.
  Sauna ~80 °C dry Finnish, swimsuits on; both pools 125 cm deep;
  opened 23 May 2022. No holiday exception listed — open
  Christmas/New Year per operator info. No adapter (booking engine).
- **Sælingsdalslaug — still no official source; Facebook-only week
  by week.** meta.ai listing (partial Google data): Mon 16:00–19:00,
  Wed 17:00–22:00 only — incomplete, not usable. Dalabyggð,
  Sælingsdalsvegur, phone 434 1465.
- **Hjalteyri — no official source.** meta.ai "Hjalteyri Hot Tub"
  daily 08:00–23:00 is unverified Google-style data; it is a natural
  hot tub, not a municipal pool.
- **Christmas 2026 still unpublished for:** Húsavík, Guðlaug, Vík,
  Hvolsvöllur, Borg (gogg.is), Borgarnes, Mosfellsbær, Vogar,
  Vesturbyggð (Brattahlíð, Tálknafjörður), Grindavík, Laugarvatn,
  Blönduós, Bolungarvík, Laugaskarð, Kirkjubæjarklaustur.
- **Borg (gogg.is) hours conflict (new):** Ferdalag (crawled
  2026-12-08 22:46 UTC) says winter Mon–Thu 14:00–22:00, Fri
  closed, Sat–Sun 11:00–18:00; summer weekdays 10:00–22:00,
  weekends 10:00–19:00. FAR Travel + gogg.is (round 2) say winter
  weekdays 09:30–21:30, weekends 10:00–18:00; summer weekdays
  10:00–21:30. The operator (gogg.is) wins pending re-check; the
  Ferdalag winter table looks stale. Round-2 borg adapter stands.
- **Laugarvatn hours (Ferdalag still stale):** Ferdalag (crawled
  2026-12-08 22:46 UTC) lists summer Mon–Thu 10:00–21:00, Fri–Sun
  10:00–18:00; winter Mon–Thu 14:00–21:00, Fri 14:00–18:00,
  Sat–Sun 13:00–18:00 — the OLD pattern the round-2 PDF supersedes
  (PDF: winter Mon–Thu 13:00–21:00, Fri 13:00–18:00, Sat 10:00–18:00,
  Sun 13:00–18:00). PDF wins. Facilities: 25 m, 3 hot tubs, cold
  tub, sauna.
- **Reykjaböð winter end:** 30 Apr vs 31 May (operator pages
  disagree) — still open.
- **Fjallabyggð Christmas-hours image** on the official facility
  page still unread in text — needs visual read (Lenovo). No
  2026–27 PDF found.

## Decisions made in round 3

- GeoSea 12:00 wins over 10:00 (fresh operator crawl + 5
  corroborations vs 2 stale sources).
- Laugaskarð winter 06:45 (not 06:30) — official municipal council
  documents win; the 06:30–21:00 figures in the same documents are a
  PROPOSAL, not current hours.
- Guðlaug 10–17 yrs price 1,400 kr (official price list) — globgov
  1,700 kr rejected. Guðlaug winter Mon–Fri 16:00–20:00 (three
  independent Nov 2026 sources) — 2021 Wed+Fri-only news superseded.
- Vatnaveröld address Sunnubraut 230 (official page) — "31" rejected.
- Húsavík weekends 16:15 (official + Google Maps) — FAR Travel /
  leika.is 17:15 rejected. Húsavík tubs: 3 (pool's own page) over
  FAR Travel's 2.
- Grindavík 18 Nov 2026 official news wins over FAR Travel's
  September version.
- Blönduós Mon–Thu 22:00 kept; 21:00 variant flagged. Winter
  timetable publication now disputed (FAR says not online) —
  needs imb.is re-check.
- Sandgerði 31 Dec closed (official 2026 ig.is) — 2025 table's
  06:30–11 rejected. FAR Travel's "closed New Year's Eve" is wrong
  for Garður.
- Þorlákshöfn 23 Dec 15:00 (live sundlaugar.is page maintained for
  2026 + standing table) — 2025 notice's 16:00 superseded.
- Hrísey Christmas: standing pattern accepted as the 2026 pattern
  (year-agnostic — normal winter hours on in-between days, weekday
  alignment holds for the 2026 calendar).
- Akureyri Christmas: standing table accepted as best 2026 basis
  (2017 differences explained by the regular-opening change).
- Vök and Forest Lagoon: no single publishable value (internal
  operator contradictions documented instead).
- Kirkjubæjarklaustur: no resolution — live page and newest PDF
  disagree; phone call needed.
- Adapter plan: build NEW round-3 modules only for Suðurnesjabær
  (Garður + Sandgerði, Christmas published) and Laugaskarð
  (Christmas unconfirmed). Do not rebuild round-1/round-2 modules;
  do not touch the catalogue or `prepare-nordic-catalogue.mjs`.

## Adapters built in round 3

`../../adapters-2026-12-09/round3/iceland/` — strict fail-closed,
edition window 2026-12-08 → 2027-01-31, tests only on captured
fixtures, run locally (`node --test tests/*.test.mjs`).

| Module | Venues | Christmas 2026 |
|---|---|---|
| `sudurnesjabaer-pool-hours.mjs` | Garður, Sandgerði | published (Jólin 2026, ig.is) |
| `laugaskard-pool-hours.mjs` | Laugaskarð | unconfirmed |

## Bonus leads for later rounds (venues found with hours, not in round-3 scope)

- **Laugalandi** (Rangárþing ytra; round-2 module covers Laugaland —
  corroborated): summer 2026 Fri 14:00–21:00, Sat 10:00–19:00,
  Sun 10:00–15:00; winter 2026–27 Tue/Thu 15:00–19:00. Tariff 2026:
  16+ 1,500, 10–15 500, seniors/disabled 750, 10-visit 7,500/3,500,
  swimsuit+towel 1,500. No sauna. Under-18 residents free annual
  pass. Laugaland, Road 2820 off Landvegur (26), 851 Hella; ry.is;
  488 7000. (FAR Travel, crawled 2026-12-08.)
- **Raufarhöfn** (round-2 nordurthing module — corroborated):
  summer Jun–Aug Mon–Fri 14:00–19:30, weekends 12:00–16:30; winter
  Mon/Wed/Fri 17:00–19:30, Sat 14:00–16:30. Indoor pool, sauna
  during public hours. Key card: building 06:00–22:00, pool/changing/
  sauna closed outside public hours. Prices 2026 (Norðurþing tariff,
  1 Jan 2026): adult 1,300, 10-visit 7,100, child 6–17 520, 67+ 780.
  Skólabraut, 675 Raufarhöfn; 694 4554; manouck@nordurthing.is.
  (Ferdalag, crawled 2026-12-08 22:46 UTC.)
- **Ólafsvík**: all year Mon–Fri 07:30–21:00, weekends 10:00–17:00;
  indoor pool closes for school lessons some winter weekdays,
  outdoor tubs stay open. Snæfellsbær tariff from 1 Jan 2026.
  (FAR Travel, crawled 2026-12-08.)
- **Stapalaug** (near Njarðvík; round-2 reykjanesbaer module):
  winter 26 Aug–31 May weekdays 15:00–21:30, weekends 09:00–18:00;
  summer 1 Jun–25 Aug weekdays 13:00–21:30, weekends 09:00–18:00.
  Adult 1,300, child 240. (mapoficeland.is, crawled 2026-12-08.)
- **Laugum**: Sep–May Mon–Thu 07:30–09:30 & 15:00–21:30, Fri
  07:30–09:30 & 13:00–19:00, Sat 12:00–16:00, Sun closed; Jun–Aug
  daily 10:00–21:00. Adult 1,150, child free. (mapoficeland.is,
  crawled 2026-12-08.)
- **Varmahlíð**: winter 26 Aug–1 Jun Mon–Fri 08:00–21:00, weekends
  10:00–16:00; summer 3 Jun–25 Aug Mon–Fri 12:00–21:00, weekends
  10:00–18:00. Adult 1,400, child free. (mapoficeland.is, crawled
  2026-12-08.)
- **Skagaströnd**: winter Mon–Fri 16:00–20:00, Sat 13:00–17:00, Sun
  closed; summer Mon–Fri 10:00–20:00, weekends 13:00–17:00. Adult
  900. (mapoficeland.is, crawled 2026-12-08.)
- **Hólmavík**: Jun–Aug daily 09:00–21:00; Sep–May Mon–Thu
  09:00–21:00, Fri 09:00–16:00, Sat 11:00–15:00, Sun 14:00–18:00.
  Adult 1,325, child 495. (mapoficeland.is, crawled 2026-12-08.)
- **Sólgarðar í Fljótum**: summer Mon closed, Tue–Fri 15:00–21:00,
  weekends 12:00–17:00; winter Mon closed, Tue 17:00–19:00,
  Wed–Thu closed, Fri 19:30–22:00, Sat 13:00–17:00, Sun closed.
  Adult 1,400, child free. (mapoficeland.is, crawled 2026-12-08.)
- **Hvammstanga**: Sep–May Mon–Thu 07:00–21:30, Fri 07:00–19:00,
  weekends 10:00–16:00; Jun–Aug Mon–Fri 07:00–21:00, weekends
  10:00–18:00. Adult 1,200, child 340. 25×11 m outdoor, hot tub
  with massage, steam bath; opened 1982. (mapoficeland.is, checked
  16 Nov 2026; Ferdalag, crawled 2026-12-08.)
- **Patreksfjörður**: summer May 15–Sep 15 Mon–Fri 08:00–21:30,
  weekends 10:00–18:00; winter Mon–Thu 08:00–09:00 & 16:00–21:00,
  Fri 08:00–09:00 & 16:00–19:30, weekends 11:00–15:00; gym Mon–Thu
  07:00–21:00, Fri 07:00–19:30, weekends 10:00–15:00. 16.5×8 m pool,
  2 hot tubs, small pool, sauna, Technogym gym, 900 m² sports hall.
  (Ferdalag, crawled 2026-12-08 22:46 UTC.)
- **Seyðisfjörður**: indoor 12.5×7 m, 2 hot tubs indoor, sauna;
  winter Mon/Wed/Fri 07:00–10:00 & 16:00–20:00, Sat 13:00–16:00,
  Tue/Thu/Sun closed; summer Mon–Fri 07:00–11:00 & 15:00–20:00,
  Sat 13:00–16:00, Sun closed. Suðurgata 5, 710 Seyðisfjörður.
  (Ferdalag, crawled 2026-12-08 22:46 UTC.)
- **Stykkishólmur**: summer Jun 1–Aug 31 Mon–Thu 07:05–22:00, Fri
  07:05–19:00, Sat–Sun 10:00–18:00; winter Sep 1–May 31 Mon–Thu
  07:05–22:00, Fri 07:05–22:00, Sat 10:00–17:00, Sun 12:00–17:00.
  Outdoor + indoor pool, thermal tubs, cold tub, slide, wading pool.
  (Ferdalag, crawled 2026-12-08 22:46 UTC.)
- **Þingeyri**: winter Mon–Thu 08:00–10:00 & 17:00–21:00, Fri
  08:00–10:00, Sat–Sun 10:00–16:00; summer from 1 Jun weekdays
  08:00–21:00, weekends 10:00–18:00. Phone 450 8470,
  sundth@isafjordur.is. (leit.is, updated 2026-11-15.)
- **Höfn**: 25×8 m 29 °C, jacuzzi 39 °C, hot tub 41 °C, children's
  36 °C, ice bath 4–7 °C, steam bath. Víkurbraut 9, 780 Höfn.
  (Ferdalag, crawled 2026-12-08 22:46 UTC.)
- **Hella**: 25×11 m, 1 massage hot tub, 2 hot tubs, 2 wading pools,
  3 slides, steam bath, tanning area. Útskálar 4, 850 Hella.
  (Ferdalag, crawled 2026-12-08 22:46 UTC.)
- **Drangsnes**: 12.5 m pool (built 2005), hot tub with massage,
  paddling pool, steam room. Grundargata 15, 520 Drangsnes.
  (Ferdalag, crawled 2026-12-08 22:46 UTC.)
- **Laugarneslaug, Barðaströnd**: small concrete pool + smaller pool
  by the shore, donation box, youth club owns/looks after it.
  Lauganes við Hagavaðal, 451 Patreksfjörður. (Ferdalag, crawled
  2026-12-08 22:46 UTC.)

## Re-check list (dated)

- Hrísey Christmas: re-check akureyri.is after ~19 Dec (2025 notice
  date); standing pattern already recorded as the 2026 basis.
- Hvolsvöllur Christmas: re-check Búkolla paper after ~17 Dec 2026.
- Vök Christmas: fresh booking-engine check close to Christmas.
- Þorlákshöfn 23 Dec: closed on the 15:00 reading (live 2026 page);
  no further check needed unless the municipal notice changes it.
- Guðlaug Christmas + hours confirmation: Facebook page or phone
  833 7736.
- Vík hours: Katla Youth Club Facebook page, or phone 487 1174.
- Kirkjubæjarklaustur hours: phone 487-4656.
- Laugaskarð Christmas: phone 483 4113.
- Fjallabyggð Christmas image: visual read on Lenovo.
- Njarðvíkur weekends: municipal page or phone 420-1515.
- Blönduós winter hours: direct imb.is re-check (FAR Travel says
  not published online).
- Borg (gogg.is) winter hours: re-check gogg.is vs Ferdalag's
  14:00–22:00 / Fri-closed table.
- Jaðarsbakki hours conflict: akranes.is (06:15–21:00 / 09:00–18:00)
  vs Ferdalag (06:30–22:00 / 09:00–19:00).
- Hveragerði "25 m pool" blog claim vs Laugaskarð 50 m: second pool
  or blog error?
- Remaining Christmas notices: mid-Dec sweep for Húsavík, Borg,
  Borgarnes, Mosfellsbær, Vogar, Vesturbyggð, Grindavík, Laugarvatn,
  Blönduós, Bolungarvík.
