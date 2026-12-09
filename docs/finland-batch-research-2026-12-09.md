# Finland batch research — municipalities A–E, K–M (checkpoint), S–T, U–Ö

Research-only documentation. **No catalogue seed changed, no existing file
edited, no script changed in this PR.** All facts below were checked
2026-12-08 / 2026-12-09 against official municipal/operator pages first,
LIPAS (`api.lipas.fi`) second, operator booking systems third. Aggregator
sites (uinti.info, huts.fi, saunahaaste, pulahda.fi, VisitFinland, etc.) were
never used as evidence; where one is mentioned it is labelled
low-confidence/secondary. `unknown` means checked and not published online —
nothing was guessed. Every per-venue entry in the working notes carries its
source URL and checked date.

This is the second Finland checkpoint PR. PR #3
(`finland-data-quality-2026-12-09`, draft) holds Batch 1/2 (Lahti, Kuopio,
Pori, Tampere, Jyväskylä, Turku), the LIPAS triage, the draft municipal
adapters and the Lenovo deployment guide. This PR adds the per-municipality
batch research that was complete when it was opened.

## Counts

| Batch | Municipalities | In scope | Done | Status in this PR |
| --- | --- | --- | --- | --- |
| A–E | Akaa, Alajärvi, Alavieska, Alavus, Asikkala, Askola, Enontekiö, Eura, Eurajoki | 15 | 15 | Complete |
| K–M | Kaarina–Kuhmo (K) + L–M | 88 | 34 | Checkpoint — 54 not done, resume list below |
| S–T | Saarijärvi–Tuusula (Tampere 15 + Turku 9 skipped, Batch 1/2) | 34 | 34 | Complete |
| U–Ö | Ulvila–Äänekoski (Vantaa 7 skipped, live-adapter venues; no W/Ö in catalogue) | 24 | 24 | Complete |
| **Total in this PR** | | **161** | **107** | 73 in complete batches + 34 K–M checkpoint |

Not in this PR (still being researched when it was opened): F–J (49/69 done
at checkpoint) and N–R (47/54 done at checkpoint). They land in a follow-up
PR per city batch. Together with Batch 1/2 (25 venues) and the batches above,
that leaves K–M (54), F–J (20) and N–R (7) still to finish — 81 venues —
before all 366 Finland venues are covered.

## Batch A–E — complete, 15/15

Municipalities: Akaa (2), Alajärvi (2), Alavieska (1), Alavus (4),
Asikkala (1), Askola (1), Enontekiö (1), Eura (2), Eurajoki (1).
Verified with an official source: 15/15. No-online-source venues: 0.
3 public swim halls (Alajärvi, Alavus, Eura), 1 seasonal outdoor pool
(Askola), 1 adults-only booking-required spa (AISTI), 1 hire-only pool
(Lehtimäen Opisto — no public sessions), 9 public saunas / winter-swim
sites with no constructed pool.

Key findings:

- **Alajärven uimahalli:** 25 m / 5 lanes / 27 °C lap pool, diving tower
  3 m + 1 m board, therapy pool 31 °C, teaching pool 31 °C, wading pool
  31 °C, waterslide. Sauna confirmed (catalogue had null). Gym (Kuntosali
  Syke) in building, baby swimming groups, cafe Kahvio Aallotar.
  Christmas: closed 23–26.12, 1.1, 6.1. Contact added:
  uimahalli@alajarvi.fi, 040 643 3145.
- **Alavuden uimahalli (Kunto-Lutra):** 25 m / 4 lanes / 27 °C, therapy
  pool 32 °C, bubble pool, cold pool 12 °C, waterslide. Sauna (steam) and
  hot tub confirmed (were null). Fully documented accessibility (ramps,
  lift, pool lifts, accessible changing, assistant free). Cafe yes.
  Christmas: 23.12 closes 16:00, closed 24–26.12, 31.12 closes 16:00,
  closed 1.1 and 6.1.
- **Euran uimahalli:** 25 m / 6 lanes, **lap-pool temp corrected 27 → 26 °C**
  (operator page wins over LIPAS/catalogue). Multi-purpose pool 29 °C,
  teaching pool 29 °C, children's pool 29 °C, cold pool 6–8 °C, 34 m slide.
  Gym yes, cafe yes. Christmas: closed 24–26.12, 1.1, 6.1. Sunday hours
  not published anywhere — open question.
