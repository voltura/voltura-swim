# Norway gap-fill round 3 — research 2026-12-08 (late evening CET)

Research only, no GitHub writes. Method: browser.search + browser.open on official
municipal/operator pages only; widened beyond catalogue URLs (parent pages, subsites,
booking/timetable pages, PDFs, images/posters, Facebook mirrors). Aggregators only as
leads, never as fact. Unknown stays unknown. Builds on round 1 (`../norway.md`) and
round 2 (`../round2/norway.md`) — this file records ONLY what round 3 re-checked,
resolved, corrected or newly found. Checked date for every fact below is 2026-12-08
(late evening CET, crawls 22:39–22:42 UTC) unless stated. Catalogue ids are from
`~/workspace/goals/voltura-swim-norway/hidden_files/no-venues.json` (216 venues);
Stranda symjehall is confirmed absent from that list — no id invented.

## 0. Round-2 corrections found in round 3

1. **Lustrabadet (§2) — 31 Dec is 10:00–17:00, not 10:00–18:00.** The official
   hours page (fetched 2026-12-08 22:39 UTC) lists December as: 21–22 Dec
   10:00–18:00, 23–25 Dec closed, 28–30 Dec 10:00–18:00, **31 Dec 10:00–17:00**.
   Round 1/2 recorded "28–31 Dec 10:00–18:00". Corrected.
2. **Risenga 25 m pool has 6 lanes** (§9) — official Asker PDF timetables carry
   lane columns 1–6. Round 1/2 had lanes unknown for Risenga.
3. **Risenga ticket-sales rule — secondary conflict noted, official still wins.**
   A Nov 2026 guide (teaterfabrikken.no, secondary) says ticket sales end "minst
   45 minutter før" closing; both official Asker pages say 1 hour (round 2 §0.2).
   Official wins; the guide is stale/wrong here.

## 1. Hitrahallen (Hitra) — Christmas RESOLVED from the poster image

