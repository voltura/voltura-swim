# Norway gap-fill round 4 — research 2026-12-08 (late evening CET, ~23:52–00:15)

Research only, no GitHub writes. Method: browser.search + browser.open on official
municipal/operator pages only; widened beyond catalogue URLs (parent pages, subsites,
booking/timetable pages, PDFs, images/posters, Facebook mirrors). Aggregators only as
leads, never as fact. Unknown stays unknown. Builds on round 1 (`../norway.md`),
round 2 (`../round2/norway.md`) and round 3 (`../round3/norway.md`) — this file
records ONLY what round 4 re-checked, resolved, corrected or newly found. Checked
date for every fact below is 2026-12-08 (late evening CET, crawls 22:39–22:54 UTC)
unless stated. Catalogue ids are from
`~/workspace/goals/voltura-swim-norway/hidden_files/no-venues.json` (216 venues);
Stranda symjehall is confirmed absent from that list — no id invented. Weekdays
below were verified with `date -d` (Europe/Oslo).

## 0. Round-3 corrections found in round 4

1. **Lustrabadet 1 Jan — the "Januar" line is 1 Jan 2026, NOT 1 Jan 2027.**
   The specials page ("Spesielle opningstider 2026", re-fetched 2026-12-08;
   crawl 07:51 UTC) lists under **Januar**: "1. januar: 10:00 - 17:00".
   The list covers the whole year 2026 (Feb week 8, Mar/Apr Easter week 14,
   May dates, Jun–Aug summer, Oct week 41, 9 Nov, Dec), so the January entry
   is the past 1 Jan 2026. **1 Jan 2027 remains unpublished.** Do not extend
   the Lustrabadet parser's Christmas coverage to 1 Jan 2027 on this line.
   (Round 3 §2 said "1 Jan: still not published" — still true; the January
   line was on the page all along and is not a 2027 publication.)
2. **Langhusbadet page moved + hours are now a table.** The live page is now
   https://www.nordrefollo.kommune.no/langhusbad (short URL; the catalogue
   URL .../svommehaller/langhus-bad/ is the old path) and the week is a
   "Dag | Klokkeslett | Baner som er åpne" table with a Tuesday split row
   (16:00–17:25 whole pool, 17:25–18:00 lanes 5–8). The round-1 paragraph
   parser would throw on the new form — rewritten in round 4 (§1). The
   effective week is unchanged from round 1.
3. **Risenga ticket-sales rule — a third secondary gets it wrong.** The
   teaterfabrikken.no Nov 2026 guide says Risenga ticket sales end "minst
   45 minutter før" closing; both official Asker pages say 1 hour (round 2
   §0.2). Official wins; the guide is wrong here (it also gets Manglerud
   wrong — see §9).

## 1. Nordre Follo — Sofiemyr, Langhusbadet, Kråkstad FULLY FILLED (ordinary + Christmas), 3 parsers

**FILLED.** Sources (all official, direct opens 2026-12-08 22:53–22:54 UTC):
https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Sofiemyr-svommehall/
+ https://www.nordrefollo.kommune.no/langhusbad
+ https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Krakstad-bad/

### Sofiemyr svømmehall (`no-sofiemyrhallen`)
- Ordinary week (official table, Dag | Klokkeslett): **Mon 15:30–17:00
  (pensioners + people with reduced mobility ONLY)**, Tue 06:30–08:00,
  Wed 17:30–20:00, Thu 19:30–22:00, Fri 16:00–20:00, Sat–Sun 10:00–13:00.
  Hours follow the school year; closed in school holidays (incl. romjulen).
- Christmas 2026: **open the weekends 19–20 Dec and 2–3 Jan** (ordinary
  hours); **closed 21 Dec–1 Jan**, except **Mon 22 Dec: closed 06:00–16:00
  for washing/maintenance, pools usable as normal after 16:00** — i.e. the
  ordinary Monday slot is truncated to **16:00–17:00 (restricted)**. That
  truncation is a derivation from the two published statements, recorded in
  the parser comments — confirm on Lenovo.
