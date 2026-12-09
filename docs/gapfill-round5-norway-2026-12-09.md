# Norway gap-fill round 5 — research 2026-12-08/09 (00:00–00:15 CET, 23:02–23:05 UTC)

Research + adapters only, no GitHub writes, no wiring, no merges. Method:
browser.search + browser.open on official municipal/operator pages only;
widened beyond catalogue URLs where a lead existed (parent pages, news
items, linked PDFs). Aggregators only as leads, never as fact. Unknown
stays unknown. Builds on round 4 (`../round4/norway.md`) — this file
records ONLY what round 5 re-checked, resolved, corrected or newly found.
Checked date for every fact below is 2026-12-08 (crawls 23:02–23:05 UTC)
unless stated. Catalogue ids are from
`~/workspace/goals/voltura-swim-norway/hidden_files/no-venues.json`
(216 venues). Weekdays below were verified with `date -d`
(Europe/Oslo): 21 Dec 2026 is a Monday, 22 Tue, 23 Wed, 24 Thu, 25 Fri,
26 Sat, 27 Sun, 28 Mon, 29 Tue, 30 Wed, 31 Thu, 1 Jan 2027 is a Friday,
2 Sat, 3 Sun.

## 0. Headline: Asker (Holmen + Risenga) Christmas RESOLVED — the one new find

The weeks 52–53 timeplan PDFs and the Christmas hours page were published
**on 08.12.2026 — the day of this round** (PDF filenames end `_1208.pdf`,
timeplans marked "oppdatert 08.12.2026"). Round 4 could not find them
because they did not exist yet. This is the only venue newly resolved in
round 5; everything else below is a re-check with no change. Full detail
in §1.

## 1. Holmen + Risenga (Asker) — Christmas 2026 FULLY FILLED, warm-water PDFs extracted

**FILLED (Christmas weeks 52–53, 21 Dec 2026–1 Jan 2027).** Sources (all
official, direct opens 2026-12-08 23:02 UTC):
- Christmas page: https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/avvikende-apningstider-askerbadene/
  ("Avvikende åpningstider Askerbadene", "Sist oppdatert: 25.11.2026")
- Warm-water PDFs: https://www.asker.kommune.no/contentassets/d6d9ffa8e1164306b6367e8218bb48b5/timeplaner/hol_vvb_h26_u52-53_1208.pdf
  and https://www.asker.kommune.no/contentassets/3f0113860d264d25a1697e0282657f3b/timeplaner/ris_vvb_h26_u52-53_1208.pdf
- 25 m PDFs: https://www.asker.kommune.no/contentassets/d6d9ffa8e1164306b6367e8218bb48b5/timeplaner/hol_25m_h26_u52-53_1208.pdf
  and https://www.asker.kommune.no/contentassets/3f0113860d264d25a1697e0282657f3b/timeplaner/ris_25m_h26_u52-53_1208.pdf
- Hall pages (ordinary hours, prices, timeplan links):
  https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/
  and https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/risenga-svommehall/
- Holmen facts page: https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/fakta-om-holmen-svommehall/
  ("Sist oppdatert: 11.11.2026")

### Christmas building hours (Christmas page, "Åpningstidene gjelder for bassengområdet")

**Risenga svømmehall (`no-risenga-svommehall`):** Mon 21 Dec 09:00–17:30,
Tue 22 Dec 09:00–17:30, Wed 23 Dec 09:00–17:30, Thu 24 Dec closed, Fri
25 Dec closed, Sat 26 Dec 09:00–17:30, Sun 27 Dec 09:00–17:30, Mon 28 Dec
09:00–17:30, Tue 29 Dec 09:00–17:30, Wed 30 Dec 09:00–17:30, Thu 31 Dec
09:00–15:30, Fri 1 Jan closed. "Hinderløypa ligger ute hele jula! Ingen
basseng er opptatt til kurs, trening eller annen aktivitet."