- **AISTI Sauna & Spa (Asikkala):** adults-only 18+, advance booking
  required, heated outdoor infinity pool 29 °C, 5 saunas, hot bubble pools.
  Fri 15–21, Sat 12–21. Christmas: closed 25.12, 1.1, 8.1, 15.1, 16.1;
  open 30.12 and 31.12 (exceptional days).
- **Lehtimäen Opisto:** booking-only / hire, **no public swim sessions**
  ("Yleisöuinteja ei toistaiseksi ole tarjolla"). Gym 6 €, sauna hire
  100–120 €. Do not show as a public hall.
- **Askola Monninkylän maauimala:** outdoor seasonal 25 m pool (LIPAS
  25.0 × 13.0 m, 2 pools), aqua gym Mon/Thu, private hire Sat/Sun.
  Lanes/temp/sauna still unknown; check again when the 2027 season page
  goes up.
- Catalogue `directory` links that were pulahda.fi (aggregator) replaced
  by the operator site for 5 sauna venues (Arajärvi, Toijala, Linnakallio,
  Hannukuru, Verkkoranta). Contacts added for 8 venues that had none.

Adapter candidates (A–E): Alajärvi city pool pages; Alavus Kunto-Lutra +
avantouinti pages (**best in batch — one city site, 4 venues**); Eura
Urheilutalo hours page + eura.fi rantasaunat page; Askola maauimala page
(seasonal rewrite — adapter must handle it).

Open questions (A–E): Christmas sessions at the small saunas are
unpublished (Arajärvi, Linnakallio, Harri, Vetola, Simpukka, Verkkoranta,
Eloranta — no winter hours at all); Eura Sunday hours; Eura hall email is
LIPAS-sourced only; Simpukka hours rest on a city notice dated 4.12.2025;
Lehtimäki pool dimensions unobtainable online; Alajärvi accessibility not
published; Verkkoranta has no phone/email.

## Batch K–M — checkpoint, 34/88

Done: Kaarina (1), Kajaani Kaukavesi (1), Kalajoki SaniFani (1), Kangasala
Kuohu (1), Kankaanpää (3), Kannonkoski Piispala (1), Kannus KitinVapari +
Eskola (2), Karkkila Uunisauna (1), Kauhajoki Virkku (1), Kauhava Härmän
kylpylä (1), Kemi (1), Kemijärvi Poukama (1), Keminmaa Pohjanranta (1),
Kemiönsaari Kasnäs (1), Kempele Zimmari (1), Keuruu (2), Kihniö (1),
Kinnula Heikinhalli (1), Kirkkonummi hall (1), Kitee VesPeli (1), Kittilä
Levi Spa (1), Kiuruvesi (1), Kokemäki (2), Kokkola VesiVeijari (1), Kolari
Saaga (1), Konnevesi (1), Kotka Katariina + Karhula (2), Kouvola (4),
Kristiinankaupunki (1), Kuhmo (1). Verified with an official source: 31.
Partially verified / thin: 2 (Pitkäjärven sauna — secondary only; Levi Spa
— hours verified, pool dimensions unknown). No-online-source: 1 (Eskolan
maauimala, Kannus — listed on city page only).

Key findings:

- **Closures:** Kemijärvi Poukama closed ~Epiphany 2026–Dec 2026
  (renovation); Keuruu hall 18.6.2026–Aug 2027; Kouvola Urheilupuisto
  closed, reopening ~May 2027. Warnings: Kemi hall closes 30.4.2027
  (demolition, new hall same site — verify on kemi.fi); Kotka Katariina
  closes Sept 2027 (demolition).
- **Kokkola VesiVeijari:** 9 indoor pools + summer outdoor 25 m; full
  Christmas hours published.
- **Kuhmo:** 25 m / 5 lanes / 27 °C, small pool 31 °C (city page; VisitKuhmo
  says 30 °C — conflict flagged, city wins). Hours published in short
  weekly windows; no Christmas-week dates yet.
- **Kiuruvesi:** 25 m / 27 °C, children's 31 °C, therapy 31 °C, cold 10 °C.
  Saturday hours conflict: current notice Sat 10–15 vs older timetable Sat
  closed — flagged.
- **Konnevesi therapy pool:** booking-only, 6 × 3.5 m, €25/h, groups max 7.
- **Kouvola (4 halls):** Inkeroinen, Kuusankoski, Urheilupuisto (closed),
  Valkeala — full Christmas exceptions published; pool dimensions/temps
  still unknown.