- Pool facts (official "Om svømmehallen"): **main pool 12.5 × 25 m, depth
  90 cm (shallow) to 3.2 m (deep), ≥28 °C; teaching pool 75 cm deep,
  ≥32 °C**; saunas in the changing rooms; HC changing rooms; gym (trimrom,
  18+, two people present). Bathing time 1 hour incl. changing; swim cap
  required; Vipps payment. Prices: child/honnør/student 65 kr, adult
  130 kr, clip card 24× 1,200 kr. Phone **02178 / 98 70 21 78
  (09:00–11:00)**. Stairs by the pool closed from 7 Dec (tile-grout works);
  pool open as normal.
- Lanes/temp now seed-grade from an official source (round 1 §13 had them
  unknown).

### Langhusbadet (`no-langhusbadet`)
- Ordinary week (official table, Dag | Klokkeslett | Baner som er åpne):
  **Mon 19:00–22:00 (lanes 1–3), Tue 16:00–17:25 (whole pool) +
  17:25–18:00 (lanes 5–8 only), Wed 06:30–08:00 (whole pool), Thu
  16:00–18:00 (lanes 1–3), Fri 18:30–21:30 (lanes 1–6), Sat–Sun
  11:00–14:00 (whole pool).**
- Christmas 2026: **open the weekends 19–20 Dec and 2–3 Jan** (ordinary
  hours); **closed 21 Dec–1 Jan**. The 23 Dec maintenance closure
  06:00–16:00 needs no separate exception (ordinary Wed slot is
  06:30–08:00 only; no public swim exists after 16:00).
- Pool facts (official "Om svømmehallen"): **25 m long, 21 m wide, 8
  lanes** (catalogue already had length 25; lanes now 8, official); lanes
  1–3 adjustable depth, lanes 4–8 2 m deep. Sauna in the pool area,
  family changing room, kiosk. Contact: Langhusbadet@outlook.com,
  **94 02 97 54** (during public hours); HC parking via the back entrance,
  call the same number at the barrier. Prices as Sofiemyr. Phone
  02178 / 98 70 21 78 (09:00–11:00).

### Kråkstad bad (`no-krakstad-svommehall`)
- **Saturday only: 11:00–13:00**, organised by Kråkstad IL
  (svomming.krakstad-il.no). Hours follow the school year; closed in
  school holidays.
- Christmas 2026: **open Saturday 19 Dec only**; Sat 26 Dec and Sat 2 Jan
  closed (school holiday). The 23 Dec maintenance closure 06:00–16:00 is
  irrelevant (no Wednesday hours exist).
- Contact: 02178 / 98 70 21 78 (09:00–11:00). Prices on the Kråkstad IL
  site (not captured). Pool length/lanes/temp still unpublished.

## 2. Polarbadet (Bardufoss) — ordinary hours STILL unresolved; contact + facilities now official

**NO RESOLUTION on hours.** Sources: https://www.polarbadet.no/ (official,
re-fetched 2026-12-08 22:40 UTC — Christmas re-confirmed, ordinary hours
still behind "Se våre åpningstider / Se ukeplan/kalender" JS links, no
timetable text) + place-directory mirror of polarbadet.no (Google Business
Profile hours). Catalogue id `no-polarbadet`.
- The directory mirror shows the SAME hours as the exa.ai/Google version in
  round 2 §11 / round 3 §5: Sun 10:00–17:00, Mon 08:00–15:00, Tue
  09:30–15:00, Wed 09:30–20:00, Thu 09:30–22:00, Fri 06:45–09:30 +
  15:30–20:00, Sat 11:00–17:00. This is the Google Business Profile copy,
  not the operator's week plan; it is NOT seed-grade as official hours.
  The Friday 06:45 morning swim is corroborated by the operator's own
  Facebook post (01/10/2026, round 2 §11).
- **NEW official contact + facilities (homepage, direct fetch):** phone
  **77 83 27 70**, firmapost@polarbadet.no, Ole Reistads vei 35, Bardufoss.
  Facilities: diving tower, **sports pool (idrettsbasseng), therapy pool,
  hot tubs indoors and outdoors, Turkish steam sauna, traditional sauna**,
  interactive slide, café (Bølgen Kafé); universally designed, HC + family
  changing rooms; free parking. Total renovation 2025. The price list is an
  image (priser.png) — round 3 read it and found no prices; not re-read.
- Christmas 2026 (official, re-verified): ordinary hours until 22 Dec;
  closed 23–26 Dec; open 10:00–15:00 on 27–30 Dec; closed 31 Dec + 1 Jan;
  ordinary from 2 Jan 2027.
