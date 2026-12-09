# Iceland — gap-fill round 4 (2026-12-08)

Research + adapter code only. **No GitHub writes, no wiring into
`scripts/prepare-nordic-catalogue.mjs`, no merges.** Continuous goal:
keep going until every venue is filled or proven truly unknown.

Rules (Joakim): official sources only — widen beyond the catalogue URL
(parent page, subsites, booking pages, PDFs, images/posters, Facebook,
price lists). Aggregators are leads only, never a source of fact.
Cross-check multiple official sources, date-check, flag stale or
conflicting pages, unknown stays unknown, never guess.

Round 3: `../round3/iceland.md`. Round 2: `../round2/iceland.md`.
Round 1: `../iceland.md`.
Adapters: `../../adapters-2026-12-09/round4/iceland/`.

Weekday checks used: 23 Dec 2026 Wed, 24 Thu, 25 Fri, 26 Sat,
27 Sun, 28 Mon, 29 Tue, 30 Wed, 31 Thu, 1 Jan 2027 Fri.

## Resolved in round 4

### Kirkjubæjarklaustur — live page vs PDF conflict RESOLVED in favour of Mon–Sat 11:00–19:00, Sun closed
- Newest dated source, the Dec 2023 municipal price-list PDF,
  fetched direct 2026-12-08 22:54 UTC:
  `https://www.klaustur.is/static/files/svstj/499/ska_191223_i-thro-ttamidsto-d-gjaldskra-.pdf`
  — "Mánudaga - laugardaga / Mondays - Saturdays / kl.11:00 – 19:00 /
  Sunnudaga / Sundays / Lokað / Closed".
- The "live page" version round 3 cited (Mon–Fri 07:00–20:00,
  Sat–Sun 10:00–18:00) is a stale crawl of the facility page from
  ~Jan 2023 — it predates the Dec 2023 price list, so it is
  superseded, not competing. The 2022 news page (26 Jan 2022,
  fetched 2026-12-08 22:53 UTC) says Mon–Fri 12:00–19:00, Sat
  14:00–19:00, Sun closed; an even earlier Jan 2022 variant
  (Mon–Wed 17:00–19:00, Thu closed, Fri 13:00–19:00, Sat 14:00–
  19:00) was Covid-era (20 people max). Ferdalag's summer table
  (Mon–Fri 11:00–19:00, weekends 10:00–18:00) agrees on weekdays
  but contradicts the PDF on weekends — the municipal PDF wins.
- Caveat: the live facility page has not been re-crawled since
  ~Jan 2023, so a 2026 change to it would not have surfaced. The
  adapter is PDF-derived (round-3 Laugaskarð pattern); re-validate
  against the live page on the Lenovo before wiring.
- PDF prices are "Frá 1. janúar 2023" (adult 16+ 1,100 kr, 7–15
  300 kr, seniors 550 kr; 10-visit 5,900/2,400/2,950; 30-visit
  13,200/5,400/6,600; annual 35,000/14,500/17,500; swimsuit/towel
  rental 800 kr each, shower-only 700 kr, swim diapers 200 kr) —
  **2023 prices, NOT confirmed for 2026; do not publish as 2026
  prices.** Gym adult 2,500 kr single. Sports hall day hire
  30,000 kr; climbing wall 45 min 1,500 kr; children's birthday
  hall 2 h 6,000 kr. Admission stops 30 min before close; out
  30 min after. Under-10s only with a swimmer 15+.
- Facilities: pool + 2 hot tubs, gym, sports hall (nat.is).
  Address Klausturvegur 4, 880 Kirkjubæjarklaustur.
  Email klaustur@klaustur.is.
- Phone conflict (unresolved): klaustur.is news page says
  **487 4840**; Ferdalag says **(+354) 487-4656**. Needs a call.
- Easter 2026 (sundlaugar.is Páskar 2026 PDF): the
  Kirkjubæjarklaustur row is blank — no hours listed at all.