- **SaniFani (Kalajoki):** demolition / lease ends 28.2.2027 — unconfirmed,
  secondary only.

Adapter candidates (K–M): Kouvola (4 halls, one city site + shared
exceptions page `kouvola.fi/liikuntatilojen-kayttoaikarajoitukset/`);
Kotka (2 halls, one city section). Kempele Zimmari has a dedicated
pool-reservation page (single venue).

### Resume list — K–M not done (54 venues)

- **K:** Otanmäen maauimala (Kajaani, seasonal), Tapioland (Kalajoki,
  seasonal), Panoraamasauna (Kolari), Café Laiturin sauna (Kotka),
  Kuortaneen Uintikeskus (Kuortane), Kurikka (5: Jalasjärvi, Molskis,
  Niemenkylä, Närvijoki, Sarvijoki — catalogue URLs 404'd, use LIPAS +
  municipal guide), Kuusamo (4: BASE Eat & Heat, Tropiikki, uimahalli,
  Rukatonttu), Kärkölän uimahalli (Kärkölä).
- **L–M (all):** Laihia, Laitila, Lappeenranta (5), Lapua, Laukaa Peurunka,
  Lempäälä Louhi, Leppävirta Vesileppis, Lieksa (2), Liperi Liprakka,
  Lohja (3), Loimaa Vesihovi, Loppi Iso sauna, Loviisa Esplanadi (verify
  only — in finland-coverage.md), Luumäki allasosasto, Masku Pikisaaren
  sauna, Merikarvia Rysä, Miehikkälä Rateva, Mikkeli (2), Muhos, Muonio
  Arctic Sauna World (verify only — in finland-coverage.md), Mustasaari
  (2), Muurame, Mynämäki, Mänttä-Vilppula Mäntän uimahalli.

## Batch S–T — complete, 34/34

Municipalities S–T (23), Tampere 15 + Turku 9 skipped (Batch 1/2).
Verified with an official source: 33/34. No-online-source: 1 (Kuusjoen
sauna, Salo — checked-and-absent, do not revisit without a new lead).
Christmas/New Year exceptions found (full or partial): 17; missing/partial:
12; N/A (seasonal/outdoor/rental-only): 5. 9 venues have no built pool
(lake/river/pond swim or sauna only).

Key findings:

- **Salo hall:** Mon/Tue/Thu/Fri 6–21, Wed 12–20, Sat–Sun 11–18. Pools
  25 m 27 °C ×2, 13.5 m 30 °C, 9 m 30 °C; diving pool + diving tower;
  gym yes. Christmas: closed 24–26.12, 1.1, 6.1; 31.12 6–14.
  **Flag: legionella found in shower water, notice 2.12.2026 — verify
  before publication.**
- **Seinäjoki hall:** 25 m 27 °C, 12 m 28 °C, 12 m 32 °C, 12 m 27 °C,
  10 m 32 °C; big + small electric + steam saunas; waterslide; gym yes.
  Full Christmas exceptions published (closed 24–26.12, 1.1, 6.1).
- **Tornio hall:** 25 m 27 °C **6 lanes** (tornio.fi), 19 m 29 °C,
  11 m 26 °C, 10 m 30 °C, 5 m 28 °C; cold pool, hot tub, waterslide;
  water aerobics Tue, water running Thu.
- **Tuusula hall:** 25 m 27 °C, 15 m 27 °C, 11 m 30 °C, 10 m 28 °C,
  8 m 30 °C; operator temps: lap 27°, therapy 32°, wading 32°, teaching
  30°, cold 7°. Gym yes, cafe yes. Christmas: closed 24–25.12, 1.1;
  23.12 11–18, 26.12 11–18, 31.12 6–18, 6.1 11–18. Reopened after
  renovation 1.6.2026.
- **Suonenjoki hall:** 25 m 29 °C **5 lanes** (suonenjoki.fi), 10 m 29 °C;
  sauna yes, cafe yes. Reopened 18.8.2026 after legionella delayed summer
  maintenance (resolved).
- **Kunnonpaikka (Siilinjärvi):** 25 m / 4 lanes / 27 °C lap pool, leisure
  pool 30 °C, therapy 30 °C, wading ~33 °C, hot tub ~33 °C, walking pool
  30 °C, cold ~8 °C. 5 saunas incl. steam. Gym daily 5–24. Christmas
  23–26.12 published; 31.12/1.1/6.1 not listed.