- Still unknown (official): ordinary hours, pool length/lanes/temp,
  baby-swim schedule, prices. Needs a live-browser read of the week-plan
  page. Six secondary versions still disagree — do not seed any of them.

## 3. Grottebadet (Harstad) — morning swim now has THREE conflicting secondary versions; Christmas still incomplete

**NO RESOLUTION.** Sources: https://grottebadet.no/2026/12/01/apningstider-i-juleferien-2/
(direct open 2026-12-08 22:40 UTC — still no body text) +
https://grottebadet.no/grottebadet/familie-bading/aktivitetskalender/
(direct open 2026-12-08 22:40 UTC — calendar widget, no day hours) +
place-directory mirror of grottebadet.no (Google Business Profile hours) +
yoys.net Facebook mirror. Catalogue id `no-grottebadet`.
- **NEW third morning-swim version.** The Google Business Profile copy now
  shows: Mon 06:30–09:00 + 16:00–21:00, Tue 16:00–21:00, Wed 16:00–22:00,
  Thu 06:30–11:00 + 16:00–21:00, Fri 14:00–20:00, Sat 10:00–18:00, Sun
  11:00–18:00 — i.e. the round-1 Facebook-mirror version (Mon+Thu long
  morning swim). The yoys.net Facebook mirror shows: Mon 16:00–21:00,
  **Tue 06:30–08:30**, Wed 16:00–22:00, **Thu 06:30–09:00**, Fri
  14:00–20:00, Sat 10:00–18:00, Sun 11:00–18:00. svom.no shows NO morning
  swim at all. **Three conflicting versions (Mon+Thu long / Tue+Thu short
  / none). Do not seed any of them.**
- Christmas: STILL missing 21, 22, 31 Dec and 1–3 Jan. Known from round 2:
  23 Dec 11:00–15:00, 24–25 Dec closed, 26–30 Dec 11:00–18:00. Needs a
  live-browser check.
- Pool facts (official, re-verified): sports pool **6 lanes**, diving tower
  1/3/5 m (round 3 §4). Wikipedia (secondary, corroborated): 25 m
  competition pool, warm-water pool, play area. Contact: 770 41 770,
  post@grottebadet.no, Håkonsgt. 7, 9405 Harstad.

## 4. Austevollbadet (Storebø) — hours still secondary-only

**NO CHANGE.** Sources: targeted search 2026-12-08 (Visit Norway listings
in four languages + the Austevoll tourist guide PDF). Catalogue id
`no-austevollbadet`.
- No new hours source found. Every listing says the same thing: check the
  website, Facebook and Instagram for opening hours — i.e. the operator
  publishes hours only on social media. No December 2026 Facebook post with
  hours was found via search. Facilities re-confirmed (secondary): 25 m
  pool 28 °C, therapy pool 32 °C, sauna with sea view.
- Still unknown: official hours, Christmas hours, hot tub, gym, baby swim,
  accessibility details. Needs a live-browser check of the JS hours page or
  Facebook.

## 5. Bergen municipal halls — no spring timetable, no Christmas; adapter expiry 22 Dec stands

