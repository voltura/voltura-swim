# Finland — gap-fill round 3 (2026-12-08)

Research + adapter code only. **NO GitHub writes, NO wiring, NO merges.**
Round-2 doc: `round2/finland.md`. Round-2 adapters:
`../../adapters-2026-12-09/round2/finland/`. This round's adapters:
`../../adapters-2026-12-09/round3/finland/` (10 parsers, strict fail-closed).

All facts below checked 2026-12-08 (evening CET; page crawls ~22:22–22:42 UTC
unless stated otherwise). Catalogue ids verified against
`public/pilots/fi/catalog.v1.json` at HEAD (commit `41bc0b69`) 2026-12-08
22:43 UTC via the GitHub connector (read-only).

## Resolved this round

### 1. Karhula cold pool — RESOLVED (+7 °C wins)
- `fi-karhulan-uimahalli`.
- kotka.fi Karhula page (crawled 2026-12-08 06:17 UTC): cold pool **+7 °C**,
  main pool 25 m, 1.4–3.8 m, 26.5 °C, children's pool max depth 0.9 m, +27 °C.
  kotka.fi +7 °C wins; Suomi.fi +5 °C is stale.
- Page exceptions 2026: 6.12 closed, 24–26.12 closed, eve rule → close 18:00.
  1.1.2027 not in this 2026 list (Suomi.fi feed's "1.1 closed" stands).
- **6.1 still unconfirmed.**
- New: accessible changing/washing rooms out of use Wed/Fri 6–7 for cleaning.
- Round-1 "cold pool closed (technical fault)" confirmed ABSENT — stale/wrong.
- Week still only from Suomi.fi (kotka.fi page shows only the club timetable
  7.9.–11.12.2026).
- No adapter change (round-2 parser stands; temp is a seed fact, not hours).

### 2. Raahe (Vesipekka) 5.1 — RESOLVED (venue page wins)
- `fi-kuntokeidas-vesipekka` (verified in catalogue at HEAD).
- Venue page `https://liikkuvaraahe.fi/kuntokeidas-vesipekka/kuntokeidas-vesipekka`
  (crawled 2026-12-08 22:23 UTC), "Poikkeusaukioloajat kaudella 2026":
  **5.1 loppiaisaatto 7:45–16:00**. Venue page wins over the central page's
  7:45–18:00. (Round 2 recorded the venue URL as the `liikkuvaraahe.jict.fi`
  mirror; Lenovo must confirm which host serves the live page.)
- Same page confirms 23.12 7:45–16, 24–26.12 closed, 31.12 7:45–16, 1.1 closed,
  6.1 closed, 5.12 10–16, 6.12 closed.
- Week: Mon 6:15–21, Tue 7:45–21, Wed 6:15–21, Thu 7:45–20, Fri 7:45–20,
  Sat 10–18, Sun 10–16; ticket −60, pool −30.
- New prices: adult €7.50 (€6.50 concession), children 4–15 €5.70, family €22,
  under-4 free; 10× adult €63 (€50), children €45.
- Contacts: Uimahallintie 8, 92100 Raahe; service point/cafe 08 221 474,
  info.vesipekka@raahe.fi; pool hall 08 221 473, liikunta.vesipekka@raahe.fi.
- Note: the page's exception list has errors outside the window (5.5 Ascension
  eve wrong; 13.5 is Ascension 2027) — do not encode anything beyond 6.1.
- Adapter: `parseRaahePool` (round 3).

### 3. Haikko 24.12 — RESOLVED (programme wins)
- NOT in the Finland catalogue — no adapter.
- haikko.fi Christmas programme page: "Kylpylän joulusaunat ja altaiden
  aukioloajat: 23.12 15–21, **24.12 9–23**, 25.12 9–23, 26.12 9–23", candle
  swim 18–23 on 24/25.12. Programme's 9–23 wins over the spa page's 12–23
  (round-1 capture). Christmas-specific current source; spa page to be
  re-checked on Lenovo.