- **Tanhuvaara (Savonlinna):** 25 m 28 °C, 9 m 30 °C, 4 m 32 °C; sauna,
  gym, Hydrohex virtual water aerobics. Christmas: 24.12 10–16,
  25–26.12 12–20.
- **PikkuSaimaa (Savonlinna):** 25 m 27 °C, 10 m 30 °C, 5 m 30 °C; cafe
  Kaisla; men's hot sauna Mon–Fri 15–20. Waterslide out of use (stair
  repair, 6.10.2026). Christmas: closed 23–25.12, 1.1; 31.12 13.30–18.
- **Somero Loiske (opened 12.8.2024):** 25 m 27 °C, 9.8 m 30 °C, 9 m 29 °C;
  therapy pool, virtual water aerobics. Christmas: closed 24–26.12, 1.1,
  6.1; 23.12 and 31.12 close 16:00.
- **Kiannon Kuohut (Suomussalmi):** 25 m 27 °C, 11 m 32 °C, 7 m 32 °C;
  gym, restaurant. **Flag: spa closed early Oct 2026 after pseudomonas
  aeruginosa in pool water; reopened 10.10.2026 after cleaning — verify no
  recurrence.**
- **Huovinrinne (Säkylä):** **temporarily closed since Dec 2025**
  (Kuntotalo renovation); reopening duration conflict — ~6 months
  (municipality) vs ~18 months (secondary). Reopening unconfirmed.
- **Lylyn Pisara (Toholampi):** **status conflict — resolve before
  publishing.** Operator page shows open Mon–Fri 9–20.30, Sat 12–18;
  secondary sources report closed for renovation from 3.4.2026, with
  operator-Facebook-derived posts saying reopened mid-Sep 2026. Most
  likely closed Apr–Sep 2026, reopened mid-Sep — re-check the operator
  page directly.
- **Taivalkoski:** municipal hall permanently closed under city operation;
  property was for sale. Current operation is Tiera Resort's 17 m pool +
  sauna, Mon/Wed/Fri 17–19 only, day visitors welcome. **Old municipal
  English hours are stale — do not use.**
- **Sipoo Solbacka:** group rental ONLY with own leader/supervisor — not a
  public pay-per-visit pool. 20 × 4.8 m, 28 °C. Slot hours are
  low-confidence secondary only; solbacka.fi not yet opened.
- **Savitaipale hall:** 20 m / 4 lanes (LIPAS 612085), season
  31.8.2026–13.6.2027; single ticket via online shop. Christmas: closed
  24–25.12, 1.1, 6.1; 26.12 open 12–16.

Adapter candidates (S–T, 12): Salo (salo.fi/uimahalli), Savonlinna
(savonlinna.fi/uimahalli — PikkuSaimaa only), Seinäjoki
(seinajoki.fi/uimahalli-urheilutalo), Siuntio (siuntio.fi/uimahalli),
Suonenjoki (suonenjoki.fi Lintharju), Sysmä (sysma.fi/uimahalli), Tornio
(tornio.fi/uimahalli), Tuusula (tuusula.fi/uimahalli), Somero
(somero.fi/uimahalli Loiske), Savitaipale (savitaipale.fi/uimahalli),
Sastamala (sastamala.fi rantasaunat — the only multi-venue page, Kiikoisten
+ Vammalan saunas), Sotkamo/Vuokatti (vuokattiareena.fi — operator site).
One adapter per city site, not per pool. **HTML selectors not yet verified.**

Open questions (S–T): Christmas exceptions missing/partial for Saarijärvi,
Salla, Kruunupuisto, Ametisti, Fontanella (Dec/Jan summary linked, not yet
read), Teuva (header present, dates not captured), Sysmä, Taivalkoski,
Tornio, Lylyn Pisara, Katismaa (New Year "updated later"), Kommatin,
Sipoonjoen, Varvojärvi, Kiannon Kuohut, Tanhuvaara, Kunnonpaikka,
PikkuSaimaa, Siuntio, Savitaipale, Katinkulta (inferred from 20.12–9.1
window only). Hours conflicts: Salla FI vs EN; Kruunupuisto FI vs EN;
Kommatin Sun 14–21 vs 16–21; Teuva Wed gym vs pool table. Lanes unknown
for most venues (known only: Siuntio 2nd pool 3; Suonenjoki 25 m 5; Tornio
25 m 6; Savitaipale 20 m 4; Kunnonpaikka 25 m 4). Contacts not extracted:
Vuokatti Areena, Suonenjoki, Huovinrinne, Taivalkoski/Tiera, Kunnonpaikka,
Ametisti, Kiikoisten (Vinkki number).