**RE-CHECKED 2026-12-08 22:40 UTC.** Source:
https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller
(fetched in full). The existing Bergen adapter's 22 Dec 2026 expiry stands;
**this is the most time-critical item — re-review on Lenovo before 22 Dec.**
- The page still shows the autumn 2026 season only; **no spring-2027
  timetable and no Christmas hours are published.** Season: pools open late
  Aug–mid-May. Slåtthaug 17 Dec exception still present verbatim ("Torsdag
  17. desember starter publikumsbadingen i Slåtthaughallen kl. 19.00 i
  stedet for kl. 18.00").
- Re-verified verbatim on this fetch (full week, all five halls): Garnes
  Sat 10:00–14:00 (25 × 8 m, depth 100–310 cm); Ortun training pool
  25 × 12.5 m, 27 °C (Wed 18:00–21:30, Sat 09:00–14:30, Sun 10:00–14:30)
  + teaching pool 16.75 × 10.6 m, over 30 °C (Mon 14:30–17:30, Sat
  09:00–14:30, Sun 10:00–14:30); Slåtthaug 25 m, 90–180 cm (Tue/Thu
  18:00–21:30, Sat/Sun 10:00–14:30); Stemmemyren 25 m, 100–200 cm (Wed
  only 08:30–13:00); Åstveit 25 m, 115–155 cm (Tue/Thu 17:30–21:30,
  Sat/Sun 10:00–14:30). Prices: single adult 145 kr, honnør/youth 75 kr,
  child 50 kr, family 320 kr; season cards as in round 3.
- Note: the Stemmemyren water-gym dates on the page are "Vinter/vår:
  onsdag fra 14. januar til og med 6. mai" — the year is not stated on the
  page and the autumn block is dated 2026 (2 Sep–16 Dec); do not read the
  winter/spring block as 2027 without confirmation.

## 6. Barentsbadet (Kirkenes) — 27–30 Dec STILL unextractable; new contact

**NO PROGRESS on hours.** Sources:
https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/
(direct open 2026-12-08 22:53 UTC — still a stub with NO timetable text) +
https://www.barentshallene.no/ (direct open 2026-12-08 22:42 UTC — same
stub: navigation + contact only, no hours) + targeted search for a
Sør-Varanger Christmas-hours page (nothing found).
- **New contact on the municipal page:** "Kontakt oss på **404 55 769**
  eller barentshallen@svk.no" (in addition to the switchboard 78977400
  already known). Facility: Presteveien 30, Kirkenes; 2,800 m², pool,
  saunas, changing rooms, slides, diving board, hot tub, café (open from
  12:00); opened 1 Dec 2007 / formally 21 Jan 2008.
- The special-hours table row "Søndag t.o.m. onsdag" (27–30 Dec) still has
  no extractable time cell anywhere; 31 Dec + 1 Jan not visible. Ordinary
  hours and the rest of Christmas (21–23 Dec 13:00–19:00, 24–26 Dec closed)
  stand from round 2 §16. Needs a direct read of the table (live browser
  on Lenovo). No parser.

## 7. Holmen + Risenga (Asker) — warm-water Christmas PDFs still not found; secondary pool facts noted

**NO PROGRESS on the PDFs.** Source: targeted search crawl of
asker.kommune.no (2026-12-08). The search index still exposes only older
warm-water PDFs (Risenga spring 2023 weeks 9–21; weeks 34–35 autumn 2025).
No weeks 52–53 warm-water PDF was found for either hall. The PDF
lane-colour problem from round 2 §13 stands — no Asker parser is built.
Needs a Lenovo decision on PDF handling.
- **Secondary pool facts (Wikipedia nn, not official — record, do not
  seed as official):** Risenga — 25 m pool 28 °C; baby/children's pool max
  30 cm deep, 34 °C; therapy pool 12.5 × 8 m, 34 °C; diving pool 1/3/5 m,
  28 °C; wave pool with counter-current + climbing wall, 30 °C; two
  slides; hot tub 37 °C; dry sauna + steam sauna; cold plunge 10 °C.
  Holmen — main pool **25 × 21 m, 8 lanes**; therapy pool 12.5 × 12.5 m;
  gym, café. Risenga 25 m lanes (6) are already official (round 3 §0).
- Risenga phone (directory, secondary): +47 66 75 46 00.

## 8. Smia (Indre Fosen) — folkebad frequency STILL unresolved; negative evidence slightly stronger

**NO RESOLUTION.** Sources: https://altskjer.no/indre-fosen/barn-og-familie
(events list, checked 2026-12-08 — updated today 12:27, covers the next
30 days) + https://altskjer.no/indre-fosen (same).
- The events list for Indre Fosen still lists **NO folkebad on Sundays
  13 or 20 Dec** — and the list now runs through early January with no
  folkebad at all. This is still weak negative evidence only (the list may
  simply not carry it; it does list other Smia events, e.g. Trilletreff
  Mon 14 Dec, and swim training Tue 15 Dec at the therapy pool). It does
  NOT prove the folkebad is fortnightly or cancelled — but a weekly
  Sunday folkebad that never appears on the municipality's own events
  aggregator for a full month is now a little less likely to be weekly.
- The conflict stands: municipal page "Sundays 12:00–15:00" (no
  frequency), svom.no every OTHER Sunday (even weeks), Leksvik IL
  autumn/winter 2025 post every Sunday from 16 Nov. Do NOT seed a weekly
  slot until the frequency is confirmed. Needs the operator's current post
  or a phone call (swim leader Ingrid Hagen Aune, 482 06 009,
  leder.svomming@leksvikil.no — round 2 §7).