- Christmas 2026 unpublished.
- **Adapter candidate: NEW Kirkjubæjarklaustur module (PDF-derived,
  Christmas unconfirmed)** — built in round 4 (see below).

### Blönduós winter timetable — publication dispute RESOLVED, operator site DOES publish it
- Direct fetch of the operator site 2026-12-08 22:53 UTC,
  `http://imb.is/1247-2/` ("Íþróttamiðstöðin Blönduósi"):
  **Vetraropnun** Mon–Thu 06:30–22:00, Fri 06:30–20:00, Sat–Sun
  10:00–17:00. FAR Travel's claim ("the sports center does not
  publish a winter timetable online, phone ahead September–May")
  is flatly wrong — the timetable is on the operator's own page.
  The round-2 adapter's winter table is vindicated; no rebuild.
- Corroborated by Google Maps hours updated 12/2/2026 (same
  table). New facts from the same fetch: newly added infrared
  sauna; admission stops 30 min before close, out within 15 min;
  phone 455-4780, imb@hunabyggd.is, Melabraut 2.
- Note the page layout is jumbled in text extraction (day labels
  and times in separate runs) — the round-2 adapter's asserted
  lines must be validated against raw HTML on the Lenovo.
- Winter close conflict: Mon–Thu 22:00 kept (operator + Google
  Maps); the 21:00 variant (Instagram/Google Business) stays
  flagged. Christmas unpublished.

### Borg (gogg.is) winter hours — RESOLVED in favour of the operator
- FAR Travel (crawled 2026-12-08) corroborates gogg.is exactly:
  winter (rest of year) weekdays 09:30–21:30, weekends
  10:00–18:00; summer 1 Jun–18 Aug weekdays 10:00–21:30.
  Entry stops 20 min before close. Prices 2026 confirmed again:
  adult 18–67 1,500 kr, 10–17 500 kr, under-10 free, 67+ 350 kr,
  disabled free, 10-visit adult 10,000 kr, monthly 5,000 kr,
  swimsuit/towel rental 800 kr each / 1,200 kr pair, shower-only
  800 kr, gym+pool combined ticket, gym minimum age 14.
  Public holidays in spring 10:00–18:00.
- Ferdalag's winter table (Mon–Thu 14:00–22:00, Fri closed,
  Sat–Sun 11:00–18:00) is stale — it matches the old south.is /
  visiticeland text round 2 already rejected. Round-2 borg
  adapter stands. Christmas unpublished.

### Bolungarvík weekday close — RESOLVED in favour of 21:00
- Google Maps hours updated 11/24/2026: Mon–Fri 06:00–21:00,
  Sat–Sun 10:00–18:00 — agrees with the operator site (three
  municipal pages), sundlaugar.is, leika.is and the round-2
  adapter. Ferdalag's 22:00 weekday close is the lone outlier;
  rejected. No rebuild. Christmas unpublished.

### Hveragerði "25 m pool" — RESOLVED as a blog error, no second pool
- The pool was 25 m when built in 1938 and was extended to 50 m
  in 1963 (hotspringsguides.com, updated 6 Dec 2026; Guide to
  Iceland says 1945 for the extension — minor date conflict, but
  both agree the pool is 50 m now). Laugaskarð is 50×12 m, the
  only municipal pool in Hveragerði; the iceland-hotel-stays.com
  "25 m" description is the pool's pre-1963 length, not a second
  venue. Round-3 Laugaskarð module stands. (Side note:
  adventures.is lists an old winter table — Mon–Thu 06:45–20:15,
  Fri 06:45–17:15, weekends 10:00–17:15 — superseded by the
  round-3 municipal documents: Mon–Fri 06:45–20:30, weekends
  10:00–17:30.)

