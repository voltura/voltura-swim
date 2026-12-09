# Gap-fill round 2 — Iceland (Voltura Swim)

Checked 2026-12-08 (all dates in this file are 2026-12-08 unless stated).
Research + adapter code only. No GitHub writes, no wiring into
`scripts/prepare-nordic-catalogue.mjs`, no merges.

Round 1: `../iceland.md` and `../../adapters-2026-12-09/iceland/`.
Round-2 adapters + tests: `../../adapters-2026-12-09/round2/iceland/`
(17 operator modules, 29 venues — see that directory's README.md).

Rules applied: widen beyond the catalogue URL (parent page, subsites,
booking/timetable pages, PDFs, images/posters, Facebook, price lists);
cross-check multiple official sources; date-check; flag stale/conflicting
pages; unknown stays unknown; never guess. Aggregator sites are leads only,
never a source of fact — except where explicitly noted (leika.is mirrors the
official timetable and stamps a confirmation date; sudurlif.is is the
regional tourism mirror of the blocked official Hvolsvöllur site, with two
independent checks of the official site agreeing).

Weekday checks used: 21 Dec 2026 Mon, 22 Tue, 23 Wed, 24 Thu, 25 Fri,
26 Sat, 27 Sun, 28 Mon, 29 Tue, 30 Wed, 31 Thu, 1 Jan 2027 Fri.

## Resolved in round 2

### Selfoss Mon–Thu close — RESOLVED: 22:00 (official per-pool page wins)
*(prior: 21:00 hub page vs 22:00 per-pool page)* — checked 2026-12-08
- **Fresh crawl of the dated per-pool page 2026-12-08 22:22 UTC:**
  Mon–Thu 06:30–22:00, Fri 06:30–19:00, Sat–Sun 09:00–18:00 (also in
  English on the same page). Source:
  https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss
- Corroborated by a Nov 2026 Árborg job ad on alfred.is ("Laugin er opin
  mánudaga til fimmtudaga frá kl. 06:30 til 22:00"), sundlaugar.is,
  leika.is (last confirmed 14 Nov), mapoficeland (4 Dec), towntools
  (checked 7 Oct 2026), Saunologist.
- The 21:00 side is the generic Árborg opening-hours hub page +
  fristundamidstod.arborg.is subsite + Hours.is (which copies the hub) —
  a stale summary template. Round-1 Árborg adapter already trusts the
  per-pool page — correct, no change needed.
- Holiday table 2026 on the same page: Þorláksmessa 23 Dec "Opið til
  18:00" (no start time — unconfirmed start per round-1 adapter logic),
  Aðfangadagur 24 Dec "Opið til 11:30", Jóladagur 25 Dec closed, Annar í
  jólum 26 Dec closed, Gamlársdagur 31 Dec "Opið til 11:30", Nýársdagur
  1 Jan closed.
- New facts: 320,000+ guests/year (round 1 said ~200,000); manager Magnús
  Gísli Sveinsson, magnus.gisli@arborg.is; children 10–12 out of pool
  19:30 (1 Sep–1 May); entry stops 15 min before close; 30-visit child
  card 4,200 kr.

### Ísafjörður Christmas 2026 — RESOLVED (already in round-1 adapter)
*(prior: unpublished as of round-1 synthesis)* — checked 2026-12-08
- Official overview page, crawled 2026-12-08 22:01 UTC, now carries full
  "Jólaopnun" blocks per pool. Round-1 adapter
  (`isafjardarbaer-pool-hours.mjs`) already parses them; its fixtures
  match the live blocks captured here. The round-1 synthesis claim that
  Christmas was unpublished is superseded.
  Source: https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar
- Flateyri Jólaopnun 22 Dec–1 Jan: Tue 22 Dec 13–20, Wed 23 Dec 13–20,
  Thu 24 Dec 09–12 (free), Fri 25 Dec closed, Sat 26 Dec closed,
  Sun 27 Dec 11–17, Mon 28 Dec closed, Tue 29 Dec 13–20, Wed 30 Dec
  13–20, Thu 31 Dec 09–12, Fri 1 Jan closed.
- Suðureyri 21 Dec–1 Jan: Mon 21 Dec 17–20, Tue 22 Dec 13–20, Wed 23 Dec
  13–20, Thu 24 Dec 09–12 (free), Fri 25 Dec closed, Sat 26 Dec closed,
  Sun 27 Dec 11–17, Mon 28 Dec 17–20, Tue 29 Dec 13–20, Wed 30 Dec
  13–20, Thu 31 Dec 09–12, Fri 1 Jan closed.
- Sundhöll 21 Dec–1 Jan: Mon 21 Dec 7–21, Tue 22 Dec 7–21, Wed 23 Dec
  7–21, Thu 24 Dec 9–12 (free), Fri 25 Dec closed, Sat 26 Dec closed,
  Sun 27 Dec 10–17, Mon 28 Dec 7–21, Tue 29 Dec 7–21, Wed 30 Dec 7–21,
  Thu 31 Dec 9–12, Fri 1 Jan closed.
- Þingeyri 20 Dec–2 Jan: Sun 20 Dec 10–16, Mon 21 Dec 8–11 & 17–21,
  Tue 22 Dec 8–11 & 17–21, Wed 23 Dec 8–11 & 17–21, Thu 24 Dec 8–12
  (free), Fri 25 Dec closed, Sat 26 Dec closed, Sun 27 Dec 10–16,
  Mon 28 Dec 8–11 & 17–21, Tue 29 Dec 8–11 & 17–21, Wed 30 Dec 8–11 &
  17–21, Thu 31 Dec 8–12, Fri 1 Jan closed, Sat 2 Jan 10–16.
- Also: Þingeyri winter from **1 Sep** (not 24 Aug): Mon–Thu 08–10 &
  17–21, Fri 08–10, weekends 10–16; Þingeyri has indoor + outdoor tub,
  sports hall, steam bath, gym; phone 450 8470.
- Price list updated: single 1,420 kr (was 1,400), 10-visit 8,530 kr,
  30-visit 20,470 kr, annual 25,030 kr, pensioner/disabled annual
  4,780 kr, towel/swimsuit rental 1,140 kr each; children under 18 free;
  annual card also valid in Bolungarvík.

### Hafnarfjörður Christmas — RESOLVED via standing per-pool holiday tables
*(prior: unpublished as of 8 Dec)* — checked 2026-12-08
- No dated 2026 notice found — latest dated notice is 22 Dec 2025 (see
  conflict below). The current official per-pool pages each carry a
  generic, undated "Opnunartímar á almennum frídögum" table. That table
  is the best 2026 basis.
- **Ásvallalaug** (https://hafnarfjordur.is/sundlaug/asvallalaug/):
  Þorláksmessa 06:30–17:00, Aðfangadagur 06:30–13:00, Jóladagur closed,
  Annar í jólum 08:00–17:00, Gamlársdagur 06:30–11:00, Nýársdagur closed.
  Regular: Mon–Thu 06:30–22:00, Fri 06:30–20:00, Sat 08:00–18:00,
  Sun 08:00–17:00; 50 m pool (split 25/50 m), 17 m children's pool
  32 °C, main pool 28 °C, 10 m wading pool, indoor slide, 3 indoor +
  2 outdoor hot tubs, steam bath.
- **Suðurbæjarlaug** (https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/):
  same holiday table except Gamlársdagur 06:30–13:00 (page writes
  "13.00"); regular Sun 08:00–21:00 (extended Jan 2025, news 29 Jan
  2025); Easter table differs from Ásvalla (Good Fri 08–17 open, Easter
  Sun closed).
- **Sundhöll Hafnarfjarðar**
  (https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/): regular
  Mon–Fri 06:30–21:00, weekends closed; Herjólfsgata 10b, 555 0088,
  sundstadir@hafnarfjordur.is. Holiday table: Skírdagur closed, Good Fri
  closed, Easter Day closed, Easter Mon closed, First Day of Summer
  closed, 1 May closed, Ascension closed, Whit Sun closed, Whit Mon
  closed, 17 Jun 09:00–16:00, Verslunarmannahelgi closed, Þorláksmessa
  06:30–17:00, Aðfangadagur 06:30–11:00, Jóladagur closed, Annar í jólum
  closed, Gamlársdagur 06:30–11:00, Nýársdagur closed. Corroborated by
  thesoakatlas.com (sources reviewed Nov 2026) and leika.is (last
  confirmed 14 Nov).
- **Conflict to flag:** the 2025 dated notice (22 Dec 2025,
  https://hafnarfjordur.is/opnunartimi-yfir-hatidarnar-4/) said 23 Dec
  6:30–18, 24 Dec 8–13, 31 Dec 6:30–13 for both pools, Sundhöll 24 Dec
  8–11 and 1 Jan 10–15 open — differs from the standing tables (23 Dec
  to 17:00, 24 Dec from 06:30, Ásvalla 31 Dec to 11:00, Sundhöll 1 Jan
  closed). The 2025 notice was that year's specific hours; the standing
  tables are the best 2026 basis. A 2015 notice (Gamlársdagur closed)
  is stale.
- Ferdalag/1819 still show Suðurbæjarlaug Sunday 08–17 — stale.
- Note: Sundhöll was summer-closed 23 Jun–17 Aug 2025 (reopened 25 Aug);
  no 2026 summer closure found — unknown.
- Round-2 adapter `hafnarfjordur-pool-hours.mjs` replaces the expiring
  catalogue live adapters for these 3 pools (expire 2027-01-06); do not
  wire alongside them.

### Vatnaveröld (Reykjanesbær) Christmas — RESOLVED via standing holiday rules
*(prior: unpublished)* — checked 2026-12-08
- Old municipal site (same text as sundlaugar.is mirror):
  https://eldri.reykjanesbaer.is/is/mannlif/utivist/sundlaugar —
  closed Nýársdagur, Good Fri, Easter Sun, 1 May, Whit Sun, 17 Jun,
  Jóladagur; 24 & 31 Dec close 11:30; open 09:00–17:00 on Skírdagur,
  Easter Sat, Easter Mon, First Day of Summer, Ascension, Whit Mon,
  Verslunarmannahelgi, Annar í jólum (26 Dec).
- So for 2026: 23 Dec = normal weekday 06:30–21:30; 24 Dec 06:30–11:30;
  25 Dec closed; 26 Dec 09:00–17:00; 31 Dec 06:30–11:30; 1 Jan closed.
  Applied to Vatnaveröld only — Stapalaug/Njarðvíkur Christmas unknown.
- Regular confirmed on current pages
  (https://reykjanesbaer.is/mannlif/sundlaugar/vatnaverold and
  /opnunartimar): weekdays 06:30–21:30, weekends 09:00–18:00; guests
  10 min after close to leave.
- Address Sunnubraut 230 (official) vs Sunnubraut 31 (sundlaugar.is /
  Hours.is / Ferdalag) — still unresolved.
- Same official page lists **Stapalaug** (weekdays 15:00–21:30,
  weekends 09:00–18:00) and **Sundlaug Njarðvíkur** (mornings Mon–Fri
  06:30–08:00; evenings Tue 17:15–20:30, Wed 16:00–20:30, Fri
  16:00–20:00; weekend hours NOT stated on the official page — no
  adapter for Njarðvíkur, see open items).

### Hvolsvöllur hours — effectively resolved by corroboration, still not direct-official
*(prior: official site blocked, hours unconfirmed)* — checked 2026-12-08
- Official site hvolsvollur.is still blocked.
- New: **Suðurlíf** (https://sudurlif.is/is/hreyfing-og-utivist/sundlaugar/sundlaugin-a-hvolsvelli,
  fresh crawl 2026-12-08 22:22 UTC) gives summer 1 May–31 Aug Mon–Fri
  06:00–21:00, Sat–Sun 10:00–19:00; winter 1 Sep–30 Apr (page writes
  "31. apríl") Mon–Fri 06:00–21:00, Sat–Sun 10:00–17:00; facilities
  25 m outdoor, 2 hot tubs, wading pool, slide, indoor+outdoor changing
  rooms, steam bath, cold tub.
- Mapoficeland: "Hours from hvolsvollur.is, checked 16 Nov 2026" — same
  table. Thermelust: "Checked against the official website on
  22 November 2026" — same table. sundlaugar.is, localiceland,
  FAR Travel, hotspringsiceland (Google, updated 12/6/2026) agree on
  winter weekends 10:00–17:00.
- **Weekend winter close conflict RESOLVED in favour of 17:00.** The old
  15:00 weekend close (weebly site, around.is) and Hours.is "Sunday
  closed" are stale/wrong.
- Phone 488 4295 (round 1: 5 sources vs 488 4297 only on laug.is).
  Summer start differs: sundlaugar.is 2 May vs Suðurlíf/mapoficeland
  1 May — minor, flag.
- Christmas still unpublished anywhere.
- Adapter `hvolsvollur-pool-hours.mjs` parses sudurlif.is (regional
  tourism mirror of the official site) — provenance caveat recorded in
  the module header and README; re-validate against hvolsvollur.is on
  Lenovo if it unblocks.

### Grímsey open status — RESOLVED: open
*(prior: 403 on re-fetch in round 1)* — checked 2026-12-08
- Two akureyri.is pages exist in the search index: a stale crawl (last
  updated 28 Oct 2025, "closed from 24 Oct 2025 for maintenance,
  reopening in November") and the current page (updated 4 Sep 2026, no
  closure notice, hours Mon–Fri 17:00–18:15 winter 1 Oct–14 May,
  17:30–18:45 summer 15 May–30 Sep, weekends closed; 12.5 m indoor,
  hot tub, cold plunge; no disabled facilities, wheelchair can move
  indoors; price 2026 adult 1,400 kr, child 6–17 310 kr; phone
  461 3155, sund@akureyri.is). Mapoficeland: "Hours from akureyri.is,
  checked 16 Nov 2026" — Mon–Fri 17:00–18:15, weekends closed.
- Round-1 403 on re-fetch was transient/block, not a closure.
- Visit Akureyri winter PDF wrongly lists Grímsey Mon–Fri 06:45–21:00,
  Sat–Sun 09:00–19:00 — do not use.
- Round-1 Akureyri module already covers Grímsey; no rebuild.

### Laugarvatn (municipal pool, not Fontana) — NEW 2026–27 winter PDF found
*(prior: PDF-only, old pattern)* — checked 2026-12-08
- **Winter PDF, autumn 2026** ("Vetraropnunartími"):
  https://blaskogabyggd.is/static/files/pdf/2026/09/vetraropnun-lv-haust-2026-enskaisl.pdf
  Pool Mon–Thu 13:00–21:00, Fri 13:00–18:00, Sat 10:00–18:00,
  Sun 13:00–18:00; gym Mon–Thu 10:00–22:00, Fri 10:00–18:00,
  Sat 10:00–18:00, Sun 13:00–18:00.
- Supersedes the old pattern on south.is / visiticeland / Ferdalag
  (Mon–Thu 14:00–21:00, Fri 14:00–18:00, Sat 13:00–18:00);
  sundlaugar.is agrees with the PDF. sundlaugar.is gym winter says
  Sat–Sun 13:00–18:00 — PDF says Sat 10:00–18:00, PDF wins.
- Summer (news 2 Jun 2026): pool+gym Mon–Thu 09:00–21:00, Fri–Sun
  10:00–18:00 (sundlaugar.is: summer 1 Jun–11 Aug).
- Facilities: 25 m outdoor, 3 hot tubs, steam bath, cold tub, gym,
  sports hall; built 1992, part of university sports facility; phone
  480 3041, kristbjorg@blaskogabyggd.is.
- Adapter `laugarvatn-pool-hours.mjs` encodes the PDF table as asserted
  values (PDF text validated, not HTML-parsed) — see module header.

### Fjallabyggð — Siglufjörður public windows resolved; Ólafsfjörður 2026–27 table found
*(prior: PDF-only 2025–26, Siglufjörður columns jumbled)* — checked 2026-12-08
- News 18 Aug 2026
  (https://fjallabyggd.is/is/frettir/vetraropnun-ithrottamidstodva-tekur-gildi-20-agust):
  winter from 20 Aug 2026; pools closed to public during school swim
  per advertised timetable. The only PDF found is still the 2025–26 one
  (https://www.fjallabyggd.is/static/files/2025/Myndir/imf-opnun-2025-2026-v4.pdf,
  from 20 Aug 2025). **No 2026–27 PDF found.**
- **Siglufjörður winter (from 20 Aug 2026), corroborated twice:**
  sundlaugar.is (https://sundlaugar.is/sundlaugasafn/siglufjordur-2/,
  winter from 2 Sep–31 May) and leika.is
  (https://leika.is/bod-sofn/sundlaugar/sundlaugin-siglufirdi/, "from
  20 Aug 2026", last confirmed 14 Nov) agree exactly: Mon 06:30–19:45;
  Tue 06:30–08:30 & 12:00–19:45; Wed 06:30–12:30 & 13:30–19:45;
  Thu 06:30–08:30 & 13:30–19:45; Fri 06:30–19:45; Sat 14:00–18:00;
  Sun 10:00–14:00. Summer: Mon–Fri 06:30–19:00, weekends 10:00–18:00
  (news 5 Jun 2026: summer from 8 Jun, same; 17 Jun closed).
  Pool reopened 24 Aug 2026 after summer repairs (news 14 Aug 2026;
  originally planned 15 Aug). Address Hvanneyrarbraut 52 (braggi.is says
  Gránugötu 24 — sports-centre address, pool is Hvanneyrarbraut 52 per
  official facility page); phone 464 9170 / 866 9136. Facilities
  (official page): indoor 10×25 m, outdoor large massage tub, cold tub,
  sauna, sale stops 15 min before close.
- **Ólafsfjörður winter (from 20 Aug 2026) — leika.is 2026–27 table:**
  https://leika.is/bod-sofn/sundlaugar/sundlaugin-olafsfirdi/ ("from
  20 Aug 2026", last confirmed 14 Nov): Mon 06:30–08:10, 09:10–12:00,
  13:00–19:45; Tue 06:30–19:45; Wed 06:30–09:30, 12:00–19:45;
  Thu 06:30–19:45; Fri 06:30–08:10, 13:10–19:45; Sat 10:00–14:00;
  Sun 14:00–18:00. Summer: Mon–Fri 06:30–19:00, weekends 10:00–18:00.
  **This differs from the 2025–26 PDF / sundlaugar.is**
  (https://sundlaugar.is/sundlaugasafn/olafsfjordur/: Mon 06:30–08:10 &
  13:10–19:45; Wed 06:30–08:10 & 09:10–19:45; Fri 06:30–11:00 &
  13:10–19:45). The leika.is table is dated to the same 20 Aug 2026
  start as the municipal winter news, and its Siglufjörður table matches
  sundlaugar.is exactly — so leika.is is the current 2026–27 edition
  and sundlaugar.is Ólafsfjörður is stale (still 2025–26). Adopted with
  this provenance note. Easter 2026 (sundlaugar PDF): Ólafsfjörður
  Skírdagur 10–20, Good Fri 10–21, Sat 10–22, Easter Day 10–18,
  Easter Mon 10–18.
- Facilities (official page
  https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar):
  Ólafsfjörður outdoor 8×25 m, 2 hot tubs (38 °C massage, 40 °C),
  sauna, cold tub, waterfall + children's pool, 2 slides (3.5 m snake,
  52.5 m black hole). Address Tjarnarstíg 1 (sundlaugar.is says
  Ólafsvegi 4 — flag, official + leika + Ferdalag say Tjarnarstíg 1);
  phone 464 9250 / 866 9136, olosund@fjallabyggd.is. Prices 2026:
  adult 1,090 kr 16+, 520 kr 10–15/senior/disabled (Visit Akureyri
  summer PDF).
- Tue/Thu extended hours (20:00/20:30) still do NOT override the PDF
  19:45 close (2022 news item is superseded).
- Christmas-hours image on official facility page still unread in text
  — needs visual read (Lenovo). Christmas 2026 unpublished in text.

### Blue Lagoon Christmas — RESOLVED from the operator's own page
*(prior: lagoon.land could not check it)* — checked 2026-12-08
- https://www.bluelagoon.com/opening-hours: open every day of the year.
  Winter 21 Aug–31 Dec 08:00–22:00; 1 Jan–31 May 08:00–20:00; summer
  1–14 Jun 08:00–22:00, 15 Jun–20 Aug 07:00–23:00. Special: Christmas
  Eve 08:00–16:00, New Year's Eve 08:00–18:00. So 25 Dec 08:00–22:00,
  26 Dec 08:00–22:00, 1 Jan 08:00–20:00. Guests exit water 30 min
  before close. Corroborated by reykjavikgoldencircle.com (checked Oct
  2026), departly.co.uk (checked 25 Oct 2026), iceland.org (checked
  11 Nov 2026), welcome-in-iceland.com (checked 20 Nov 2026).
- Minor conflict: destinationbluelagoon.is (official transport partner)
  says winter 08:00–22:00 until 31 Jan, from 1 Feb 08:00–20:00 —
  operator's own page (1 Jan switch) wins.
- Booking engine, no adapter. Seed-grade note only.

### GeoSea winter hours — operator contradiction found, NOT resolved
*(prior: round-1 seasonal table 12:00–22:00 daily in winter)* — checked 2026-12-08
- Operator's own site (https://www.geosea.is/en/about-us/geosea and
  https://www.geosea.is/about-us/geosea) is internally contradictory:
  - English About: Dec 1–Feb 28 Mon–Thu 16:00–22:00, Fri–Sun
    **12:00–22:00**.
  - Icelandic About: Dec 1–Feb 28 Mon–Thu 16:00–22:00, Fri–Sun
    **10:00–22:00**.
  - Homepage: Mon–Sun 12:00–22:00; Mon–Thu 16:00–22:00; Fri–Sun
    12:00–22:00. Homepage notice: "January opening hours: Mon–Thu
    17:00–22:00, Fri–Sun 12:00–22:00" (older January pattern).
  - lagoon.land (2 Dec 2026): Fri–Sun 10:00–22:00 (matches Icelandic
    About). iceland.org (checked 6 Nov 2026): Oct–Mar 12:00–22:00 daily
    (no Dec split — predates the change). visitorsguide.is: Mon–Fri
    17:00–22:00, Sat–Sun 12:00–22:00 (old January pattern).
- Mon–Thu 16:00 is consistent across current About pages; the Dec–Feb
  Fri–Sun opening (10:00 vs 12:00) is genuinely unresolved. No adapter;
  do NOT publish a single value. Booking-engine check close to the date.
- Other GeoSea facts: Oct 1–Nov 30 12:00–22:00; Mar 31–May 31 and Sep
  10:00–22:00; summer Jun–Aug 10:00–00:00; guests may bathe until 21:45
  (23:45 summer); Vitaslóð 1, 640 Húsavík; adult 7,490 kr (Icelandic
  list; English page lower figures legacy).

### Lagoons Christmas (lagoon.land roundup, published 2 Dec 2026, operator-sourced)
- https://www.lagoon.land/news/christmas-new-year-lagoon-hours-2026,
  opened 2026-12-08 22:22 UTC. Hours taken from each lagoon's own
  website, listed 2 Dec. 24 and 31 Dec 2026 both fall on a Thursday.
- Sky Lagoon 24 Dec 09:00–18:00, 25 Dec 09:00–20:00, 31 Dec
  09:00–20:00, 1 Jan 09:00–22:00, plus 26 Dec 11:00–22:00.
- Reykjaböð 24 Dec 10:00–16:00, 25 Dec not listed, 31 Dec 10:00–18:00,
  1 Jan not listed.
- Laugarvatn Fontana 24 Dec 11:00–16:00, 25 Dec not listed, 31 Dec
  11:00–18:00, 1 Jan not listed.
- Laugarás Lagoon 24 Dec 10:00–14:00, 25 Dec not listed, 31 Dec
  10:00–16:00, 1 Jan not listed (last entry 2 h before close; Ylja
  restaurant closed 24 Dec, closes 16:00 on 31 Dec).
- Secret Lagoon 24 Dec 10:00–18:00, 25 Dec not listed, 31 Dec
  10:00–18:00, 1 Jan not listed.
- Krauma 24/31 Dec 12:00–16:00, 25 Dec + 1 Jan closed.
- Earth Lagoon 24/25/31 Dec 12:00–16:00, 1 Jan closed.
- **Vök Baths 24/31 Dec 10:00–15:00, 25 Dec + 1 Jan 17:00–22:00**
  (evening-only on the public holidays; bistro closed all four dates) —
  this supersedes the round-1 operator read (11:00–15:00 / 16:00–22:00)
  and the sundlaugar.is 10:00–16:00 version. Vök's hours changed three
  times in Nov–Dec 2026; still treat as unstable, verify close to the
  date. No adapter (booking engine).
- Forest Lagoon: no special hours published, site gives 10:00–midnight
  daily; shuttle does not run 24, 25, 31 Dec or 1 Jan.
- GeoSea: no holiday hours published (see contradiction above).
- Hvammsvík: no holiday hours, site gives 10:30–20:30 daily.
- Blue Lagoon: resolved above (lagoon.land could not check it).
- Hoffell Baths closed Dec–Jan; Highland Baths closed until June.

### Húsavík — summer weekend conflict resolved; Christmas still unpublished
*(prior: summer weekends 17:00 vs 17:15)* — checked 2026-12-08
- Official page (https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur,
  "Opnunartími 2026"): Mon–Thu 07:15–20:15, Fri 07:15–17:45, weekends
  10:00–16:15 — year-round 2026 pattern, no summer split. Confirmed by
  news 18 Feb 2026 (change from 1 Mar 2026) and the institutions page.
- **Resolution:** sundlaugar.is summer (10 Jun–10 Aug) weekends
  10:00–**17:00** is the stale 2025 pattern (10 Jun 2025 news: weekends
  10:00–17:00 with the old 06:45–21:00 weekdays). leika.is / mapoficeland
  ("hours from nordurthing.is, checked 16 Nov 2026") **17:15** is
  unsupported anywhere official — a conflation, do not use. 2026
  official = weekends 16:15 all year.
- Facilities (official): 16.67 m pool, small warmer children's pool,
  2 hot tubs (one massage), 1 big slide + 2 smaller in summer, school
  swim, ~76,000 visits/year; prices adult 1,300 kr, child 6–17 520 kr,
  senior 780 kr; Laugarbrekka 2, desk 464 6190, sundlaug@nordurthing.is,
  manager Harpa Steingrímsdóttir 464 6196. Entry stops 30 min before
  close; guests leave at closing time.
- Key-card access 06:00–22:00 daily for members (pool/sauna locked
  outside advertised hours for safety) — not public hours.
- Closed only 3 days/year (1 May, Christmas Day, New Year's Day) per
  council minutes Feb 2026 — so 26 Dec, 24 Dec, 31 Dec are open with
  unpublished special hours. Easter 2026 (sundlaugar PDF): Skírdagur–
  Easter Day 10–14, Easter Mon 10–16:15. Closed 4–12 Jun 2026 for
  maintenance, reopened Sat 13 Jun 10:00.
- Christmas 2026 still unpublished (latest dated notice 19 Dec 2025:
  23 Dec 06:45–19:00 old hours, 24 Dec 10–14, 25 Dec closed, 26 Dec
  10–14, 31 Dec 10–14, 1 Jan closed — reference only).
- Ferdalag / northiceland carry ancient hours (06:45–21:00 summer /
  split winter) — stale since the Feb 2026 change.
- **Raufarhöfn** (same municipality, institutions page): Mon/Wed/Fri
  17:00–19:00, Sat 14:00–16:30, other days closed.

### Þorlákshöfn — Christmas RESOLVED via standing table; regular hours confirmed
*(prior: 23 Dec 07:00–16:00 vs 07:00–15:00)* — checked 2026-12-08
- Official page: https://www.olfus.is/is/thjonusta/tomstundastarf/sundlaug-thorlakshafnar
  ("Íþróttamiðstöð Þorlákshafnar"): 25 m pool, 2 hot tubs, wading pool,
  3 slides (Fossinn, Slangan, Drekinn), indoor pool with water play
  equipment (only 45 cm deep, very popular with the youngest), steam
  bath, 2 large changing rooms + 2 outdoor changing rooms, dedicated
  changing room. Address Hafnarbergi 41 (sundlaugar.is / Ferdalag write
  "Hafnarberg 41" — spelling differs), 815 Þorlákshöfn, phone 480 3890,
  sundlaug@olfus.is.
- Regular confirmed: summer (1 Jun–31 Aug) weekdays 07:00–21:00,
  weekends 10:00–18:00; winter (1 Sep–31 May) weekdays 07:00–21:00,
  weekends 10:00–17:00; gym winter weekdays from 06:00, weekends
  10:00–17:00 (hamingjuhofn.is 31 Aug 2026; leika.is last confirmed
  14 Nov).
- **Christmas RESOLVED via the standing "Jól og áramót" table on
  sundlaugar.is** (https://sundlaugar.is/sundlaugasafn/thorlakshofn/),
  whose winter/summer tables match the official page exactly:
  23 Dec 07:00–15:00, 24 Dec 09:00–12:00, 25 Dec closed, 26 Dec closed,
  31 Dec 09:00–12:00, 1 Jan closed. **Conflict flagged:** the dated
  municipal notice of 22 Dec 2025 said 23 Dec 07:00–**16:00** (and
  27 Dec 09:00–12:00). The 2025 notice was that year's specific hours;
  the standing table is the best 2026 basis — re-check the 23 Dec close
  mid-Dec.
- New: pool closed 9 Feb 2026 for pipe works (news 6 Feb 2026, "Ekki er
  ljóst hvenær framkvæmdum lýkur"), reopened 23 Feb 2026; indoor pool
  reopened 1 Dec 2026 (news 1 Dec 2026, olfus.is): outdoor pool
  specially heated Saturdays in December with Christmas music/poems and
  epsom salt in the steam bath. Facebook mirror (globgov) latest post
  31 Jul 2026 (Verslunarmannahelgi 10–18, Drekinn slide closed for pump
  fault); 20 Dec 2025 post is the Christmas notice. Pool Facebook post
  31 Dec 2025 "open 7–21 Fri 2 Jan".
- Easter 2026 (sundlaugar PDF): Skírdagur–Sat 10–17, Easter Day closed,
  Easter Mon 10–17; other red days 10:00–17:00, 17 Jun closed.

### Guðlaug — hours still officially unpublished; 2021 winter pattern found
*(prior: Facebook-only)* — checked 2026-12-08
- Official akranes.is page still says follow the Guðlaug Facebook page
  for opening time (https://www.akranes.is/mannlif/hreyfingogutivist/gudlaug,
  crawled 2 days ago). Facebook mirror (globgov) latest post shown is
  2 Aug 2026 ("Opið í dag 10-18 og á morgun 12-20", summer pattern);
  **the globgov mirror page returned 403 on fetch 2026-12-08 — do not
  retry; no Oct–Dec 2026 posts surfaced.** Needs a phone call or the
  live Facebook page.
- **2021 municipal news found** (19 Jun 2021,
  https://www.akranes.is/is/frettir/nyr-opnunartimi-i-gudlaugu-tekur-gildi-og-gjaldtaka-hefst):
  summer (to 31 Aug) weekdays 12:00–20:00, weekends 10:00–18:00;
  winter (to 30 Apr) **Wed + Fri only 16:00–20:00**, weekends
  10:00–18:00. This is the only official dated winter pattern — and it
  CONTRADICTS sundlaugar.is / Saunologist "Mon–Fri 16:00–20:00"
  (15 Oct–30 Apr). Unresolved which is current; do not publish either
  as fact without the Facebook page.
- 2026 budget (Nov 2025): Guðlaug price list rises 3.5% on 1 Jan 2026
  per the general rule.
- Price-list discrepancy UNRESOLVED: globgov mirror shows 10–17 yrs
  1,700 kr, disabled 0 kr; round-1 official price list said 10–17 yrs
  1,400 kr, disabled 1,400 kr. The 3.5% rise does not explain 1,400 →
  1,700. Re-check the official price list
  (akranes.is/is/gjaldskra-sundlauga/gjaldskra-gudlaugar).
- Facts (official): 3 levels — viewing deck top, hot sitting pool +
  showers + equipment room middle, shallow wading pool bottom; stairs
  connect bank and shore; natural/recreation pool open year-round;
  changing rooms on site; architect Basalt, engineer Mannvit; opened
  Dec 2018; card-only payment; children free until 1 June of the year
  they turn 16 (Akranes pools); disabled/seniors 50% off single tickets
  and cards (Akranes pools page); manager Daníel Sigurðsson Glad,
  433-1100 / 433-1130, 433 1000.
- Christmas unknown. No adapter possible.

## New municipalities / venues with verified timetables (adapter candidates)

### Borgarbyggð — Borgarnes (+ Kleppjárnsreykir, Varmaland)
*(prior: no verified HTML timetable)* — checked 2026-12-08
- https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar
- **Borgarnes** indoor + outdoor pools both Mon–Fri 06:30–22:00,
  Sat–Sun 09:00–18:00 (also public holidays); phone 433-7140,
  sundlaug@borgarbyggd.is, Þorsteinsgata 1. Facilities: 25×12.5 m
  outdoor, 3 slides, children's wading pool, 2 hot tubs (one massage),
  whirlpool, 12.5×8 m indoor, steam bath fed from Deildartunguhver,
  sauna, sunbathing, gym, disabled changing rooms. Prices 2026: adult
  1,600 kr, 11–17 400 kr, under 10 free, seniors/disabled 1,600 kr
  (FAR Travel). sundlaugar.is English mirror says weekdays 06:00–22:00
  — wrong opening (06:00 vs 06:30).
- **Kleppjárnsreykir** (same page): summer only 7 Jun–14 Aug, daily
  09:00–18:00 (municipal news says to 18 Aug — conflict, page wins
  provisionally; news dated ~June 2026 says pools reopen 6 Jun,
  Varmaland 14:00–20:00, Kleppjárnsreykir 09:00–18:00).
- **Varmaland**: summer 10 Jun–17 Aug daily 12:00–20:00; winter closed
  18 Aug–Jun 2027.
- Christmas unpublished for all three.

### Mosfellsbær — Lágafellslaug + Varmárlaug
*(prior: no verified HTML timetable)* — checked 2026-12-08
- https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/
- **Lágafellslaug** winter Mon–Fri 06:30–22:00 (desk open to 22:30),
  Sat–Sun **08:00–21:00** — weekend 21:00 is NEW and permanent per
  municipal news 16 Oct 2026 ("Lengri helgaropnun í Lágafellslaug
  komin til að vera"); the sports-centre page on mos.is still says
  weekends 08:00–19:00 and sundlaugar.is / Visit Reykjavík say 19:00
  — stale. Facilities: 25 m competition pool, indoor pool (adjustable
  floor, school swim Mon/Thu/Fri to 18:00, Tue/Wed to 20:00),
  children's + wading pools, 3 slides, 2 hot tubs, massage tub, cold
  tub, steam, infrared steam, traditional steam; phone 517-6080,
  Lækjarhlíð 1a.
- **Varmárlaug**: winter Mon–Fri 06:30–08:00 & 15:00–21:30, Sat
  08:00–17:00, Sun 08:00–16:00; pool, children's pool, sauna, steam,
  infrared cabin, 2 hot tubs (one massage), play equipment; phone
  566-6754.
- Prices: adult single 1,300 kr, 10-visit 5,850 kr, annual 44,500 kr.
  Christmas unpublished. Summer hours unknown for both.

### Vogar
*(prior: no verified HTML timetable)* — checked 2026-12-08
- https://vogar.is/is/thjonusta/irottir-og-tomstundir/ithrottamidstod-og-sundlaug
- Pool Mon–Fri 06:15–21:00, Sat–Sun 10:00–16:00; GYM Heilsa
  06:00–21:00; halls 06:00–21:30; building 06:00–21:30; exit pool
  15 min before close, 15 min after close to leave building. Extended
  from 23 Sep 2025 (news 22 Sep 2025).
- Facilities: 16.66×8 m pool, hot tub with massage 41 °C, cold tub,
  wading pool, sauna, gym, large sports hall 30.3×15.9 m + small hall,
  party hall with kitchen, group accommodation up to 50; phone
  440 6220, Hafnargata 17. Local Iceland copies old hours
  (06:30–21:00 / Fri to 20:00) — stale. Christmas unpublished.

### Borg, Grímsnes- og Grafningshreppur (gogg.is)
*(prior: not checked in round 1; round-1 file conflated it with Borgarnes)*
— checked 2026-12-08
- https://gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug
- Winter 18 Aug–1 Jun Mon–Fri 09:30–21:30, Sat–Sun 10:00–18:00;
  summer 1 Jun–18 Aug Mon–Fri 10:00–21:30, weekends 10:00–18:00;
  last entry 20 min before close; holiday openings announced on
  gogg.is (Christmas 2026 not yet published).
- Facilities: 25 m pool, wading pool, hot tub, massage tub, slide,
  steam bath, sports hall, gym; prices 2026 adult 18–67 1,500 kr,
  10–17 500 kr, 0–9 free, 67+ 350 kr, disabled free, 10-visit adult
  10,000 kr (gogg.is page says 10,000; sundlaugar.is says 7,000 —
  flag), annual 25,000 kr; phone 480 5530, sundlaug@gogg.is.
- south.is / visiticeland carry STALE winter hours (Mon–Thu 14:00–
  22:00, Fri closed, weekends 11:00–18:00) — do not use.
- This "Borg" is the gogg.is venue; distinct from Borgarnes.

### Vesturbyggð — Brattahlíð (Patreksfjörður) + Tálknafjörður (+ Bylta, no pool)
*(prior: no verified HTML timetable)* — checked 2026-12-08
- https://vesturbyggd.is (pool pages + news 12 Jun 2026)
- **Brattahlíð, Patreksfjörður** — winter pool Mon–Thu 08:00–21:00,
  Fri 08:00–19:30, Sat–Sun 10:00–15:00; gym Mon–Thu 08:00–21:00,
  Fri 09:00–19:30, weekends 10:00–15:00. Summer (news 12 Jun 2026):
  pool Mon–Thu 08:00–21:30, Fri 08:00–20:30, weekends 10:00–18:00
  (sundlaugar.is says Fri summer 09:00–20:30 — official news 08:00
  wins). Facilities: 16.7 m outdoor (westfjords.is says 16.5×8 m),
  2 hot tubs, wading pool, sauna, gym 140 m² Technogym, sports hall
  900 m²; free under 18; phone 456 1301
  (sundlaugar.is lists 450 2350 — the municipal switchboard),
  brattahlid@vesturbyggd.is, Aðalstræti 55. Price list (current):
  single 1,378 kr — the pool page still shows 1,326 kr (stale);
  10-visit 8,747 kr, 20-visit 15,744 kr, 40-visit 26,318 kr,
  6 months 32,118 kr, annual 50,612 kr. Sale-end conflict:
  sundlaugar.is says sales end 40 min before close, westfjords.is
  says 30 min. Easter 2026 (sundlaugar PDF): Patreksfjörður
  Skírdagur 10–15, Good Fri closed, Sat 10–15, Easter Day closed,
  Easter Mon 10–15 (Tálknafjörður same).
- **Bylta, Bíldudalur** — NO pool: sports hall, gym, hot tub, steam
  bath; Mon–Thu 09:00–20:00, Fri 09:00–19:00, Sat 10:00–15:00, Sun
  closed (winter; summer news says Sun 10:00–15:00); single 850 kr;
  phone 450 2354, bylta@vesturbyggd.is. Excluded from adapters.
- **Tálknafjörður** — winter (from 19 Aug) Mon–Thu 08:00–20:00,
  Fri 08:00–19:00, Sat 10:00–15:00, Sun 10:00–14:00; summer Mon–Fri
  09:00–20:30, weekends 10:00–18:00; 25 m outdoor, 2 hot tubs, sauna,
  cold tub, wading pool, slide, gym; phone 450 2356 (also 450 2510 /
  old 456-2639), sundlaugtalknafjardar@vesturbyggd.is (old
  sundlaug@talknafjordur.is). westfjords.is / visiticeland carry OLD
  hours (Mon–Thu 09:00–20:00, Fri 09:00–13:00, Sat 11:00–14:00, Sun
  closed) — stale. Laugarneslaug (Barðaströnd) summer-only.
- Christmas unpublished for all three.

### Skeiða- og Gnúpverjahreppur — Neslaug (Árnes) + Skeiðalaug (Brautarholt)
*(prior: no verified HTML timetable)* — checked 2026-12-08
- https://skeidgnup.is (pool pages + news 1 Sep 2026)
- **Neslaug, Árnes** — winter 1 Sep 2026–31 May 2027 weekends only
  Sat–Sun 10:00–17:00, weekdays closed (news 1 Sep 2026 confirms);
  12.5×12.5 m hexagonal outdoor pool (opened 1998), hot tub; prices
  adult 1,500 kr, 11–18 500 kr, 0–10 free, 67+/disabled 500 kr,
  10-visit 9,900 kr, annual 40,000 kr; manager Viktoría Rós
  Guðmundsdóttir, 486 6117, viktoriaros@skeidgnup.is; sales stop
  30 min before close. Easter 2026: daily 11:00–18:00. Summer hours
  on Facebook only — unknown.
- **Skeiðalaug, Brautarholt** — Mon–Fri 16:00–22:00, Sat–Sun
  10:00–22:00; gym daily 06:00–22:00; 16.68×8 m pool, opened
  15 Nov 1975, architect Jes Einar Þorsteinsson, now a wellness pool;
  phone 486 5500. Easter 2026: daily 16:00–22:00. The official page
  carries the hours as a TABLE ("Opnunartímar | Kl"). Prices: adult
  3,000 kr, 11–18 500 kr, 67+/disabled 1,500 kr, shower-only 500 kr,
  10-visit adult 9,900 kr, 30-visit 18,900 kr, 10-visit child 2,900 kr,
  30-visit child 4,900 kr, annual 40,000 kr (includes gym), ≤10 free;
  sales stop 30 min before close. Renovated 2023–2024 (infrared sauna,
  dry sauna, indoor cold tub, 2 new large hot tubs, one with massage).
  sundlaugar.is says "open every day from 16:00–22:00" — wrong for
  weekends (10:00–22:00); official table wins. Neslaug prices: adult
  1,500 kr, 10-visit 9,900 kr, 30-visit 18,900 kr, annual 40,000 kr,
  11–18 500 kr, 10-visit child 3,500 kr, 67+/disabled 500 kr, ≤10 free.
- Christmas unpublished for both.

### Rangárþing ytra — Laugaland + Hellu
*(prior: Laugaland unconfirmed; Hellu researched round 1, no adapter)*
— checked 2026-12-08
- **Laugaland** (https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-laugalandi):
  winter 2026–27 Tue + Thu 15:00–19:00 only (news 18 Aug 2026
  confirms; sundlaugar.is agrees); summer 2026 Fri 14:00–21:00,
  Sat 10:00–19:00, Sun 10:00–15:00 (reopened 3 Jul 2026 after repairs;
  slide/wading pool lining still pending at reopening). Pool 8×16 m,
  2 hot tubs, slide; phone 487 6545.
  Conflict: school site (https://laugalandsskoli.is/sundlaugin/)
  says winter Tue/Thu 15:00–**20:00** and summer Tue/Thu 14:00–21:00,
  Fri 13:00–21:00 — municipal page 19:00 wins for winter close.
  Christmas unpublished.
- **Hellu** (round-1 research, https://www.ry.is/is/frettir/vetraropnun-hefst-i-dag,
  news 18 Aug 2026): winter 2026–27 from 29 Aug 2026; weekdays
  06:30–21:00, winter weekends 10:00–16:00, summer weekends
  10:00–19:00. Facilities: 25×11 m competition-legal, 5 hot tubs
  (1 massage, 2 hot, 2 wading pools), 3 slides (2 large, 1 small),
  steam bath, sunbathing area, sports hall; phone 488-7040,
  sport@ry.is. Holiday rules (official): closed 25/26 Dec + 1 Jan;
  other red days 10:00–16:00; 24/31 Dec if weekday 06:30–11:00.
  So 2026: 23 Dec normal weekday, 24 Dec 06:30–11:00, 25 Dec closed,
  26 Dec closed, 31 Dec 06:30–11:00, 1 Jan closed. Hours.is listing
  (weekdays 09:00–15:00) is wrong — ignore.

### Grindavík
*(prior: no verified HTML timetable)* — checked 2026-12-08
- https://grindavik.is/ithrottamannvirki + news 18 Nov 2026
  ("Lengri opnunartími í íþróttamannvirkjum")
- Current hours Mon 14:00–21:00, Tue 08:00–18:00, Wed 08:00–21:00,
  Thu 08:00–18:00, Fri 08:00–18:00, Sat 12:00–17:00, Sun closed;
  pool + gym open 17:00–19:00 on basketball game days in winter.
  September 2026 version was shorter (Tue/Thu/Fri to 13:00 only).
- Facilities: 25×12.5 m outdoor (opened 1994), 2 hot tubs (one
  massage), children's pool with mushroom, big slide, sauna, tanning
  bed, gym; phone 426 8244, Austurvegur 1, ithrottahus@grindavik.is;
  prices 2026 adult 1,500 kr, 10–18 400 kr, 0–9 free, seniors/disabled
  270 kr.
- Volcanic hazard note: hours/access can change at short notice
  (Sundhnúkur activity since 2023). Local Iceland / exa.ai copy older
  variants (Fri to 19:00/21:00, Mon 14:00) — stale. sundlaugar.is
  lists summer-only Mon/Wed/Sat — stale/incomplete. Christmas
  unpublished.

### Blönduós (Húnabyggð) — adapter-ready from round 1
*(prior: researched round 1, no adapter)* — checked 2026-12-08 (round 1)
- https://www.hunabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod
  (operator site http://imb.is/1247-2/)
- Winter 2026–27: Mon–Thu 06:30–22:00, Fri 06:30–20:00, Sat–Sun
  10:00–17:00. Summer: Mon–Fri 08:00–21:00, Sat–Sun 10:00–20:00.
- Phone 455 4780 (pool's own site; 452 4178 only on hunabyggd.is
  pages — likely switchboard/outdated). Email imb@hunabyggd.is.
  New infrared sauna (imb.is). Entry stops 30 min before close;
  guests must leave max 15 min after close. Manager snorri@imb.is.
- Holiday hours Apr–May 2026 (imb.is): Maundy Thu 10–17, Good Fri
  closed, Sat 10–18, Easter Sun closed, Easter Mon 10–17; 1 May
  10–17; Ascension 10–17; Whit Sun closed, Whit Mon 10–17.
  Christmas 2026 not published — unknown.

### Bolungarvík — adapter-ready from round 1
*(prior: researched round 1, no adapter)* — checked 2026-12-08 (round 1)
- Official bolungarvik.is (pool page, opening-hours page AND
  sports-centre page — all three): weekdays 06:00–21:00, weekends
  10:00–18:00. **Use 21:00.** The 22:00 figure appears only on
  tourism mirrors (westfjords.is, Ferdalag, Vestfjarðaleiðin).
  sundlaugar.is, leika.is (checked 14 Nov 2026) and paskar.is also
  say 21:00. Sources:
  https://www.bolungarvik.is/thjonusta/heilsa-og-fristund/musteri-vatns-og-vellidunar ;
  https://www.bolungarvik.is/opnunartimar ;
  https://sundlaugar.is/sundlaugasafn/sundlaug-bolungarvikur-2/
- Facilities (official): indoor pool 8 × 16.66 m; outdoor area: two
  hot tubs (41 °C and 39 °C, one with water massage), wading pool,
  water slide for children, cold tub; sauna with rest area. (laug.is
  also lists a steam bath — official page mentions sauna only; do not
  add steam bath as fact.) Christmas 2026 unpublished — unknown.

### Hrísey — Christmas 2026 still unpublished; temps found
*(prior: 403 on re-fetch; Christmas unpublished)* — checked 2026-12-08
- No 2026 notice; sundlaugar.is Christmas table matches the municipal
  2025 pattern exactly (23–26 Dec closed, 27–28 Dec 13:00–16:00,
  29–30 Dec 15:00–19:00, 31 Dec–1 Jan closed) — do NOT carry forward
  as 2026 fact. hrisey.is English page gives a DIFFERENT variant
  (27 Dec 15:00–18:00, 28–29 Dec 13:00–16:00, 30 Dec 15:00–19:00) —
  the outlier round 1 flagged.
- New facts: pool 12.5×6 m, ~30–32 °C, hot tub 38–40 °C, cold tub
  11 °C (summer only), sun loungers free in summer, swimsuit/towel
  rental on site. Winter dates drift: pool page winter 17 Aug–5 Jun /
  summer 6 Jun–16 Aug; second municipal page winter 19 Aug–1 Jun /
  summer 1 Jun–18 Aug.
- Round-1 Akureyri module already covers Hrísey; no rebuild.

## Still unknown / unresolved after round-2 research

- **Vík hours — still officially unpublished.** Fresh crawl of
  https://vik.is/is/thjonusta/ithrottamannvirki/sundlaug at 2026-12-08
  22:21 UTC shows pool facts only (16.7 m, 28–29 °C; children's
  37–38 °C; hot tub 40–42 °C; cold tub; sauna; manager Sunna Wiium,
  487-1174, ithrottamidstod@vik.is) and NO hours. The Sport page's
  linked opening-times page
  (vik.is/is/mannlif/ithrottastarf/opnunartimar-ithrottamidstodvar)
  returns **404 — do not retry it unchanged.** Secondary sources still
  conflict: Hours.is / mapoficeland Mon–Fri 08:30–20:00, Sat–Sun
  12:00–18:00; Local Iceland / hotspringsiceland (Google Maps, updated
  12/6/2026) Mon–Fri 08:30–20:00, Sat–Sun 09:30–18:00; Ferdalag winter
  Mon/Tue/Wed/Fri 15:30–18:30, Thu 17:00–21:00, Sat–Sun 11:00–15:00;
  gonow.is summer/winter split tables (old). A 2022 news item (22 Aug
  2022) gave Mon–Thu 10:00–12:00 & 12:30–15:00, Fri 10:00–12:00,
  weekends closed — old, not current. Christmas unpublished. Needs
  phone call (487-1174) or pool Facebook (facebook.com/Sundlauginvik).
  No adapter possible.
- **Guðlaug hours — still officially unpublished** (see above). Winter
  pattern conflict (2021 official Wed+Fri 16–20 vs sundlaugar.is
  Mon–Fri 16–20) unresolved; price discrepancy (1,700 vs 1,400 kr)
  unresolved; globgov mirror 403 on fetch — do not retry. Christmas
  unknown. No adapter possible.
- **Hvolsvöllur Christmas** unpublished anywhere. **Húsavík, Hrísey,
  Guðlaug, Vík Christmas 2026** still unpublished (re-check mid-Dec;
  Þorlákshöfn Christmas is resolved via the standing table — re-check
  only the 23 Dec close, 15:00 vs 16:00). **Borg (gogg.is), Borgarnes, Mosfellsbær, Vogar,
  Vesturbyggð, Grindavík, Laugarvatn, Laugaland, Neslaug/Skeiðalaug,
  Blönduós, Bolungarvík Christmas** not published / not found in this
  pass.
- **Fjallabyggð Christmas-hours image** on official facility page still
  unread in text — needs visual read (Lenovo). No 2026–27 PDF found.
- **Laugaskarði winter hours** still unconfirmed (most likely Mon–Fri
  06:30–20:30, Sat–Sun 10:00–17:30 — combines sources; confirm by
  phone 483 4113).
- **Forest Lagoon** operator contradictions unresolved (smaller pool
  530 m² vs 53 m²; temps 37 °C vs 37–39 °C vs 39–41 °C; opening 09:00
  vs 10:00 — Guide to Iceland Nov 2026: 2026 daily 09:00–midnight,
  2027 Jan–May & Sep–Dec 10:00–23:30, Jun–Aug 09:00–23:30; children's
  rules conflict). No adapter (booking engine, no public timetable).
- **Vök Baths Christmas** — third version in two months (now 10:00–
  15:00 on 24/31 Dec, 17:00–22:00 on 25 Dec/1 Jan per lagoon.land
  2 Dec 2026, operator-sourced); do not publish without a fresh
  booking-engine check close to the date.
- **GeoSea Dec–Feb Fri–Sun opening** — operator contradicts itself
  (10:00 Icelandic About + lagoon.land vs 12:00 English About +
  homepage). No adapter; no single value publishable.
- **Sælingsdalslaug winter** — Facebook-only, week by week, no fixed
  table. **Hjalteyri, Reykjafjarðarlaug** — no official source exists.
  **Reykjaböð winter end** 30 Apr vs 31 May (operator pages disagree).
  **Laugarás summer hours** secondary-only until operator page restores
  summer block. **Sky Lagoon 6 Jan** unpublished as dated listing.
- **Sundlaug Njarðvíkur weekend hours** — not stated on the official
  Reykjanesbær page; no adapter (weekday-only table would be a guess).
- **Vatnaveröld address** Sunnubraut 230 (official) vs Sunnubraut 31
  (sundlaugar.is / Hours.is / Ferdalag) — still unresolved.
- **Suðurnesjabær / Sandgerði** — not covered in this pass (ig.is
  domain question from round 1 still open). Round 3.
- **Kirkjubæjarklaustur** and other small-municipality singles — not
  covered in this pass. Round 3.

## Adapter decisions (round 2)

- Built (17 modules, 29 venues — see
  `../../adapters-2026-12-09/round2/iceland/README.md`): Borgarbyggð
  (Borgarnes indoor+outdoor, Kleppjárnsreykir + Varmaland summer-only,
  closed in winter), Mosfellsbær (Lágafellslaug, Varmárlaug), Vogar,
  Borg (gogg.is), Vesturbyggð (Brattahlíð, Tálknafjörður; Bylta has no
  pool — excluded), Skeiða- og Gnúpverjahreppur (Neslaug weekends-only
  winter, Skeiðalaug), Rangárþing ytra (Hellu with published Christmas
  rules, Laugaland Tue/Thu-only winter), Grindavík (irregular week, Sun
  closed), Reykjanesbær (Vatnaveröld with published Christmas rules,
  Stapalaug; Njarðvíkur excluded — weekend hours unstated), Ölfus
  (Þorlákshöfn, published Christmas from standing table), Hvolsvöllur (via sudurlif.is mirror — provenance
  caveat), Laugarvatn (PDF-derived asserted table, pool + gym),
  Fjallabyggð (Siglufjörður + Ólafsfjörður 2026–27 tables), Hafnarfjörður
  (3 pools, full holiday tables — replaces expiring catalogue adapters),
  Norðurþing (Húsavík, Raufarhöfn), Blönduós, Bolungarvík.
- Pattern: round-1 strict fail-closed helpers (copied verbatim into
  round-2 `scripts/`), edition window 2026-12-08 → 2027-01-31. Round-2
  parsers use an **asserted-lines** pattern (expected captured schedule
  lines must all be present verbatim in the page text, else throw)
  because round-2 sources are rendered-text captures — heading levels
  and exact table markup are NOT verified and must be validated against
  raw HTML on the Lenovo publisher before any wiring. Summer blocks are
  asserted parseable only (guard), never published in the winter
  edition. Christmas is `unconfirmed` everywhere except Hafnarfjörður
  (tables), Vatnaveröld (standing rules), Hellu (standing rules),
  Þorlákshöfn (standing table).
- NOT built: Vík, Guðlaug (no official hours); lagoons / booking-engine
  spas (GeoSea, Earth Lagoon, Vök, Forest Lagoon, Blue Lagoon,
  Hvammsvík, Krauma, Laugarás, Fontana, Secret Lagoon, Reykjaböð,
  Hrunalaug — seasonal seed entries only); Bjórböðin / Reykholtslaug
  (closures module already covers, round 1); Sælingsdalslaug,
  Hjalteyri, Reykjafjarðarlaug (no official source); Njarðvíkur
  (weekends unstated); Bylta (no pool); Laugaskarði (unconfirmed).
- NOT touched: round-1 adapters, `scripts/prepare-nordic-catalogue.mjs`,
  the catalogue, any GitHub branch/PR. No merges.

## Round-3 material

- Mid-Dec Christmas re-checks: Húsavík, Hrísey, Guðlaug, Vík,
  Hvolsvöllur, Borg (gogg.is), Borgarnes, Mosfellsbær, Vogar,
  Vesturbyggð, Grindavík, Laugarvatn, Blönduós, Bolungarvík;
  Þorlákshöfn — 23 Dec close only (15:00 standing table vs 16:00
  2025 notice).
- Lenovo visual read of the Fjallabyggð Christmas-hours image on the
  official facility page; locate the 2026–27 Fjallabyggð PDF if one
  appears.
- Phone calls: Vík (487-1174), Guðlaug (433-1130 / 433-1100),
  Laugaskarði (483 4113).
- Vök Baths fresh booking-engine check close to Christmas; GeoSea
  Dec–Feb Fri–Sun re-check (10:00 vs 12:00).
- Suðurnesjabær / Sandgerði (ig.is), Kirkjubæjarklaustur and remaining
  small-municipality singles.
- Njarðvíkur weekend hours (full page-text fetch of the Reykjanesbær
  pools page); Sundhöll Hafnarfjarðar 2026 summer closure (if any);
  Guðlaug official price list re-check (1,700 vs 1,400 kr).
- Validate all round-2 adapter selectors against raw HTML on Lenovo
  before wiring; then wire + test on Lenovo (lint, full tests, CI).