## Batch U–Ö — complete, 24/24

Municipalities U, V, Y, Ä, Ö. Verified with an official source: 24/24.
No-online-source venues: 0. Closed for renovation (do not show as open):
2 — Viitasaari Simmari (reopen autumn 2027), Ylitornio Kuntotalo
(reopen Aug 2027 planned, pool date TBA). Christmas exceptions verified:
13; unknown: 7; N/A (closed/seasonal): 4.

Key findings:

- **Vaasan uimahalli:** 50 m / 8 lanes, 25 m / 5 lanes, teaching 8.5 m,
  baby pool; temps 27/29/29/30–32 °C. Diving: 3/5/7.5 m platforms +
  1/3 m boards. Christmas: 23.12 close 18, closed 24–26.12, 31.12 close
  18, closed 1.1 and 6.1.
- **Tropiclandia (Vaasa):** **discrepancy — catalogue 50 m lap pool vs
  operator "25 m swimming lane" in main pool.** 2 children's pools,
  3 hot tubs, cold pool, outdoor (summer). Christmas 24–25.12 11–15.
- **VesiVelho (Äänekoski):** 25 m / 6 lanes / 27.5 °C, warm pool 30 °C,
  baby 32 °C, cold 7 °C. **Temps differ from catalogue (27/30/30) —
  operator wins.** Desk-hours conflict on the official page (header vs
  hours table vs news version) — flagged.
- **Suolahden uimahalli (Äänekoski):** post-renovation (12.8.2026)
  25 m 27.5 °C, children's 9 m 30 °C, hot tub 32 °C — **catalogue
  pools/temps are pre-renovation; operator supersedes.** Christmas
  closures listed only on VesiVelho's page — confirm they apply to
  Suolahti.
- **Loiske Ähtäri:** 25 m / 3 lanes / 27 °C, therapy 4.4 m 32 °C, hot tub
  32 °C, children's 7 m 32 °C, cold 8 °C. No gym in hall (confirmed
  absent). Postcode conflict: catalogue 63920 vs English PDF 63700;
  Fri-morning sauna conflict (FI vs EN page).
- **Valkeakosken uimahalli:** 25 m / 6 lanes / 26–27 °C, teaching 10 m
  ~30 °C, wading 5.5 m ~30 °C. Hours conflict (main timetable vs seasonal
  summary on same official page).
- **Ylivieskan uimahalli:** 25 m / 5 lanes, therapy, teaching, children's,
  wading, cold pools; temps 28 °C (LIPAS). Unusually complete Christmas
  tables on the official page.
- **Wintterin uimahalli (Uusikaupunki):** 25 m lap, diving, teaching,
  wading, multi, cold 4–8 °C. Diving: 1/3 m boards + 5 m platform.
  Baby swim Sat 9–12. Christmas: closed 23–25.12, 31.12, 1.1; 26.12 12–17.30.
- **Utsjoki:** 16.7 m pool; closed 21.12.2026–3.1.2027 and 6.1.2027.
- **Vihdin uimahalli:** 25 m / 4 lanes, 10 m children's; temps 28 °C
  (LIPAS). Christmas: 23.12 10–15, closed 24–27.12, 31.12 6–8 & 10–15,
  closed 1.1, 6.1 10–17.
- **Ylöjärven urheilutalo:** 25 m ×2, 10 m, 9 m; temps 27/27/29/29 °C
  (LIPAS). Christmas: 23.12 6–16, closed 24–26.12, 31.12 6–16, closed
  1.1, 6.1 10–17.

Adapter candidates (U–Ö, 8): Äänekoski (aanekoski.fi — **covers 2 venues**:
VesiVelho + Suolahti, the only multi-venue adapter in the batch),
Uusikaupunki (uusikaupunki.fi/uimahalli + weekly calendar), Ylöjärvi
(ylojarvi.fi/urheilutalo-uimahalli), Ylivieska (ylivieska.fi uimahalli
page), Valkeakoski (city page + Tilamisu calendar), Vaasa
(vaasa.fi/liikunta/uimahalli), Varkaus (varkaus.fi Ilopisara section),
Vihti (vihti.fi/uimahalli).