### Laugarvatn winter hours — PDF re-confirmed, Ferdalag still stale
- FAR Travel (crawled 2026-12-08): winter 2026 Mon–Thu
  13:00–21:00, Fri 13:00–18:00, Sat 10:00–18:00, Sun 13:00–18:00
  — matches the round-2 PDF exactly. Ferdalag still lists the old
  pattern (Mon–Thu 14:00–21:00, Fri 14:00–18:00, Sat–Sun
  13:00–18:00); PDF wins. Prices 2026: adult 17–67 1,250 kr,
  10–16 600 kr, under-10/seniors/disabled free, 10-visit adult
  7,350 kr, swimsuit/towel rental 810 kr each. Address Hverabraut
  2, 840 Laugarvatn; phone 480 3041, sund-laug@blaskogabyggd.is.
  FAR: "opening around Christmas and Easter varies, so call the
  sports center" — Christmas unpublished, phone 480 3041.

### Húsavík — stale-source warning (hours themselves unchanged)
- northiceland.is and Ferdalag still carry the PRE-Feb-2026
  hours (summer weekdays 06:45–21:00, weekends 10:00–18:00;
  winter weekdays 06:45–09:30 & 14:30–21:00, weekends 11:00–
  16:00) — stale since the Feb 2026 change to year-round
  Mon–Thu 07:15–20:15, Fri 07:15–17:45, weekends 10:00–16:15
  (official nordurthing.is + round-2/round-3 findings). FAR
  Travel even gives weekend close 17:15 — the leika.is
  conflation, do not use. Round-2 norðurþing adapter stands.
  Christmas 2026 still unpublished.

### Vík — hours still officially unpublished; phone number recorded
- No change: vik.is still posts no timetable; the linked
  opening-times page still 404s; Katla Youth Club makes the
  winter/summer schedules, published on its Facebook page.
  FAR Travel confirms the municipality "does not post the current
  timetable online, so call the sports center".
- Google Maps hours updated 12/7/2026: Mon–Fri 08:30–20:00,
  Sat–Sun 09:30–18:00 — Google-only data, not official, and it
  conflicts with Ferdalag's winter table (Mon/Tue/Wed/Fri
  15:30–18:30, Thu 17:00–21:00, Sat–Sun 11:00–15:00) and with
  Hours.is/mapoficeland (weekends 12:00–18:00). Do not publish
  any of them. Note hotspringsiceland contradicts itself on the
  same page (Google hours 08:30–20:00 vs a "06:30–22:00" daily
  business block) — that site is unreliable here.
- **Phone (do not call — subagent has no phone): +354 487 1174,
  email ithrottamidstod@vik.is, Mánabraut 3, 870 Vík í Mýrdal.**
  Manager Sunna Wiium. Prices: adult 1,500 kr, child 550 kr,
  gym+swim 2,000 kr (2025 tariff, listed for 2026). Christmas
  unpublished. No adapter.

### Njarðvíkur weekends — still unknown; phone numbers recorded
- No new official source. visitreykjanes.is still just links out
  to the municipal page for hours. Ferdalag's Njarðvík entry
  still says "For opening hours, click here" (dead link). The
  municipal page (eldri.reykjanesbaer.is) still lists weekday
  hours only (mornings Mon–Fri 06:30–08:00; Tue 17:15–20:30,
  Wed 16:00–20:30, Fri 16:00–20:00).
- Icelandic Times snippet confirms weekdays 06:30–21:30 (the
  building's overall span, not the pool's split hours — do not
  conflate). It gives DIFFERENT phones (421 2744 / 421 4567) from
  visitreykjanes.is (420-1515 / 420-1516) — the 421 numbers are
  probably old; flag.
- **Phone (do not call): 420-1515 / 420-1516, Norðurstígur 2,
  260 Reykjanesbær.** Facilities: 16 m indoor pool, hot tubs,
  sauna. No adapter.

## Still unresolved / unknown after round 4