**Holmen svømmehall (`no-holmen-svommehall`):** Mon 21 Dec 06:00–20:45,
Tue 22 Dec 06:00–20:45, Wed 23 Dec 06:00–17:45, Thu 24 Dec closed, Fri
25 Dec closed, Sat 26 Dec closed, Sun 27 Dec 09:00–17:45, Mon 28 Dec
09:00–17:45, Tue 29 Dec 09:00–17:45, Wed 30 Dec 09:00–17:45, Thu 31 Dec
09:00–15:45, Fri 1 Jan closed. "Det vil nok foregå noe trening i 25
metersbassenget, timeplaner kommer nærmere."

### Warm-water pool weeks 52–53 (PDFs, extracted as text)

Both halls: a single "Publikum" span per open day, covering the FULL
building hours above, at 130 cm depth (Hydrohex virtual-training slots
inside those hours, free with entry). No reserved/course split appears
in weeks 52–53 — **the warm-water pool is public for every hour the
building is open**. This cross-checks the Christmas page exactly; the
closed days match too (Holmen 24/25/26 Dec + 1 Jan; Risenga 24/25 Dec +
1 Jan).

### 25 m pool weeks 52–53 (PDFs, extracted as text — lane colours LOST)

The PDFs extract as time segments WITHOUT their lane-colour coding
(colour is lost in text extraction), so per-lane public hours cannot be
derived from the captured text — **the round-2 PDF lane-colour problem
stands for the 25 m pool**. One exception IS readable as text: **Risenga
Wed 23 Dec 16:30–17:30 "Organisert trening - hele bassenget stengt for
publikum"** — the 25 m pool closes to the public at 16:30 that day while
the building (and warm-water pool) stays open to 17:30. The parsers
publish building hours and flag this; a per-pool note belongs in the
seed review, not the parser. Holmen 25 m week 52: "Torsdag 24. (julaften)
til lørdag 26. desember (2. juledag) - svømmehallen stengt" (matches the
Christmas page). Risenga 25 m PDFs also carry stray "20:45" values next
to "Hinderløypa" — uninterpretable from the text (the building closes
17:30); not used.

### Two official-source conflicts found, both flagged — do NOT seed either side

1. **Ticket-sales rule: official vs official.** The Christmas page says
   "Billettsalg og inngang avsluttes 45 minutter før stenging av
   bassengområdet" (and the NM Ungdom note on the same page says ticket
   sales end 15:00 for a 15:45 close — also 45 min). BOTH hall pages say
   "NB! Billettsalg og inngang avsluttes én time før stengetid" (1 hour).
   Round 4 recorded the official rule as 1 hour and the teaterfabrikken.no
   45-min figure as wrong; now an official page itself says 45 min, so
   the rule is genuinely unresolved between official sources. Possibly
   the Christmas-period rule differs from the ordinary rule, or one page
   is stale. Do not seed either value until the operator confirms.
2. **Risenga warm-water PDF mislabels Fri 25 Dec "(2. juledag)".**
   25 Dec is 1. juledag; 26 Dec is 2. juledag. Dates and weekday order
   in the PDF are correct; only the label is wrong. Do not "correct" the
   Christmas page from the PDF (the Christmas page labels 25 Dec
   "1. juledag" correctly).

### Ordinary week — search-indexed only, NOT parser-grade

The hall pages' ordinary-hours contact blocks were seen ONLY in the
search index; the direct text fetch of both hall pages (2026-12-08
23:02 UTC) did not reproduce the block (the fetch shows prices and
timeplan links instead). Recorded here as search-indexed official
content, needing Lenovo raw-HTML confirmation before any ordinary-week
parser is built:
- **Holmen:** Mon 06:00–20:45, Tue 06:00–16:45, Wed 06:00–20:45,
  Thu 06:00–20:00, Fri 06:00–20:45, Sat–Sun 09:00–17:45.
  Phone 66 71 59 59, Devikveien 6, 1394 Nesbru.
- **Risenga:** Mon 09:00–20:45, Tue 06:30–20:45, Wed 09:00–20:45,
  Thu 06:30–20:45, Fri 09:00–20:45, Sat–Sun 09:00–17:30.
  Phone 66 75 46 00 (now confirmed official — round 4 had it from a
  directory), Brages vei 8, 1387 Asker.