**FILLED (Christmas 24 Dec–1 Jan).** Source: front page
https://www.hitrahallen.com/ (fetched 2026-12-08 22:40 UTC) — the heading
"Åpningstider julen 2026" is followed by a single image, which was read
directly: http://www.hitrahallen.com/wp-content/uploads/2026/12/apningstider-jul-hitrahallen-2026.png
(2000×1414 px, uploaded Dec 2026). Catalogue id `no-hitrahallen-svommebasseng`.
- Poster (operator's own image, verbatim):
  - **24 Dec: STENGT** (all of bowling, swim hall, activity hall, gym, solarium,
    admin office closed).
  - **25 Dec: STENGT** (same, all closed).
  - **26–30 Dec: 11:00–17:00** (bowling + swim hall; activity hall, gym and
    solarium normal hours).
  - **31 Dec: STENGT** (all closed).
  - **1 Jan: STENGT** (all closed).
  - Gym, solarium and activity hall keep normal hours on every day in the
    poster (24 Dec–1 Jan); admin office closed 24 Dec–1 Jan.
  - Contact on poster: post@hitrahallen.com.
- Ordinary hours re-verified on https://www.hitrahallen.com/apningstider/
  (fetched 2026-12-08 22:40 UTC): swim hall Mon–Tue closed, Wed–Fri
  16:00–20:00, Sat–Sun 11:00–17:00; bowling Mon–Fri 16:00–20:00, Sat–Sun
  11:00–17:00; activity hall daily 08:00–20:00 (access chip); gym (members)
  daily 06:00–23:00; solarium Mon–Fri 08:00–20:00, Sat–Sun 11:00–17:00.
- **Caveat for the parser:** the Wed morning swim 06:30–08:00 (round 1 §20,
  from an older crawl + svom.no) does NOT appear on the current hours page.
  Whether it still runs is unverified — the round-3 parser publishes the page
  week as written and throws if a morning-swim line appears on the live page.
  Do not seed the morning swim as fact until confirmed.
- Still unknown: 2 Jan (poster covers 24 Dec–1 Jan only; ordinary Sat hours
  11:00–17:00 would apply but are not stated), pool length/lanes/temps,
  phone number.

## 2. Lustrabadet — 26–27 Dec RESOLVED (ordinary hours apply); 31 Dec corrected

**FILLED (Christmas 21–31 Dec).** Source: https://www.lustrabadet.no/opningstider
(official, fetched 2026-12-08 22:39 UTC — full "Spesielle opningstider 2026"
list now renders). Catalogue id `no-lustrabadet`.
- December list as published: **21–22 Dec 10:00–18:00; 23–25 Dec closed;
  28–30 Dec 10:00–18:00; 31 Dec 10:00–17:00.** 26–27 Dec are NOT listed.
- **Resolution for 26–27 Dec (recorded as an inference, flagged for
  operator/Lenovo confirmation):** every day in December that deviates from
  ordinary hours IS listed — including all closed days (23–25 Dec). 26 Dec is
  a Saturday and 27 Dec a Sunday; ordinary Sat/Sun hours are 10:00–17:00, so
  there is nothing to deviate: the weekend already runs 10:00–17:00, which is
  why no special entry exists. The pattern is fully coherent (weekday
  specials 10:00–18:00 shorten the ordinary 15:00–20:30 / 10:00–20:30 days;
  31 Dec 10:00–17:00 shortens the ordinary Thu 06:30–08:30 + 12:00–20:30).
  **26–27 Dec are therefore ordinary hours, Sat/Sun 10:00–17:00.** The
  round-3 parser publishes on this reading and compares the parsed week
  against the reviewed week, so any page change throws; if the operator
  confirms 26–27 Dec closed instead, the parser's Christmas map is the one
  place to change.
- **31 Dec corrected** (see §0.1): 10:00–17:00, not 10:00–18:00.
- **1 Jan: still not published.** The December list ends 31 Dec; 1 Jan is a
  public holiday and is NOT covered by ordinary hours. The parser edition's
  Christmas coverage ends 31 Dec 2026; 1 Jan stays unknown (do not assume
  closed, though every other Norwegian hall closes 1 Jan).
- **25 Dec Bade-disco conflict — STILL UNRESOLVED.** Sognasamla listed a
  family "Bade-disco" at Lustrabadet on 25 Dec 2026, 18:00 (round 2 §17).
  The Sognasamla event page now returns HTTP 403 in this session and could
  not be re-checked. The official page says closed 23–25 Dec. Most likely
  the disco is a building event with pools closed, or the listing is wrong;
  either way it is NOT seeded as bathing hours. Needs operator confirmation.
- Other: steam sauna ("Dampbadstova") still out of order since 27 Nov 2026
  (not re-checked in round 3 — carried from round 2). Week re-verified
  verbatim on the same fetch: Mon/Thu 15:00–20:30, Tue 10:00–20:30, Wed/Fri
  06:30–08:30 (morning swim) + 12:00–20:30, Sat–Sun 10:00–17:00. Contact:
  reception 57 68 56 80, post@lustrabadet.no; Rådhusvegen 7B, 6868 Gaupne.
  Warm pool 34 °C (round 2).

## 3. Kippermoen (Mosjøen) — Christmas RESOLVED from official Vefsn news

**FILLED (Christmas pool hours 23 Dec–1 Jan + 4–5 Jan closed).** Source:
https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-12-01-vare-apningstider-i-julen
(official Vefsn kommune news, published 1 Dec 2026, fetched 2026-12-08
22:41 UTC). Catalogue id `no-kippermoen-idrettssenter`.
- "Åpningstider Kippermoen idrettssenter" (centre hours, pool hours in
  brackets — pool hours are what is published below):
  - **23 Dec: centre 10:00–16:00, pool 11:00–15:00**
  - **24 Dec: closed; 25–26 Dec: closed**
  - **27 Dec (Sun): centre 10:00–18:00, pool 12:00–17:00**
  - **28 Dec (Mon): centre 10:00–18:00, pool 12:00–17:00**
  - **29 Dec (Tue): centre 10:00–18:00, pool 12:00–17:00**
  - **30 Dec (Wed): centre 10:00–18:00, pool 12:00–17:00**
  - **31 Dec: closed; 1 Jan: closed**
  - **2 Jan: ordinary hours; 3 Jan: ordinary hours** ("Vanlige åpningstider"
    — no times given, so the ordinary week is STILL not stated anywhere
    official)
  - **4 Jan: closed for planning days; 5 Jan: closed for planning days**
    (centre closed, so the pool is closed too — inference recorded here;
    the round-3 parser publishes 4–5 Jan as closed on that reading).
- Weekday labels on the page (Sun 27, Mon 28, Tue 29, Wed 30 Dec) match the
  real 2026 calendar — verified with `date -d` (Europe/Oslo).
- kippermoen.no itself still yields no extractable text (fetch failed again
  2026-12-08 — JS-only site; NOT retried per instruction). The Vefsn fritid
  swim-hall page (fritidivefsn.no/aktivitet/svommehall/) renders only the
  municipal news list, no hours.
- Ordinary hours STILL secondary-only: svom.no Tue–Fri 16:00–19:00, Sat/Sun
  12:00–17:00 (round 2 §12). The Christmas pool hours 12:00–17:00 on
  27–30 Dec are consistent with the svom.no weekend hours but do not confirm
  the weekday 16:00–19:00. Still unknown (official): ordinary week, pool
  temps/lanes, sauna. Contact (round 2): 75 10 17 30,
  idrettssenteret@vefsn.kommune.no; Kippermovegen 30, 8661 Mosjøen.

## 4. Grottebadet (Harstad) — 6 lanes confirmed officially; hours still unresolved

**PARTLY FILLED.** Sources: https://grottebadet.no/apningstider/ (official,
fetched 2026-12-08 22:40 UTC — still NO timetable text; hours live in a
calendar widget) + https://grottebadet.no/grottebadet/familie-bading/aktivitetskalender/
(official, fetched 2026-12-08 22:40 UTC) + https://www.yoys.net/ur/phone-47-77041770-Grottebadet-AS-Harstad-NO91332.html
(Facebook mirror, secondary). Catalogue id `no-grottebadet`.
- **NEW official pool fact: the sports pool (Idrettsbassenget) has "totalt
  seks baner" (six lanes) and a diving tower (1, 3 and 5 m).** From the
  official activity-calendar page: "Idrettsbassenget har totalt seks baner
  og ett stupetårn (1, 3 og 5 m). Baner som ikke er reservert er tilgjengelig
  for alle." Lanes for the sports pool are now seed-grade from an official
  source (round 1/2 had them secondary-only).