- **Vök Baths Christmas — FOURTH version stands; genuinely
  unresolved, operator contradicts itself internally.** No fresh
  booking-engine check was possible in this round (no live
  browser in this subagent — needs the parent/browser agent
  close to the date). Current state of play, checked 2026-12-08:
  - Version A (10:00–15:00 on 24/31 Dec, 17:00–22:00 on 25 Dec/
    1 Jan, bistro closed all four dates): lagoon.land (2 Dec
    2026, operator-sourced) + icelandtravelinformation.com
    (checked 28 Nov 2026, "booking engine sold entry times to
    match", facts re-read 6 Dec 2026) + hotspringy.com
    (checked vokbaths.is Nov 2026).
  - Version B (11:00–15:00 on 24/25/31 Dec, 16:00–22:00 on
    1 Jan): icelandspalagoon.com (checked 24–25 Nov 2026,
    explicitly noting "Vök's own hours page shows two versions
    (10:00–15:00 and 17:00–22:00 in one section)"),
    guidetoiceland.is (24/25/31 Dec 11:00–15:00, 1 Jan
    16:00–22:00), stuckiniceland.com, gocampers.is,
    iceland-dream.com, tours-iceland.com (all four dates
    11:00–15:00).
  - Version A gained a Dec corroboration (icelandtravelinformation
    re-read 6 Dec) but version B is still live on multiple sites
    and the operator's own page carries both. Do NOT publish a
    single value. Regular hours undisputed: 16 Sep–14 Jun daily
    12:00–22:00; 15 Jun–15 Sep 10:00–23:00; last entry 45 min
    before close; bistro Fri–Sun only in winter. No adapter
    (booking engine).
- **Forest Lagoon temps — contradiction narrowed but not resolved.**
  Two operator versions persist:
  - Home page (read 6 Dec 2026): both pools ~37 °C, cold pool
    11 °C. Corroborated by icelandtravelinformation (re-read
    6 Dec), meridiandispatch (Nov 2026), hotspringsguides
    (updated 7 Dec 2026), mapoficeland, forestlagooniceland
    review (5 Dec 2026).
  - FAQ / Guide to Iceland (which spoke to Íris Ósk Gísladóttir,
    Sales and Marketing Manager): larger pool 37–39 °C, smaller
    warmer pool 39–40 °C (FAQ: 39–41 °C), cold pool ~12 °C.
  - The FAQ version is internally consistent (larger 37–39,
    smaller 39–40/41) and comes from the operator's own FAQ plus
    a named staff interview — it is plausibly the per-pool truth
    and the home page a simplification. But the home page is the
    operator's most prominent statement and says both pools are
    the SAME temperature (~37 °C). Do not publish per-pool temps
    until the operator's pages agree. Sizes settled: 530 m² +
    330 m² (the "53 m²" was a typo; FAQ "830 m²" is a
    combined/typo figure — 530+330=860, not 830). Opening:
    operator listing (read 6 Dec 2026) daily 10:00–midnight, out
    of water 23:30, last reservation 22:30; Guide to Iceland says
    2026 daily 09:00–midnight; 2027 seasonal Jan–May & Sep–Dec
    10:00–23:30, Jun–Aug 09:00–23:30. Prices: Warm 7,490, Calm
    10,150, Delight 11,210; ages 6–15 3,790; under-6 free. Sauna
    ~80 °C dry Finnish, swimsuits on; both pools 125 cm deep;
    opened 23 May 2022. No holiday exception listed — open
    Christmas/New Year per operator info. No adapter (booking
    engine). Phone +354 585 0090, info@forestlagoon.is.
- **Jaðarsbakki hours — THREE versions now, operator contradicts
  itself; no adapter exists for Akranes at all.**
  - akranes.is English swimming-pools page (operator, crawled
    2026-12-08): weekdays 06:15–21:00, weekends 09:00–18:00,
    closed major holidays.
  - akranes.is "Stofnanir og opnunartímar" (operator, same
    domain): pool weekdays **06:00–21:00**, weekends 09:00–18:00
    (sports hall 06:00–21:15 weekdays).
  - Google Maps hours updated 12/3/2026 + Ferdalag + west.is +
    TripAdvisor: weekdays 06:30–22:00, weekends 09:00–19:00.
  - The operator's own two pages disagree on the weekday opening
    (06:15 vs 06:00) and both disagree with Google/Ferdalag on
    the close (21:00 vs 22:00) and weekend close (18:00 vs
    19:00). No single publishable value. The 06:30–22:00 version
    has the most independent corroboration (Google + Ferdalag +
    west.is + TripAdvisor) but none of it is the operator.
    **Needs a phone call: 433 1100** (Jaðarsbakkar sports
    centre; switchboard 433 1000). Jaðarsbakkalaug: 5-lane 25 m
    outdoor pool, sauna, water slide, hot tub area renovated
    2017, small children's pool, 2 hot tubs. Bjarnalaug winter
    Saturdays 10:00–13:00, water 33–34 °C.
  - Side note: akranes.is news "Opnunartímar yfir jól og
    áramót" (351 days old = Dec 2025) is image-based and notes a
    WRONG Christmas Eve time was printed in the Skessuhorn
    Christmas paper (said open to 18:00; correct: open to noon)
    — a useful warning that the local paper's Christmas times
    cannot be trusted without the image. No 2026 edition found.
- **Sælingsdalslaug — still no official source; Facebook/social
  only.** FAR Travel (crawled 2026-12-08) confirms: run by
  Dalahótel since the municipality handed over operations in
  2022; schedule set by the hotel, varies with season; hotel
  posts current times on social media, not its website; in the
  off season the pool was open only a few days a week under the
  municipality — do not assume daily opening; prices not
  published online. meta.ai listing (partial Google data): Mon
  16:00–19:00, Wed 17:00–22:00 only — incomplete, not usable.
  Facilities: 25 m outdoor pool, wading pool, hot tubs, steam
  bath; reception in the pool lobby. **Phone (do not call):
  434 1465**, Sælingsdalsvegur, Dalabyggð. No adapter.
- **Hjalteyri — no official source; volunteer-run natural tub.**
  Google Maps hours updated 12/5/2026 + meta.ai: daily
  08:00–23:00 — Google-only data, no operator to confirm it.
  hotspringsiceland: concrete/iron tub on the shore by the
  abandoned herring factory (opened 1937, closed 1966), water
  ~38–40 °C, unheated wooden changing shed, no lockers, donation
  box, maintained by local volunteers, no staff, no reception.
  Conflicting access note: epiciceland.net says "Run by Strýtan
  dive centre, ask for permission / pay for access" — conflicts
  with the donation-box account; flag. meta.ai phone
  +354 862 2949 (unverified, do not call without verification).
  Treat as open-access natural tub, not a publishable timetable.
  No adapter.
- **Christmas 2026 still unpublished for:** Húsavík, Guðlaug,
  Vík, Hvolsvöllur, Borg (gogg.is), Borgarnes, Mosfellsbær,
  Vogar, Vesturbyggð (Brattahlíð, Tálknafjörður), Grindavík,
  Laugarvatn, Blönduós, Bolungarvík, Laugaskarð,
  Kirkjubæjarklaustur. (Targeted search 2026-12-08 found no
  2026 Christmas notice for any of them; sundlaugar.is frettir
  archive still has no "Jólin 2026" item. Laugarvatn FAR:
  "opening around Christmas and Easter varies, so call" —
  phone 480 3041.)
- **Reykjaböð winter end:** 30 Apr vs 31 May (operator pages
  disagree) — still open.
- **Fjallabyggð Christmas-hours image** on the official facility
  page still unread in text — needs visual read (Lenovo). No
  2026–27 PDF found.
- **Kirkjubæjarklaustur phone conflict:** 487 4840 (klaustur.is
  news page) vs 487-4656 (Ferdalag). Needs a call.
- **Njarðvíkur phone conflict:** 420-1515/1516 (visitreykjanes.is)
  vs 421 2744/421 4567 (Icelandic Times, probably old).

## Decisions made in round 4

- Kirkjubæjarklaustur Mon–Sat 11:00–19:00, Sun closed (Dec 2023
  PDF, newest dated source) — the Jan-2023 live-page crawl
  (07:00–20:00/10:00–18:00) and the 2022 news (12:00–19:00/Sat
  14:00–19:00) are superseded. PDF prices are 2023, not 2026.
- Blönduós winter timetable IS published on imb.is (direct
  fetch) — FAR Travel's "not published online" rejected.
  Round-2 adapter vindicated; Mon–Thu 22:00 kept.
- Borg winter 09:30–21:30 (operator gogg.is + FAR Travel) —
  Ferdalag's 14:00–22:00/Fri-closed table is stale. Round-2
  adapter stands.
- Bolungarvík weekday close 21:00 (operator + Google Maps
  11/24/2026) — Ferdalag 22:00 rejected. Round-2 adapter stands.
- Hveragerði "25 m pool" is the pre-1963 length, not a second
  pool — Laugaskarð is 50 m, sole municipal pool. (Extension
  year: 1963 per hotspringsguides vs 1945 per Guide to Iceland —
  minor, unresolved.)
- Laugarvatn winter hours re-confirmed from the round-2 PDF
  (FAR agrees); Ferdalag still stale.
- Vök and Forest Lagoon: no single publishable value (internal
  operator contradictions documented instead; Vök needs a fresh
  booking-engine check the subagent cannot do).
- Jaðarsbakki: no resolution — three versions, operator
  contradicts itself; phone call needed. No adapter exists for
  Akranes; none built.
- Adapter plan: build ONE new round-4 module only —
  Kirkjubæjarklaustur (PDF-derived, Christmas unconfirmed). Do
  not rebuild round-1/round-2/round-3 modules; do not touch the
  catalogue or `prepare-nordic-catalogue.mjs`.

## Adapters built in round 4

`../../adapters-2026-12-09/round4/iceland/` — strict fail-closed,
edition window 2026-12-08 → 2027-01-31, tests only on captured
fixtures, run locally (`node --test tests/*.test.mjs`).

| Module | Venues | Christmas 2026 |
|---|---|---|
| `kirkjubaejarklaustur-pool-hours.mjs` | Kirkjubæjarklaustur | unconfirmed |

## Re-check list (dated)

- Hrísey Christmas: re-check akureyri.is after ~19 Dec (2025 notice
  date); standing pattern already recorded as the 2026 basis.
- Hvolsvöllur Christmas: re-check Búkolla paper after ~17 Dec 2026
  (2026 edition not yet out at round-4 check).
- Vök Christmas: fresh booking-engine check close to Christmas —
  needs a live-browser agent; this subagent cannot do it.
- Mid-Dec sweep (still unpublished at round-4 check): Húsavík,
  Guðlaug, Vík, Borg (gogg.is), Borgarnes, Mosfellsbær, Vogar,
  Vesturbyggð, Grindavík, Laugarvatn, Blönduós, Bolungarvík,
  Laugaskarð, Kirkjubæjarklaustur.
- Phone calls (do not call from this subagent — no phone):
  Vík 487 1174 (hours + Christmas); Guðlaug 833 7736 / 433-1130
  (hours + Christmas); Laugaskarð 483 4113 (Christmas);
  Kirkjubæjarklaustur 487 4840 vs 487-4656 (which number + hours
  confirm); Jaðarsbakki 433 1100 (weekday open 06:00/06:15/06:30,
  close 21:00/22:00, weekend close 18:00/19:00); Njarðvíkur
  420-1515 (weekends); Sælingsdalslaug 434 1465 (winter hours);
  Laugarvatn 480 3041 (Christmas).
- Fjallabyggð Christmas image: visual read on Lenovo.
- Kirkjubæjarklaustur live facility page: re-crawl on Lenovo
  (last crawl ~Jan 2023) before wiring the round-4 adapter.
- Blönduós round-2 adapter lines: validate against raw imb.is
  HTML on Lenovo (page layout jumbles day labels and times in
  text extraction).