- Note the conflicts this already settles if confirmed: svom.no says
  Holmen Tue–Fri all 06:00–20:45 (wrong vs official Tue 16:45, Thu
  20:00) and Risenga 09:00–21:00 / 09:00–18:00 weekends (wrong vs
  official 20:45 / 17:30). Official wins where it conflicts.
- Timeplan links now exist for weeks 50, 51 and 52–53 on both hall
  pages (updated 08.12.2026); the ordinary-week per-pool public hours
  still need the PDF lane-colour decision.

### Pool facts now official (seed-grade)

- **Holmen** (facts page, updated 11.11.2026): main pool **25 × 21 m,
  8 lanes, 27.5 °C, depth 200 cm**, "Stort sett alltid 3 baner
  tilgjengelig til publikum"; warm-water pool **12.5 × 12.5 m, ~34 °C,
  depth 133 cm**; dry sauna in each changing room, gym, social room,
  café. This makes Holmen's 8 lanes official (round 4 had them
  secondary-only). Prices: adult 140 kr, child/student 85 kr, honnør
  105 kr; clip card 10× adult 1,160 kr; year card adult 4,200 kr.
- **Risenga** (facts page, updated 26.02.2024): 25 m pool 27 °C;
  baby/children's pool max 30 cm, 31 °C; warm-water pool **12.5 × 8 m,
  33 °C**; diving pool 1/3/5 m, 27 °C. (25 m lanes 6 already official,
  round 3.) Prices: adult weekday 185 kr / weekend 200 kr, child
  135/155 kr, honnør 150/165 kr.

## 2. Bergen — spring timetable + Christmas STILL unpublished; adapter expiry 22 Dec stands

**RE-CHECKED 2026-12-08 23:02 UTC + targeted search.** Sources:
https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller
(direct open; crawl 22:40 UTC — same text as round 4) + search
"Bergen kommune svømmehaller åpningstider jul 2026 vår 2027".
- Still autumn 2026 only; **no spring-2027 timetable and no Christmas
  hours published anywhere found**. The search returns only the same
  municipal page plus secondaries repeating the autumn times
  (bergenaktuelt.net: "Tidene gjelder høsten 2026", updated 29 Sep 2026).
- Slåtthaug 17 Dec exception still present verbatim. All five halls'
  hours re-verified unchanged from round 4 §5.
- Side note: svom.no's Stemmemyren page shows DIFFERENT hours (Mon
  16:00–21:30, Wed 08:30–14:30, Fri 16:00–21:30) — conflicting
  secondary; official (Wed only 08:30–13:00) wins. Do not seed svom.no.
- **The existing Bergen adapter expires 22 Dec 2026 — still the most
  time-critical item. Re-review on Lenovo before 22 Dec; if Bergen
  publishes Christmas/spring hours in the meantime, a new parser is
  needed immediately.**

## 3. Førdehuset, Frolandia, Ankerskogen, Lofoten Arena — Christmas STILL unpublished

**NO CHANGE.** Sources (all direct opens 2026-12-08 22:39–22:54 UTC —
same crawls as round 4):
https://fordehuset.no/symjehallen + https://www.froland.kommune.no/frolandia/bad/apningstider/
+ https://www.lofotenarena.com/apningstider + https://www.ankerskogen.no/.
- **Førdehuset:** ordinary hours re-verified verbatim; ventilation
  problem persists; the 3 Dec 50-year-anniversary closure note is still
  on the page. Christmas 2026 still not published (only the 2025 table).
  Parser edition ends 20 Dec.
- **Frolandia:** ordinary table re-verified verbatim. No Christmas
  hours. Parser edition ends 20 Dec.
- **Lofoten Arena:** ordinary hours re-verified verbatim. No Christmas
  hours. Parser edition ends 20 Dec. Lanes/temps/diving/slide still
  unknown.