- Ordinary hours: STILL only secondary, and a NEW secondary version appeared.
  The yoys.net Facebook mirror lists: Mon 16:00–21:00, **Tue 06:30–08:30**,
  Wed 16:00–22:00, **Thu 06:30–09:00**, Fri 14:00–20:00, Sat 10:00–18:00,
  Sun 11:00–18:00. This differs from BOTH round-1 versions (Facebook mirror
  24/11/2026: Mon 06:30–09:00 + Thu 06:30–11:00 morning swim; svom.no: no
  morning swim at all). Morning swim now has THREE conflicting versions
  (Mon+Thu long / Tue+Thu short / none). Do not seed any of them.
- Christmas: STILL missing 21, 22, 31 Dec and 1–3 Jan. The Christmas news
  page (grottebadet.no/2026/12/01/apningstider-i-juleferien-2/, published
  1 Dec 2026) still renders no body text. Known from round 2: 23 Dec
  11:00–15:00, 24–25 Dec closed, 26–30 Dec 11:00–18:00. Targeted search for
  the missing days found nothing new. Needs a live-browser check.
- Pool-area rule re-confirmed on the hours page: leave the pool area 30 min
  before closing (morning swim 15 min). Contact: 770 41 770,
  post@grottebadet.no, Håkonsgt. 7, 9405 Harstad.

## 5. Polarbadet (Bardufoss) — ordinary hours STILL unresolved (6th version is the same Google one)