### 4. Teuva Wednesday — RESOLVED (pool 13–20; table is the gym)
- `fi-teuvan-uimahalli` (verified in catalogue at HEAD).
- Live teuva.fi page (crawled 2026-12-08 22:41 UTC). Pool text: Wed 13–15
  seniors/adults + 15–20 public = **13–20**. The table showing Wed 13–17:30
  is the **gym** table (under "Kuntosalin aukioloajat"); gym public hours end
  17:30 Wed because the gym is reserved for groups Wed 17:30–19:30.
  Pool Wed = 13–20; conflict resolved.
- Page also confirms pool −30, stay 2 h; prices adult €6.50, concession €3.50,
  under-6 free, 10× €60/€30, 20× €115/€55, 5 mo €137.50/€87.50, annual
  €275/€175, swim+gym combo €10, Sat family ticket €10, Fri 15–18 Teuva
  children/families free; contacts Jukka Tuisku 050 491 5480,
  Raisa Keskimäki 040 658 2726, Markus Yli-Viitala 040 125 7544,
  Rivakantie 8, 64700 Teuva.
- Minor internal inconsistency on the same page: wash/changing close 15 min
  before close (customer notice) vs 10 min (rules section) — flag it.
- Round-2 image transcription stands (closed 21.12–4.1, Tue 5.1 closes 18,
  Wed 6.1 closed, normal resumes Thu 7.1).
- Adapter: `parseTeuvaPool` (round 3). Public swim week encoded as
  Tue–Fri 15–20 (the 13–15 session is seniors/adults-only, not general
  public), Sat 11–17, Mon/Sun closed.

### 5. VesiVelho + Suolahti Christmas — FULLY RESOLVED
- `fi-aanekosken-uimahalli-vesivelho`, `fi-suolahden-uimahalli` (both verified
  in catalogue at HEAD).
- Source: aanekoski.fi ajankohtaista page, 2.12.2026,
  `https://www.aanekoski.fi/kulttuuri-ja-liikunta/liikunta/ajankohtaista`,
  "Uimahallien aukiolo joulun ja uuden vuoden aikaan" (verbatim, re-verified
  2026-12-08 22:43 UTC via search):
  - Wed 23.12–Fri 25.12 closed; Sat 26.12 12–18; Sun 27.12 VesiVelho 12–18,
    Suolahti closed; Mon 28.12 14–21; Tue 29.12 VesiVelho 6–10 + 14–21,
    Suolahti 14–20; Wed 30.12 VesiVelho 14–21, Suolahti 6–9 + 14–21;
    Thu 31.12–Fri 1.1 closed; Sat 2.1 12–18; Sun 3.1 VesiVelho 12–18,
    Suolahti closed; Mon 4.1 14–21; Tue 5.1 VesiVelho 6–10 + 14–21,
    Suolahti 14–20; Wed 6.1 closed.
  - Times are hall hours; swim −30 applies. Kassa hours for the special days
    not published → entry unconfirmed for dated records.
- This supersedes the round-2 VesiVelho exceptions line (consistent, now with
  dated detail 26.12–5.1) and confirms Suolahti Christmas as shared
  (round 2's open assumption resolved). 26.12 12–18 confirms round 2's
  "normal Saturday" reading.
- Note: Suolahti 30.12 evening slot ends 21:00, one hour later than its normal
  Wed 14–20 — a real extension, captured in the dated record.
- Also: Suolahti guided aquafit Tue 13:15–13:45, Thu 14:30–15 (odd weeks) +
  Thu 18–18:30.
- Adapters: `parseVesiVelhoR3Pool`, `parseSuolahtiR3Pool` (round 3, supersede
  round 2; venue-page week + news-page dated records).

### 6. Kunnonpaikka 1.1/6.1 — RESOLVED by derivation; 31.12 still unknown
- `fi-kylpylahotelli-kunnonpaikka` (verified in catalogue at HEAD).
- Source: `https://kunnonpaikka.com/info/aukioloajat/` (checked 2026-12-08).
  Christmas 23–26.12 spa Wed 23.12 7–20:30, Thu 24.12 8–17:30,
  Fri 25.12 8–19:30, Sat 26.12 8–19:30; restaurant 23–26.12 7:30–22;
  gyms daily 5–24. Normal spa week Mon–Thu 7–20:30, Fri 7–21:30,
  Sat 8–20:30, Sun 8–19:30.
- Stated rule (English page): "On public holidays, the spa follows Sunday
  opening hours" → **1.1 and 6.1 = Sunday hours 8–19:30** (derivation from a
  stated rule, must be flagged as such).