- **Ankerskogen:** front page unchanged, no Christmas hours; the
  refurbishment status from round 3 §14 stands (50 m pool + warm pool
  closed to end Mar 2027, saunas to end Jan 2027, family dept closes
  week 2 for 6–8 weeks).

## 4. Barentsbadet (Kirkenes) — 27–30 Dec STILL unextractable

**NO CHANGE.** Sources:
https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/
(direct open 2026-12-08 22:53 UTC — still a stub, no timetable text) +
https://www.barentshallene.no/ (direct open 2026-12-08 22:42 UTC — same
stub). No new Christmas-hours page found. The special-hours table row
"Søndag t.o.m. onsdag" (27–30 Dec) still has no extractable time cell
anywhere; 31 Dec + 1 Jan not visible. Ordinary hours and the rest of
Christmas (21–23 Dec 13:00–19:00, 24–26 Dec closed) stand from round 2
§16. Needs a direct read of the table (live browser on Lenovo).
Contact 404 55 769 / barentshallen@svk.no stands from round 4.

## 5. Lustrabadet — 1 Jan 2027 STILL unpublished

**NO CHANGE.** Source: https://www.lustrabadet.no/opningstider
(re-fetched 2026-12-08; crawl 07:51 UTC — same page as round 4). The
December list still ends 31 Dec (10:00–17:00); the "Januar — 1. januar:
10:00–17:00" line is 1 Jan 2026 (see round 4 §0.1). **1 Jan 2027 is
still not published.** Christmas 21–31 Dec stands as round 3 §2. The
25 Dec Bade-disco conflict (Sognasamla event vs official closed 23–25
Dec) is still unresolved; not seeded.

## 6. Kippermoen (Mosjøen) — ordinary week STILL secondary-only; third version found

**NO RESOLUTION; one new secondary datapoint.** Sources:
https://www.kippermoen.no/ (direct open 2026-12-08 23:02 UTC — front
page is news/marketing only, still no hours text) +
https://www.fritidivefsn.no/aktivitet/svommehall/ (direct open 2026-12-08
22:41 UTC — news list only) + targeted search.
- **NEW third ordinary-week version (enjoy.ly, booking aggregator —
  secondary, not official):** Mon closed for folkebad (water gym
  15:00 + 19:00), Tue–Fri 15:00–20:00, Sat–Sun 12:00–18:00, morning
  swim Tue + Thu 06:30–08:30. This conflicts with svom.no (Tue–Fri
  16:00–19:00, Sat/Sun 12:00–17:00, no morning swim) and with exa.ai
  (07:30–22:00 weekdays — clearly the whole centre, not the pool).
  **Three secondary versions now; do not seed any of them.**
- Corroborated by Visit Helgeland (secondary): pool open all year
  except Mondays and holidays; hours vary, see Vefsn Kommune. The
  Monday closure is the one point all three versions agree on.
- New official contact detail (Vefsn kommune phone list, updated
  1 Dec 2026): Kippermoen idrettssenter and Kippermoen svømmehall both
  **75 10 17 30**; contact Kjetil Hoff 901 71 017 (fritidivefsn.no).
  The site kippermoen.no was relaunched 31 Mar 2026 with "oppdaterte
  åpningstider" — but the hours are not extractable as text; needs a
  live-browser check or a phone call.
- Christmas stands from round 3 §3. Pool facts: 25 m pool, therapy
  pool, children's pool, 37 m slide with timing (svom.no, secondary).

## 7. Smia (Indre Fosen) — folkebad frequency STILL unresolved; negative evidence now much stronger

**NO RESOLUTION.** Source: https://altskjer.no/indre-fosen/barn-og-familie
(events list, checked 2026-12-08 23:02 UTC — updated yesterday 12:27,
now runs through 26 Feb 2027).
- The list now covers **10 Dec 2026 – 26 Feb 2027** and still lists
  **NO folkebad at all** — no Sunday 13 or 20 Dec, no January Sunday,
  no February Sunday — while it does list other Smia events (Trilletreff
  Mon 14 Dec; KNERTEN Fri 26 Feb at Smia) and other Leksvik events.
  A weekly Sunday folkebad that never appears on the municipality's own
  events aggregator for ~2.5 months is now unlikely to be weekly, but
  this is still negative evidence only (the list may simply not carry
  it). It does NOT prove fortnightly or cancelled.