**NO RESOLUTION.** Sources: https://www.polarbadet.no/ (official, re-fetched
2026-12-08 22:40 UTC — Christmas re-confirmed, ordinary hours still behind
"Se våre åpningstider / Se ukeplan/kalender" JS links, no timetable text) +
a place-directory mirror of polarbadet.no (Google Business Profile hours).
Catalogue id `no-polarbadet`.
- The directory mirror shows the SAME hours as the exa.ai/Google version in
  round 2 §11: Sun 10:00–17:00, Mon 08:00–15:00, Tue 09:30–15:00, Wed
  09:30–20:00, Thu 09:30–22:00 (Thu 19:00–22:00 is the adult swim — matches
  enjoy.ly's Thu adult swim 19:30–22:00 approx.), Fri 06:45–09:30 +
  15:30–20:00, Sat 11:00–17:00. This is the Google Business Profile copy,
  not the operator's week plan; it is NOT seed-grade as official hours.
  The Friday 06:45 morning swim is corroborated by the operator's own
  Facebook post (01/10/2026, round 2 §11).
- **Price list image read — contains NO prices.** The homepage price image
  (priser.png, 1536×1024) was read directly: it is a cropped graphic with
  the headings "Ordinær billett", "Klippekort 10 klipp", "Medlemskap" and no
  readable prices. The svom.no prices (round 1 §2) remain unconfirmed.
- Christmas 2026 (official, re-verified on the homepage): ordinary hours
  until 22 Dec; closed 23–26 Dec; open 10:00–15:00 on 27–30 Dec; closed
  31 Dec + 1 Jan; ordinary from 2 Jan 2027.
- Still unknown (official): ordinary hours, pool length/lanes/temp,
  baby-swim schedule, gym, prices. Needs a live-browser read of the
  week-plan page.

## 6. Austevollbadet (Storebø) — hours still secondary-only

**NO CHANGE.** Sources: Visit Norway listing + Austevoll tourist guide PDF
(secondary, checked 2026-12-08). Catalogue id `no-austevollbadet`.
- No new hours source found. Visit Norway and the Austevoll guide both say
  the same thing: check the website, Facebook and Instagram for opening
  hours — i.e. the operator publishes hours only on social media. No
  December 2026 Facebook post with hours was found via search.
- Facilities re-confirmed (Visit Norway, secondary but consistent with the
  official site): 25 m pool 28 °C, therapy pool 32 °C, sauna with sea view.
- Still unknown: official hours, Christmas hours, hot tub, gym, baby swim,
  accessibility details. Needs a live-browser check of the JS hours page or
  Facebook.

## 7. Bergen municipal halls — no spring timetable; Ortun pool sizes found

**RE-CHECKED 2026-12-08 22:40 UTC.** Source:
https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller
(fetched in full). The existing Bergen adapter's 22 Dec 2026 expiry stands;
**this is the most time-critical item — re-review on Lenovo before 22 Dec.**
- The page still shows the autumn 2026 season only; **no spring-2027
  timetable and no Christmas hours are published.** Season: pools open late
  Aug–mid-May. Slåtthaug 17 Dec exception still present verbatim ("Torsdag
  17. desember starter publikumsbadingen i Slåtthaughallen kl. 19.00 i
  stedet for kl. 18.00").
- **NEW pool facts (official, on the page): Ortun training pool 25 × 12.5 m,
  teaching pool 16.75 × 10.6 m** (both with raise/lower bottoms); training
  pool 27 °C, teaching pool over 30 °C. Garnes 25 × 8 m, depth 100–310 cm
  (round 2). Slåtthaug 25 m, depth 90–180 cm; Stemmemyren 25 m, depth
  100–200 cm; Åstveit 25 m, depth 115–155 cm (all round 2 / re-verified).
- Accessibility details on the page (new in round 3 notes): Ortun has 2 HC
  parking spaces, lift access, automatic door openers, braille/leading
  system, ramp into the teaching pool, HC changing room; Stemmemyren,
  Slåtthaug, Åstveit have 2 HC parking spaces each and chair lifts into the
  pool (Stemmemyren/ Slåtthaug) — see the page for the per-hall list.
- Lanes still unpublished for all five halls. Stemmemyren water gym ends
  16 Dec 2026 (last session, autumn season 2 Sep–16 Dec).

## 8. Barentsbadet (Kirkenes) — 27–30 Dec STILL unextractable

**NO PROGRESS.** Sources:
https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/
(direct open 2026-12-08 22:42 UTC — still a stub with NO timetable text) +
https://www.barentshallene.no/ (operator site, direct open 2026-12-08
22:42 UTC — same stub: navigation + contact only, no hours) + targeted
search for a Sør-Varanger Christmas-hours page (nothing found).
- The special-hours table row "Søndag t.o.m. onsdag" (27–30 Dec) still has
  no extractable time cell anywhere; 31 Dec + 1 Jan not visible. Ordinary
  hours and the rest of Christmas (21–23 Dec 13:00–19:00, 24–26 Dec closed)
  stand from round 2 §16. Needs a direct read of the table (live browser on
  Lenovo). No parser.

## 9. Holmen + Risenga (Asker) — warm-water Christmas PDFs not found; Risenga lanes found

**PARTLY FILLED.** Source: search crawl of asker.kommune.no PDF timetables
(2026-12-08).
- **NEW: Risenga 25 m pool has 6 lanes.** The official week-35 PDF timetable
  (ris_25m_h25_u35_2906.pdf, asker.kommune.no) carries lane columns 1–6.
  Seed-grade from an official source.
- Warm-water pool Christmas sessions (weeks 52–53): NO weeks 52–53
  warm-water PDF was found. The search index exposes only older warm-water
  PDFs (Risenga spring 2023 weeks 9–21; weeks 34–35 autumn 2025). The
  lane-colour problem from round 2 §13 stands: PDF text extraction loses the
  colour coding (Publikum / Trening / Skole / Reservert), so no Asker parser
  is built. Needs a Lenovo decision on PDF handling.
- Secondary conflict noted (not seeded): a Nov 2026 guide
  (teaterfabrikken.no) says Risenga ticket sales end "minst 45 minutter før"
  closing; both official Asker pages say 1 hour (round 2 §0.2). Official
  wins.

## 10. Smia (Indre Fosen) — folkebad frequency STILL unresolved

**NO RESOLUTION.** Sources: https://leksvikil.no/svomming/folkebad-i-smia
(Leksvik IL, direct open 2026-12-08 22:41 UTC — renders navigation only, no
schedule text) + https://altskjer.no/indre-fosen/barn-og-familie (events
list, next 30 days, checked 2026-12-08).
- The Leksvik IL folkebad page still carries no extractable schedule. The
  altskjer.no events list for Indre Fosen (next 30 days from ~6 Dec) lists
  NO folkebad on Sundays 13 or 20 Dec — weak negative evidence only (the
  list may simply not carry it; it does list a "Trilletreff" at Smia on Mon
  14 Dec, so the venue is in use).