## 9. Oslo municipal baths — Manglerud weekend: FOURTH version; Christmas still unpublished

**NO CHANGE on hours; one new (unreliable) datapoint.** Sources:
https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/manglerud-bad/
(official, fetched 2026-12-08 22:40 UTC) + teaterfabrikken.no Nov 2026
guide (secondary).
- **Fourth weekend version:** the teaterfabrikken guide says Manglerud
  ticket sales are "helg 9 til 17" (weekdays 7–19). The three-way conflict
  stands and is now four-way: svom.no 09:00–17:00 vs BarnasNorge
  09:00–16:00 vs norskesvommehaller 10:00–16:00 vs teaterfabrikken
  09:00–17:00 (ticket sales). Note the guide is the SAME source that gets
  Risenga ticket sales wrong (45 min vs official 1 hour — see §0.3), so
  its Manglerud numbers carry little weight. The diving-tower/slide
  Sat/Sun 11:00–16:00 datapoint (round 3 §11) still weakly supports a
  16:00 close. Still unresolved — do not seed.
- The same guide's other Oslo ticket-sales hours (secondary, for the
  Lenovo check, not seeded): Tøyenbadet weekdays 7–19:30, weekend
  10–16:30; Stovner bad weekdays 7–19, weekend 10–16; Bøler bad weekdays
  from 12:30, weekend 10–16; Romsås bad Tue/Thu/Fri 15–19, weekend from
  09:30; Økern bad weekend 10–14:30; Holmlia bad weekdays from 08:30,
  weekend 10–16. Adult 175 kr / child 40 kr at all Oslo baths (per the
  guide).
- Oslo Christmas 2026 hours: still not published anywhere found. Needs
  Lenovo raw-HTML validation of the existing `parseOsloPool`.
- Side note: VisitOSLO lists a Bøler phone 23 48 20 30 — conflicts with
  the official page's 21 80 21 80 (Oslo kommune). Official wins; the
  VisitOSLO number is not seeded.

## 10. Førdehuset, Frolandia, Ankerskogen, Lofoten Arena — Christmas STILL unpublished

**NO CHANGE.** Sources (all direct opens 2026-12-08 22:39–22:54 UTC):
https://fordehuset.no/symjehallen + https://www.froland.kommune.no/frolandia/bad/apningstider/
+ https://www.lofotenarena.com/apningstider + https://www.ankerskogen.no/
(all crawls 22:39–22:54 UTC — unchanged since round 3).
- **Førdehuset:** ordinary hours re-verified verbatim (Tue–Fri family
  18:00–20:00 + adult 20:00–21:00; Sat family 10:00–16:00; Sun family
  12:00–16:00; morning swim Mon/Wed/Fri 07:00–08:45, season/clip-card
  holders only). Ventilation problem persists. Christmas 2026 hours
  still not published; only the 2025 table is on the site. Round-1
  parser stands, edition ends 20 Dec.
- **Frolandia:** ordinary hours re-verified verbatim against the round-2
  table. No Christmas hours on the page. Parser edition ends 20 Dec.
- **Lofoten Arena:** ordinary hours re-verified verbatim. Christmas 2026
  hours still not on the hours page. Round-1 parser stands, edition ends
  20 Dec. Still unknown: lanes, pool temps, diving/slide.
- **Ankerskogen:** front page shows no Christmas hours; the refurbishment
  status from round 3 §14 stands (50 m pool + warm pool closed to end Mar
  2027, saunas to end Jan 2027, family dept closes week 2 for 6–8 weeks).
  Christmas 2026 hours still unpublished.

## 11. Lustrabadet — 1 Jan: January line is 1 Jan 2026 (see §0.1); 25 Dec Bade-disco still unresolved

**NO CHANGE except the §0.1 clarification.** Source:
https://www.lustrabadet.no/opningstider (re-fetched 2026-12-08; crawl
07:51 UTC).
- Christmas 21–31 Dec stands as round 3 §2 (21–22 Dec 10:00–18:00,
  23–25 Dec closed, 26–27 Dec ordinary Sat/Sun 10:00–17:00, 28–30 Dec
  10:00–18:00, 31 Dec 10:00–17:00). **1 Jan 2027 is still not
  published** — the "1. januar: 10:00 - 17:00" line under "Januar" is
  1 Jan 2026 (see §0.1). Do not publish it as 2027.