- 31.12 (Thu) has no specific exception listed → normal Thu 7–20:30 implied
  but not stated; remains unconfirmed.
- Address Jokiharjuntie 3, 70910 Vuorela; +358 10 208 7276.
- Adapter: `parseKunnonpaikkaPool` (round 3). No pool-early-close rule found
  on the page; spa hours encoded as printed, flagged for Lenovo.

### 7. Rautalampi Christmas — RESOLVED; length conflict REOPENED; temp still unknown
- `fi-rautalammin-uimahalli` (verified in catalogue at HEAD; catalogue address
  Koulutie 14, 77700 Rautalampi — batch notes said Koulutie 16, flag).
- Source: `https://www.rautalampi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/`
  (crawled 2026-12-08 22:42 UTC): "Uimahalli on joulutauolla
  23.12.2026-3.1.2027, jolloin uimahalli on kiinni" — **closed
  23.12.2026–3.1.2027**. So 23/24/25/26/31.12, 1.1 closed.
- 6.1: **unconfirmed, NOT normal Tuesday.** The break-ends-3.1 derivation
  (6.1 = normal Tue) conflicts with the batch-recorded rule "public holidays
  closed" for this hall. Both readings exist; fail-closed = unconfirmed.
  (This corrects the round-3 plan note that called 6.1 a normal Tuesday.)
- Week: Mon 17–20:30 public, Tue 16–17:30 pensioners + 17:30–20 water
  running/fitness swim, Wed 17–20:30 public, Thu 16–18:25 citizens' college
  water gym, Fri 17–20:30 public; pool −30, exit by close. Season
  1.9.2026–16.4.2027.
- **Length conflict reopened:** current municipal page says "Uima-altaan
  pituus on kahdeksan metriä, ja altaassa on neljä uimarataa" (length 8 m,
  4 lanes), shallow 0.8 m, deep 1.8 m — vs LIPAS 16.6 m (round 1 had resolved
  this as a width error). Do not publish either as settled; flag for
  Lenovo/seed decision. (A 4-lane pool 16.6 m long × 8 m wide is the
  physically sensible reading, but the operator page now says length 8 m
  explicitly.)
- Prices: adult €4, 10× €32; children under 18/disabled €3, 10× €21;
  pensioners/unemployed/students €3; sauna only €2/visit; under-6 free with
  paying adult; Kaikukortti max 30×/year; private rental 1.5 h incl. sauna
  €57/€47/€77/€67.
- Contacts: Koulutie 14, Rautalampi (catalogue); ticket desk 040 178 7017;
  leisure secretary Inna Kääriäinen 040 576 5952,
  inna.kaariainen@rautalampi.fi; LIPAS 508202. Catalogue contact email
  minna.laitinen@rautalampi.fi is LIPAS-sourced and stale vs the current page.
  Avanto is NOT part of pool service.
- Temp still unknown (not on municipal page).
- Adapter: `parseRautalampiPool` (round 3). Public swim week: Mon/Wed/Fri
  17–20, Tue 17:30–19:30 (fitness swim only; pensioners 16–17:30 session NOT
  encoded), Thu closed (aquafit only, no public swim), Sat/Sun closed.

### 8. Savonlinna page fetch — retry SUCCEEDED
- `fi-uimahalli-pikkusaimaa` (verified in catalogue at HEAD).
- Source: `https://savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/`
  (crawled 2026-12-08 22:22 UTC). Verbatim week (uintiaika): Mon 6–19:45,
  Tue 13:30–19:45, Wed 6–19:45, Thu 13:30–19:45, Fri 6–19:45, Sat–Sun 11–17.
  Ticket sales end 30 min before swim end; swim time 2 h.
- Exceptions: Wed 23.12–25.12 Christmas break closed; Thu 31.12 13:30–18;
  Fri 1.1.2027 closed. 26.12 and 6.1 NOT listed → normal hours (Sat 26.12
  11–17 swim; Tue 6.1 13:30–19:45 swim) — now verified from the live page;
  the round-2 adapter's unconfirmed emission stands per contract.