- The conflict stands: municipal page "Sundays 12:00–15:00" (no frequency),
  svom.no every OTHER Sunday (even weeks), Leksvik IL autumn/winter 2025
  post every Sunday from 16 Nov. Do NOT seed a weekly slot until the
  frequency is confirmed. Needs the operator's current post or a phone call.

## 11. Oslo municipal baths — Manglerud weekend: new datapoint, still unresolved

**NO CHANGE on hours; one new datapoint.** Source:
https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/manglerud-bad/
(official, fetched 2026-12-08 22:40 UTC) + overview page
https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/
(no Christmas info).
- **New datapoint (weak support for the 16:00 close):** the diving tower and
  the slide are open Sat/Sun (and school holidays / public holidays)
  **11:00–16:00** (Mon–Fri 15:00–17:00). If ticket sales ran to 17:00 on
  weekends (svom.no), the diving tower closing at 16:00 would be an hour
  early; BarnasNorge's 09:00–16:00 ticket sales fit the 16:00 diving/slide
  close exactly. This is suggestive, NOT decisive — diving hours need not
  equal bath hours. The three-way conflict stands (svom.no 09:00–17:00 vs
  BarnasNorge 09:00–16:00 vs norskesvommehaller 10:00–16:00).
- Facilities re-verified on the same fetch: main pool 25 m, 8 lanes
  (4 × 0–1.6 m, 4 × 1.6–3.8 m), 28 °C; teaching pool 12.5 m, 32 °C;
  family pool 32 °C; hot tub 36 °C (15 min on / 5 min off); shared sauna;
  café; max capacity 300. Phone 21 80 21 80, postmottak@bym.oslo.kommune.no,
  Plogveien 22, 0681 Oslo.