- The conflict stands: municipal page "Sundays 12:00–15:00" (no
  frequency), svom.no every OTHER Sunday (even weeks), Leksvik IL
  autumn/winter 2025 post every Sunday from 16 Nov. Do NOT seed a weekly
  slot. Needs the operator's current post or a phone call (swim leader
  Ingrid Hagen Aune, 482 06 009, leder.svomming@leksvikil.no — round 2 §7).

## 8. Oslo municipal baths — Manglerud weekend STILL unresolved; no new datapoint

**NO CHANGE.** Source:
https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/manglerud-bad/
(official, fetched 2026-12-08 22:40 UTC — same text as round 4).
- The page still carries no opening hours (JS-rendered); the
  diving-tower/slide Sat/Sun 11:00–16:00 datapoint still weakly supports
  a 16:00 close. The four-way conflict stands (svom.no 09:00–17:00 vs
  BarnasNorge 09:00–16:00 vs norskesvommehaller 10:00–16:00 vs
  teaterfabrikken 09:00–17:00 ticket sales). Do not seed.
- Pool facts re-verified verbatim on this fetch (main pool 25 m,
  8 lanes 0–1.6 m + 1.6–3.8 m, 28 °C; teaching pool 12.5 m, 32 °C;
  family pool 15–30/60–90 cm, 32 °C; hot tub 36 °C; sauna; max 300
  people). Oslo Christmas 2026 hours still unpublished anywhere found.
  Needs Lenovo raw-HTML validation of the existing `parseOsloPool`.

## 9. Phone-only / live-browser-only — status confirmed, not chased

Per the round-5 brief, these were NOT chased beyond confirming status:

- **Polarbadet (Bardufoss) — ordinary hours: phone/live-browser-only.**
  Six secondary versions disagree (round 4 §2). Needs a live-browser
  read of the JS week-plan page. Contact + facilities official.
- **Austevollbadet (Storebø) — official hours: phone/live-browser-only.**
  Operator publishes hours only on social media (round 4 §4).
- **Grottebadet (Harstad) — ordinary hours + 21, 22, 31 Dec, 1–3 Jan:
  live-browser-only.** Morning swim has THREE conflicting secondary
  versions (round 4 §3).
- **Anleggsregisteret — live-browser-only** (round 4 §14). Could still
  settle pool dimensions for Stranda, Ågotnes, Finnøy/Rennesøy and
  other small halls on Lenovo.
- **Finnøy + Rennesøy — hall phone numbers: phone-only.** No
  hall-direct number exists on any official source (round 4 §13);
  call the Stavanger switchboard 51 50 70 90 and ask for the hall.
- **Oslo baths (Bøler, Manglerud, Stovner) — Christmas + ordinary
  hours: live-browser-only** (JS pages, §8).
- **Barentsbadet 27–30 Dec — live-browser-only** (stub pages, §4).
- **Kippermoen ordinary week — live-browser/phone-only** (§6).

## 10. Venues that remain truly unknown after round 5

Do not seed; re-check on the Lenovo machine (live browser) or by phone.
Unchanged from round 4 §16 except Asker (§1, now resolved) and the
Kippermoen third version (§6):

1. **Bergen — spring 2027 timetable + Christmas hours** (§2). Adapter
   expires 22 Dec 2026 — most time-critical.
2. **Polarbadet — ordinary hours** (§9). Six secondary versions.
3. **Austevollbadet — official hours** (§9).
4. **Grottebadet — official ordinary hours + 21, 22, 31 Dec, 1–3 Jan** (§9).
5. **Smia (Leksvik) — folkebad weekly vs fortnightly** (§7). Negative
   evidence now covers ~2.5 months with no folkebad listed.