Open questions (U–Ö): lanes unknown for Ulvila, Rokua, Tropiclandia,
Wintteri, Varkaus, Veteli, Simmari, Ylöjärvi, Suolahti; temps not
operator-confirmed for Rokua, Norrvalla, Ylivieska, Ylöjärvi, Veteli,
Utsjoki (LIPAS figures retained, not presented as operator-confirmed);
sauna unconfirmed for Veteli, Norrvalla, Ylöjärvi, Ylitornio; Norrvalla
pool-specific phone/email not on municipal page (Folkhälsan 06 383 1012
is a secondary listing — verify); Palojärvi operator site huhmari.fi not
opened; Rokua Christmas exceptions (catalogue 7 Dec) not re-confirmed on
rokua.com — recheck.

## Consolidated adapter candidates — 27 city sites

A–E (4): Alajärvi, Alavus, Eura, Askola. K–M (2 + 1 single): Kouvola,
Kotka, Kempele Zimmari (single-venue reservation page). S–T (12): Salo,
Savonlinna, Seinäjoki, Siuntio, Suonenjoki, Sysmä, Tornio, Tuusula,
Somero, Savitaipale, Sastamala, Vuokatti Areena. U–Ö (8): Äänekoski,
Uusikaupunki, Ylöjärvi, Ylivieska, Valkeakoski, Vaasa, Varkaus, Vihti.

All are candidates only: one adapter per city site, not per pool, and
**HTML selectors must be verified against live HTML on the Lenovo
publisher with Playwright before any adapter is wired** into
`scripts/prepare-nordic-catalogue.mjs` (see PR #3's Lenovo guide).
No adapter in this PR is wired, and no existing adapter guard was touched.

## Health / closure flags — verify before publication

- Salo hall: legionella in shower water, notice 2.12.2026.
- Kiannon Kuohut: pseudomonas closure early Oct 2026, reopened
  10.10.2026 — verify no recurrence.
- Suonenjoki: legionella resolved, reopened 18.8.2026.
- Huovinrinne (Säkylä): closed since Dec 2025, reopening duration
  conflict (6 vs ~18 months).
- Lylyn Pisara (Toholampi): open/closed status conflict, re-check
  operator page directly.
- Taivalkoski: municipal operation permanently closed; Tiera Resort only.
- Kemijärvi Poukama, Keuruu hall, Kouvola Urheilupuisto: closed for
  renovation (reopenings Dec 2026 / Aug 2027 / ~May 2027).
- Kemi hall closes 30.4.2027 (demolition); Kotka Katariina closes
  Sept 2027 (demolition); Kalajoki SaniFani demolition/lease end
  28.2.2027 unconfirmed.
- Viitasaari Simmari closed until autumn 2027; Ylitornio Kuntotalo closed
  until Aug 2027 (pool date TBA).
- Varvojärvi (Salo): possible swimmer's itch report 29.9.2026.

## What this PR does NOT do

- **No catalogue seed changed** (`public/pilots/fi/catalog.v1.json`
  untouched). Pool facts, contacts and amenities in this document are
  research notes for the reviewed-seed path; applying them to the seed
  needs the schema decisions from PR #3 (validator lines for `lanes` and
  `reservationOnly`, `swimLength` vs `length` drift, accessibility detail
  storage, source-precedence rule) and a route for editing the 1.6 MB seed.
- **No scripts changed.** The draft adapters in PR #3 are unchanged; the
  27 adapter candidates above are not implemented or wired here.
- **No HTML selectors verified.** Every adapter candidate needs Lenovo
  Playwright validation against live HTML before wiring.
- **No live-publisher state verified.** Timers, last successful run per
  market and `publication.json` can only be checked on the Lenovo machine
  (see `docs/lenovo-finland-deployment.md` in PR #3).
- **Not covered here:** F–J (20 venues left) and N–R (7 venues left) were
  still in progress when this PR was opened; K–M has 54 venues left (resume
  list above). Per-venue working notes for the batches in this PR are kept
  in the workspace and can be added under `docs/` in a follow-up if wanted.

## Method note

Sources in priority order: 1) municipal/operator official page,
2) LIPAS / national registry, 3) operator booking system. Aggregators are
leads only, labelled low-confidence/secondary when mentioned. Catalogue
URLs that were dead, changed or incomplete were replaced with the current
official page and the change noted per venue. Facts carry source URL +
checked date in the working notes; this document summarises them.