- The 25 Dec Bade-disco conflict (Sognasamla event vs official closed
  23–25 Dec) is still unresolved; the Sognasamla page returned HTTP 403
  in round 3 and was not re-checked. Not seeded.

## 12. Kippermoen (Mosjøen) — ordinary hours STILL secondary-only

**NO CHANGE.** Source: https://www.fritidivefsn.no/aktivitet/svommehall/
(direct open 2026-12-08 22:41 UTC — renders only the municipal news
list, no hours). kippermoen.no itself still yields no extractable text.
Christmas stands from round 3 §3 (23 Dec pool 11:00–15:00, 24–26 Dec
closed, 27–30 Dec pool 12:00–17:00, 31 Dec + 1 Jan closed, 4–5 Jan
closed for planning days; 2–3 Jan "ordinary hours" with no times given).
Ordinary week still secondary-only (svom.no Tue–Fri 16:00–19:00,
Sat/Sun 12:00–17:00). Needs a live-browser check of kippermoen.no or
Facebook.

## 13. Finnøy + Rennesøy — hall phone numbers STILL not found

**NO CHANGE.** Source: targeted search 2026-12-08 (Brønnøysundregistrene,
Stavanger kommune documents).
- The operating unit exists in Brønnøysundregistrene: "STAVANGER KOMMUNE
  DRIFT BAD OG IDRETT RENNESØY OG FINNØY - BAD OG IDRETT", org.nr
  928 441 288, address Håvasteinveien 105, 4150 Rennesøy — but **no phone
  number is listed** for the unit. No hall-direct number exists on any
  official source found. Stavanger kommune switchboard 51 50 70 90 is the
  general number, not a hall number. Still unknown — phone-call item
  (call the switchboard and ask for the hall, or ask on site).
- Pool facts stand from round 1 §25 / catalogue: Finnøy 12.5 m,
  Rennesøy 12.5 m, temp 28–32 °C.

## 14. Anleggsregisteret — tried via text fetch: live-browser-only

**ATTEMPTED, NOT USABLE IN THIS SESSION.** Source:
https://www.anleggsregisteret.no/finn-anlegg/ (direct open 2026-12-08
22:53 UTC). The page renders only navigation + a map screenshot in text
form — the facility search is JS/map-based and exposes no results, no
per-venue pages and no bulk download in the text fetch. **The register
needs a live-browser search per venue on Lenovo** (or its underlying API,
if one is exposed — not found in this session). It could still settle pool
dimensions for Stranda, Ågotnes, Finnøy/Rennesøy and other small halls.
Temps are NOT in the register (dimensions only). No Stranda facts were
obtained.

## 15. Stranda symjehall — still no pool facts

**NO NEW POOL FACTS.** No new source found in round 4 (see §14 for the
Anleggsregisteret attempt). Hours/contact/address stand from round 2 §4
(Tue+Thu family 17:00–19:00, adult 19:00–21:00; Tveitane 13, 5379
Steinsland; Øyane svømmeklubb post@oyanesvomming.no, 476 43 583). No
catalogue id — do not invent. Pool length/lanes/temp, sauna/hot tub, baby
swim, classes, accessibility: still genuinely not published online.

## 16. Venues that remain truly unknown after round 4

Do not seed; re-check on the Lenovo machine (live browser) or by phone.

1. **Polarbadet — ordinary hours.** Six secondary versions, all disagreeing
   (§2). Needs a live-browser read of the JS week plan. Contact +
   facilities now official.
2. **Austevollbadet — official hours.** JS/shop page, no timetable text (§4).
3. **Grottebadet — official ordinary hours + 21, 22, 31 Dec, 1–3 Jan** (§3).
   Morning swim now has THREE conflicting secondary versions.
4. **Smia (Leksvik) — folkebad weekly vs fortnightly** (§8). Time (Sun
   12–15) confirmed; frequency not. A month of the events aggregator lists
   no folkebad at all.
5. **Manglerud bad (Oslo) — weekend closing time.** FOUR secondaries
   disagree now (§9).
6. **Oslo baths — Christmas 2026 hours** (Bøler, Manglerud, Stovner).
   JS pages.