- Pools: 25×12.5 m, 6 lanes, 27 °C; children's 5×10 m, 27 °C; hot tub 30 °C;
  3 m + 5 m diving; ~37 m slide; virtual aquafit in shallow end; saunas
  incl. inva sauna (book ahead); gym age 14+; cafe Kaisla; men's hot sauna
  Mon–Fri 15–20, Sat–Sun 13–17; children's pool heated Tue/Wed/Fri 17–19:45,
  Sat/Sun 11–17.
- Contacts: Uimahallinkatu 2, 57100 Savonlinna; kassa 044 417 4226,
  valvomo 044 417 4227, Minna Tarnanen 044 417 4225.
- Round-2 PikkuSaimaa parser confirmed against raw page text. No adapter
  change.

### 9. Kuhmo Christmas week 21–27.12 — RESOLVED; 28.12–6.1 still unknown
- `fi-kuhmon-uimahalli` (verified in catalogue at HEAD).
- Source: `https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/`
  (crawled 2026-12-08 22:40 UTC). Week blocks now run to 27.12:
  7–13.12 Mon closed, Tue–Fri 13:30–20, Sat 10–16, Sun closed;
  14–20.12 Mon 13:30–20 (elf swim 16:30–19:30), Tue–Thu 13–20, Fri closed
  (staff training), Sat 19.12 5–11 Christmas swim;
  **21–27.12 Mon 13–20, Tue 13–20, Wed 7–13, Thu closed (Christmas Eve),
  Fri closed (Christmas Day), Sat closed (Boxing Day), Sun closed.**
- Pools: big 25 m, 5 lanes, max depth 1.9 m, +27 °C; small 10×5 m, max depth
  0.8 m, **+31 °C** (new conflict: Suomi.fi says +30 °C; kuhmo.fi wins).
  Outer door locks 30 min before close, kassa closes same time; pool exit
  −30, showers −15; visit time 2 h incl. changing/shower; own laudeliina
  needed (disposable €0.50 at kassa).
- Contacts: Kuntokatu 1, 88900 Kuhmo; kassa +358 44 725 5417;
  uimahalli@kuhmo.fi; Tiina Pulkkinen 044 725 5424, Jussi Heikkinen
  044 725 5415.
- Suomi.fi feed (updated 20.11.2026) generic week conflicts with kuhmo.fi
  week blocks; kuhmo.fi week-by-week wins. Kuhmo-talo feed holiday list
  (24–26.12, 1.1, 6.1 closed) is the culture house, NOT the pool — do not apply.
- Adapter: `parseKuhmoPool` (round 3) — dated-only, valid 2026-12-21 →
  2026-12-27 (the 21–27.12 block is exactly Mon–Sun). 28.12–6.1 not published
  as of 8.12; Lenovo must re-check the page for later blocks.

### 10. Kinnula Christmas — PARTLY RESOLVED
- `fi-uimahalli-heikinhalli` (verified in catalogue at HEAD).
- Source: `https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/aukioloajat.html`
  (crawled 2026-12-08 22:41 UTC). Now lists "JOULUN JA VUODENVAIHTEEN
  AUKIOLOAJAT": Mon 21.12 14–20, Tue 22.12 14–20, Sat 26.12 10–18,
  Mon 28.12 14–20, Tue 29.12 14–20, Wed 30.12 14–20. List as crawled ends at
  30.12 — 31.12/1.1/6.1 not shown; Lenovo must re-check raw HTML for further
  dates.
- Not listed and unconfirmed: 23.12, 24.12, 25.12, 27.12, 31.12, 1.1, 2–5.1,
  6.1 (do NOT infer closures; list may be non-exhaustive).