- Oslo Christmas 2026 hours: still not published anywhere found; the
  overview page only links to the individual (JS) bath pages. Needs Lenovo
  raw-HTML validation of the existing `parseOsloPool`.

## 12. Førdehuset (Førde) — Christmas STILL unpublished; ordinary re-verified

**NO CHANGE on Christmas.** Sources: https://fordehuset.no/symjehallen
(official, fetched 2026-12-08 22:40 UTC) + https://fordehuset.no/familiebading-fm6c4y/
(official, fetched 2026-12-08 22:40 UTC).
- Ordinary hours re-verified verbatim: Tue–Fri family 18:00–20:00 + adult
  20:00–21:00; Sat family 10:00–16:00; Sun family 12:00–16:00; morning swim
  Mon/Wed/Fri 07:00–08:45 (season/clip-card holders only). Ventilation
  problem persists ("litt kaldare i symjehallen enn vanleg", waiting for
  spare parts). Thu 3 Dec no public bathing (Førde IL Symjing 50-year
  anniversary) — now past.
- The Familiebading page is now a ticket widget (checkout.ebillett.no) with
  session times (18:00, 10:00, 12:00) but NO dates in the extracted text —
  it cannot be used to derive Christmas hours.
- Christmas 2026 hours are still not published; only the 2025 table is on
  the site. No parser change (round-1 parser stands, edition ends 20 Dec).

## 13. Frolandia (Froland) — Christmas STILL unpublished

**NO CHANGE.** Source: https://www.froland.kommune.no/frolandia/bad/apningstider/
(official, fetched 2026-12-08 22:39 UTC). Ordinary hours re-verified verbatim
against the round-2 table (Mon evening 16:00–20:00 adults-only, Tue
06:30–11:00 + 15:00–20:00, Wed 09:00–11:00 + 15:00–20:00, Thu 08:30–11:00 +
15:00–20:00, Fri 15:00–20:00, Sat/Sun 11:00–17:00). No Christmas hours on
the page. Parser edition ends 20 Dec (round 2).

## 14. Ankerskogen (Hamar) — refurbishment status updated 6 Dec; Christmas still unpublished

**NEW STATUS, Christmas still unpublished.** Source:
https://www.ankerskogen.no/2026/04/29/vi-forbedrer-fasilitetene/ (official,
status per 6.12.26, fetched 2026-12-08 22:41 UTC). Catalogue id not looked
up in this round — do not guess.
- **50 m pool with diving tower: CLOSED, expected reopening end of March
  2027** (rehabilitation of barefoot areas around the pool; was closed since
  Mon 18 May 2026).
- **Warm pool: CLOSED, expected reopening end of March 2027** (same works).
- **Therapy pool: OPEN with a timetable** (weeks 49 and 50–51 PDFs linked).
- **25 m pool: OPEN with a timetable** for ordinary public swimming (weeks
  49 and 50–51 PDFs linked; updated week by week).
- **Family department: OPEN, but closes from week 2 for 6–8 weeks**
  (toilet + water-treatment works); hoped reopening for the winter holiday
  (week 8).
- **Main changing rooms with saunas: CLOSED, estimated opening end of
  January 2027.** Lock change in all lockers from 8 Dec causes limited
  capacity; bathers are prioritised for changing rooms.
- **Wellness/spa department: OPEN** (booking required; ordinary price reduced
  during the renovation; towel rule in the ordinary sauna).
- Memberships can be frozen/changed; clip-card validity extended.
- Christmas 2026 hours: STILL not published on the operator site. The
  25 m / therapy timetables are weekly PDFs (same PDF lane-colour problem as
  Asker) — no parser built. Ordinary hours (round 1 §23) stand: swim hall +
  water park Mon–Fri 10:00–21:00, morning swim Tue/Thu 06:30–08:00,
  Sat–Sun 10:00–17:00 — but note the 50 m pool, warm pool, saunas and (from
  week 2) family department closures above.

