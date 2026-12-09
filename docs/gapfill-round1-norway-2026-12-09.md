# Norway gap-fill — research 2026-12-08/09

Research only, no GitHub writes. Method: browser.search + browser.open on official
municipal/operator pages only; widened beyond catalogue URLs (parent pages, subsites,
booking/timetable pages, PDFs, Facebook). Aggregators only as leads, never as fact.
Unknown stays unknown. Prior Norway research (chunks 1–5, 2026-12-08) already verified
hours/pools for most venues — this file fills ONLY what was missing/unknown there.
Checked date for every fact below is 2026-12-08/09 unless stated.
Tingvoll NOT re-done (closure already re-verified 2026-12-08, PR #7 commit f8fa914).

---

## 1. Langevåg Røde Kors-basseng (Sula) — NOT re-verified in chunk 1 (search 429)

**FILLED — official Røde Kors page, crawled 2026-12-08 21:55 UTC.**
Source: https://www.rodekors.no/lokalforeninger/more-og-romsdal/langevag/
- Hours: Tue 10:00–12:00 family, 19:00–20:00 family, 20:00–21:00 adults only; Thu 06:00–07:30 morning swim, 17:00–18:00 small-children swim (0–4 yrs), 18:00–20:00 family, 20:00–21:00 adults only; Fri 09:00–10:30 pensioner swim. Mon/Wed/Sat/Sun no public hours listed.
- Pool: warm-water pool 10 × 12.5 m, 34 °C (Spleis renovation appeal, https://www.spleis.no/project/171007 — appeal ended 01.09.2021; Wikipedia says 33 °C, minor conflict, official-adjacent Spleis says 34 °C). Used for treatment, school swimming, rheumatism groups, physio groups, baby swimming, birthday parties.
- Prices: child/pensioner 65 kr, adult 90 kr, family 250 kr. Bathing time 1 hour incl. changing time; max 25 people per hour.
- Baby swimming: yes — Thu 17:00–18:00 small-children swim (0–4 yrs); baby swimming also listed among activities (Spleis).
- Accessibility: warm-water pool used by rheumatism/disability groups; Sula kommune elderly-services page confirms pensioner swim Fri 09:00–10:30 and Ålesund Revmatikerforening Monday group (contact Dagny Venke Villa 90 19 09 72). Source: https://www.sula.kommune.no/tenester/kultur-idrett-og-fritid/aktivitetstilbod-til-eldre/
- Contact: email lrk@xi.no (on Røde Kors page); langevaag@rodekors.org (Røde Kors directory). Phone 70 19 23 35 (1881, secondary — not on official page). Address: Molværsvegen 74, 6030 Langevåg.
- Still unknown: lanes (warm-water pool, no lap lanes stated), sauna/hot tub/gym/café (none mentioned), Christmas hours.
- Note: Spleis appeal says pool was leaking and needed ~1.4 MNOK renovation (2021). No closure notice found; current hours page live, so treat as open — but flag: renovation status since 2021 unconfirmed.

## 2. Polarbadet, Bardufoss (Målselv) — JS-only hours, secondary copies disagree

**PARTLY FILLED — official homepage fetched 2026-12-08 21:55 UTC.**
Source: https://www.polarbadet.no/
- Christmas 2026 (NEW, on homepage): ordinary hours until 22 Dec; closed 23, 24, 25, 26 Dec; open 10:00–15:00 on 27, 28, 29, 30 Dec; closed 31 Dec and 1 Jan; ordinary hours from 2 Jan 2027.
- Facilities (official): total renovation 2025; interactive slide with light/sound/timing, diving tower, sports pool, therapy pool, indoor + outdoor hot tubs, Turkish steam sauna + traditional sauna; universally designed, own HC changing room + family changing room; café (Bølgen Kafé, food/drink); swim courses; birthday packages; tickets online in advance or at arrival; membership/clip cards.
- Contact: 77 83 27 70, firmapost@polarbadet.no, Ole Reistads vei 35, 9325 Bardufoss. Free parking.
- Pool facts (secondary only — svom.no https://svom.no/svommehall/polarbadet): 25 m competition pool, 27–29 °C; lagoon 30 °C; hot tub 37 °C; therapy pool 34 °C. Prices (svom.no, secondary): weekday child 110 kr / adult 140 kr; weekend child 135 / adult 180; family 2+2 420 weekday / 520 weekend; baby 0–3 yrs 45 kr. **Not seed-grade — official price list is an image (priser.png) on the homepage.**
- Ordinary hours STILL UNRESOLVED: official hours live behind "Se våre åpningstider / Se ukeplan/kalender" links (JS/calendar, no text). Secondary copies disagree: svom.no Tue 16–20, Wed 10–20, Thu 16–20, Fri 16–20, Sat/Sun 11–17, Mon closed; norskesvommehaller.no Tue–Sun 11–17; enjoy.ly Tue 16–20, Wed 10–12/16–20, Thu adult swim 19:30–22, Fri 16–20, Sat/Sun 11–17. Needs live-browser check of the week-plan page or Facebook.
- Still unknown (official): pool length/lanes/temp, ordinary hours, baby-swim schedule, gym (none mentioned).

## 3. Oslo municipal baths — Bøler, Manglerud, Stovner (JS-rendered, no hours extractable)

**FILLED (facilities) from official Oslo kommune pages, fetched 2026-12-08 21:55 UTC.
Hours table itself still does not render in text fetch — hours below are secondary
(svom.no, checked against the kommune pages 26 Oct 2026) and flagged as such.**

### Bøler bad — Bølerlia 3B, 0691 Oslo
Sources: https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/boler-bad/ (official, facilities) + https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/kapasitet-i-svommehallene/ (official, lane capacity) + https://svom.no/svommehall/boler-bad (secondary, hours)
- Pool: 25 m, depth 0.9–1.8 m, **32 °C**, **6 lanes** (official capacity page: "6 av 6 baner").
- Sauna: yes, opens 12:30 Mon–Fri (official). Day ticket includes sauna (saunachallenge, secondary).
- Hot tub/gym/café: no hot tub or gym mentioned on official page; refreshments at ticket office (VisitOSLO, secondary); VisitOSLO also mentions "fitness area" — unconfirmed, do not seed.
- Baby swimming: offered through the whole season (svom.no, secondary).
- Accessibility (official): 1 HC changing room, HC ramp into facility, HC/pool lift, shower chairs in changing rooms.
- Hours (secondary — svom.no / BarnasNorge / mappno agree on ticket sales): Mon/Wed 12:30–19:30, Tue/Thu 06:30–07:00 + 12:30–19:30, Fri 12:30–18:30, Sat/Sun 10:00–16:00 ticket sales; pool closes 30 min after ticket sales, changing rooms 1 h after. Morning swim Tue/Thu 06:30–07:00. Capacity page corroborates pool open Mon 12:30–20:00, Tue 06:30–07:30 + 12:30–20:00, Wed 12:30–20:00, Thu 06:30–07:30 + 12:30–20:00, Fri 12:30–19:00, Sat/Sun 10:00–16:00. Closed: 1 Jan, Easter/public holidays, 17 May–16 Aug (summer), 24–26 + 31 Dec (BarnasNorge, secondary).
- Contact: phone 21 80 21 80 (Oslo kommune shared number, via norskesvommehaller.no); Yellow Pages lists 22 26 67 55 — conflict, shared number more likely current. No bath-specific email; Oslo Bymiljøetaten postmottak@bym.oslo.kommune.no (from Manglerud page).
- Still unknown: Christmas 2026 hours (only the generic closure list above).

### Manglerud bad — Plogveien 22, 0681 Oslo
Sources: https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/manglerud-bad/ (official, fetched 2026-12-08) + https://svom.no/svommehall/manglerud-bad (secondary, hours, "Kontrollert mot kommunens informasjon 26. oktober 2026")
- Main pool: 25 m, **8 lanes** (4 lanes 0–1.6 m, 4 lanes 1.6–3.8 m), **28 °C**. Diving tower 1/3/5 m, open Mon–Fri 15:00–17:00, Sat/Sun + school holidays + public holidays 11:00–16:00.
- Teaching pool: 12.5 m, 0–1.6 m adjustable bottom (1.3 m weekdays, 0.8–1 m weekends), **32 °C**, max 75 people/hour.
- Family pool: depth 15–30 cm and 60–90 cm, **32 °C**, max 25 people/hour.
- Slide: open same hours as diving tower. **Hot tub: yes, 36 °C**, 15 min on / 5 min off cycle (official). **Sauna: yes, shared sauna by pool area (official). Café: yes (official).**
- Gym: none mentioned. Classes/baby swim: none mentioned on official page.
- Accessibility (official): ground-floor lift into facility, shower chairs, HC lift, HC changing rooms, 4 HC parking spaces at Manglerud skole.
- Hours (secondary): ticket sales Mon–Fri 07:00–19:00, Sat–Sun 09:00–17:00 (svom.no); BarnasNorge says Sat–Sun ticket sales 09:00–16:00; norskesvommehaller.no says Sat–Sun 10:00–16:00 — **weekend closing unresolved, three secondary sources disagree**. Pool closes 30 min after ticket sales. Summer open 22 Jun–16 Aug (same weekday hours, Sat/Sun 10:00–15:00 per BarnasNorge). Closed 17 May (BarnasNorge).
- Contact (official, on page): phone **21 80 21 80**, email postmottak@bym.oslo.kommune.no. Max capacity 300 people.
- Still unknown: weekend hours (conflict above), Christmas 2026 hours, gym/classes/baby swim.

### Stovner bad — Aastatunet 12 A/B, 0988 Oslo (opened Aug 2026, 8,630 m²)
Sources: https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/stovner-bad/ (official, fetched 2026-12-08) + https://svom.no/svommehall/stovner-bad (secondary, hours)
- Main pool: **25 × 21 m, 2 m deep, 28 °C**, swim-only (no play/jumping), all users must be swim-capable.
- Diving pool: 1 + 3 m, 11.5 × 8.35 m, 3.6 m deep, 28 °C; open Mon/Wed 11:00–18:00, Tue/Thu/Fri 11:00–19:00, Sat/Sun 11:00–16:00.
- Teaching pool: 12.5 × 9.6 m, 1.6 m adjustable bottom, **32 °C** (reserved for school swimming daytime).
- Family pool: 15.5 × 8 m, 1.6 m adjustable bottom, **32 °C**. Children's pool: 10 × 5.3 m, 0.3–0.6 m, **32 °C**.
- Slide: Mon–Fri 11:00–19:00, Sat/Sun 11:00–16:00, age 7+, must be swim-capable.
- **Warm plunge 36 °C, cold plunge 12 °C, hot tub 36 °C** (all official). **Saunas: dry saunas in ladies' + men's changing rooms, plus a dry sauna with showers in the pool area (official). Café: yes — "Græb Stovner", food + simple dishes (official).**
- Gym: none mentioned. Classes/baby swim: none mentioned on official page.
- Accessibility (official, extensive): 2 HC changing rooms, 1 HC toilet (no shower) by teaching pool, 3 HC wheelchairs (changing room → pool), 2 height-adjustable adult changing tables in HC changing rooms, 2 ceiling-mounted person lifts in changing rooms, ramp from land into pool (wheelchair-adapted), 1 HC pool lift, HC toilets in all changing rooms + at reception, 2 HC parking spaces near main entrance in Fossumveien.
- Hours (secondary): ticket sales Mon–Fri 07:00–19:00, Sat/Sun 10:00–16:00 (svom.no + BarnasNorge agree); pool closes 30 min after, changing rooms 1 h after. Closed 1 Jan, Easter/public holidays, 17 May, Ascension, Pentecost, 24–26 + 31 Dec (BarnasNorge, secondary — note "24.–16." is a typo for 24.–26. Dec).
- Contact: no bath-specific phone/email on official page; shared Oslo number 21 80 21 80 / postmottak@bym.oslo.kommune.no (from Manglerud page). Max capacity 450 people. No parking attached to the bath.
- Still unknown: Christmas 2026 hours, gym/classes/baby swim, lanes count for 25 m pool (21 m wide — lanes not stated).

## 4. Lofoten Arena (Vestvågøy) — no official hours found in chunk 4

**FILLED — official hours page now found and fetched 2026-12-08 21:56 UTC.**
Sources: https://www.lofotenarena.com/apningstider + https://www.lofotenarena.com/om-oss + https://www.lofotenarena.com/priser (official)
- Hours (official): Mon–Fri 16:00–19:00 family swim, 19:00–21:00 swimmers only; Tue 14:00–15:30 pensioner swim; Wed 06:30–08:00 morning swim, 19:00–20:00 water aerobics; Fri 06:30–08:00 morning swim; Sat 10:00–17:00 family swim; Sun 11:00–17:00 family swim. Ticket desk + café close 1 hour before the bath closes.
- Facilities (official): 25 m pool, therapy pool, baby pool, jacuzzi, cold plunge, dining area/café (sausages, burgers, pizza, baguettes, ice cream, buns, soft drinks); saunas + family changing rooms + HC changing rooms (news post "Moderne basseng", lofotenarena.com); swim courses; baby swimming + pensioner swimming info on homepage.
- Prices (official): baby 0–2 yrs 70 kr (incl. swim nappy), child 3–15 yrs 135 kr, adult 16+ 190 kr, non-bather 75 kr; pool birthday with/without catering 200/150 kr per person (max 20).
- Contact: Lofothallen AS, Idrettsgata 56, 8370 Leknes; phone 76 08 97 60 (09:00–15:00), technical duty phone 47 90 09 60 (16:00–23:00), Lofotbadet 48 23 88 16 (16:00–21:00); post@lofothallen.no. Office staffed Mon–Fri 08:00–16:00.
- Opened 25 Oct 2025 (replaced old Leknes svømmehall). Morning swim started 31 Oct 2025, 06:30–08:15 (news post — current page says 06:30–08:00, page wins).
- Still unknown: lanes, pool temps, diving tower/slide (svom.no claims competition pool + children's pool 10×4 m, diving tower, slides, hot tub, sauna — secondary, not confirmed officially), Christmas 2026 hours.
- Stale sources to ignore: BarnasNorge + enjoy.ly list the OLD Leknes hall hours (Tue/Thu/Fri 17–19 etc., closed 20–31 Dec) — pre-2025 hall, do not use. svom.no hours (Mon 06:30–08:15, Tue 14–21, Thu 16–21…) conflict with the official page — official wins.

## 5. Bakkenteigen Svømmehall (Horten/USN) — official SSN page never fetched in chunk 5

**FILLED — official SSN page fetched 2026-12-08 21:56 UTC. Resolves the chunk-5 contradiction.**
Source: https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold
- Hours (official): **Mon + Wed 07:00–08:30 and 15:30–17:00; Fri 07:00–08:15.** Tue/Thu/Sat/Sun closed. Afternoon sessions confirmed — saunachallenge's Mon/Wed afternoons were right, svom.no's mornings-only listing was incomplete.
- Christmas (official, on page): last swim day before Christmas holiday **14 Dec**; back **4 Jan**.
- Pool (official): 25 m × 12.5 m, depth 1–4 m (1.4 m before slope), **~26 °C**. "Kun svømming i åpningstidene" — pool used only for swimming during opening hours. Suitable for safety exercises/courses.
- Sauna: yes — 1 dry electric sauna (official page: "Det finnes i tillegg en badstue"; saunachallenge confirms dry electric).
- Gym: yes — full training centre in same building (Idrettsbygget): modern gym, climbing wall, gym hall, group classes (cycling/strength, yoga), PT, padel court. Gym open daily 06:00–22:00 (doors close from outside 21:30).
- Classes: swim courses by instructor Anne-Mette E. Hjemaas (via helseaktivitetbehandling.no); USN Vestfold students get 10% discount. VSIL team sports in gym hall.
- Access/booking: primarily students/staff/clubs (Horten Svømmeklubb trains here). Public drop-in **50 kr**, bought at SSN service office in Fagerlund building; access loaded onto student/staff card — morning drop-in must be bought the day before. Membership: swim-only or combined swim+gym, invoiced on signup.
- Contact: phones **31 00 84 36 / 31 00 90 00**; address Idrettsbygget (same building as Studenthuset), Raveien 200, 3184 Borre. (svom.no gives Raveien 201 — same campus, SSN's own page says 200.)
- Still unknown: lanes count, hot tub (none mentioned), baby swim (no), Christmas hours beyond the 14 Dec–4 Jan closure.

## 6. Holmen + Risenga svømmehall (Asker) — weekly PDF timetables weeks 50–53

**FILLED — official Asker kommune pages + PDF timetables (search-indexed text), checked 2026-12-08.
Note: the timetables are PDFs, but the search index exposes their text; the facts below
come from asker.kommune.no pages, not the PDFs themselves where a plain page exists.**
Sources: https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/ + /fakta-om-holmen-svommehall/ + /avvikende-apningstider-askerbadene/ (updated 25.11.2026) + https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/ + /fakta-om-anlegget/ (updated 26.02.2024)

### Holmen svømmehall — Devikveien 6, 1394 Nesbru; phone 66 71 59 59
- Hours (official, pool area): Mon 06:00–20:45, Tue 06:00–16:45, Wed 06:00–20:45, Thu 06:00–20:00, Fri 06:00–20:45, Sat/Sun 09:00–17:45. Ticket sales + entry end 45 min before closing. Everyone must be out of the building by closing.
- Christmas weeks 52–53 (official): 21–22 Dec 06:00–20:45; 23 Dec 06:00–17:45; 24–25 Dec closed; 26 Dec closed; 27–30 Dec 09:00–17:45; 31 Dec 09:00–15:45; 1 Jan closed.
- Event closure: NM Ungdom 11–13 Dec — hall open Thu 10 Dec only until 15:45 (ticket sales end 15:00, out by 16:00), closed Fri 11–Sun 13 Dec.
- Main pool: **25 × 21 m, 8 lanes, 27.5 °C, 2 m deep**; usually 3 lanes open to public (2 on some Friday mornings 09:00–13:15 due to school swimming).
- Warm-water pool: **12.5 × 12.5 m, ~34 °C**, depth normally 133 cm (90 cm during school swimming). Week 50 public sessions e.g. Mon 06:00–08:55, 13:10–13:40, 14:30–16:50; Tue 06:00–08:55, 13:10–16:50; Wed 06:00–07:55, 15:30–16:50; Thu 06:00–08:55, 13:10–13:25, 15:00–15:45 — rest is school swimming / courses / reserved.
- Gym: yes — training room with multi-station rig (squat, bench, pull-ups, bands), squat rack, barbells/weights, leg-curl + leg-extension, lat pulldown, 2 spin bikes, 2 treadmills, rower, 4 incline benches, kettlebells 2–24 kg, dumbbells 1–30 kg, medicine balls, mats, wall bars.
- Sauna: dry sauna in each changing room. Social room; café. Classes: Hydrohex virtual water training, weeks 48–51 (free with entry ticket, no signup) — e.g. Mon 07:00–07:30 MOVE 8, 16:15–16:45 POWER 8; Tue 08:00–08:30 POWER 8, 13:45–14:30 CARDIO 10; Wed 07:00–07:30 POWER 8; Thu 08:00–08:30 MOVE 8, 13:45–14:15 CARDIO 10; Fri 07:00–07:45 POWER 8, 14:30–15:00 CARDIO 10, 17:00–17:30 MOVE 8, 20:00–20:30 POWER 8; Sat 10:00–10:30 BEAT 7, 13:00–13:30 FLOW 1, 16:00–16:30 MOVE 9; Sun 10:00–10:30 FLOW 1, 12:00–12:30 BEAT 7.
- Rules: children under 12 / non-swimmers need a swim-capable adult 18+ in the water with them.
- Still unknown: email (blank on page, chunk 3), hot tub (none mentioned), baby swim (courses Mon–Thu evenings 16:50–20:45 in warm-water pool — course type not specified), Christmas week pool-lane timetables ("kommer nærmere" per page).
- Correction vs secondary: svom.no lists Tue 06:00–20:45 and Thu 06:00–20:45 — official says Tue closes 16:45, Thu 20:00. Official wins.

### Risenga svømmehall — Brages vei 8, 1387 Asker; phone 66 75 46 00 (chunk 3)
- Hours (official, pool area): Mon/Wed/Fri 09:00–20:45, Tue/Thu 06:30–20:45, Sat/Sun 09:00–17:30. Ticket sales + entry end 45 min before closing.
- Christmas weeks 52–53 (official): 21–23 Dec 09:00–17:30; 24–25 Dec closed; 26–30 Dec 09:00–17:30; 31 Dec 09:00–15:30; 1 Jan closed. Obstacle course out all Christmas; no pools reserved for courses/training in the holidays.
- Pools (official facts page): 25 m pool **27 °C** (lanes not stated); baby/children's pool max 30 cm deep **31 °C**; warm-water pool 12.5 × 8 m **33 °C**; diving pool with tower 1/3/5 m **27 °C**; wave pool with current channel + climbing wall **29 °C**; 2 slides; **hot tub 37 °C**; **dry sauna + steam sauna**; **cold plunge 11 °C**; 2 special changing rooms.
- Diving pool week 45–51 (official PDF text): public Mon 09:00–20:45; Tue 06:30–18:30 (18:30–20:45 reserved 3/11, 17/11, 1/12, 15/12 only); Wed 09:00–18:00, 19:00–20:45 (18:00–19:00 Asker SK diving); Thu 06:30–18:00, 20:00–20:45 (18:00–20:00 open "døds" session); Fri 09:00–10:00, 11:00–20:45 (10:00–11:00 NTG-U); Sat/Sun 09:00–17:30.
- Obstacle course: out Fri 14:00–15:00 through Sunday; in school holidays usually out all day.
- Café: breakfast plate in café 07:00–09:00 Tue/Thu (aktivioslo, secondary); birthday parties Mon–Fri 15:00– (visitgreateroslo, secondary).
- Still unknown: lanes for 25 m pool, email (blank), gym (none mentioned), baby-swim schedule, classes beyond Hydrohex weeks 48–51.
- Correction vs secondary: svom.no / aktivioslo list closing 21:00 weekdays / 18:00 weekends — official pool-area hours are 20:45 / 17:30 (building closes later). Official wins.

## 7. Grottebadet (Harstad) — JS-rendered hours page

**PARTLY FILLED — official Christmas news + event pages fetched 2026-12-08; ordinary hours
still only from secondary sources (the official hours page renders no timetable text).**
Sources: https://grottebadet.no/2026/12/01/apningstider-i-juleferien-2/ (official news, published 1 Dec 2026) + individual event pages on grottebadet.no + https://www.localgymsandfitness.com/NO/Harstad/103512559688217/Grottebadet (24/11/2026 Facebook-mirror post) + https://svom.no/svommehall/grottebadet (secondary)
- Christmas 2026 (official): open most days 21 Dec–3 Jan. Day-by-day from official event pages: **23 Dec (lille julaften) 11:00–15:00; 25 Dec closed; 27 Dec 11:00–18:00; 30 Dec 11:00–18:00; 1 Jan closed.** Other Christmas days not individually published — the news page body itself is JS and did not render; "open most days" is all it says in text.
- Ordinary hours (secondary — localgymsandfitness 24/11/2026 quoting Grottebadet's own Facebook, corroborated by svom.no except mornings): Mon 06:30–09:00 morning swim + 16:00–21:00; Tue 16:00–21:00; Wed 16:00–22:00; Thu 06:30–11:00 morning swim + 16:00–21:00; Fri 14:00–20:00; Sat 10:00–18:00; Sun 11:00–18:00. Pool area must be left 30 min before closing (morning swim 15 min). Diving boards 1/3/5 m open all opening hours; no swim lanes 12:00–16:00 on the quoted day (24/11 post — day-specific, not general).
- Prices (official, grottebadet.no/priser, valid from 1 Feb 2026): adult 16+ / youth 10–15 / child 3–9 / family rates — table not extracted in text; sauna separate ticket 86 kr (chunk 3).
- Facilities already known from chunk 3 (secondary): 25 m / 6 lanes / ~29 °C, therapy pool, hot tub, wave pool, diving tower 1/3/5 m, 50 m slide, swim school + baby courses, Hydrohex, Feel24 gym in building, Grottekafeen. Contact: 770 41 770, post@grottebadet.no, Håkonsgt. 7, 9405 Harstad.
- Still unknown (official): ordinary hours text on the official page, pool temps/lanes from an official source, full Christmas day-by-day list. Needs live-browser check of grottebadet.no/apningstider/ or the Christmas news page.

## 8. Austevollbadet (Storebø) — JS hours page, no timetable text

**PARTLY FILLED — official courses/activities page fetched 2026-12-08; hours still secondary-only.**
Sources: https://www.austevollbadet.no/ (official homepage) + https://www.austevollbadet.no/kurs-aktivitetar (official, fetched 2026-12-08) + https://www.austevollbadet.no/opningstider (official, contact only — no timetable text) + https://svom.no/svommehall/austevollbadet (secondary)
- Pools (official homepage): 2 pools — **25 m pool, 6 lanes, 28 °C**; therapy pool **32 °C** with 70 cm shallow area (chunk 2). Sauna with sea view (chunk 2). Modern facility from 2018, heated by waste heat from salmon packing plant (svom.no).
- Classes (official): water gym — Tue 11:45–12:30 pensioners, Tue 18:30–19:15 general, Wed 19:00–19:45 rheumatism water gym; Thu 18:00–18:30 Tabata; pregnancy water gym (own course, signup); Aufguss sauna sessions with sauna master (ice balls with essential oils, towel-fanning, music). Entry with ordinary ticket / clip card / half-year / annual card.
- Swim courses: signup via kurs@austevollbadet.no. Austevoll IK swim training Mon 15:00–19:00 + Wed 16:00–19:00 (courses, members only) — https://aik.no/svomming.
- Hours (secondary only — official page is a JS/shop page with no timetable): svom.no Tue/Thu 16:00–20:00 (pensioner time; Thu meditation swimming), Sat/Sun 11:00–16:00, Mon/Wed/Fri closed; WiBit obstacle course weekends + school holidays. **Conflict:** exa.ai lists Fri 10:00–14:00, Sat/Sun 10:00–16:00. Temp conflict (chunk 2, unresolved): operator 28 °C/32 °C vs Austevoll IK 27 °C/31 °C (12.5 m teaching pool).
- Contact (official): Prestanesvegen 51, 5392 Storebø; tel **462 80 095** (staffed when bath is open); post@austevollbadet.no; kurs@austevollbadet.no; org.nr. 941139787. Prices per Austevoll municipal fee schedule (not captured).
- Still unknown: official hours (needs live-browser check of the JS hours page or Facebook), Christmas hours, hot tub (none mentioned), gym, baby swim, accessibility details.

## 9. Pirbadet (Trondheim) — Sat/Sun contradiction 09:00 vs 10:00

**RESOLVED — official page text wins: Sat/Sun 09:00–19:00. Plus contact found (was unknown in chunk 3).**
Sources: https://www.pirbadet.no/apningstider + https://www.pirbadet.no/home (EN) + https://www.pirbadet.no/nyheter/vi-endrer-pningstiden-p-lrdager-og-sndager-kl0900-1900 + https://www.pirbadet.no/badeopplevelser + https://www.pirbadet.no/trening-kurs-og-utleie (all official, checked 2026-12-08)
- Ordinary hours (official, page text + EN page agree): Mon/Wed/Fri 06:30–21:00; Tue/Thu 12:00–21:00; **Sat/Sun 09:00–19:00**. The 10:00 figure came only from the page's structured-data block — stale. A Pirbadet news post (1 Sep, ~2022) documents the change: "Vi utvider åpningstiden og åpner allerede kl.09.00". All secondary sources (svom.no, BarnasNorge, Visit Trondheim, exa.ai) also say 09:00.
- Café: Mon/Wed/Fri 11:00–19:30, Tue/Thu 13:00–19:30, Sat/Sun 11:00–18:00; hot food ends 30 min before café closes.
- Christmas (official, matches chunk 3): 23 Dec 06:30–16:00; 24–25 Dec closed; 26–27 Dec 09:00–19:00; 28 Dec 06:30–19:00; 29 Dec 10:00–19:00; 30 Dec 06:30–19:00; 31 Dec 10:00–16:00; 1 Jan closed. Closed days all year: only 17 May, Christmas Eve, 1st Christmas Day, 1 Jan.
- Morning swim: Mon/Wed/Fri entry before 08:00, reduced price on clip/month/annual cards; no diving tower, wave pool or slides at morning swim. Last entry 1 h 15 min before closing; out of pool by closing, 30 min in changing rooms after.
- Slides: start Mon/Wed/Fri 10:00, Sat/Sun 09:00, Tue/Thu 12:00; close 10 min before closing.
- Lane allocation weekends (official): Sat 09:00–10:00 six 25 m lanes reserved for swim training, two 50 m lanes free from 09:15; from 10:00 all lanes free. Sun 09:00–10:00 six 25 m lanes reserved.
- Summer: Tue/Thu open from 10:00 (23 Jun–16 Aug) instead of 12:00.
- **Contact (NEW — was unknown in chunk 3): phone 73 83 18 00, email firmapost@pirbadet.no, Havnegata 12, 7010 Trondheim** (Visit Trondheim + Pirbadet footer).
- Still unknown: accessibility details, baby-swim schedule (courses offered, chunk 3), gym (none mentioned).

## 10. Nordnes sjøbad (Bergen) — temp conflict 30 vs 34 °C

**RESOLVED as a real, explained discrepancy — the pool is not held at a fixed 30 °C.**
Sources: https://nordnessjobad.no/sanntid/ (official live sensor) + https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/nordnes-sjobad (updated 19.05.2025) + https://adoarena.no/informasjon/nordnes-sj%C3%B8bad/ + https://www.yr.no/nb/badetemperaturer-liste/NO-46/Norge/Vestland (Yr registry, Nordnes Sjøbad as reporter)
- Stated temp (official static text, Bergen kommune + nordnessjobad.no "About"): **30 °C** — "utendørs oppvarmet 25-meters saltvannsbasseng som holder deilige 30 grader".
- Live readings (official sensor, nordnessjobad.no/sanntid): **main pool 34.4 °C at 8 Dec 2026 21:26** (air 3.6 °C, sea 8.5 °C, 48 visitors now, 207 today, 64.7k this year). Yr registry (reported by Nordnes Sjøbad): main pool **32.0 °C on 2 Dec 2026**, children's pool 30.5 °C; **32.9 °C on 10 Oct 2026**, children's pool 32.2 °C. AdO arena info page says **35 °C**.
- Conclusion: do NOT seed a single fixed temp. The honest seed value is "stated 30 °C; live readings typically 32–35 °C in autumn/winter". The 30 °C figure is the operator's nominal target; the sensor shows the pool actually runs several degrees warmer. There is also a **children's pool** (Yr registry lists it separately) and a live data source: nordnessjobad.no/sanntid + an unofficial JSON API at https://nordnes.sneaas.no/latest (sneaas.no) — adapter potential for live temp + visitor count.
- Other facts: 25 m outdoor heated saltwater pool, **3 lanes** (places2swim, secondary), diving board into the sea, sauna, indoor changing rooms, sea dip. Summer Jun–Sep; winter bathing mid-Oct to Easter. Advance booking required from week 5 except season-card holders (chunk 2). Phone +47 469 04 965 (chunk 2). Julebadet 24 Dec 09:00–12:00, open until 19 Dec, reopens 2 Jan 2027 (chunk 2).
- Still unknown: lanes from official source, children's pool temp/size, accessibility details.

## 11. Råholt Bad (Eidsvoll) — two official pages conflict (Mon/Tue 10:00 vs 11:00)

**RESOLVED in favour of the main page: Mon/Tue 10:00–20:00. The dedicated hours sub-page is stale.**
Sources: https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/ (main page, last changed 27.03.2026) + https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/apningstider/ (sub-page, last changed 22.03.2024) + dated official news pages (see below)
- Main page: Mon 06:30–08:30 morning swim + 10:00–20:00; Tue 10:00–20:00; Wed 06:30–08:30 + 10:00–15:00; Thu 10:00–15:00; Fri 06:30–08:30 + 11:00–20:00; Sat/Sun 09:00–17:00.
- Sub-page: identical except Mon/Tue 11:00–20:00. Last changed 22.03.2024 — two years older than the main page.
- Deciding evidence — three dated official news items all use **10:00** for Mon/Tue: Christmas 2024 page (Mon 23 Dec + Mon 30 Dec 06:30–08:30 and 10:00–20:00); Easter page (Mon 14 Apr 06:30–08:30 + 10:00–20:00, Tue 15 Apr 10:00–20:00); summer 2025 return (Mon 11 Aug 06:30–08:30 + 10:00–20:00, Tue 12 Aug 10:00–20:00). saunachallenge also lists 10:00. svom.no + cylex list 11:00 — they follow the stale sub-page.
- Other: ticket sales end 30 min before closing; out of building 30 min after closing; hours adjusted in school holidays. School swimming Mon/Tue/Wed/Fri 08:30–14:00, Thu 08:30–14:30; Mon/Fri 11:00–14:00 shared pool with public (2 of 6 lanes, chunk 2). Children's pool 32.5 °C (official) vs 30 °C (svom.no) — official wins. Contact: reception 909 47 597, duty phone 474 95 521; municipal switchboard 66 10 70 00. Address Gladbakkgutua 4, 2070 Råholt.
- Page quirk: the Thu "Morgensvøm" cell on both pages says "Skjærtorsdag" (Maundy Thursday) — a template leftover, not a real time.
- History note: closed 22 Apr–18 May (2025) for SD water-treatment upgrade, reopened 19 May 2025 — already passed, not a current closure.
- Still unknown: Christmas 2026 hours (only 2024 pattern found), baby-swim schedule, gym (none mentioned).

## 12. Bergen municipal halls — re-review (adapter expires 22 Dec 2026, time-critical)

**RE-VERIFIED 2026-12-08 21:57 UTC — page still matches the parser's expected shape.**
Source: https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller (fetched in full)
- All 5 halls present with the same weekday sets as chunk 2: Garnes Sat only; Ortun training Wed/Sat/Sun + teaching Mon/Sat/Sun; Slåtthaug Tue/Thu/Sat/Sun; Stemmemyren Wed only; Åstveit Tue/Thu/Sat/Sun.
- Slåtthaug 17 Dec exception still present verbatim at the top of the page: "Torsdag 17. desember starter publikumsbadingen i Slåtthaughallen kl. 19.00 i stedet for kl. 18.00."
- No Christmas hours published on the page. Season: pools open late Aug–mid-May.
- NEW details (not in chunk 2): Ortun training pool **27 °C**, teaching pool **over 30 °C**; Garnes pool **25 × 8 m**; Ortun 1-hour limit in the teaching pool Sat/Sun **confirmed as Ortun's** — the note now clearly sits in the Ortun section (resolves chunk-2 layout uncertainty). Water gym at Stemmemyren Wed 09:30–10:30, autumn season 2 Sep–16 Dec 2026 (last session 16 Dec). Baby swimming + swim courses for children/adults/multicultural groups arranged by Bergen swim clubs + Norwegian Lifesaving Society (see tryggivann.no / nls-bergen.no).
- Prices (full, on page): single adult 145 kr, honnør/youth 75 kr, child 4–12 yrs 50 kr (under 4 free with paying adult, max 2 children under 4 per adult), family 320 kr (2 adults + 2 children same household); 12-clip adult 1400, honnør/youth 700, child 450; season card adult 5100/yr or 3000/half-year, honnør/youth 2650/1600, child 1800/1050. Aktivitetskortet gives free entry. Tickets valid across Garnes, Stemmemyren, Slåtthaug, Åstveit, Ortun. AdO + Vannkanten have separate prices.
- Rules: children under 12 only with an adult; over 12 alone must be swim-capable; no opposite-sex changing from school age; shower before pool.
- Also on page: Elsesro sjøbad (Sandviken) open all year, staffed from 15 June; Sydnes sjøbad unstaffed, open all year.
- Adapter verdict unchanged: still matches; window 2026-12-07–2026-12-22 stands; re-review needed for the next season's timetable after 22 Dec. Lanes still unpublished for all 5 halls; temps now known for Ortun only (27 °C / >30 °C).

## 13. Sofiemyr svømmehall (Nordre Follo) — was 429 in chunk 4

**FILLED — official Nordre Follo page fetched via search crawl 2026-12-08.**
Source: https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Sofiemyr-svommehall
- Hours (official): Mon 15:30–17:00 (pensioners + people with reduced function only); Tue 06:30–08:00; Wed 17:30–20:00; Thu 19:30–22:00; Fri 16:00–20:00; Sat/Sun 10:00–13:00. Follows the school year — closed in school holidays, planning days, public holidays, winter week 8, Easter week, summer, autumn week 40, Christmas.
- Christmas 2026 (official): open weekends **19–20 Dec and 2–3 Jan only**. Closed 22 Dec 06:00–16:00 for cleaning/maintenance (pools usable as normal after 16:00 within opening hours).
- Facilities (official): changing rooms with saunas; gym (trimrom, 18+, two people must be present during training). Swim cap mandatory; small children must wear swim trunks/nappy (sold in hall); bathing time 1 hour incl. changing; pay by Vipps; kiosk open parts of opening hours (svom.no).
- Address: Holbergs vei 39, 1412 Sofiemyr. Contact (shared Nordre Follo pools page): 02178 / 98 70 21 78 (09:00–11:00 and 12:00–15:00).
- History: pool closed Thu 28 Aug 2025 (changing rooms unusable); HC changing rooms opened for schools/sport, main changing rooms still closed early Sep 2025; reopened to public Oct 2025 (news 15.10.2025). svom.no still carries stale text "closed for renovation until Feb 2020" — ignore.
- Still unknown: pool length/lanes/temp, hot tub (none mentioned), baby swim, classes.

## 14. Kippermoen svømmehall (Vefsn/Mosjøen) — current site unreadable in chunk 4

**PARTLY FILLED — reopening confirmed officially; kippermoen.no fetch failed (no extractable text, 2026-12-08, not retried).**
Sources: https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-02-02-endelig-apner-bassengene-igjen (official, updated 5 Feb 2026) + https://www.fritidivefsn.no/aktivitet/svommehall/ (official) + https://svom.no/svommehall/kippermoen-idrettssenter (secondary) + https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-03-24-vare-apningstider-i-pasken (official)
- Status: **REOPENED Feb 2026** after renovation (tiles replaced with acrylic coating; closed since summer 2025). Official reopening party Friday (Feb 2026) with DJ, soap bubbles, beach balls, free popcorn; full operation from that Friday, school swimming + regular offers resumed the following week. Confirms chunk-4 "confirm reopened" — yes, reopened.
- Hours (secondary — svom.no; official site unreadable): Tue–Fri 16:00–19:00, Sat/Sun 12:00–17:00, Mon closed. Corroborated in part by official Easter 2026 hours: Tue 31 Mar 16:00–19:00, Wed 1 Apr 12:00–17:00, Sat 12:00–17:00. enjoy.ly lists different hours (Tue–Fri 15:00–20:00, Sat/Sun 12:00–18:00, morning swim Tue/Thu 06:30–08:30, Mon water gym 15:00 + 19:00) — conflicts, likely pre-renovation; svom.no + Easter page agree on 16:00–19:00 weekdays.
- Facilities (secondary): 25 m pool, children's pool, therapy pool, **37 m slide with timing**. Prices (svom.no): child 0–2 free, 3–12 yrs 50 kr, youth/student/senior 80 kr, adult 100 kr. Gym/training rooms + squash on site (municipal news Jun 2026: pools closed weeks 27–28 for maintenance; centre closed week 26).
- Contact: **75 10 17 30**, idrettssenteret@vefsn.kommune.no; manager Kjetil Hoff 90171017, kjetil.hoff@vefsn.kommune.no. Address Kippermovegen 30, 8661 Mosjøen. Facebook: facebook.com/kippermoen (official hours pointer per BarnasNorge).
- Still unknown (official): current ordinary hours text, pool temps/lanes, sauna (none mentioned), Christmas 2026 hours (BarnasNorge lists closed 23–31 Dec — secondary, from pre-renovation page). Needs live-browser check of kippermoen.no or Facebook.

## 15. Oasen svømme- og miljøsenter (Namsos) — hours only inside booking flow

**FILLED — the booking-flow page text is exposed via search crawl 2026-12-08.**
Source: https://billett.oasennamsos.no/ (operator booking system) + https://namsos.kommune.no/oasen-namsos/apningstider-og-priser/ (municipal, stale — published 24.02.2023, last changed 26.04.2024)
- Hours (booking system, current): facility Mon–Fri 09:00–20:00, Sat–Sun 10:00–16:00. **Pool: Mon–Fri 09:00–19:30, Sat–Sun 10:00–15:30** (pool closes 30 min before facility). **Saunas: Mon–Fri 09:30–19:45, Sat–Sun 10:30–15:45. Hot tub: Mon–Fri 09:30/10:00–19:15, Sat–Sun 09:30–15:15** (starts on the hour/half hour, 15 min at a time). Steam sauna currently has issues ("Vi har for tiden utfordringer med steambadstue ute i anlegget").
- Christmas 2026 (booking system): **23 Dec 09:00–12:00; 24–26 Dec closed; 31 Dec closed; 1 Jan closed; otherwise normal.** Resolves chunk-3's low-confidence Christmas note (pools closed 24 Dec, 1–2 Jan, New Year's Eve — 2 Jan status not stated on booking page; treat as unknown, not closed).
- Booking: advance booking REQUIRED via billett.oasennamsos.no; max 40 visitors; no door sales; everyone entering needs a ticket incl. non-bathers; check email address when booking online. Lockers cannot currently be locked with chip wristbands — don't bring valuables.
- Classes (booking system): Hydrohex water training from week 50 — Wed + Fri, 2 open groups max 15 pers, 14:00 and 14:50; signup list behind reception, first come; only 1 group per person so more can try; valid day ticket or month card required.
- Gym: training studio reopened 31 Mar 2026, now included in the entry ticket (govserv Facebook mirror, 31/03/2026). Café was closed at reopening, reopened later (chunk 3) — current status not re-confirmed. Slide temporarily closed (municipal notice, undated; chunk 3 said out of order 20 Nov).
- Prices (svom.no, secondary): adult 155 kr; children up to 4th grade free; 5th grade+ 95 kr; student/honour 125 kr; family 2+2 420 kr. Closed 1 + 17 May (booking system).
- Contact: **74 21 90 40**, oasen@namsos.kommune.no; Jarle Hildrums veg 6, 7800 Namsos. Department head Ina Dahl (municipal news).
- Correction vs secondary: svom.no + enjoy.ly say Wed/Fri open 10:00 — booking system says facility 09:00, pool 09:00–19:30 all weekdays. Booking system wins. The municipal hours page is stale (still says café + gym closed) — do not use it.
- Still unknown: pool temps/lanes (50 m, warm pool 36 °C per chunk 3), baby swim, café current status, slide reopening date.

## 16. Suldal Bad — children's pool + hot tub status after 9 Dec 2026 reopening

**FILLED as far as sources allow — both facilities exist and are listed normally post-reopening; no explicit "still closed" notice after 9 Dec.**
Sources: https://www.suldal-bad.no/fasilitetar + https://www.suldal-bad.no/opningstider (official) + https://www.suldalsposten.no/nyhende/badet-opnar-igjen/377839 (8 Dec 2026) + https://www.suldalsposten.no/nyhende/suldal-bad-stengt-igjen-me-ser-ikkje-fore-oss-a-vera-tilbake-for-forste-veka-i-desember-i-beste-fall/375549 (19 Nov 2026)
- Reopening: **Wed 9 Dec 2026 16:00**, technical fault fixed (official homepage: "endeleg opnar suldal bad igjen! Etter ei tid med stenging grunna teknisk feil, er feilen no utbetra"). Suldalsposten 8 Dec: manager Kaspar Nilsen ready to receive bathers after several weeks closed.
- Children's pool (official facilities page): **34 °C**, 15–30 cm deep, fountain + movable slide. Hot tub (official): **outdoor, 38 °C, 8 people, max 10 min at a time**, view over Sandsfjorden. Both were temporarily closed 5 May 2026 for technical issues (Facebook post via globgov) — that closure predates the autumn technical fault and the 9 Dec reopening; no post-reopening notice says they are still closed, and the facilities page lists them as normal. Treat as open, with the caveat that no explicit "children's pool/hot tub reopened" statement was found.
- Other facilities (official): main pool **25 × 12.5 m, 6 lanes, 28 °C**; therapy pool **34 °C**, 0.9–1.5 m, wheelchair ramp, massage jets, counter-current, benches; **65 m slide with timing**; climbing wall; diving tower 1/3/5 m (Asplan Viak project page); sauna (visitsuldal); café/kiosk; baby swimming offered (handelsand).
- Hours (official): Mon morning swim 06:30–08:30 + **baby splash & pensioner swim 09:00–11:00**; Tue closed; Wed/Thu 16:00–20:00; Fri 06:30–08:30 + 16:00–20:00; Sat/Sun 12:00–17:00. Out of pool 30 min before closing. Darkness swim Wed 4 Nov–24 Feb 19:00–21:00 (chunk 5).
- Contact: Eidssjøvegen 12, 4230 Sand; tel 52 79 24 57 (chunk 5).
- Minor conflict: globgov/localgymsandfitness list hot tub 39 °C vs official 38 °C — official wins.

## 17. Smia (Indre Fosen) + Bjerkvik (Narvik) — reopening status

### Smia svømmehall, Leksvik — folkebad schedule
Sources: https://leksvik-il.klubbnettside.no/post/108 (Leksvik IL, operator) + https://svom.no/svommehall/smia-svommehall (secondary)
- Folkebad (operator post, "FOLKEBAD HØST/VINTER 2025"): **every Sunday 12:00–15:00 from Sun 16 Nov**. Prices: adult 80 kr, honnør/student 70 kr, child 4–17 yrs 50 kr, small child 0–3 yrs 30 kr, family 200 kr (2 adults + 3 children); pay by Vipps 750675 at ticket desk; locker keys on request.
- Facilities (operator): 25 m training pool, 3 m diving tower, springboard, therapy pool 12.5 m adjustable depth, sauna usable; HC + companion changing rooms, wheelchair to borrow; toys/float equipment; certified lifeguards. Children under 10 / non-swimmers must come with an adult 18+. Address Hallveien 24, 7120 Leksvik (Smia flerbrukshus).
- **Conflict / caveat:** svom.no says folkebad every OTHER Sunday (even weeks) in the school year. The operator post says every Sunday but is titled autumn/winter 2025 — before the Apr–week 40 2026 savings closure. Whether folkebad resumed after week 40 2026, and whether it is weekly or fortnightly now, is **unconfirmed for Dec 2026**. Warm-water physio Thu 10:30–12:30 (chunk 5) suggests the hall is in use again. Contact: Henning Kløften, henning.kloften@indrefosen.kommune.no; phone 91343662 (svom.no, secondary). Baby/pregnancy swim + courses via Leksvik IL (leder.svomming@leksvikil.no, 482 06 009 — chunk 5).

### Bjerkvik svømmehall, Narvik — CONFIRMED REOPENED
Sources: https://www.narvik.kommune.no/innbygger/tjenester/kultur-idrett-og-fritid/idrett-og-fritid/svommehaller/bjerkvik-svommehall/ (official) + https://www.narvik.kommune.no/nyheter/klar-for-plask-og-moro-svommehallene-apner-igjen-mandag-17-august.11606.aspx (official, Aug 2026) + https://bjerkviksk.no/treningspartier/darlige-nyheter-om-svommehallen (Bjerkvik swim club) + https://www.localgymsandfitness.com/NO/Bjerkvik/195691833624068/Bjerkvik-sv%C3%B8mmehall (Facebook mirror, Sep–Oct 2026)
- Timeline: closed early spring 2025 (heating/gas boiler failure); renovation finished Nov 2025 but a warranty defect was found (membrane in overflow channel dissolved) — pool drained again, closed until school start 2026. **Reopened Mon 17 Aug 2026 (week 34)** with ordinary hours. Live operation confirmed Oct 2026: Facebook 3 Sep 2026 "open for public bath every Tue + Thu 17:00–21:00"; 8 Oct 2026 delayed opening by 1 hour (18:00) for an acute pipe replacement — proof the hall was operating in autumn 2026.
- Hours (official): Tue + Thu 17:00–19:00 family bath, 19:00–21:00 adult swim 16+ (lanes in adult swim). Closed in all school holidays/public holidays.
- Pool (official): 25 m, **~27.5 °C average** (varies with weather/wind/room temp), sauna attached. 1 hour bathing; lockers take a 10 kr coin. Strength/gym room on site (svom.no). Address Nattmålsveien 11, 8530 Bjerkvik (Bjerkvik school). Phone 478 73 201 (chunk 5).
- Chunk-5 flag resolved: yes, reopened — do not list as closed.

## 18. Stranda symjehall (Øygarden) — possible missing catalogue venue

**CONFIRMED REAL — a 4th Øygarden public pool, not in the catalogue. Recommend adding.**
Source: https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/offentleg-bading/ (municipal "Offentleg bading" page, updated 27.10.2026)
- The municipal page states: "I kommunen vår har vi fire basseng som vert nytta til offentleg bading" — Hjeltefjorden Arena, Straume terapibasseng, Ågotnes, **Stranda symjehall**. Only the first three are in the catalogue.
- Hours (official): **Tue + Thu family swim 17:00–19:00, adult swim 19:00–21:00.** Follows the school calendar; closed in school holidays. Out of pools 15 min before closing.
- Address: **Tveitane 13, 5379 Steinsland** (Stranda skule). Contact: Øyane svømmeklubb, post@oyanesvomming.no, tel **476 43 583** (same as Hjeltefjorden/Straume).
- Prices (shared Øygarden page): child 50 kr, adult 90 kr per hour (public pools; therapy pool same). Aktivitetskortet holders swim free with a friend/guardian. Children swimming without adults must be 12+ and swim-capable (200 m).
- Still unknown: pool length/lanes/temp, sauna/hot tub, baby swim, classes, accessibility.
- Note: norskesvommehaller.no lists "Stranda skule, svømmebasseng" with school hours Mon–Fri 08:00–16:00 — that is the school's own use, not public bathing; the municipal page is authoritative for public hours.

## 19. Barentsbadet (Kirkenes) — special-hours 2026 table content

**FILLED — ordinary-hours table + special-hours table extracted from the official page via search crawl 2026-12-08.**
Source: https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/
- Ordinary hours 2026 (official, with lane + therapy-pool detail — new vs chunk 5):
  - Mon 19:00–20:30 adult swim 18+ (lanes 3–6 for public; therapy pool not available)
  - Tue 06:00–08:00 morning swim (all lanes; therapy pool available) + 15:00–20:00 (lanes 4–6; antistress enrolment 20:00–21:00)
  - Wed 17:30–20:00 (lanes 4–6; water gym enrolment 19:30–20:15)
  - Thu 06:00–10:30 morning swim (all lanes; therapy pool available) + 14:00–20:00 (lanes 4–6; adult swim 18+ 19:00–20:00)
  - Fri 14:00–20:00 (lanes 1–2 occupied 15:00–17:00; **baby swim unorganised 10:30–11:30**)
  - Sat 13:00–18:30 (all lanes; therapy pool available)
  - Sun 14:00–19:30 (lanes 3–6; therapy pool available)
  - Facility closes 30 min after bathing ends. Café open from 12:00. Booking via kirkenes.actorsmartbook.no / booking.barentshallene@svk.no.
- Special hours 2026 (official table, extracted): Sat 5 Dec 13:00–17:00; Sun 6 Dec closed; **Sun 13 Dec (Julebad!) 13:00–19:00**; Mon–Wed 21–23 Dec 13:00–19:00; Thu 24 Dec closed; Fri 25 Dec closed; Sat 26 Dec closed; **Sun–Wed 27–30 Dec — row exists but times not extractable from the crawl; 31 Dec + 1 Jan not visible in the extracted table.** Do not guess the 27–30 Dec times; needs a direct read of the table (live browser or re-crawl).
- Correction vs secondary: svom.no says Mon closed, Tue 15:00–20:00 only, Thu 15:00–19:00, Fri 13:30–20:00 — all wrong vs the official table (Mon adult swim exists; Tue/Thu morning sessions exist; Thu closes 20:00; Fri opens 14:00). Official wins. BarnasNorge "closed 23–25 Dec" is wrong (23 Dec open 13:00–19:00; 26 Dec also closed).
- Status note: Barentshallene (incl. library, Basen, cinema) reopened for normal operation Wed 28 Oct 2026 after a water-supply break closure (municipal news 28.10.2026).
- Contact: Presteveien 30, 9900 Kirkenes; 404 55 769, barentshallen@svk.no; bookings booking.barentshallene@svk.no. Opened 1 Dec 2007 / formally 21 Jan 2008; 2,800 m²; pools, saunas, changing rooms, slides, diving boards, hot tub, café.
- Still unknown: pool temps (25 m 6 lanes, therapy 12.5 m ~34 °C per chunk 5), 27–30 Dec times, 31 Dec/1 Jan, prices (separate prices page, from 1 Jan 2026, not extracted).

## 20. Hitrahallen (Hitra) — Christmas hours + pool-closure resolution

**FILLED (ordinary hours + closure resolution). Christmas 2026 hours still not extractable.**
Source: https://www.hitrahallen.com/ and https://www.hitrahallen.com/apningstider/ (search crawl 2026-12-08)
- Ordinary swim-hall hours (official, confirmed on both front page and hours page; svom.no agrees): **Mon–Tue closed; Wed–Fri 16:00–20:00; Sat–Sun 11:00–17:00. Morning swim Wed 06:30–08:00.**
- Front page has a heading **"Åpningstider julen 2026"** — but no times were extractable from the text crawl (likely an image). Christmas 2026 hours therefore still UNRESOLVED; needs image read or live-browser visit. BarnasNorge (secondary) says closed 1–2 Jan, 24–25 Dec, 31 Dec — do not seed.
- **Therapy/baby-pool closure RESOLVED:** the therapy + baby pools closed since 20 Jan 2026 were repaired — operator Facebook post 2 Jul 2026: "Terapibassenget og babybassenget er nå reparert" (via govserv.org mirror, 107 days ago). Main pool also had a technical closure, cleared 24 Aug 2026 ("Hovedbassenget er nå friskmeldt!"). All three pools + sauna were open as normal from 24 Aug 2026.
- Facilities: main pool, therapy pool, plunge/baby pool, sauna; bowling hall (6 lanes) Mon–Fri 16:00–20:00, Sat–Sun 11:00–17:00; activity hall Mon–Fri 08:00–20:00, Sat–Sun 08:00–20:00 (access chip). Min age 12 alone, must be swim-capable. Week plan last updated 11.09.2026.
- Membership: gym Mon–Sun 06:00–23:00; membership gives free access to swim hall + sauna during opening hours; adult from 370 kr/month.
- Address Skolegata 13, 7240 Hitra. Still unknown: pool length/lanes/temps, Christmas 2026 times, phone/email.

## 21. Frolandia (Froland) — ordinary hours FILLED from official table

**FILLED.** Source: https://www.froland.kommune.no/frolandia/bad/apningstider/ (search crawl 2026-12-08)
- Ordinary hours (official table):
  - Mon: morning closed; evening **16:00–20:00 adult swim only** (therapy/warm pool closed, sauna open)
  - Tue: **06:30–11:00** + **15:00–20:00** (adult-only 17:00–20:00)
  - Wed: **09:00–11:00** + **15:00–20:00**
  - Thu: **08:30–11:00** + **15:00–20:00**
  - Fri: **15:00–20:00**
  - Sat/Sun: **11:00–17:00**
- Warm-water pool (not baby pool) occupied Tue 10:00–11:00, Wed 10:00–11:00 + 15:00–15:30, Thu 10:00–11:00.
- Corrections vs secondary: svom.no Mon "not given" — official Mon evening adult swim 16:00–20:00 exists. norskesvommehaller's hours (Fri 08:30–15:00 etc.) are wrong. BarnasNorge matches official except it omits Mon.
- Other: children swim free Fridays; café + shop + activities + membership on site. Gym (separate hours): Mon 08:00–21:30, Tue 06:00–21:30, Wed 08:00–21:30, Thu 06:00–21:30, Fri 08:00–21:30, Sat 09:00–20:00.
- Contact: Bad **37 50 24 05**; Jomåsveien 33, 4820 Froland.
- Still unknown: Christmas 2026 hours (BarnasNorge secondary: closed 24–25 Dec, 31 Dec, 1 Jan — not confirmed officially), pool length/lanes/temps, hot tub, baby swim, classes, accessibility.

## 22. Førdehuset symjehall (Førde) — ordinary hours + status

**FILLED (ordinary hours). Christmas 2026 hours not yet published; hall is operating.**
Source: https://fordehuset.no/symjehallen and https://fordehuset.no/familiebading-fm6c4y/ (search crawl 2026-12-08)
- Ordinary hours (official): **Tue–Fri family swim 18:00–20:00, adult swim 20:00–21:00; Sat family 10:00–16:00; Sun family 12:00–16:00. Morning swim Mon/Wed/Fri 07:00–08:45** — season/clip-card holders only, no ticket sales in the morning (buy single ticket in advance at reception or online).
- Reception opens Sat 12:00, Sun 14:00; earlier bathers buy online. Season/clip-card holders register online ("Sesongkort billett"/"Klippekort billett").
- **Closure status:** the Sweco Dec 2025 report recommended closing the hall as it stands, but the operator still publishes hours and the hall is operating in Dec 2026 (news item about Førde IL Symjing's 50-year anniversary, Thu 3 Dec 2026 no public bathing). No closure decision visible on the operator site. Do not list as closed.
- Current issue (operator notice, undated in crawl): ventilation problem — "litt kaldare i symjehallen enn vanleg", waiting for spare parts.
- Christmas: only **2025** hours are on the Familiebading page (23 Dec 12:00–16:00, 24–25 closed, 26–28 Dec 12:00–16:00, 29 closed, 30 Dec 12:00–16:00, 31 closed, 1 Jan 12:00–16:00) — labelled "Åpningstider jula 2025". **2026 Christmas hours not published yet** on the pages found.
- Address Angedalsvegen 5, 6800 Førde (opened 1976). Phone 57 72 19 00 (norskesvommehaller, secondary — not confirmed on operator site). Still unknown: pool length/lanes/temps, sauna/hot tub, baby swim, Christmas 2026.

## 23. Ankerskogen (Hamar) — ordinary hours FILLED; partial closures confirmed

**FILLED (ordinary hours).** Source: https://www.ankerskogen.no/kalender-for-utleiearealene/ (search crawl 2026-12-08; calendar page notes a system fault, hours shown as text)
- Ordinary hours (official): **Swim hall + water park Mon–Fri 10:00–21:00, morning swim Tue/Thu 06:30–08:00, Sat–Sun 10:00–17:00. Gym Mon–Fri 08:00–21:00, Sat–Sun 10:00–17:00 (express card 06:00–23:00). Spa & wellness Mon–Fri 13:00–21:00, Sat–Sun 12:00–17:00.**
- Contact: 62 56 18 60 (swim hall/gym), spa 62 56 18 64, post@ankerskogen.no; Ankerskogvegen 7, 2319 Hamar.
- **Partial closures confirmed (chunk 3):** Koigen (visitmjosa.no, "til og med søndag 13. desember") — "Ankerskogen badeland lør–søn 10–17. Badetid til 16:30. **50-metersbassenget er stengt til 2027.**" 50 m pool + diving + warm pool closed to end Mar 2027, saunas to end Jan 2027, family area closes week 2 for 6–8 weeks (chunk 3) — not re-verified in detail here.
- Still unknown: Christmas 2026 hours, pool temps/lanes (50 m pool closed), baby swim, classes.

## 24. Christmas 2026 — other halls found in passing

- **Ringeriksbadet** (Hønefoss). Source: https://ringeriksbadet.no/ (search crawl 2026-12-08). Christmas 2026: **14–20 Dec closed; Mon 21 Dec 06:00–21:00; Tue 22 Dec 08:30–21:00; Wed 23 Dec 07:00–15:00; 24–26 Dec closed; 27–30 Dec 10:00–17:00; 31 Dec–1 Jan closed.** Normal hours resume from 2 Jan.
- **Kongstenbadet** (Fredrikstad). Source: fredrikstad.kommune.no (search crawl 2026-12-08). **Closed 24/25/26 Dec, 31 Dec, 1 Jan, and 4 Jan (staff lifeguard course); otherwise normal hours.**
- **Noresund svømmehall** (Krødsherad). Source: krodsherad.kommune.no "Åpningstider for kommunale tjenester julen 2026" (search crawl 2026-12-08). **Closed 24 Dec–3 Jan; morning swim Wed 23 Dec cancelled; reopens for ordinary operation Mon 4 Jan.**
- **Horten svømmehall.** Source: horten.kommune.no (search crawl 2026-12-08). A Christmas 2026/2027 table exists (starts Thu 24 Dec) but only partly extracted — not recorded here; needs a direct read.

## 25. Missing phones — batch check (checked 2026-12-08)

- **Finnøy svømmebasseng (Stavanger).** Official Stavanger kommune page lists NO hall phone — contact section has only the visiting address (Hagabakken 1, 4160 Finnøy). The old Finnøy kommune switchboard 51 71 47 00 is defunct (municipality merged into Stavanger 2020). **Phone remains unknown; no hall number exists on official sources.** Facilities (official): 12.5×10 m, depth 0.9–1.5 m, **28 °C**; built 1971, rehab 2014; mainly Finnøy sentralskule, some public bathing. Free swimming for children ≤16 resident in Stavanger + one accompanying adult free (municipal scheme, updated 22.12.2023). Clip/half-year cards NOT valid here (unlike other Stavanger halls).
- **Rennesøyhallen (Stavanger).** Official Stavanger kommune page also lists NO hall phone (address only: Håvasteinveien 105, 4150 Rennesøy). **Phone remains unknown.** Facilities (official): 12.5×10 m, depth 0.9–1.7 m, **28–32 °C**; 2 changing rooms + 1 HC changing room; pool lift; built 1970, rehab 2010. Hours (official, partial): Wed 17:00–20:00 (first 2 h family bathing), Sun afternoon (time truncated in crawl; svom.no says open only Wed evening + Sun afternoon). Same free-children scheme as Finnøy; clip/half-year cards NOT valid here.
- **Østfoldbadet (Askim). FILLED.** Official site ostfoldbadet.no: Badeland **69 81 99 00**, post@ostfoldbadet.no; training centre **982 22 122**, friskhetssenteret@ostfoldbadet.no; P.M. Røwdes gate 8, 1811 Askim. Wide course offer incl. baby swimming to adult/crawl (svom.no).
- **Nannestad svømmehall. FILLED (secondary).** svom.no: phone **66 10 53 20**, email **svommehallen@nannestad.kommune.no**; Smedstuvegen 6, 2030 Teigebyen; opened July 2023. Not confirmed on the municipal site in this session — treat as secondary.
- **Remmen svømmehall (Halden). FILLED.** Official Halden kommune page (last changed 19.08.2026): phone during opening hours **488 99 059**; B.R.A. veien 4, Remmen, 1781 Halden; rental contact Carl Otto Raknerud, carl.otto.raknerud@halden.kommune.no. **Conflict:** proff.no/1881/svom.no list 69 17 47 49 — the official page's 488 99 059 (updated Aug 2026) wins. Pool 25 m, 29 °C, partly adapted.
- **Sarpsborg svømmehall. FILLED.** Official sarpsborg.com (published 14.01.2026): **90 57 42 60**; Dronningens gate 53, 1723 Sarpsborg; 3 pools, main 25 m. Proff/1881/svom.no agree. (Municipal switchboard 69 10 80 00 is NOT the hall number.)
- **Stord Svømmehall. FILLED (secondary).** svom.no: phone **53 49 69 66**, email **kulturhuset@stord.kommune.no**; Hamnegata 1, 5411 Stord; main 25×12.5 m, **28 °C**, diving tower + slide; children's pool 7×3.7 m, **32 °C**, mini slide.
- **Tromsøbadet. FILLED.** Email **info@tromsobadet.no** (badelandene.no, visittromso, visitnorway, svom.no all agree); phone **77 65 50 00**; courses email kurs@tromsobadet.no; Templarheimvegen 35, 9010 Tromsø. (BarnasNorge lists Dramsvegen 190 — old/wrong address.)
- **Dampsaga Bad (Steinkjer). FILLED.** Official site masks its email (ko*****@**********ad.no). Multiple independent sources agree: **kontakt@dampsaga-bad.no** (badelandene.no, svom.no, 1881, visitnorway, BarnasNorge); phone **74 12 16 90**; Sagmesterveien 2B, 7725 Steinkjer. Note: io.no/places2swim list post@dampsaga-bad.no — older directory value, minority. Christmas 2026 (official front page): closed 23, 24, 25, 26 Dec, 31 Dec, 1 Jan; **open 27–30 Dec 10:00–17:00**. Facilities (official/visitnorway): 2 slides 110 m + 100 m, activity pool with wave machine + flow channel, bubble pool, diving tower, 25 m pool, heated pool, waterfall, baby pool, play pool; relax area (2nd/3rd floor) with saunas, steam bath, solarium; spa "Lille My" (skin care, massage, pedicure/manicure); café ground floor with hot food. Gym is separate/private (Dampen Helse & Gym) with combo membership.
- **Hovden Fjellbad. FILLED.** Official hovden.com: phone **37 93 93 93**, email **post@badeland.com**; Skulevegen 9, 4755 Hovden (800–850 m altitude). Old email post@hovdenbadeland.no (suleskarvegen.no) is superseded. Facilities: training pool, diving tower, children's pool, water slides, wellness dept with several saunas + hot tubs; outdoor sunbathing + outdoor bathing, view of Otra. **New wing reopened 27 Sep 2025** after the 2022 fire destroyed the old wellness dept: 25 m pool with 1/3/5 m diving tower + infinity pool "Akvedukten" over the ski slope. Wellness Lounge: hot tubs, saunas, steam, cold plunge; 18+ after 13:00 (except Sundays); lounge staffed from 13:00, snacks + alcoholic drinks.
- **Riviera Pool & Wellness (Hotel Riviera, Moss). FILLED.** Official hotelriviera.no contact page: phone **+47 69 70 17 00**, email **hello@riviera.no**; Bernt Ankers Gate 2, 1534 Moss. (NHG group page lists a Lysaker HQ number 67 10 20 10 — hotel's own page wins.)
- **Elverum svømmehall. FILLED.** Official Elverum kommune page: phone **62 41 26 35**, email **elverum.svommehall@elverum.kommune.no**; Eivind Torps veg 6, 2408 Elverum; book by phone during opening hours. svom.no agrees. 25 m pool, diving tower, children's pool, saunas.
- **Holmestrand svømmehall — phone conflict RESOLVED: 33 06 43 99.** Holmestrand kommune page (official) says **33 06 43 99**; Visit Vestfold, svom.no, 1881, exa.ai all agree. The 33 06 43 89 appears only on the HIF swimming page itself (holmestrandif.no/svomming) and places2swim (old) — likely a typo/old number. Email svomming@holmestrandif.no. Member swim hours (HIF): Mon–Wed 05:30–08:15 + 15:15–16:30, Thu 05:30–08:15, Fri 05:30–07:00 + 15:15–17:00, Sat 07:00–10:00. Address discrepancy: HIF page says Botne Kirkevei 15, 3085 Holmestrand (HIF's address); most sources say Vesthøyveien 7A, 3080 (the hall). Water temp 27–28 °C (svom.no).

## 26. Venues that remain truly unknown after digging

These stayed unknown despite the searches below. Do not seed; re-check on the Lenovo machine (live browser) or by phone.

1. **Polarbadet (Bardufoss) — ordinary hours.** Tried: official homepage (JS week-plan/calendar links, no text), svom.no, norskesvommehaller.no, enjoy.ly, BarnasNorge, Facebook mirror (globgov). Secondary copies disagree (see §2). Christmas 2026 hours ARE confirmed (§2). Needs live-browser read of the JS week plan.
2. **Austevollbadet (Storebø) — official hours.** Tried: official site (hours page is JS/shop, no timetable), Austevoll IK, svom.no, exa.ai. Courses/facilities confirmed (§8); hours only secondary and conflicting. Needs live-browser read.
3. **Grottebadet (Harstad) — official ordinary hours + full Christmas day-by-day.** Tried: official site (news page body JS, did not render), official event pages (partial Christmas days), localgymsandfitness (Facebook quote), svom.no. Ordinary hours only secondary (§7). Needs live-browser read.
4. **Kippermoen (Mosjøen) — current ordinary hours (official).** Tried: kippermoen.no (fetch failed, no extractable text — not retried), Vefsn kommune news, svom.no, enjoy.ly, BarnasNorge. Reopening confirmed (§14); hours only secondary and conflicting. Needs live-browser read.
5. **Smia (Leksvik) — folkebad resumption + weekly vs fortnightly.** Tried: Leksvik IL post (autumn/winter 2025, says every Sunday), svom.no (every other Sunday, even weeks). Whether folkebad resumed after the Apr–week 40 2026 savings closure, and weekly vs fortnightly, is unconfirmed for Dec 2026 (§17). Needs a call or the operator's current post.
6. **Manglerud bad (Oslo) — weekend closing time.** svom.no says ticket sales Sat–Sun 09:00–17:00; BarnasNorge says 09:00–16:00; norskesvommehaller says 10:00–16:00. Official kommune page does not give hours in text (§3). Needs live-browser read of the JS hours table.
7. **Bøler bad (Oslo) — Christmas hours.** Official page gives summer closure only; Christmas 2026 hours not published in text (§3). Needs live-browser read.
8. **Lofoten Arena — lanes, water temps, diving/slide, Christmas 2026 hours.** Hours + facilities confirmed from the official site (§4); lanes/temps/diving/slide only secondary (svom.no). Christmas hours not published on the official hours page. Needs live-browser read / operator contact.
9. **Hitrahallen — Christmas 2026 hours.** Front page has a "Åpningstider julen 2026" heading but the times are not extractable from text (likely an image) (§20). Needs image read or live-browser visit.
10. **Barentsbadet (Kirkenes) — 27–30 Dec 2026 times + 31 Dec/1 Jan.** Official special-hours table row "Søndag t.o.m. onsdag" (27–30 Dec) exists but its times did not extract from the crawl (§19). Needs a direct read of the table.
11. **Finnøy svømmebasseng + Rennesøyhallen — hall phone numbers.** Official Stavanger kommune pages list no hall phone for either (§25). The old Finnøy/Rennesøy kommune switchboards are defunct post-merger. Likely only reachable via Stavanger kommune's general switchboard — no hall-direct number found.
12. **Førdehuset — Christmas 2026 hours.** Only 2025 Christmas hours are published on the operator site (§22). 2026 hours not yet published as of 2026-12-08.
13. **Frolandia — Christmas 2026 hours.** Ordinary hours confirmed (§21); Christmas hours not on the official hours page; BarnasNorge's "closed 24–25 Dec, 31 Dec, 1 Jan" is secondary only.
14. **Ankerskogen — Christmas 2026 hours.** Ordinary hours confirmed (§23); Christmas hours not found on the operator site.
15. **Horten svømmehall — Christmas 2026/2027 table.** A table exists on horten.kommune.no but only partly extracted (§24). Needs a direct read.
16. **Lanes/temps for most small municipal halls** — still unpublished anywhere found (e.g. Sofiemyr pool length/lanes/temp §13; Stranda symjehall §18; Finnøy/Rennesøy beyond the basics §25). These are genuinely not published online; only a phone call or a visit would settle them.
17. **Sauna-only venues classification** (Fryserie, Kjøle Hæt, Sus Sauna, Bud Sauna, OPPKOK, Svett & Sjø, Heit Sunde, Kvile, Meretes Garden, OPPKOK Valldal) — not attempted in this session; no pool data exists for them in the catalogue and no official pool hours were found. Whether they belong in Voltura Swim at all is a product decision, not a research gap.

---
*Research notes only — no code, no catalogue/seed changes, no PR changes. All facts checked 2026-12-08 (evening CET) unless dated otherwise in the text. Where sources disagree, the conflict is recorded, not resolved by guessing.*