- Normal week re-confirmed: Tue 18–20 (citizens' college 14–17:30),
  Wed–Fri 15:30–20, even weeks (44, 46, 48, 50) Sat 10–18, Mon/Sun closed.
- News "Uimahalli suljettu tiistaina" published 8.12.2026 = one-day closure
  Tue 8.12.2026, past, not encoded.
- Adapter: `parseKinnulaPool` (round 3). Even-week Saturday cannot be
  represented in a 7-day week — Sat is forced closed in the week, with the
  dated 26.12 record re-opening that one Saturday; even Saturdays 12.12, 9.1,
  23.1 are wrongly closed in this edition (flagged in README).

### 11. Virkku week confirmed + NEW closure; Christmas still unknown
- `fi-virkistysuimala-virkku` (verified in catalogue at HEAD).
- Source: virkku.fi live page (crawled 2026-12-08 22:40 UTC;
  site `http://www.virkku.fi/`). Week 28.9.2026–30.4.2027: Mon/Tue/Thu 13–20,
  Wed 7–9 + 13–20, Fri 7–9 + 13–18, Sat 12–18, Sun closed; pool −30,
  showers −15; ticket sales end −60. Service point/cafe: Mon 13–20,
  Tue/Thu 9–20, Wed 7–9 + 13–20, Fri 7–18, Sat 12–18, Sun closed.
- **NEW: all Virkku facilities closed Thu 17.12–Fri 18.12 for water-pipe
  renovation** ("käyttövesiputkiston saneeraustyön vuoksi").
- No Christmas hours published.
- Wikipedia: big pool 5×25 m, therapy/teaching pool, wading pool, cold + hot
  tub, slide. Baby/family swim groups paused indefinitely (instructor
  shortage); guided water-gym groups need min 5 participants; groups don't
  meet during school holidays.
- Adapter: `parseVirkkuPool` (round 3) — week + 17–18.12 closure.

### 12. Rauma — FULLY RESEARCHED (round-3 lead)
- `fi-rauman-uimahalli` (verified in catalogue at HEAD; separate outdoor venue
  `fi-rauman-maauimala-makis` exists — do not conflate).
- Source: `https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/`
  (crawled 2026-12-08 22:41 UTC).
- Week: Mon 6–21, Tue 6–21, Wed 10–21, Thu 6–21, Fri 8–21, Sat 10–18,
  Sun 10–18. Kassa −60, swim −30.
- Exceptions: Wed 23.12 10–16, Thu 24.12 closed, Fri 25.12 closed,
  Sat 26.12 closed, Thu 31.12 8–16, Fri 1.1 closed, Wed 6.1 10–18,
  Fri 8.1 8–14 (plus 2027 dates outside window: 26.3, 29.3, 30.4, 1.5 closed,
  6.5, 24–27.6 closed).
- Events: elf swim 19.12 10–17:30, candle swims 21.12 + 22.12 6–20:30, water
  obstacle course 27.12.2026–8.1.2027, water discos 8.1 (family 16–17:30,
  youth grades 4–6 18–19:30).
- Pools: lane pool 25 m × 20 m, 8 lanes, 1.35–1.95 m, 27 °C, movable lift;
  diving pool 12×12 m, 3.85 m, 27 °C, 1 m springboard, 3 + 5 m platforms;
  multi-purpose pool 16.8×8.12 m, 1.2–1.4 m, 29 °C, 2 massage points,
  Hydrohex, lift; youth pool 10×10.1 m, 1–1.2 m, 30 °C; children's pool
  10×8.2 m, 0.6–0.9 m, 30 °C, lift; wading pool 0.15–0.30 m, 30 °C; hot tub
  32 °C; cold pool 7 °C; slide ~50 m; gym 16+, 120 m²; cafe Oskar (ticket
  sales there); 2 saunas + 1 steam each side + 2 bookable saunas; accessible
  changing rooms; assistant free with EU assistant card A-mark.
- Prices (from 2.1.2026): adult €8.30, children 7–16 €4.50, student €4.50,
  pensioner/disabled/unemployed/conscript €6.20; single incl. gym (except
  children); 10× adult €67.50, children €38, concession €47; 20× €125/€71/
  €88.50; wristband €10.50. Stay 3.5 h total (2 h swim + 1.5 h gym).
- Classes: city light water gym Mon 12:45–13:15, Wed 11:30–12, Fri 13:30–14
  (pause 21.12.2026–10.1.2027); Wesiwoikka morning gym Tue/Thu 6:15; baby swim
  + swim schools linked, no details on page — do not claim.
- Contacts: Aittakarinkatu 10, 26100 Rauma, entrance A1; kassa 050 578 1547,
  rauma.kampuskahvila@fi.issworld.com; pool phone 044 793 3565;
  Joni Penttilä (pool manager) 044 793 3156, joni.penttila@rauma.fi;
  Auli Kouru 044 793 3265, auli.kouru@rauma.fi.
- Adapter: `parseRaumaPool` (round 3).

## Still unknown after round-3 digging

- **Temps:** Konnevesi therapy pool (searched 3 rounds; booking via municipal
  Asio service, 6×3.5 m, €25/h; Kela pool-therapy provider list does not
  include Konnevesi — needs a phone call); Rautalampi pool temp (not on
  municipal page); Sysmä pool temps (only new fact: Sysmä got a €50,000 state
  grant for pool renovation — therapy pool renewed, washrooms renovated, hall
  turns 30 in December — sysma.fi news, 24.11.2026,
  `https://sysma.fi/2026/11/24/sysman-kunnalle-50-000-euron-valtionavustus-uimahallin-peruskorjauksesta/`.
  Water-quality reports found are beach water only (Asko beach, 2024) — no
  indoor pool temperature. Needs a phone call.)
- **Christmas:** Kitee 23.12/31.12/6.1 (kitee.fi page, crawled 2026-12-08
  22:39 UTC, confirms week Mon–Thu 14:30–20, morning swim Tue/Thu 6:15–8,
  Sat 11–17, Sun closed, Fri public session closed rest of 2026, ticket
  sales end 19:00 weekdays, pool −30 — but no Christmas list; note the page
  is a "Uusi testi alasivu" test subpage); Piispala all dates
  (piispala.fi/ajankohtaista, crawled 2026-12-08 22:41 UTC: avantouinti Wed
  9.12 18–20, vesijumppa Thu 10.12 18:15–18:45, Tue morning swim ends 15.12,
  Jouluateria 9.12 and 16.12, Kymppijahti 11.8–31.12.2026 — no Christmas pool
  hours; Aug 2025 newsletter hours Tue/Thu 16:30–20, Sat 13–18 are superseded
  by round-1/2 data); Virkku all Christmas dates; Kuhmo 28.12–6.1; Kinnula
  23/24/25/31.12, 1.1, 6.1; Ikaalinen 23.12/31.12/1.1/6.1 (Finnish New Year
  page, crawled 2026-12-08 22:41 UTC: "Lisätietoa vuoden 2026 uudenvuoden
  bileistä tulossa myöhemmin!" — no hours; English page mentions 31 Dec 2025,
  stale; Vesitropiikki 500 m³, 58 m slide, 2 hot tubs, 2 children's pools,
  outdoor pool; Saunamaailma Utu 3 saunas); Kunnonpaikka 31.12; Uusikaupunki
  6.1 (Finnish contact page, crawled 2026-12-08 22:33 UTC, lists closed
  23–25.12, 31.12, 1.1 and special 26.12 12–17:30 — 6.1 not in list; do NOT
  conflate with the library section on the same search page saying
  "6.1. closed", which is the library); Katariina 1.1/6.1 (kotka.fi page,
  crawled 2026-12-06 03:54 UTC: 2026 exceptions 6.12 closed, 24–25.12 closed,
  26.12 11–18, eve rule → 18:00; hall closes Sep 2027 for demolition;
  "Aukioloajat" header block still does not render in the crawl — same caveat
  as round 2); Karhula 6.1; Luumäki all dates (no Christmas hours found
  anywhere; shifts "YLEISET VUOROT 2026" stand).
- **SaniFani demolition:** still blog-only, no official confirmation after
  further searches 2026-12-08. New context only: Arco reference plan for
  Hiekkasärkät says "The new swimming hall and spa will replace the existing
  spa, which requires renovation" — a planning document, not a demolition
  decision; Visit Arctic Coast notes a new sauna world and indoor arctic water
  park are coming. Santa's Hotels maintenance page: spa closure 11.1–19.2.2027,
  full closure 18.1–1.2.2027 — operator publishing hours through Feb 2027.
  Do NOT publish demolition as fact. Round-1 Christmas hours stand.
- **Tiera Resort operator watch:** tieraresort.fi/uimahalli (crawled
  2026-12-08 22:42 UTC) — still operating as Tiera Resort, Mon/Wed/Fri 17–19,
  no exceptions listed, 17 m pool, sauna included, no advance booking
  normally. Prices re-confirmed (adult €9/€39 monthly, child €6/€29, under-4
  free, concession €8/€34, family €25). Address Taivalvaarantie 2,
  93400 Taivalkoski; +358 50 555 9327, info@tieraresort.fi. No new info on
  the 1.12.2026 council termination/renegotiation — still a watch item, do
  not change venue status.

## New conflicts noted

- Kuhmo small pool temp: kuhmo.fi +31 °C vs Suomi.fi +30 °C (kuhmo.fi wins).
- Kuhmo week: kuhmo.fi week-by-week blocks vs Suomi.fi generic week
  (kuhmo.fi wins).
- Teuva wash/changing close: 15 min (customer notice) vs 10 min (rules
  section) on the same page.
- Rautalampi pool length: municipal page 8 m vs LIPAS 16.6 m (unsettled).
- Rautalampi 6.1: break-ends-3.1 derivation (normal Tue) vs "public holidays
  closed" rule — unconfirmed, do not publish either.
- Rautalampi address: catalogue Koulutie 14 vs batch notes Koulutie 16.
- Raahe 5.1: venue page 7:45–16:00 vs central page 7:45–18:00 (venue wins).

## Adapter plan (round 3)

Parsers in `../../adapters-2026-12-09/round3/finland/scripts/finnish-pool-hours-r3.mjs`,
registry `finnish-pool-hours-r3-registry.mjs`, tests
`tests/finnish-pool-hours-r3.test.mjs`. Edition window 2026-12-08 → 2027-01-31
(Kuhmo entry valid 2026-12-21 → 2026-12-27 only).

| Parser | Venue id | Covers |
|---|---|---|
| parseRaumaPool | fi-rauman-uimahalli | Week + 23.12/24–26.12/31.12/1.1/6.1/8.1 |
| parseKuhmoPool | fi-kuhmon-uimahalli | Dated week 21–27.12 only |
| parseVirkkuPool | fi-virkistysuimala-virkku | Week + 17–18.12 closure |
| parseKinnulaPool | fi-uimahalli-heikinhalli | Week (Sat forced closed) + 21/22/26/28/29/30.12 |
| parseTeuvaPool | fi-teuvan-uimahalli | Week (public 15–20) + 21.12–4.1 closure, 5.1, 6.1 |
| parseRaahePool | fi-kuntokeidas-vesipekka | Week + 23.12/24–26.12/31.12/1.1/5.1/6.1 |
| parseRautalampiPool | fi-rautalammin-uimahalli | Week (public sessions) + 23.12–3.1 closure |
| parseKunnonpaikkaPool | fi-kylpylahotelli-kunnonpaikka | Week + 23–26.12 + 1.1/6.1 Sunday-hours derivation |
| parseVesiVelhoR3Pool | fi-aanekosken-uimahalli-vesivelho | r2 week + news-page dated 23.12–6.1 |
| parseSuolahtiR3Pool | fi-suolahden-uimahalli | r2 week + news-page dated 23.12–6.1 |

NO parser for: Kitee/Piispala/Luumäki/Ikaalinen (nothing new to encode),
Katariina/Karhula (1.1/6.1 still unknown; round 2 stands), Sysmä/Konnevesi
(temps unknown), SaniFani (no change), Haikko (no catalogue id), Tiera
(watch only). Savonlinna: round-2 parser confirmed, no change.

## Round-3 status

- Resolved: Karhula cold pool, Raahe 5.1, Haikko 24.12, Teuva Wednesday,
  VesiVelho + Suolahti Christmas, Kunnonpaikka 1.1/6.1, Rautalampi Christmas,
  Savonlinna fetch, Kuhmo 21–27.12, Kinnula Christmas (partial), Virkku week
  + 17–18.12 closure, Rauma (full).
- Still truly unknown: Konnevesi/Rautalampi/Sysmä temps (phone calls needed);
  Christmas for Kitee, Piispala, Virkku, Kuhmo 28.12–6.1, Kinnula gaps,
  Ikaalinen, Kunnonpaikka 31.12, Uusikaupunki 6.1, Katariina 1.1/6.1,
  Karhula 6.1, Luumäki; SaniFani demolition (no official source);
  Tiera operator outcome.
