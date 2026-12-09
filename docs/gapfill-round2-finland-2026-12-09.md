# Finland — gap-fill round 2 (2026-12-08, evening CET)

Research + adapter code only. No GitHub writes, no wiring, no merges.
Round 1: `../finland.md` and `../../adapters-2026-12-09/finland/`.
Round-2 adapters + tests: `../../adapters-2026-12-09/round2/finland/`
(`scripts/finnish-pool-hours-r2.mjs`, `scripts/finnish-pool-hours-r2-registry.mjs`,
`tests/finnish-pool-hours-r2.test.mjs`, `README.md`).

Rules honoured: widen beyond the catalogue URL; cross-check multiple official
sources; date-check; flag stale/conflicting pages; unknown stays unknown;
never guess; no invented identifiers. Every fact below carries its source URL
and the date it was checked (all 2026-12-08 unless stated otherwise).

## Corrections to round 1 (found while checking the catalogue at HEAD)

- **Luumäki DOES have a catalogue id.** Round 1 said "no catalogue id found, do
  not invent". The Finland pilot catalogue at HEAD
  (`public/pilots/fi/catalog.v1.json`, commit 41bc0b69) contains
  `fi-luumaen-palvelukeskuksen-allasosasto` ("Luumäen palvelukeskuksen
  allasosasto", Patteritie 7, 54500 Taavetti), with swim hours valid
  2026-12-07 → 2026-12-22 (already expiring), pool 15 m, temp 28 °C (LIPAS).
  A Luumäki parser IS registered in round 2. See §24.
- **VesiVelho address:** the catalogue seed says "Koulumäenkatu 2"; the
  municipal page (checked 2026-12-08) says **Koulunmäenkatu 2**. The municipal
  page is right; the seed has a typo. See §14.
- **VesiVelho pool temp:** catalogue/LIPAS says 27 °C; the municipal page says
  27.5 °C. Conflict, municipal page preferred. See §14.
- **Luumäki pool temp:** catalogue/LIPAS says 28 °C; the municipal "Muut
  liikuntapaikat" page says 28.5 °C. Conflict, municipal page preferred.
  See §24.
- **Uusikaupunki catalogue name is Wintteri:** id `fi-wintterin-uimahalli`,
  "Wintterin uimahalli", Pohjoistullitie 3. The municipal page researched is
  "Uudenkaupungin uimahalli" (same address). See §12.
- **Haikko is NOT in the Finland pilot catalogue** (no `haikko` id/name match
  at HEAD). It was researched in round 1 as a spa; it has no catalogue section
  to attach hours to. See §23.
- **Suonenjoki round-1 adapter already covers Christmas 2026** (22.12 candle
  swim, 23.12 free swim, 24–27.12 closed, 31.12, 1.1, 6.1). Re-confirmed
  2026-12-08 against the live page. No round-2 change. See §29.

## 1. Kitee — Kiteen uimahalli VesPeli — `fi-kiteen-uimahalli-vespeli`

- Source: secondary only — Miunhyvinvointi.fi / Suomi.fi feed.
  `https://miunhyvinvointi.fi/palvelu/urheilutalo-uimahalli-vespeli/` (checked
  2026-12-08). No Christmas hours on kitee.fi itself.
- Week: Mon–Thu 14:30–20, Tue/Thu morning swim 6:15–8, Sat 11–17, Sun closed.
  Fri public session closed for the rest of 2026 (staff shortage, from 23.10,
  except 30.10 — past).
- Ticket sales end 19:00 weekdays. Pool closes 30 min before hall close.
- Christmas: 24.12, 25.12, 26.12 closed; 1.1.2027 closed. 23.12, 31.12, 6.1
  still unknown.
- WARNING: that feed page mixes in Kesälahden asiointipiste
  ("Asiointipiste on kiinni 23.12.2026–03.01.2027") — that is the service
  point, NOT VesPeli. Do not conflate.
- Adapter: `parseKiteePool`, edition window ends **2027-01-01** (not 31.1);
  Friday = closed for the whole window. Flag: week from a secondary feed,
  verify against kitee.fi on Lenovo.

## 2. Piispala — `fi-piispalan-uimahalli`

- No Christmas hours published (checked 2026-12-08). Tue morning swim
  11:30–13 runs until 15.12 only.
- Normal: Tue 11:30–13 + 16:30–20, Thu 16:30–20, Sat 10–16.
- Still unknown: all Christmas dates.

## 3. Virkku, Kauhajoki — `fi-virkistysuimala-virkku`

- No Christmas hours published (checked 2026-12-08). Hours page runs to 13.12
  for gym only.
- Week: Mon/Tue/Thu 13–20, Wed 7–9 + 13–20, Fri 7–9 + 13–18, Sat 12–18,
  Sun closed; pool −30, ticket −60.
- Still unknown: all Christmas dates.

## 4. Kuhmo — `fi-kuhmon-uimahalli`

- Official page still only to 20.12 (checked 2026-12-08):
  `https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/`
  14–20.12: Mon 13:30–20 (elf swim 16:30–19:30), Tue–Thu 13–20, Fri closed
  (staff training), Sat 19.12 5–11 Christmas swim (the page's "la" in the
  14–20.12 block; 20.12 is a Sunday).
- VisitKuhmo 2024 Christmas list (20.12.2024) is last year's — do not carry
  to 2026. The VisitKuhmo "Kuhmon joulu ja uusivuosi" page dated 24.11.2025
  is for Dec 2025, not 2026.
- Contacts: Tiina Pulkkinen (uimaopettaja) 044 725 5424,
  tiina.pulkkinen@kuhmo.fi; Jussi Heikkinen 044 725 5415.
- Still unknown: all Christmas dates from 21.12 on.

## 5. Kinnula — Uimahalli Heikinhalli — `fi-uimahalli-heikinhalli`

- No Christmas hours published (checked 2026-12-08).
- Hours: Tue 18–20, Wed–Fri 15:30–20, even weeks (44, 46, 48, 50)
  Sat 10–18.
- Still unknown: all Christmas dates.

## 6. Sysmä — `fi-sysman-uimahalli`

- No 2026 Christmas notice (only a 15.12.2025 one found). Candle swim
  Wed 16.12 13–20 (normal Wed hours).
- Rule "Sunnuntaisin ja arkipyhinä halli on suljettu" resolves 25.12, 26.12,
  1.1, 6.1 as closed; 23.12, 24.12, 31.12 unconfirmed. Round-1 Sysmä adapter
  already encodes the holiday rule — no new adapter.
- **Temps still unknown.** The sysma.fi pool page links a water test report,
  but the linked PDF (`https://sysma.fi/wp-content/uploads/2026/11/090438.pdf`,
  report 090438, 12.11.2026) is a **winter-swimming site** sample
  ("Sysmä, talviuintipaikka", sample type "Uimarantavesi"), NOT the indoor
  pool. No pool-temperature report was retrieved. Therapy pool described only
  as "lämmin" (warm).

## 7. Kotka — Kotkan uimala Katariina — `fi-kotkan-uimala-katariina`

- Source: `https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/`
  (checked 2026-12-08; text crawl dated 2026-12-06, search index confirms the
  header block below).
- **Crawl caveat:** the 2026-12-06 text crawl does NOT render the
  "Aukioloajat" header block — it only shows the club timetable
  (7.9.–11.12.2026) and the exceptions. The search index of the same page
  DOES carry the header block. Lenovo must confirm the raw HTML of the
  header block; the parser requires that exact line.
- Week (hall): Ma–Ti 6:30–21, Ke 12–20, To–Pe 6:30–21, La–Su 11–18.
  Cross-checked on Suomi.fi
  (`https://www.suomi.fi/palvelut/palvelupiste/katariinan-uimahalli-kotkan-kaupunki/784ff7eb-5a93-466a-b3fc-2d582e309a32`,
  same week).
- Rules: "Kassa ja ulko-ovi menevät kiinni tuntia ennen ja uintiaika päättyy
  30 min ennen uimahallin sulkeutumista. Kuntosali suljetaan 45 min ennen
  uimahallin sulkeutumista. Arkisin omalla rannekkeella pääsee kulkemaan
  sisälle jo 30 min ennen kassojen avautumista (pl. keskiviikko)."
  (Shared Kotka rules page
  `https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/` confirms the same
  cutoffs: kassa −60, swim −30, sauna heating −20, gym −45; swim time
  1.5 h incl. changing.)
- Exceptions 2026 (on page): 6.12 closed (Independence Day);
  24–25.12 closed; 26.12 11–18 (Tapaninpäivä); "Pyhäsulkua edeltävänä
  aattona liikuntapaikat suljetaan klo 18.00" → 23.12 and 31.12 close 18:00.
  1.1 and 6.1 not in the 2026 list — unconfirmed.
- Pools: 25 m, depth 1.4–4.8 m, +27 °C; therapy pool +27 °C; children's
  +29 °C; small children's 30 cm, +29 °C; water-running belts for loan;
  virtual aquafit at the therapy pool. Swim time 1 h 30 min (except when the
  outdoor pool is open, then no time limit).
- Outdoor pool (separate catalogue section `fi-katariinan-maauimala`, NOT
  covered by the round-2 parser): 50 m, children's outdoor pool 50 cm,
  diving 10 m / 7.5 m / 5 m + 1 m springboard, large sunbathing area.
  2026 season 1.6.–23.8. Diving platforms also indoors ("hyppytelineet sekä
  sisällä että maauimalassa").
- Prices (single, incl. gym, from 1.9.2026): adult €5.50; pensioner,
  schoolchild, student, conscript, unemployed, peacekeeper veteran €2.80;
  children under 8 with an adult and war veterans free.
- Address Puistotie 9-11, 48100 Kotka; kassa 040 688 3802, valvoja
  040 197 7722, kiinteistönhoitaja 0400 746 573.
- Hall closes as planned Sep 2027 for demolition (confirmed on page).
- Adapter: `parseKatariinaPool` (swim only; entry not encoded — wristband
  early-entry rule is partial).

## 8. Kotka — Karhulan uimahalli — `fi-karhulan-uimahalli`

- Week source: Suomi.fi city-authored directory (updated 1.12.2025):
  `https://suomi.fi/palvelut/palvelupiste/karhulan-uimahalli-kotkan-kaupunki/7e06efb5-bd57-492e-820a-f35450a5912f`
  (checked 2026-12-08). Ma 12–20, Ti 6:30–21, Ke 6:30–20, To–Pe 6:30–21,
  La–Su 9–16.
- Exceptions (same feed): 6.12 closed, 24–26.12 closed, 1.1.2027 closed;
  eve rule → 23.12, 31.12 close 18. 6.1 not in feed — unconfirmed.
- Rules from the shared Kotka page (see §7): kassa −60, swim −30, sauna
  heating −20, gym −45.
- **Cold-pool temp conflict:** kotka.fi Karhula page +7 °C vs Suomi.fi +5 °C.
  Prefer kotka.fi (2026-12-08 crawl); flag Suomi.fi as stale. Main pool
  25 m, 26.5 °C; children's 27 °C.
- Round-1 note "cold pool closed (technical fault)" was NOT in the
  2026-12-08 crawl — re-check on Lenovo.
- Address Karhulantie 46, 48600 Kotka; kassa +358 406883864.
- Adapter: `parseKarhulaPool`, two pages (Suomi.fi week/exceptions +
  kotka.fi Uimahallit rules page). Flag: week from Suomi.fi, not kotka.fi;
  eve-rule derivation for 23.12/31.12 is shared-Kotka (verified on the
  Katariina page), confirm it applies to Karhula on Lenovo.

## 9. Savonlinna — Uimahalli PikkuSaimaa — `fi-uimahalli-pikkusaimaa`

- Source: `https://savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/`
  (checked 2026-12-08).
- Week IS *uintiaika* (swim time): Ma 6–19:45, Ti 13:30–19:45,
  Ke 6–19:45, To 13:30–19:45, Pe 6–19:45, La–Su 11–17. Ticket sales end
  30 min before swim ends; exit 30 min after swim end; swim time 2 h.
- Exceptions: 6.12 closed, 23–25.12 closed, 31.12 13:30–18, 1.1.2027
  closed; 26.12 and 6.1 not listed → normal hours (page reading; the
  adapter still emits them as unconfirmed per the fail-closed contract).
- Pools: 25×12.5 m, 6 lanes, 27 °C; children's 5×10 m, 27 °C; hot tub
  30 °C; 3 m + 5 m diving platforms; ~37 m slide **out of use** (stairs
  repair, checked 6.10.2026); saunas incl. men's hot sauna, inva sauna
  (book ahead); gym age 14+; cafe Kaisla.
- Address Uimahallinkatu 2, 57100 Savonlinna; kassa 044 417 4226, valvomo
  044 417 4227, uimaopettaja Minna Tarnanen 044 417 4225.
- Adapter: `parsePikkuSaimaaPool` (swim = printed week; entry end =
  swim end −30, entry start = swim start — assumption, flagged).

## 10. Seinäjoki — `fi-seinajoen-uimahalli`

- Source: `https://seinajoki.fi/.../uimahalli-urheilutalo/` (checked
  2026-12-08; the 404 blocker from round 1 has moved — the week is on
  the page now).
- Week: Ma/Ke/Pe 8–21, Ti/To 6:30–20:15, La/Su 10–18. Entry until 45 min
  before close (20:15/19:30/17:15); swim ends 15 min before close.
- Exceptions: 23.12 close 18, 24–26.12 closed, 31.12 close 18, 1.1 closed,
  5.1 close 18, 6.1 closed. 11.12 candle swim 18–20 is an event, not an
  hours change (allow-listed as no-op, never encoded as a close).
- Address Kirkkokatu 15, 60100 Seinäjoki; 06 416 2288,
  uimahalli-urheilutalo@seinajoki.fi.
- Adapter: `parseSeinajokiPool` (swim end −15, entry end −45).

## 11. Somero — Uimahalli Loiske — `fi-someron-uimahalli-loiske`

- Source: `https://somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/`
  (checked 2026-12-08).
- Week: Ma 12–21, Ti/Ke/Pe 6–21, To 9–21, La/Su 12–18. Pool/service
  close −30, ticket sales end 30 min before service close; entry 6–8 only
  with a pre-bought series wristband.
- Exceptions: 6.12 closed, 11.12 big pool closes 20 (partial — do NOT encode
  as a hall close), 12.12 closed, 23.12 closes 16 (service 15:30),
  24–26.12 closed, 31.12 closes 16, 1.1 closed, 6.1 closed.
- Address Kiiruuntie 6, 31400 Somero; 044 7791 266,
  uimahalli.kahvio@somero.fi.
- Adapter: `parseSomeroPool` (swim only; entry not encoded — 6–8
  wristband-only rule makes the general entry week non-uniform).

## 12. Uusikaupunki — Wintterin uimahalli — `fi-wintterin-uimahalli`

- Source: `https://uusikaupunki.fi/fi/yhteystiedot/uudenkaupungin-uimahalli`
  (checked 2026-12-08). Catalogue website differs
  (`https://uusikaupunki.fi/fi/uimahalli?p=liikunta`); Lenovo should check
  both pages carry the same hours.
- Week: Ma 8–21:30, Ti 6–21:30, Ke 12–21:30, To 6–21:30, Pe 8–21:30,
  La 9–17:30, Su 12–17:30; pool −30, swim time 2 h. Ticket sales:
  Ma/Ti 8–19:30, Ke 9:30–19:30, To/Pe 8–19:30, La 8:45–16, Su 11:45–16.
- Exceptions: 26.12 12–17:30; closed 6.12, 23–25.12, 31.12, 1.1;
  6.1 unconfirmed (not in the 2026 list).
- Address Pohjoistullitie 3, 23500 Uusikaupunki; 050 420 5203,
  uimahalli@uusikaupunki.fi.
- Adapter: `parseWintteriPool` (swim end −30 + entry = ticket-sales week).

## 13. Savitaipale — `fi-savitaipaleen-uimahalli`

- Source: `https://savitaipale.fi/uimahalli` (checked 2026-12-08).
- Week: Ma 15–19, Ti 6–9, Ke 15–20, To 6–9, Pe 15–19, La 12–18,
  Sun closed; season 31.8.2026–13.6.2027; swim −30, swim time 1.5 h.
- Exceptions: 31.10 closed, 24–25.12 closed, 26.12 12–16 (free public
  swim), 1.1 closed (page typo "pe 1.1.2026" — weekday Friday matches
  1.1.2027), 6.1.2027 closed, 26.3.2027, 29.3.2027, 1.5.2027, 6.5.2027
  closed (outside the edition window); 23.12 and 31.12 not listed → normal
  weekday (page reading; adapter emits unconfirmed per contract).
- LIPAS: 4 lanes, 20 m pool, children's + therapy pool.
- Prices adult €6.70, 10× €62.20, 50× €285 (from the 1.1.2025 price list
  — old).
- Address Peltoinlahdentie 15, 54800 Savitaipale; uimavalvoja 040 7376 003,
  Teemu Lepistö 040 631 3372.
- Adapter: `parseSavitaipalePool` (swim end −30).

## 14. Äänekoski — Uimahalli VesiVelho — `fi-aanekosken-uimahalli-vesivelho`

- Source: `https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-vesivelho-aanekoski`
  (re-read 2026-12-08 22:28 UTC).
- **Address correction:** municipal page says **Koulunmäenkatu 2**,
  44100 Äänekoski. The catalogue seed says "Koulumäenkatu 2" — seed typo,
  fix at seed time.
- Pools: 6-lane 25 m, depth 1.2–2 m, **27.5 °C** (municipal) vs 27 °C
  (LIPAS — conflict, municipal preferred); slide into children's pool
  30 °C; warm pool 30 °C with massage points; baby pool 20 cm, 32 °C;
  cold pool 7 °C; 4 saunas + steam sauna (partitioned); virtual aquafit.
  (Catalogue/LIPAS pools: main 25 m 27 °C; pool 2 11 m 30 °C; pool 3
  7 m 30 °C — the 11 m / 7 m lengths are the warm/children's pools.)
- Week (table, from 17.8.2026): Ma 14–21, Ti 6–10 + 14–21, Ke 14–21,
  To 14–21, Pe 6–10 (kassa closed; morning swim via access card; Suolahti
  open Fri evenings), La/Su 12–18. Kassa: Ma/Ke/To 14–20:30, Ti 14–20:30,
  La/Su 12–17:30.
- **Conflict:** contact line says Ti kassa 7–20:30 but the table + the note
  ("Tiistain ja perjantain aamu-uinnilla lippukassa on suljettu") say Tue
  morning has no kassa — table wins.
- Rules (on page): kassa services close 30 min before close; single-ticket
  sales end 60 min before close; pool exit 30 min before close;
  swim+changing 1.5 h.
- Exceptions (Ajankohtaista line, on page): 6.12 closed; 23–25.12 closed;
  31.12 + 1.1 closed; 6.1 closed. 26.12 NOT listed → normal Saturday
  12–18 (page reading; adapter emits unconfirmed per contract). A
  Christmas-hours image also exists
  (`.../liikunta/ajankohtaista/Joulun_2026_aukioloajat.jpg`) — text line
  already gives the exceptions.
- Baby swim: YES — Saturdays 9:30–12:00, autumn season from 29.8.2026;
  fee €20.30/session incl. parents + under-6 siblings; card €7;
  info sessions ~monthly. (Kassa opens for baby swimmers Sat 10:30.)
- Accessibility (detailed, on page): step-free parking 10 m from entrance,
  inva switch at main entrance canopy, inva gate to changing corridor with
  gentle ramp + handrails, hydraulic lifts (seated) to warm + lap pools,
  fixed steps with handrails, adult + child shower wheelchairs, foldable
  shower chairs, shower island; assistant free with Kela disability card
  A-mark or visual-impairment card; 1-person lift seats in the large men's
  and women's saunas (may be out of order — page warns).
- Prices (shared Äänekoski halls, price list from 1.1.2025, on the shared
  rules page — see §15): single swim or gym adult €6.75, pensioner /
  unemployed / student / conscript €4.40, child 6–17 €4.40, under-6 free
  with paying adult; swim+gym adult €10.40; 10× €60.30; 25× €133.10;
  family (1–2 adults + own under-18 children) €17.90; season cards:
  senior 65+ 6 mo €57.20 / 12 mo €78, junior under-18 €57.20/€78, adult
  €155/€260, pensioner/student/conscript €108.15/€174.70; unemployed
  1 mo €37.45 / 3 mo €79.06; smart card €7.30. Äänekoski war veterans /
  war invalids + spouses free. ~6–7 week summer maintenance break factored
  into pricing.
- Contacts: kassa/cafe 0400 115 345, uimahalli.aanekoski@aanekoski.fi;
  hall manager Tuula Rimminaho 0400 234 554, tuula.rimminaho@aanekoski.fi;
  baby swim Kirsi Juvonen 050 573 3040 (after 17:00).
- Other: steam sauna weekdays from 14:00 + morning-swim mornings +
  weekends; moonlight swims 19.12 and 23.1 18–20 (adults only, events);
  spring 2027 peat saunas Wed 27.1, 24.2, 24.3, 28.4 from 17:20 (€25 incl.
  swim, tea, snack — book at kassa).
- Adapter: `parseVesiVelhoPool` (table-driven; swim = hall end −30;
  entry = kassa column; Fri entry = closed).

## 15. Äänekoski — Suolahden uimahalli — `fi-suolahden-uimahalli`

- Source: `https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti`
  (checked 2026-12-08 via search index; the guessed URL
  `.../sisaliikunta/suolahden-uimahalli` 404s — do not use it).
- Reopened 12.8.2026 after renovation (built 1970, renovated 2026).
- Pools: 25 m, 27.5 °C, depth 1.2–2 m; children's 9 m, 30 °C, depth 0.8 m;
  hot tub 32 °C; slide 27.5 °C, landing 1.1 m; massage points 27.5 °C;
  2 saunas + 2 steam saunas; cafe; gym; virtual aquafit.
- Week (table, from 12.8.2026): Ma 14–21, Ti 14–20, Ke 6–9 + 14–20,
  To 14–21, Pe 14–21, La 12–18, Sun closed. Kassa: Ma 14–20:30,
  Ti 14–19:30, Ke 6–8:30 + 14–19:30, To/Pe 14–20:30, La 12–17:30.
  (Contact line "Kassa 0400 115 346 (ma-pe klo 14-20, la klo 12-17.30)" is a
  summary — the table wins, e.g. Tue kassa ends 19:30.)
- Rules (on page): kassa + outer door −30; single-ticket sales end −60;
  swim −30; swim+changing 1.5 h. Wed 14–18 busy with children's swim clubs
  (14–17 + 17–18 pinskut); Thu 18–18:30 massage points closed during
  aquafit.
- Prices: shared with VesiVelho, see §14.
- Address Telakkakatu 15, 44200 Suolahti; kassa 0400 115 346.
- **Christmas exceptions NOT separately confirmed for Suolahti.** The
  VesiVelho page's exceptions line (§14) and the shared Christmas image
  may cover both halls, but no Suolahti-specific list was found. The
  round-2 Suolahti parser emits holiday days as unconfirmed; if Lenovo
  confirms the shared exceptions apply, copy the dated records from the
  VesiVelho parser.
- Adapter: `parseSuolahtiPool` (table-driven; swim = hall end −30;
  entry = kassa column).

## 16. Ikaalinen — Ikaalisten kylpylä (Vesitropiikki) — `fi-ikaalisten-kylpyla`

- Week source: `https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto`
  (checked 2026-12-08). Mon–Sat 8–21, Sun 8–19; pool −30, sauna −15,
  entry −60; season pricing 25.12–6.1.
- **Exceptions image is NOT a table:** the exceptions file
  `ikaalinenspa-35.webp` (both 1280 and 1920 versions, saved to
  `round2/images/ikaalinen-exceptions.webp`) is a marketing photo of people
  in bathrobes, not an exceptions table — the CMS file was replaced /
  mislabeled. Do not cite it as hours.
- Christmas programme page:
  `https://ikaalinenspa.fi/tapahtumat-keikat/sesongit/joulu-kylpylassa`
  (checked 2026-12-08): Vesitropiikki 24.12 8:00–20:00, 25.12 8:00–21:00,
  26.12 8:00–21:00. These are read as hall hours (swim −30, entry −60
  applied); the programme does not say whether the times are hall or pool
  times — flagged in the adapter README.
- New Year page `https://ikaalinenspa.fi/tapahtumat-keikat/uusivuosi` says
  2026 New Year party details "tulossa myöhemmin" — no hours. (The guessed
  URL `.../sesongit/uusivuosi` 404s — do not retry it.)
- 23.12, 31.12, 1.1, 6.1 exact hours unknown; site claims the spa is open
  every day of the year.
- The catalogue already has Ikaalinen entry/swim weeks valid
  2026-12-07 → 2027-01-06 (entry 8–20, swim 8–20:30 Mon–Sat); the round-2
  parser extends coverage to 2027-01-31 and adds the three Christmas
  exceptions.
- Adapter: `parseIkaalinenPool`, two pages (hours page + Christmas
  programme page).

## 17. Ilomantsi — `fi-ilomantsin-uimahalli`

- Source (single page — week, Christmas week, maintenance and rules all on
  it): `https://www.ilomantsi.fi/vapaa-aika/liikunta/uimahalli/`
  (checked 2026-12-08). Cross-checked against the municipal year-end
  notice published 7.12.2026
  (`https://ilomantsi.fi/2026/12/vuodenvaihteen-aukioloajat-kunnan-toimipisteissa/`,
  same Christmas hours).
- Week (14.9.2026–9.5.2027): Mon/Wed/Fri 14–20, Tue/Thu 7–14, Sat 11–17,
  Sun closed. Swim time 1.5 h; ticket sales end 60 min before close;
  pool closes 30 min before close; saunas 15 min before close.
  Self-service kassa + access control in use.
- Christmas week (on page): 21.12 Mon 14–20, 22.12 Tue 7–14, 23.12 Wed
  14–18 (ticket sales end 17:00), 24–25.12 closed, 26.12 Sat 11–17.
  Closed on Independence Day, New Year's Day, Epiphany, May Day,
  Ascension Day. **31.12 NOT listed → normal Thursday 7–14 (derived,
  not date-stated; adapter emits unconfirmed per contract).**
- Maintenance closure 11–17.1.2027 (on page).
- Address Henrikintie 4, 82900 Ilomantsi; valvonta (during hall hours)
  040 104 3185. Hall by Lake Ilomantsinjärvi, near the church. Cafe
  Ilonpisara open during hall hours.
- Warm-water event last Saturday of the month 15–16:30
  (29.8.–28.11.2026 and 30.1.–29.5.2027) — event, not an hours change.
- Adapter: `parseIlomantsiPool` (single page; swim end −30, entry end −60;
  maintenance closure 11–17.1.2027 encoded as dated closed days).

## 18. Kankaanpää — 1.1 / 6.1 resolved

- Official exceptions table (`https://kankaanpaa.fi/.../poikkeusaukioloajat/`,
  re-read 2026-12-08) now lists **1.1.2027 closed and 6.1.2027 closed**.
- Full: 23.12 7–14, 24–26.12 closed, 31.12 10–16, 1.1 closed, 6.1 closed.
  (Round 1 had resolved 31.12 as 6–15; the current table says 10–16 —
  the table is the newer source, use it.)
- No new adapter in round 2 (no Kankaanpää parser existed in round 1;
  this is a research-only fill for the seed).

## 19. Teuva — `fi-teuvan-uimahalli` — image READ, no parser

- Image source:
  `https://teuva.fi/wp-content/uploads/2026/11/Uimahalli-joulukuu-tammikuun-alku-840x594.png`
  (840×594), saved to `round2/images/teuva-christmas-2026.png` and read
  visually 2026-12-08. Transcription saved as
  `../../adapters-2026-12-09/round2/finland/tests/fixtures/teuva-christmas-2026.txt`.
- Calendar weeks 49–1: Sat 5.12 closed; Sun 6.12 closed (Independence Day);
  **closed 21.12–4.1** (Mon 21, Tue 22, Wed 23, Thu 24, Fri 25, Sat 26,
  Sun 27, Mon 28, Tue 29, Wed 30, Thu 31, Fri 1.1, Sat 2, Sun 3, Mon 4.1
  all "Suljettu"); Tue 5.1 closes 18:00 ("Suljetaan klo 18"); Wed 6.1
  closed (Loppiainen); normal hours resume Thu 7.1.
- Week: Tue–Fri 13–15 seniors/adults + 15–20 public, Sat 11–17, Mon/Sun
  closed; pool −30. Autumn 2026 guided aquafit ended Fri 27.11.2026,
  resumes spring 2027. Fridays 15–18 Teuva children/families free;
  Saturday family ticket €10 for the whole family.
- Pools: main 17×8 m, 0.9–1.8 m, 27 °C; children's 11×5 m, 0.5–0.8 m,
  30 °C — **children's pool STILL closed for repairs** ("LASTENALLAS ON
  SULJETTU TOISTAISEKSI KORJAUSTÖIDEN VUOKSI!", current teuva.fi page and
  the old site agree; checked 2026-12-08). Slide. Gym in the same building;
  free outdoor gym + playground next door. Address Rivakantie 8, 64700
  Teuva; uinninvalvoja Jukka Tuisku 050 491 5480; kahvio/lipunmyynti Päivi
  Siljamäki 040 125 7544.
- **Wednesday conflict (same page):** the page text + the image say Wed
  13–15 + 15–20 (= 13–20), but a table on the same teuva.fi page says
  Wed 13–17:30. Flag for Lenovo — do not publish Wed hours until resolved.
  (Also: an aggregator claims the building "is not accessible" — secondary,
  unverified, do not cite.)
- New hall: municipality plans a new pool+gym combo on the same plot,
  target completion ~2029; renovation design ~€3.15M, construction at the
  earliest 2027–2028.
- **No parser:** the source is an image. The transcription is kept as a
  text fixture for a future OCR-based adapter; Lenovo must re-transcribe
  the image before any parser is built.

## 20. Kylpylähotelli Kunnonpaikka, Siilinjärvi — `fi-kylpylahotelli-kunnonpaikka`

- Prices (`https://kunnonpaikka.com/majoitu-ja-rentoudu/kylpyla/kylpylan-hinnasto/`,
  checked 2026-12-08): adult €16.50; weekday Mon–Fri 7–13 €12; child
  4–12 €8 (weekday €7.50); pensioner/unemployed weekday 7–15 €8;
  student/conscript €8; disability card €8; family 2+2 €44; 10× adult
  €130 / child €69; spa+gym single €22 / 10× €185.
- Christmas 23–26.12 from round 1 stands. **31.12, 1.1, 6.1 still unknown.**

## 21. Hollola — prices (official + 2027 price list, same figures)

- Adult €6, child 4–17 €3, under-4 free, veterans free, family 2+2 €15,
  1+2 €10; season 1 y €286/€143, 6 mo €158/€79, 1 mo €32/€16;
  50× €250/€125, 10× €55/€27.50; special swim card 1 y €60, combo
  swim+gym 1 y €120; gym single €4; combo single €8.50; customer card €5;
  swimsuit/towel €3; goggles/laudeliina €1; group changing room €7.50/h;
  meeting room €16.60/h; 50% discount for pensioners/unemployed/conscripts/
  students; prices incl. VAT 13.5%.
- 31.12 6–15 from round 1 stands.

## 22. Raahe — Vesipekka — 5.1 conflict still open

- Venue page (`https://liikkuvaraahe.jict.fi/kuntokeidas-vesipekka/kuntokeidas-vesipekka`)
  says **5.1 7:45–16:00**; central hours page
  (`https://liikkuvaraahe.fi/aukioloajat`) says **5.1 7:45–18:00**. Venue
  page wins, flag the conflict. The central page also mixes dates (13.5
  Ascension eve is wrong for 2027; the Vesipekka page's 5.5 is correct).
- Week: Mon 6:15–21, Tue 7:45–21, Wed 6:15–21, Thu 7:45–20, Fri 7:45–20,
  Sat 10–18, Sun 10–16; ticket −60, pool −30.
- No new adapter in round 2 (research-only fill).

## 23. Porvoo — Haikko (spa, NOT in the Finland catalogue)

- Maintenance conflict **RESOLVED**: the spa page
  (`https://haikko.fi/fi/hotelli-ja-spa/kylpyla`, 2026-12-08) now
  consistently says **closed 11–19.1.2027** in both the banner and the hours
  section; round 1's 11–24.1 figure is gone.
- **24.12 conflict still open:** contact/hours page
  (`https://haikko.fi/fi/tietoa-meista/yhteystiedot-ja-aukioloajat`) contains
  no spa Christmas hours in the 2026-12-08 crawl (hours are in images);
  round 1 captured spa page 12–23 vs Christmas programme 9–23.
- Spa week: Mon–Thu 15–21, Fri–Sat 9–23, Sun 9–20; visit 1.5 h, advance
  booking required; after 18:00 pools/saunas 12+; day adult €21, child
  4–12 €16, under-4 free; single tickets not sold Sat all day or Sun 9–13.
- New: guest-harbour overnight €60/person/night incl. breakfast + spa visit.
- No catalogue id exists for Haikko, so no adapter can be registered.

## 24. Luumäki — Palvelukeskuksen allasosasto — `fi-luumaen-palvelukeskuksen-allasosasto`

- **Catalogue id EXISTS** (see the correction at the top). Full field set
  below is for the existing seed entry, not a new one.
- Source: `https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto`
  (re-read 2026-12-08 22:23 UTC).
- Public shifts 2026: Mon–Thu 14–19, Fri 10–17, Sat 8:30–13, Sun 10–14.
  **No pool-early-close rule on the page.** The rules say "Poistu
  pukuhuoneesta vuoron loppumisajankohtaan mennessä" (leave the changing
  room by the end of the shift) and "Jos vuoro alkaa klo 10, mene
  pukuhuoneeseen aikaisintaan klo 10!" (do not enter before the shift
  starts) — so the printed week IS the swim week, no offset.
- Prices: adult €7, pensioner/unemployed €6, 7–15 y + students €4, under
  school age free with parent, sauna-only €5; 10× €65/€55/€35, sauna-only
  €45; school groups €70; private sauna 1 sauna €100 / 2 saunas €130
  (1.5 h), extra 30 min €20.
- Pool 15×5 m, depth 1.2–1.6 m, **28.5 °C** (municipal "Muut
  liikuntapaikat" page) vs **28 °C** (LIPAS/catalogue — conflict,
  municipal preferred); hot tub + neck-massage points + counter-current;
  saunas. No guided water-gym groups, virtual aquafit screen only.
  Under-13/non-swimmers only with an adult swimmer; no jumping from the
  pool edge. Camera surveillance during public shifts.
- No Christmas hours, no cafe/gym, no accessibility info, no lanes count,
  no baby swim, no diving.
- Address Palvelukeskus Mäntykoti, Patteritie 7, Taavetti (54500);
  operator Sotiemme Luumäen Veteraanit ry; contact 040 583 3719
  (secondary, huts.fi — not on the municipal page). No LIPAS match beyond
  the catalogue's own LIPAS id 505934.
- Adapter: `parseLuumakiPool` (swim = printed week, no offset; holiday
  days unconfirmed). Flag: page labels the shifts "YLEISET VUOROT 2026" —
  Lenovo must confirm they run into Jan 2027.

## 25. Sipoo — Solbacka (group rental, confirmed)

- Operator confirmation via Ingman Group (`https://ingmangroup.fi`,
  checked 2026-12-08): "Kiinteistössä on yleisölle avoin kuntosali sekä
  uimahalli, joka on vuokrattavissa oman uimavalvojan johdolla toimiville
  ryhmille" — pool rented to groups with their own supervisor; gym open to
  the public on member cards. Classification as group rental, no public
  slots, confirmed.
- www.solbacka.fi; office weekdays 8–16, solbacka@ingman.com, 0201 424 570;
  pool 20×4.8 m, 28 °C, ~20 swimmers; slots weekdays 17–21 and weekends
  by arrangement (huts.fi, secondary). Sipoo municipality confirms the
  19.5–31.8.2025 renovation; autumn term from week 37.
- No adapter (no public hours to publish).

## 26. Kalajoki — SaniFani demolition: still unconfirmed

- Still blog-only (kalajokinen.blogspot.com, Oct 2026: lease ends
  28.2.2027, demolition planned, new ~€20M water/sauna world 2027–2028).
  Search 2026-12-08 found no official city confirmation. **Do NOT publish
  as fact.**
- Round-1 facts stand: maintenance closure 11–17.1.2027 hall only,
  18.1–1.2.2027 full closure.

## 27. Tiera Resort, Taivalkoski — prices RESOLVED, operator watch

- Prices (`https://tieraresort.fi/uimahalli/`, checked 2026-12-08):
  adult single €9 / monthly €39; child €6 / €29; under-4 free with a
  guardian; concession (pensioner/student/unemployed) €8 / €34; family
  €25 (2 adults + 1–3 children, same visit). Pool 17 m. Hours Mon/Wed/Fri
  17–19, open to non-guests; sauna included with the swim ticket.
  Taivalkoski municipality confirms the operation moved to Tiera Resort
  (`https://taivalkoski.fi/ajanviete/urheilu-ja-kuntoilu/uimahalli/`).
  Contact +358 50 555 9327, info@tieraresort.fi.
- **Watch item:** Taivalkoski council decided 1.12.2026 to terminate the
  pool-service contract with Tiera Resort Oy (suorahankinta decision,
  kuntamonitori.fi 35271) and renegotiate the future provider. Do not
  change the venue status yet — re-check in round 3.

## 28. Pool temps still unknown

- **Konnevesi therapy pool** (`fi-konneveden-terapia-allas`): temp confirmed
  unfindable online; needs a phone call. Known: 6×3.5 m, booking-only via
  Asio, €25/h.
- **Rautalampi** (`fi-rautalammin-uimahalli`): temp not in LIPAS, not on the
  municipal page. Length resolved in round 1: 16.6 m × 8 m, 4 lanes
  (the municipal page's "8 m length" is a width error).
- **Sysmä**: see §6 (the 2026-11 test report is the winter-swimming site,
  not the indoor pool).

## 29. Suonenjoki — round-1 adapter re-confirmed, no change

- Live page (`https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/`,
  checked 2026-12-08) matches the round-1 adapter's allow-list exactly:
  candle swim 22.12 11–23, free swim day 23.12 12–19, Christmas 24–27.12
  closed, 31.12 6–16, 1.1 12–19, 6.1 12–19, no morning swim 29.12 / 5.1.
  No round-2 change.

## 30. Round-3 lead: Rauma

- Rauman uimahalli (`https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/`,
  seen 2026-12-08): elf swim 19.12 10–17:30, candle swims 21.12 and
  22.12 6–20:30, water gym 27.12.2026–8.1.2027, water disco 8.1.2027.
  Not researched in round 2 — pick up in round 3.

---

## Still truly unknown (after round-2 digging)

- Temps: Konnevesi therapy-pool temp (needs a phone call); Rautalampi pool
  temp; Sysmä pool temps.
- Christmas: Kitee 23.12/31.12/6.1; Piispala, Virkku, Kuhmo, Kinnula (all
  dates); Ikaalinen 23.12/31.12/1.1/6.1 exact hours; Kunnonpaikka
  31.12/1.1/6.1; Uusikaupunki 6.1; Katariina 1.1/6.1; Karhula 6.1;
  Luumäki (all dates); Suolahti (all dates — assumed shared with
  VesiVelho, unconfirmed).
- Teuva Wednesday hours conflict (text+image 13–20 vs table 13–17:30).
- SaniFani demolition (blog-only, no official confirmation).
- Tiera Resort future operator (contract terminated 1.12.2026, renegotiation
  pending).

## Open conflicts (for Lenovo / round 3)

- Raahe 5.1: venue page 7:45–16 vs central page 7:45–18 (venue wins).
- Haikko 24.12: spa page 12–23 vs Christmas programme 9–23.
- Karhula cold pool: kotka.fi +7 °C vs Suomi.fi +5 °C (kotka.fi wins).
- VesiVelho Tue kassa: table 14–20:30 vs contact line 7–20:30 (table wins).
- VesiVelho main pool temp: municipal 27.5 °C vs LIPAS 27 °C (municipal wins).
- Luumäki pool temp: municipal 28.5 °C vs LIPAS 28 °C (municipal wins).
- VesiVelho address: municipal Koulunmäenkatu 2 vs catalogue Koulumäenkatu 2
  (municipal wins — seed typo).
- Kankaanpää 31.12: current exceptions table 10–16 vs round-1 note 6–15
  (current table wins).
- Teuva Wednesday: text+image 13–20 vs page table 13–17:30 (unresolved).
- Ikaalinen 24–26.12 programme times: hall hours vs pool times (assumed hall
  hours — flagged).
- Suolahti Christmas: assumed shared with VesiVelho, not separately confirmed.

## Adapter status — round 2

Parsers built (13): Katariina, Karhula, PikkuSaimaa, Seinäjoki, Somero,
Wintteri, Savitaipale, VesiVelho, Suolahti, Kitee, Ilomantsi, Ikaalinen,
Luumäki. Registry: `finnish-pool-hours-r2-registry.mjs`
(`finnishRound2Pools`, 13 ids). All strict fail-closed, edition window
2026-12-08 → 2027-01-31, except Kitee (ends 2027-01-01).
No parser: Teuva (image-only source — transcription kept as a text fixture),
Sysmä (round-1 adapter already covers it), Piispala / Virkku / Kuhmo /
Kinnula (no Christmas hours published, no week change), Kankaanpää / Raahe /
Haikko / Kunnonpaikka / Hollola (research-only fills, no new parser),
Solbacka (group rental), SaniFani (no change).

---

## Session addenda — late 2026-12-08 verification (re-checks done while writing the adapters)

- **Karhula — verbatim lines captured** (Suomi.fi crawl 2026-12-08 22:23 UTC):
  week line "maanantai 12.00–20.00, tiistai 6.30–21.00, keskiviikko 6.30–20.00,
  torstai-perjantai 6.30–21.00, lauantai-sunnuntai 9.00–16.00"; exceptions
  "24.12.2026 jouluaatto, Suljettu, 25.12.2026 joulupäivä, Suljettu,
  26.12.2026 tapaninpäivä, Suljettu, 1.1.2027 uudenvuodenpäivä, Suljettu,
  6.12.2027 itsenäisyyspäivä, Suljettu" — note **6.12.2027**, not 2026; there
  is no 6.12.2026 record in the feed. Feed city-authored, "Päivitetty:
  1.12.2025". Pools: 25 m, depth 1.4–3.8 m, +26.5 °C; children's max depth
  0.9 m, +27 °C; cold pool depth 1.4 m, **+5 °C** (conflict with kotka.fi
  +7 °C stands). Special-groups swim Wed 19:30–20:30 + air-pressure gym.
  Contacts: kassa +358 406883864, valvoja +358 447020737, kiinteistönhoitaja
  +358 400663528, liikuntapalvelut@kotka.fi. Municipal Karhula page:
  `https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/karhulan-uimahalli/`
  (linked from the feed; not fetched in round 2).
- **Kitee — crawl caveat strengthened:** the 2026-12-08 22:21 UTC text crawl
  of the Miunhyvinvointi feed URL renders ONLY the Kesälahden
  asiointipiste block (Mon/Wed/Fri 10–12 + 13–15; "Asiointipiste on kiinni
  23.12.2026-03.01.2027"). The VesPeli week/exceptions in §1 come from an
  earlier rendering of the VesPeli block. The exception dates in that block
  (24/25/26.12, 1.1, plus 26.3/29.3/1.5/6.5/25.6/6.12.2027) mirror the
  generic holiday list — attribution to VesPeli vs the service point is
  exactly why the Kitee parser is flagged must-reconfirm on Lenovo.
- **Wintteri — verbatim lines captured** (crawl 2026-12-08 22:33 UTC):
  "Aukiolot, Ma: 8:00–21:30, Ti: 6:00–21:30, Ke: 12:00–21:30, To: 6:00–21:30,
  Pe: 8:00–21:30, La: 9:00–17:30, Su: 12:00–17:30"; ticket sales "ma, ti klo
  8.00-19.30 / ke klo 9.30-19.30 / to, pe klo 8.00-19.30 / la klo 8.45-16.00 /
  su klo 11.45-16.00"; "Lipunmyynnin ollessa suljettuna, uimaan pääsee
  ainoastaan sarjarannekkeella."; "Uintiaika allasosastolla on 2 tuntia.";
  "Allasosasto sulkee 30 min ennen aukiolon päättymistä."; "Uimahalli auki
  poikkeusajoin syksy 2026: 26.12. 12.00 - 17.30"; "Uimahalli suljettu:
  23.-25.12. Joulunaika"; "31.12. Uudenvuodenaatto, 1.1. Uudenvuodenpäivä".
  Accessibility: step-free entry, 6 accessible parking spaces, bookable
  accessible separate changing room. **Discrepancy:** the research notes
  listed 6.12 closed, but this crawl's closed list does not show it
  (pre-window, not encoded).
- **Savitaipale — verbatim exception list captured** (crawl 2026-12-08
  22:33 UTC) — see §13. Additions: prices — children 7–18 €4.15, 10×
  €36.25; under-7 free; family 2 adults + max 3 under-18 €15.55;
  pensioner/unemployed/student (library purchase only) €5.70, 10× €51.80,
  50× €233.20; private shift single €155.45/90 min, regular €103.65/90 min
  (teemu.lepisto@savitaipale.fi). Special-groups swim+gym card: 50× pool
  card €90 + year gym card €85 (residents; Saila Vanamo,
  saila.vanamo@savitaipale.fi, 040 514 8851, Mon–Wed). Guided: Allascirkuit
  €60/season or €2.50/session; Vesijumppa €60/group/season or €2.50/session
  (plus swim ticket). Accessibility: accessible parking near main door,
  automatic outer door, accessible WC + borrowable shower wheelchair in the
  corridor, therapy pool chair lift, gentle steps with handrails in therapy
  + children's pools, easy access to lap lanes via children's pool. Hall
  entrance from Paimensaarentie side. **Discrepancy:** the research notes
  listed 31.10 closed, but the crawl's exception list does not show it
  (pre-window, not encoded). The week itself is NOT in the text crawl.
- **VesiVelho — re-read 2026-12-08 22:28 UTC, verbatim:** address
  Koulunmäenkatu 2; exceptions line as in §14; table as in the adapter;
  baby swim Saturdays 9:30–12:00 (fee €20.30/session, card €7, kassa opens
  Sat 10:30 for baby swimmers); accessibility and contacts as in §14;
  steam sauna weekdays from 14:00 + morning-swim mornings + weekends;
  moonlight swims 19.12 and 23.1 18–20 (adults only); spring 2027 peat
  saunas Wed 27.1/24.2/24.3/28.4 from 17:20 (€25 incl. swim, tea, snack).
- **Suolahti — verbatim week/rules captured** (search index 2026-12-08;
  correct URL `.../sisaliikunta/uimahalli-suolahti` — the guessed
  `.../suolahden-uimahalli` 404s). Shared rules page
  (`.../uimahallien-hinnasto-ja-saannot`, read 2026-12-08 22:29 UTC) has NO
  Christmas exception list — only the combined kassa table and prices
  (shared Äänekoski prices as in §14). Suolahti Christmas remains
  unconfirmed separately.
- **Ikaalinen — programme page read 2026-12-08 22:22 UTC, verbatim:**
  Vesitropiikki 24.12 8:00–20:00, 25.12 8:00–21:00, 26.12 8:00–21:00 (in
  the "Jouluohjelma" tables). Also on the page: Christmas Eve buffet
  seatings, smoke sauna 14–18, Santa 15–15:30, Tapaninpäivä buffet 27.12
  16–19, holiday packages 2 vrk 24–26.12 / 3 vrk 24–27.12.
- **Somero — crawl caveat:** the 2026-12-08 22:33 UTC text crawl renders
  only the staff-contact sidebar; hours/exceptions reproduce the research
  notes. New contacts from the crawl: vapaa-aikapäällikkö Mira Teräväinen
  +358 447791265; uimavalvoja +358 447791278; uimaopettaja Heidi-Susanna
  Ylönen +358 401268277.
- **Katariina — crawl caveat + new facts** (crawl 2026-12-06; search index
  confirms the header block): prices single incl. gym adult €5.50,
  concession €2.80, under-8 with adult + war veterans free; kassa
  040 688 3802, valvoja 040 197 7722, kiinteistönhoitaja 0400 746 573;
  swim time 1.5 h incl. changing; outdoor pool 2026 season 1.6.–23.8.
- **Weekday corrections found while writing the adapters** (verified with
  `date -d`): 23.12.2026 is Wednesday (not Tuesday), 31.12.2026 is Thursday
  (not Wednesday) — Katariina/Karhula/Somero eve-close code and tests fixed
  accordingly; Ilomantsi 31.12 is a normal **Thursday** (7–14), not
  Wednesday; Kuhmo Christmas swim is **Sat 19.12** 5–11 (the page's "la" in
  the 14–20.12 block; 20.12 is a Sunday).
- **Savonlinna fetch failed** (browser.open, unresolvable URL error,
  2026-12-08) and was not retried per the tool guidance. PikkuSaimaa data
  stands as researched earlier in round 2.