6. **Manglerud bad (Oslo) — weekend closing time** (§8). Four
   secondaries disagree.
7. **Oslo baths — Christmas 2026 hours** (§8). JS pages.
8. **Lofoten Arena — lanes, water temps, diving/slide, Christmas 2026** (§3).
9. **Barentsbadet — 27–30 Dec times + 31 Dec/1 Jan** (§4).
10. **Lustrabadet — 1 Jan 2027** (§5). Christmas otherwise complete 21–31 Dec.
11. **Finnøy svømmebasseng + Rennesøyhallen — hall phone numbers** (§9).
12. **Førdehuset — Christmas 2026 hours** (§3). Only 2025 published.
13. **Frolandia — Christmas 2026 hours** (§3).
14. **Ankerskogen — Christmas 2026 hours** (§3). 50 m pool / warm pool /
    saunas closed to end Mar 2027 / end Jan 2027.
15. **Stranda symjehall — pool length/lanes/temp, sauna/hot tub, baby
    swim, classes, accessibility** (round 4 §15). Try Anleggsregisteret
    on Lenovo.
16. **Kippermoen — ordinary hours (official)** (§6). Christmas resolved;
    ordinary week now has THREE conflicting secondary versions.
17. **Hitrahallen — 2 Jan, pool length/lanes/temps, phone** (round 3 §1).
18. **Holmen/Risenga — ordinary-week parsers** (§1). Hours are
    search-indexed only; need Lenovo raw-HTML confirmation. Also the
    25 m pool per-lane public hours need the PDF lane-colour decision,
    and the ticket-sales rule (45 min vs 1 hour) needs the operator.
19. **Lanes/temps for most small municipal halls** — still unpublished
    anywhere found. Only a phone call, a visit, or Anleggsregisteret
    would settle them.
20. **Sauna-only venues classification** (round 1 §26) — not attempted;
    product decision, not a research gap.

## 11. Resolved in round 5 — summary for the PRs

- **Risenga svømmehall: Christmas FILLED** (21 Dec 2026–1 Jan 2027,
  building hours, exceptions-only parser). Warm-water pool public for
  the full building hours (PDF cross-check). One caveat: 25 m pool
  closed to the public Wed 23 Dec 16:30–17:30 (organised training).
- **Holmen svømmehall: Christmas FILLED** (21 Dec 2026–1 Jan 2027,
  building hours, exceptions-only parser). Warm-water pool public for
  the full building hours (PDF cross-check). 25 m per-lane hours
  unresolvable from text (lane colours lost).
- **Holmen pool facts now official:** main pool 25 × 21 m, 8 lanes,
  27.5 °C, 200 cm; warm-water pool 12.5 × 12.5 m, ~34 °C, 133 cm.
- **Risenga warm-water pool now official:** 12.5 × 8 m, 33 °C.
- **Asker ticket-sales rule: now a genuine official-vs-official
  conflict** (Christmas page 45 min vs hall pages 1 hour) — do not seed
  either value.
- **Kippermoen: third secondary ordinary-week version found**
  (enjoy.ly: Tue–Fri 15:00–20:00, Sat/Sun 12:00–18:00, morning swim
  Tue/Thu 06:30–08:30) — still not seedable; official phone
  75 10 17 30 confirmed.
- **Smia: negative evidence strengthened** — no folkebad on the
  municipality's events aggregator for 10 Dec 2026–26 Feb 2027.
- **Everything else re-checked: no change** (Bergen, Førdehuset,
  Frolandia, Ankerskogen, Lofoten, Barentsbadet, Lustrabadet 1 Jan,
  Manglerud).

---
*Research notes only — no code, no catalogue/seed changes, no PR changes.
All facts checked 2026-12-08/09 unless dated otherwise in the text.
Where sources disagree, the conflict is recorded, not resolved by
guessing. The one inference-class caveat published by a parser in round 5
(Risenga 23 Dec 25 m pool 16:30–17:30 closure inside building hours) is
flagged in §1, in the adapter code, and in the round-5 README.*