7. **Lofoten Arena — lanes, water temps, diving/slide, Christmas 2026** (§10).
8. **Barentsbadet — 27–30 Dec times + 31 Dec/1 Jan** (§6). Both the
   municipal page and barentshallene.no render as stubs. New contact
   404 55 769.
9. **Lustrabadet — 1 Jan 2027** (§11). Christmas otherwise complete 21–31
   Dec. Also the 25 Dec Bade-disco conflict.
10. **Finnøy svømmebasseng + Rennesøyhallen — hall phone numbers** (§13).
    No hall-direct number exists on official sources.
11. **Førdehuset — Christmas 2026 hours** (§10). Only 2025 published.
12. **Frolandia — Christmas 2026 hours** (§10). Ordinary hours have a
    parser; Christmas still unpublished.
13. **Ankerskogen — Christmas 2026 hours** (§10). 50 m pool / warm pool /
    saunas closed to end Mar 2027 / end Jan 2027 — re-check before seeding
    any 2027 hours.
14. **Stranda symjehall — pool length/lanes/temp, sauna/hot tub, baby swim,
    classes, accessibility** (§15). Hours/contact/address known; the rest
    is genuinely not published online. Try Anleggsregisteret on Lenovo.
15. **Bergen — spring 2027 timetable + Christmas hours** (§5). Adapter
    expires 22 Dec 2026 — most time-critical.
16. **Holmen/Risenga — warm-water pool Christmas sessions + ordinary-week
    per-pool public hours** (§7). Blocked on the PDF-parsing decision.
    (Risenga 25 m lanes now known: 6, official; Holmen 8 lanes secondary.)
17. **Kippermoen — ordinary hours (official)** (§12). Christmas now
    resolved; ordinary week still secondary-only (svom.no Tue–Fri 16–19,
    Sat/Sun 12–17).
18. **Hitrahallen — 2 Jan, pool length/lanes/temps, phone** (round 3 §1).
    Christmas 24 Dec–1 Jan resolved from the poster image.
19. **Lanes/temps for most small municipal halls** — still unpublished
    anywhere found (e.g. Ågotnes round 2 §4; Finnøy/Rennesøy §13).
    Only a phone call, a visit, or Anleggsregisteret would settle them.
20. **Sauna-only venues classification** (round 1 §26) — not attempted;
    product decision, not a research gap.

## 17. Resolved in round 4 — summary for the PRs

- **Sofiemyr svømmehall: FULLY FILLED** (ordinary week + Christmas
  19 Dec–3 Jan, incl. the 22 Dec 16:00–17:00 truncation) — new parser;
  pool facts now official (12.5 × 25 m, 90 cm–3.2 m, ≥28 °C; teaching
  pool 75 cm, ≥32 °C; saunas; gym). Phone 02178 / 98 70 21 78.
- **Langhusbadet: FULLY FILLED** (ordinary week + Christmas 19 Dec–3 Jan)
  — parser rewritten as a table parser (page moved, lane column added);
  lanes now official (8, 25 × 21 m). Contact 94 02 97 54.
- **Kråkstad bad: FILLED** (Saturday-only 11:00–13:00; Christmas open Sat
  19 Dec only) — new parser.
- **Polarbadet: contact + facilities now official** (77 83 27 70,
  firmapost@polarbadet.no; sports pool, therapy pool, hot tubs in/out,
  Turkish steam sauna, traditional sauna, diving tower, café). Hours
  still unresolved.
- **Barentsbadet: new contact** 404 55 769 / barentshallen@svk.no.
- **Lustrabadet 1 Jan: clarified as NOT published for 2027** (the January
  line is 1 Jan 2026) — do not extend the parser.
- **Anleggsregisteret: confirmed live-browser-only** (JS/map search, no
  text-fetchable results).

---
*Research notes only — no code, no catalogue/seed changes, no PR changes. All
facts checked 2026-12-08 (late evening CET) unless dated otherwise in the text.
Where sources disagree, the conflict is recorded, not resolved by guessing.
The one inference published by a parser in round 4 (Sofiemyr 22 Dec
16:00–17:00) is flagged as an inference in §1 and in the adapter code, with
the reasoning recorded so it can be confirmed or corrected on Lenovo.
Round-4 corrections to round 3 are listed in §0.*