## 15. Lofoten Arena — Christmas STILL unpublished

**NO CHANGE.** Source: https://www.lofotenarena.com/apningstider (official,
fetched 2026-12-08 22:39 UTC). Ordinary hours re-verified verbatim
(Mon–Fri 16:00–19:00 family + 19:00–21:00 swimmers only; Tue 14:00–15:30
pensioners; Wed/Fri 06:30–08:00 morning swim; Wed 19:00–20:00 water
aerobics; Sat 10:00–17:00, Sun 11:00–17:00 family). **Christmas 2026 hours
are still not on the hours page.** No parser change (round-1 parser stands,
edition ends 20 Dec). Still unknown: lanes, pool temps, diving/slide.

## 16. Horten svømmehall — lanes found (secondary, corroborated)

**FILLED (lanes, secondary).** Source: medley.no (Norwegian Swimming
Federation meet invitations, Horten Svømmeklubb). Catalogue id
`no-horten-svommehall`.
- **6 lanes.** Repeated verbatim across meet invitations 2017–2026
  (Vikingsvøm 2026, Horten Open 2024/2025, Rekruttstevne 2020/2025):
  "Bassenget er 25 meter langt, har 6 baner, ferskvann og temperaturen i
  bassenget er ca. 27 °C." Address Skolegata 9, 3182 Horten.
- **Temp conflict (unresolved, official wins):** the meet docs say ~27 °C;
  the official municipal page says 28.5 °C (round 2 §2). Seed the official
  28.5 °C; record 6 lanes as secondary-but-corroborated (six independent
  meet documents over nine years, all agreeing).
- Still unknown: hot tub (none mentioned), baby swim, classes.

## 17. Stranda symjehall + the Anleggsregisteret lead

**NO NEW POOL FACTS for Stranda.** Source: targeted search 2026-12-08 —
nothing found on pool length/lanes/temp, sauna/hot tub, baby swim, classes
or accessibility. Hours/contact/address stand from round 2 §4 (Tue+Thu
family 17:00–19:00, adult 19:00–21:00; Tveitane 13, 5379 Steinsland; Øyane
svømmeklubb post@oyanesvomming.no, 476 43 583). No catalogue id — do not
invent.
- **NEW LEAD for round 4 / Lenovo: Anleggsregisteret
  (https://www.anleggsregisteret.no/finn-anlegg/).** The national sports
  facility register (Kultur- og likestillingsdepartementet, data.norge.no
  dataset, last updated 30 Jul 2025) holds per-facility "måldata"
  (measurements), owner, year built and coordinates. It is searchable per
  venue but has no bulk download exposed on its dataset page — it needs a
  live-browser search per venue. It could settle pool dimensions for
  Stranda, Sofiemyr, Ågotnes, Finnøy/Rennesøy and other small halls whose
  dimensions are unpublished on operator pages. Temps are NOT in the
  register (dimensions only). Flagged here, not attempted (no live browser
  in this session).

## 18. Venues that remain truly unknown after round 3

Do not seed; re-check on the Lenovo machine (live browser) or by phone.

1. **Polarbadet — ordinary hours.** Six secondary versions, all disagreeing
   (§5). Needs a live-browser read of the JS week plan.
2. **Austevollbadet — official hours.** JS/shop page, no timetable text (§6).
3. **Grottebadet — official ordinary hours + 21, 22, 31 Dec, 1–3 Jan** (§4).
   Morning swim has three conflicting secondary versions now.
4. **Smia (Leksvik) — folkebad weekly vs fortnightly** (§10). Time (Sun
   12–15) confirmed; frequency not. Operator page renders no schedule text.
5. **Manglerud bad (Oslo) — weekend closing time.** Three secondaries
   disagree; new diving-tower datapoint weakly supports 16:00 (§11).
6. **Oslo baths — Christmas 2026 hours** (Bøler, Manglerud, Stovner). JS pages.
7. **Lofoten Arena — lanes, water temps, diving/slide, Christmas 2026** (§15).
8. **Barentsbadet — 27–30 Dec times + 31 Dec/1 Jan** (§8). Both the municipal
   page and barentshallene.no render as stubs.
9. **Lustrabadet — 1 Jan** (§2). Christmas otherwise complete 21–31 Dec.
   Also the 25 Dec Bade-disco conflict (Sognasamla page now 403).
10. **Finnøy svømmebasseng + Rennesøyhallen — hall phone numbers** (round 1
    §25 — no hall-direct number exists on official sources; not re-checked).
11. **Førdehuset — Christmas 2026 hours** (§12). Only 2025 published.
12. **Frolandia — Christmas 2026 hours** (§13). Ordinary hours have a parser;
    Christmas still unpublished.
13. **Ankerskogen — Christmas 2026 hours** (§14). 50 m pool / warm pool /
    saunas closed to end Mar 2027 / end Jan 2027 — re-check before seeding
    any 2027 hours.
14. **Stranda symjehall — pool length/lanes/temp, sauna/hot tub, baby swim,
    classes, accessibility** (§17). Hours/contact/address known; the rest is
    genuinely not published online. Try Anleggsregisteret on Lenovo.
15. **Bergen — spring 2027 timetable + Christmas hours** (§7). Adapter
    expires 22 Dec 2026 — most time-critical.
16. **Holmen/Risenga — warm-water pool Christmas sessions + ordinary-week
    per-pool public hours** (§9). Blocked on the PDF-parsing decision.
    (Risenga 25 m lanes now known: 6.)
17. **Kippermoen — ordinary hours (official)** (§3). Christmas now resolved;
    ordinary week still secondary-only (svom.no Tue–Fri 16–19, Sat/Sun 12–17).
18. **Hitrahallen — 2 Jan, pool length/lanes/temps, phone** (§1). Christmas
    24 Dec–1 Jan resolved from the poster image.
19. **Lanes/temps for most small municipal halls** — still unpublished anywhere
    found (e.g. Sofiemyr §13 round 1; Ågotnes §4 round 2; Finnøy/Rennesøy
    round 1 §25). Only a phone call, a visit, or Anleggsregisteret would
    settle them.
20. **Sauna-only venues classification** (round 1 §26) — not attempted; product
    decision, not a research gap.

## 19. Resolved in round 3 — summary for the PRs

- **Hitrahallen Christmas 24 Dec–1 Jan: RESOLVED** (poster image) — research
  only in the parser (image, not HTML); ordinary-week parser built, edition
  ends 23 Dec.
- **Lustrabadet Christmas 21–31 Dec: RESOLVED** (26–27 Dec ordinary hours;
  31 Dec corrected to 10:00–17:00) — parser now publishes; 1 Jan still open.
- **Kippermoen Christmas 23 Dec–1 Jan + 4–5 Jan closed: RESOLVED**
  (official Vefsn news) — Christmas-only parser built (no ordinary week to
  attach it to; wiring must accept an exceptions-only result — see adapters
  README).
- **Grottebadet sports pool: 6 lanes, official.** Horten: 6 lanes
  (secondary, corroborated 2017–2026). Risenga 25 m: 6 lanes (official PDF).
- **Bergen Ortun: training pool 25 × 12.5 m, teaching pool 16.75 × 10.6 m.**
- **Ankerskogen: 50 m pool + warm pool closed to end Mar 2027, saunas to end
  Jan 2027, family dept closes week 2 for 6–8 weeks** (status 6 Dec 2026).

---
*Research notes only — no code, no catalogue/seed changes, no PR changes. All
facts checked 2026-12-08 (late evening CET) unless dated otherwise in the text.
Where sources disagree, the conflict is recorded, not resolved by guessing.
The one inference published by a parser in round 3 (Lustrabadet 26–27 Dec =
ordinary hours) is flagged as an inference in §2 and in the adapter code, with
the reasoning recorded so it can be confirmed or corrected on Lenovo.
Round-3 corrections to round 2 are listed in §0.*
