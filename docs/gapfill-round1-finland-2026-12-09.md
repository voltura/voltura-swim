# Finland gap-fill — research notes (checked 2026-12-08/09)

Research-only. Repo voltura/voltura-swim, PR #3. No repo writes.
Method: official municipal/operator pages first, LIPAS (api.lipas.fi) second,
operator booking pages third. Aggregators only as leads, never as fact.
`unknown` = checked, not published online (never guessed).
Prior batches (batch-A-E, F-J, K-M, K-M-completion, N-R, S-T, U-O) were read
first; only fields marked unknown / open question / conflict there are filled
below. Facts already verified in those batches are NOT repeated.

---

## 1. Kotka — Kotkan uimala Katariina — pool dimensions/temps, sauna, cafe, Christmas FILLED

Prior gap (batch K-M): dimensions/temps not on pages seen.
- **Pools (official kotka.fi page, checked 2026-12-08/09):** indoor 25 m pool,
  depth 1.4–4.8 m, **27 °C**; therapy pool (kuntoutusallas) **27 °C**; children's
  pool **29 °C**; small children's pool depth 30 cm, **29 °C**. Outdoor
  maauimala: **50 m** pool; children's outdoor pool depth 50 cm; diving
  10 m / 7.5 m / 5 m platforms + 1 m springboard; large sunbathing area.
  Source: https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/
- **LIPAS cross-check (finland-map.fi, LIPAS data):** 5 pools —
  50×18 m, 25×12 m, 12×8 m, 10×4 m, 10×10 m; water area 1,451 m²; warmest
  pool 28 °C. Source: https://finland-map.fi/kylpyla.html?id=kotkan-uimala-katariina-kotka
- **Sauna:** yes — confirmed on the city's shared halls page
  ("saunojen lämmitys päättyy 20 min ennen uimahallin sulkeutumista").
  Source: https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/
- **Cafe:** yes — cafe services by swim club Aquila.
  Source: https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/muut-uimahallipalvelut/
- **Gym:** yes — included in swim ticket, incl. pneumatic-equipment gym
  (paineilmalaitekuntosali). Same source.
- **Classes:** yes — water gym (vesijumppa) Mon/Tue/Thu + virtual aquafit
  device at therapy pool; swim school (Aquila). Source: official Katariina page.
- **Christmas (official page):** 6.12 closed; **24–25.12 closed; 26.12 open
  11–18**; rule: on the eve before a holiday closure, venues close at 18:00.
  **31.12 / 1.1 / 6.1 NOT in the 2026 exceptions list on this page** — still
  open (31.12 closes 18:00 only by the eve-rule inference, not date-stated).
- **Closure warning (already known):** hall closes as planned Sep 2027 for
  demolition; exact schedule TBC.

## 2. Kotka — Karhulan uimahalli — pool dimensions/temps, sauna, cafe FILLED

Prior gap (batch K-M): dimensions/temps not on pages seen (secondary: 25 m pool,
warm children's pool, cold pool).
- **Pools (Suomi.fi city service directory, city-authored, updated by Kotka):**
  25 m pool, depth 1.4–3.8 m, **26.5 °C**; children's pool max depth 0.9 m,
  **27 °C**; cold pool depth 1.4 m, **5 °C**; water-running belts loanable.
  Source: https://www.suomi.fi/palvelut/palvelupiste/karhulan-uimahalli-kotkan-kaupunki/7e06efb5-bd57-492e-820a-f35450a5912f
- **LIPAS cross-check (uimahalliportaali.fi, LIPAS data):** main pool 25×12.5 m,
  depth 1.2–3.8 m, **27 °C**; teaching pool 13×6 m, 0.8 m, **28 °C**; cold pool
  3×2.7 m, 1.4 m. **CONFLICT: main-pool temp 26.5 °C (Suomi.fi/city) vs
  27 °C (LIPAS)** — city figure preferred, flag for seed.
  Source: https://www.uimahalliportaali.fi/SwimmingHalls/Details/37
- **Sauna:** yes — same city shared-halls rule as Katariina (sauna heating ends
  20 min before close). Source: https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/
- **Cafe:** yes — Kahvila Lime at Karhulantie 46 (Google listing, secondary;
  huts.fi also lists it; not yet confirmed on kotka.fi itself — treat as
  secondary-confirmed).
- **Gym:** yes — included in swim ticket (city halls page).
- **Cold pool:** currently CLOSED (technical fault) — official Karhula page,
  checked 2026-12-08/09. Source: https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/karhulan-uimahalli/
- **Christmas (official page):** 6.12 closed; **24–26.12 closed**. 31.12 / 1.1
  still not in the list seen — open.

## 3. Kouvola — Inkeroisten / Kuusankosken / Valkealatalon uimahalli — pool dims/temps, sauna, gym, cafe FILLED

Prior gap (batch K-M): temps/dimensions not on city pages seen.

### Inkeroisten uimahalli (Opistontie 6, 46900 Inkeroinen)
- **Pools (uimahalliportaali.fi, LIPAS data):** main pool **25×8 m, 28 °C**,
  depth 1.2–2.0 m; children's pool (further pools cut off in fetch — 4 pools
  total per LIPAS: 25×8 m, 10×4.5 m + hot tub + cold pool).
  Sources: https://uimahalliportaali.fi/SwimmingHalls/Details/24 ;
  https://finland-map.fi/kylpyla.html?id=inkeroisten-uimahalli-kouvola
- **Sauna:** yes — confirmed by the official Kouvola price list: "sauna-poletti"
  €4 (45 min use of changing/sauna/washing facilities at city halls).
  Source: https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/inkeroisten-uimahalli/
- **Hot tub:** yes; **cold pool:** yes; neck-massage showers; counter-current.
  Source: https://www.suomi.fi/palvelut/palvelupiste/inkeroisten-uimahalli-kouvolan-kaupunki/b7c79708-d328-4ce6-93c8-8157cb3ba236
- **Gym:** yes (finland-map LIPAS summary lists gym; hall description confirms
  kuntosali). **Accessibility:** accessible hall (Suomi.fi). **Cafe:** no
  (uimahalliportaali: Cafeteria No).
- **Contact (new):** inkeroisten.uimahalli@kouvola.fi, 020 615 6605.
- **Lanes:** 4 lanes per secondary uinti.info only — LIPAS records lanes 0
  (not recorded). Treat lanes as unconfirmed.

### Kuusankosken uimahalli (Uimahallintie 8, 45700 Kuusankoski)
- **Pools (uimahalliportaali.fi, LIPAS data):** main pool **25×12.5 m, 28 °C**,
  depth 1.2–3.8 m; children's pool 10×8 m (temps for small pools cut off in
  fetch). LIPAS sizes (finland-map): 25×12.5 m, 10×8 m, 10×8 m, 2×2.5 m;
  water area 478 m²; warmest pool 33 °C.
  Sources: https://www.uimahalliportaali.fi/SwimmingHalls/Details/61 ;
  https://finland-map.fi/kylpyla.html?id=kuusankosken-uimahalli-kouvola
- **Lanes:** 5 (official VisitKouvola, city tourism).
  Source: https://www.visitkouvola.fi/en/service/kuusankoski-swimming-hall/
- **Diving:** yes — 1 m and 3 m platforms; neck-massage showers; pool lift
  (invahissi). Same VisitKouvola source.
- **Sauna:** yes — two separately bookable saunas (tilaussauna), book at cashier.
  Same source. **Cafe:** yes (uimahalliportaali: Cafeteria Yes).
- **Contact (new):** kuusankosken.uimahalli@kouvola.fi, 020 615 4121.
  Source: https://www.suomi.fi/palvelut/palvelupiste/kuusankosken-uimahalli-kouvolan-kaupunki/b788a318-848d-45a3-a5ee-9063c4aea232

### Valkealatalon uimahalli (Toikkalantie 5, 45370 Valkeala)
- **Pools (official kouvola.fi page, checked 2026-12-08/09):** big pool **25 m,
  5 lanes**, depth 1.2–1.8 m, neck-massage shower + bubble area; small pool
  depth 0.4–0.9 m. **Temps (LIPAS/uimahalliportaali):** main 25×10 m **29 °C**;
  children's 9×6.5 m **29 °C**.
  Sources: https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/valkealatalon-uimahalli/ ;
  https://uimahalliportaali.fi/SwimmingHalls/Details/158
  Note: places2swim lists 27 °C (old, 2016 review) — superseded by LIPAS 29 °C.
- **Sauna:** yes — shared steam sauna (höyrysauna) for men and women.
  Source: official kouvola.fi page (above) + Wikipedia Valkealatalo.
- **Gym:** yes — open during hall hours. **Classes:** virtual aquafit screen
  (60+ programmes, free use). **Accessibility:** accessible hall. Same official page.
- **Contact (new):** valkealatalon.uimahalli@kouvola.fi, 020 615 3877.

## 4. Kristiinankaupunki — Kristiinankaupungin uimahalli — pool dims/temps, sauna, cafe FILLED

Prior gap (batch K-M): dimensions/temps not on pages seen (catalogue: 3 pools;
uimahalliportaali: total water area 341 m²).
- **Pools (official kristinestad.fi + Suomi.fi city directory):** **four 25 m
  fitness lanes**; teaching pool; hot tub; children's pool; therapy pool;
  25 m waterslide (mostly outdoors). Water temp **27–32 °C**.
  Sources: https://www.kristinestad.fi/vapaa-aika/liikunta-ja-urheilu/uimahalli/ ;
  https://www.suomi.fi/palvelut/palvelupiste/kristiinankaupungin-uimahalli-kristiinankaupungin-kaupunki/f341e01e-052f-4206-ab7f-6a6f8741d345
- **LIPAS detail (uimahalliportaali.fi):** main 25×10 m **27 °C**, depth 1.2–1.8 m;
  teaching 10×2.5 m **30 °C**, 0.2–0.9 m; paddling 3.2×2 m **30 °C**, 0.2 m;
  multi-purpose 7×6 m **30 °C**, 1.1–1.4 m; hot tub 2.7×2.7 m **34 °C**.
  Source: https://www.uimahalliportaali.fi/SwimmingHalls/Details/51
- **Sauna:** yes — ordinary sauna + steam sauna in shower rooms; bookable
  accessible sauna session. **Cafe:** yes — cafe in entrance hall.
  Same official sources.
- **Lanes:** 4 (25 m lanes, official city text).

## 5. Kitee — Kiteen uimahalli VesPeli — pool dims/temps FILLED

Prior gap (batch K-M): dimensions/temps not on pages seen (catalogue: 2 pools).
- **Pools (official kitee.fi, checked 2026-12-08/09):** 25 m fitness pool,
  **4 lanes**, **~28 °C**, depth 1.25–2.0 m; children's pool **~32 °C**,
  0.80 m; hot tub **~32 °C**; cold pool **~7 °C**; 42 m waterslide + small
  slide into children's pool; water-massage points at shallow end of main pool;
  virtual water-training app free to use.
  Source: https://www.kitee.fi/uimahalli
- **LIPAS detail:** 25×8 m 28 °C; 10.5×5 m 32 °C; 2×2 m 32 °C; 1×1 m **6 °C**
  (operator says cold ~7 °C — minor conflict, note both).
  Source: https://www.uimahalliportaali.fi/SwimmingHalls/Details/17
- **Gym:** yes; **cafe:** yes (official kitee.fi VesPeli page).
- **Sauna:** yes — **1 mixed sauna (sekasauna), electric stove** (secondary
  saunahaaste.fi; huts.fi: "Samassa talossa ovat sauna, kahvio ja VesPelin
  kuntosali"). LIPAS portal also records a Finnish sauna (gender flags
  unset). Operator pages do not describe it — sauna existence confirmed via
  secondary sources only. Swimwear rule: swimsuit on after sauna/shower.
  Sources: https://saunahaaste.fi/saunat/kiteen-uimahalli-vespeli ;
  https://www.huts.fi/suomi/pohjois-karjala/kitee/uimahallit/kiteen-uimahalli-vespeli
- **Friday public session CLOSED rest of 2026** (staff shortage, from 23.10,
  except 30.10 held normally); Sat 31.10 closed (holiday). Normal hours:
  Mon–Thu 14:30–20, morning swim Tue/Thu 6:15–8, Sat 11–17, Sun closed.
  Water running Mon/Wed/Fri 12–13:15. Gym code access daily 5–21.
  Source: https://www.kitee.fi/vespelin-aukioloajat ;
  https://www.kitee.fi/-/vespelin-perjantain-yleisovuoro-suljettu-loppuvuoden-ajan
- **Prices (official price list, from 1.8.2026):** adult €6, discount
  (student/unemployed/conscript) €3, child 3–16 €4, 120 min. Free: local
  upper-secondary pupils (grades 7–9), under-3s, war veterans + spouses,
  personal assistants. Source: https://www.kitee.fi/hinnastot
- **Baby swimming:** Sat 8–10 (24.10–21.11.2026 and 16.1–13.2.2027).
  Source: https://www.kitee.fi/documents/1486274/35861179/Uimahallin+k%C3%A4ytt%C3%B6vuorot+2026-2027.pdf/ecaa529e-9ebd-5c65-b864-4a5c48be4184
- **Christmas hours:** still not published — open. (The kitee.fi result
  "kaupungintalon aukiolo joulunaikaan 2025" is last year's city-hall notice,
  not VesPeli.) Address: Kiteentie 9–11, 82500 Kitee.

## 6. Kannonkoski — Piispalan uimahalli (PiiSpa) — pool lengths/temps, sauna, diving FILLED

Prior gap (batch K-M): operator page gives no lengths/temps; LIPAS/city: 25 m main pool.
- **Pools (official piispala.fi, checked 2026-12-08/09):** 4-lane 25 m fitness
  pool, depth 1.2–4.0 m; diving pool 4 m deep, **3 m tower + springboard**;
  multi-purpose pool 7×12 m, depth 0.95–1.2 m, counter-current, bubble bench,
  2 hydro-massage showers; teaching pool 5×8 m, 0.8 m.
  Source: https://piispala.fi/liikuntatilat/
- **Temps (LIPAS, finland-map.fi):** main 25×10 m **29 °C**; multi-purpose
  12×7 m **29 °C**; teaching 8×5 m **30 °C**; diving 7×6 m **29 °C**.
  Source: https://finland-map.fi/uimahalli.html?kaupunki=kannonkoski
- **Sauna:** yes — women's and men's saunas (official page). **Gym:** yes —
  PiiSpa gym upstairs. **Cafe:** yes — reception/cafe. **Classes:** guided
  water gym Thu 18:15–18:45 (municipal notice). **Diving:** yes, 3 m tower +
  springboard (operator); 1/3/5 m boards per secondary huts.fi only — 5 m
  unconfirmed, do not use.
- **Christmas hours:** still not published — open.
- **New (piispala.fi, checked 2026-12-08/09):** Tue morning swim 11:30–13
  runs until 15.12; winter swimming **Wed 18–20** (ice hole, saunas at
  Takkatupa 1, separate men's/women's, no mixed saunas); gym with access
  card daily 6–23 (single visits at reception hours); reception
  Mon closed, Tue 9–20, Wed 10–17, Thu 9–20, Fri 9–17, Sat 9:30–16,
  Sun 10–14. "Kymppijahti" swim campaign 11.8–31.12.2026; Christmas dinner
  bookings open. Public pool hours: Tue 11:30–13 + 16:30–20, Thu 16:30–20,
  Sat 10–16. Source: https://piispala.fi/piispala-info/ ;
  https://piispala.fi/ajankohtaista/
- **Contact (new):** +358 (0)207 694 300, piispala@piispala.fi, Kurssitie 40,
  43300 Kannonkoski. (Address conflict: EN info page says 43440 Kannonkoski
  — FI page's 43300 used.)

## 7. Kannus — KitinVaparin uimahalli — other pools/temps, sauna, accessibility FILLED

Prior gap (batch K-M): 25 m fitness pool, 4 lanes confirmed; other pools/temps
not on pages seen; sauna listed only in secondary summaries.
- **Pools (official kannus.fi, updated 7.10.2026, checked 2026-12-08/09):**
  fitness pool 25 m, 4 lanes, depth 1.2–2.1 m, **26–28 °C**, pool lift;
  multi-purpose pool depth 1.2–1.4 m, **30–32 °C**, 3 massage points,
  2 neck-massage points, aquafit screen, pool lift, stairs with rails;
  hot tub 0.8 m, **30–32 °C**; teaching pool 0.6–0.8 m, **30–32 °C**;
  cold pool 1.1 m, **~5 °C**; children's pool 0.2 m, **30–32 °C**, slide +
  dolphin fountain; slide 40 m (LIPAS: 42 m — conflict, note both).
  Source: https://kannus.fi/vapaa-aika/liikunta/kitinvapari/uimahalli/
- **LIPAS detail:** main 25×8 m 27 °C; teaching 7.9×4.9 m 31 °C; paddling
  5.3×3.9 m 30 °C; multi 11×8 m 30 °C; hot tub 2×3 m 30 °C; cold 2×2 m
  **7 °C** (operator ~5 °C — conflict, note both).
  Source: https://www.uimahalliportaali.fi/SwimmingHalls/Details/36
- **Sauna:** yes — men's and women's saunas (electric) + **accessible sauna**
  (Visit Kannus accessibility list) + bookable sauna cabinet.
  Sources: https://visitkannus.fi/aktiviteetti/uinti/ ;
  https://kannus.fi/vapaa-aika/liikunta/kitinvapari/hinnasto-1-1-2025/
- **Accessibility:** step-free entry, accessible WCs, loan shower wheelchair
  from cashier, pool lifts in fitness + multi-purpose pools, pool wheelchairs.
  Same sources. **Gym:** yes. **Cafe:** yes (kahvio, swimsuit/towel rental).

## 8. Kauhajoki — Virkistysuimala Virkku — temps, sauna, accessibility FILLED; Christmas still open

Prior gap (batch K-M): temps unknown from pages seen; sauna unknown; Christmas
not published.
- **Pools + temps (official kauhajoki.fi, checked 2026-12-08/09):** big pool
  **5-lane 25 m**, depth 1.2–3.8 m, **27 °C**; wading pool with children's
  slide 0.2 m; teaching pool 0.5–0.85 m; therapy pool with massage points
  1.2–1.35 m; cold pool 1.2 m; hot tub. Temps: big pool **27 °C**;
  wading/teaching/therapy/hot tub **32 °C**; cold pool **5 °C**.
  Springboard at deep end of big pool. Hydrohex virtual aquafit at therapy
  pool + big-pool edge.
  Source: https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/
- **LIPAS detail:** main 25×10.5 m **28 °C** (operator 27 °C — conflict);
  therapy 8.75×7.75 m 32 °C; teaching 8.75×8 m 32 °C; paddling 8.75×3.25 m
  32 °C; hot tub 2.1×2.1 m 32 °C; cold 2.15×2.15 m **9 °C** (operator 5 °C
  — conflict). Source: https://www.uimahalliportaali.fi/SwimmingHalls/Details/1
- **Sauna:** yes — men's and women's saunas by changing rooms; no swimwear in
  sauna (official rules page).
  Source: https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/virkun-jarjestyssaannot/
- **Accessibility:** step-free access, own changing rooms for mobility-impaired,
  pool lift (invanostin) in therapy pool. **Gym:** yes. **Cafe:** yes
  (service point + cafe). Same official sources.
- **Winter-season hours (official kauhajoki.fi, 28.9.2026–30.4.2027, checked
  2026-12-08/09):** Mon/Tue/Thu 13–20, Wed 7–9 + 13–20, Fri 7–9 + 13–18,
  Sat 12–18, Sun closed. Pools close 30 min before close; ticket sales end
  1 h before; stay 2 h. Cafe/service point: Mon 13–20, Tue/Thu 9–20,
  Wed 7–9 + 13–20, Fri 7–18, Sat 12–18, Sun closed.
  Source: https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/
- **Gym:** card access Mon–Sun 6–22; age limit 15 (13–14 with an adult).
  **Prices:** adult €5; 16–17 y/o, student, pensioner, conscript, unemployed
  €3; under 16 free. Source: https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/hinnasto/
- **On site:** also golf simulator, tennis hall, bowling hall, wrestling/judo
  hall. Address: Urheilutie 3, 61800 Kauhajoki.
- **Christmas hours:** still not published on pages seen — open. (Gym hours
  on the page only run to 13.12.2026 — the page updates seasonally, so a
  re-check close to Christmas is needed.)

## 9. Kemi — Kemin uimahalli — Christmas hours FILLED

Prior gap (batch K-M): only 6.12 closed published; Christmas/New Year hours not published.
- **Christmas (official city notice, kemi.fi, dated 7.12.2026, checked 2026-12-08/09):**
  **23.12 7–15** (cash desk + gym close 14:00); **24–27.12 closed**;
  **31.12 7–15** (cash desk + gym close 14:00); **1.1 closed; 6.1 closed**.
  Otherwise normal hours.
  Source: https://www.kemi.fi/tiedotteet/kaupungin-toimipisteiden-aukiolot-joulun-aikaan-2026-ja-vuoden-vaihteessa/
- **Correction to a secondary claim:** uinti.info said "hall closes 31.12.2026" —
  WRONG. City notice 18.11.2026: series/season cards end 30.4.2027 when the hall
  closes; hall open until end of April 2027, then demolished. Do not use 31.12.2026
  as a closure date. Source: https://kemiuutiset.fi/kaupunkipalvelut/uimahallit/
  (citing the city notice).

## 10. Kuhmo — Kuhmon uimahalli — Christmas-week hours: still open, with dated leads

Prior gap (batch K-M): no dates beyond 20.12 published (weekly windows).
- **Official page (kuhmo.fi, checked 2026-12-08/09) still publishes only to
  20.12:** 14–20.12 Mon 13:30–20 (elf swim 16:30–19:30), Tue–Thu 13–20,
  Fri closed (staff training), Sat 20.12 05:00–11:00 (atmospheric Christmas swim).
  **No 21.12–6.1 hours published yet.** Re-check required close to Christmas —
  the hall publishes in short weekly windows.
  Source: https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/
- **Lead only (do NOT publish as 2026 fact):** VisitKuhmo's 2024 Christmas list
  had Sat 21.12 05–11 Christmas swim, Mon 23.12 7–13, 24–26.12 closed,
  Fri 27.12 10–20, Sat 28.12 10–16, Mon 30.12 10–20, 31.12–1.1 closed,
  Thu 2.1 10–20, Fri 3.1 10–20, Sat 4.1 10–16. That is last year's pattern.
  Source: https://visitkuhmo.fi/joulunpyhien-vapaa-aikapalveluita/ (dated 20.12.2024)
- **Saturday conflict resolved:** batch K-M noted an older group timetable
  showing Sat closed vs the current notice Sat 10–15. The current
  Ajankohtaista notice (Sat 10–15) wins; the group timetable is stale.

## 11. Helsinki — Sotainvalidien sauna — hours/prices/booking FILLED (seasonal, May–Sep only)

Prior gap (batch F-J): NO online source for hours/prices; soke.fi/kesasaunat lists
summer programme only. Flagged: needs operator-site check or phone call.
- **Operator page (soke.fi, Sotainvalidien kesämajayhdistys ry, checked 2026-12-08/09):**
  wood-fired seaside sauna, built 1952, Länsiulapanniemi, Lauttasaari.
  **Public shifts summer 2026 only — last Sunday of the month, May–Sep:**
  31.5, 28.6, 26.7, 30.8, **27.9 (last of the season)**.
  Private shift 14–16 **€290**; women 16–18 **€17**; men 18–20 **€17**;
  max 12 people per shift; **advance booking + payment required** via
  varaaheti.fi. Sea access from terrace via pier or sandy beach; shower with
  sea view. Source: https://www.soke.fi/kesasaunat
  Booking: https://www.varaaheti.fi/sotainvalidiensauna/saunavuorot
- **Seasonal — the 2026 season is OVER (last public shift 27.9.2026).**
  Next season not published. Do NOT list as year-round. Members-only
  Thu/Sat shifts (Thu women 16–18, men 18–20; Sat men 12–15, women 15–18)
  are for cottage members only — not public.
  Source: https://www.soke.fi/tietoa-mokkilaisille/sauna

## 12. Salo — Kuusjoen sauna — identity RESOLVED: = Nummijärven uimaranta sauna

Prior gap (batch S-T): NO online source found; possibly Nummijärvi sauna or
Vähäjärvi rentable sauna, identity unconfirmed.
- **Resolved (official salo.fi, updated 23.10.2026, checked 2026-12-08/09):**
  "Kuusjoen sauna" is the sauna at **Nummijärven uimaranta, Järvitie 91,
  Kuusjoki (Kanunki)**. Winter swimming run by Nummijärven avantouimarit.
  **Winter season from 9.10.2026: Fri 16–21:30; adult €7, under-16 €3.50.**
  Contact: Martti Hietanen, 040 547 2373, martti.hietanen@pp.inet.fi.
  Source: https://salo.fi/vapaa-aika-ja-matkailu/liikunta/ulkoliikuntapaikat/uimarannat/talviuinti/
- **Summer hours (VisitSalo, official destination site):** 2.6–11.8.2026
  Tue/Fri 17–21, Wed/Thu 13–18, Sat–Sun 16–21; 12–31.8 Tue/Fri 17–21,
  Sat–Sun 16–21. Kiosk (open per sauna hours), changing rooms, WC, pier.
  No lifeguard. Contact liikunta@salo.fi, 044 778 4774.
  Source: https://kohteet.visitsalo.fi/nummijarven-uimaranta/
- **Dedup flag for the catalogue:** if the catalogue also lists
  "Nummijärven uimaranta" as a separate venue, it is the SAME place as
  "Kuusjoen sauna" — one venue, not two. Vähäjärvi is a different nearby lake;
  the sauna is at Nummijärvi.

## 13. Luumäki — allasosasto — FILLED: venue EXISTS, no catalogue id yet

Prior gap (batch K-M-completion): not found; no public pool on luumaki.fi, no
LIPAS match in searches. Do NOT invent an id.
- **Found — official luumaki.fi page (checked 2026-12-08/09):**
  **Allasosasto, Palvelukeskus Mäntykoti, Patteritie 7, Taavetti.**
  Operator: Sotiemme Luumäen Veteraanit ry. Therapy pool.
  **Public shifts 2026: Mon–Thu 14–19, Fri 10–17, Sat 8:30–13, Sun 10–14.**
  Source: https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto
- **Pool (municipal "Muut liikuntapaikat" page):** **15×5 m, depth 1.2–1.6 m,
  28.5 °C**; hot tub + neck-massage points + counter-current device; saunas.
  Source: https://luumaki.fi/fi/kulttuuri-ja-vapaa-aika/liikunta-ja-ulkoilu/liikuntapaikat/muut-liikuntapaikat
  (Temp conflict: secondary huts.fi says ~27 °C citing the municipality —
  the municipal page's 28.5 °C preferred.)
- **Prices (official page):** adult €7; pensioner/unemployed €6;
  7–15 y/o + students €4; under school age free with a parent;
  sauna-only €5. 10× cards: €65 / €55 / €35, sauna-only €45.
  School groups €70. Private sauna sessions: 1 sauna €100 / 2 saunas €130
  (1 h 30 min), extra 30 min €20.
- **Classes:** no guided water-gym groups currently; virtual aquafit screen
  for self-guided sessions. Rules: under-13 / non-swimmers only with an
  adult swimmer; no jumping from the pool edge.
- **Contact (secondary, huts.fi citing the municipality):** 040 583 3719.
- **Seed flag:** the venue is real and fully documented but has NO catalogue
  id and NO LIPAS match found — it needs a NEW seed entry, not a fill.
  Do not attach these facts to any other venue's id.

## 14. Kokemäki — Pitkäjärven sauna — operator-page CONFIRMED

Prior gap (batch K-M): hours/prices from secondary sources only (huts.fi /
saunahaaste.fi): public Wed 16–20, Fri 18–22, Sat 08–12, Sun 16–20; adult €7, child €4.
- **Confirmed (operator pitkajarvi.fi/rantasauna, checked 2026-12-08/09):**
  **Public shifts Wed 16–20, Fri 18–22, Sat 8–12, Sun 16–20;
  adult €7, child €4.** Two saunas (big 15 adults, small 7), two changing
  rooms; winter ice hole at the end of the pier. Private bookings at all
  other times. Address Urheilutie 15, 32810 Peipohja.
  Source: https://www.pitkajarvi.fi/rantasauna
- **Contacts:** sales/admin Jukka Salmela +358 40 354 5133;
  Mika Lavonius 040 5256223 (Visit Satakunta listing).
- **Note:** secondary saunahaaste.fi lists only Wed + Sun — stale/partial;
  the operator page's 4-day schedule wins.

## 15. Kolari — Panoraamasauna — price FILLED; identity note

Prior gap (batch K-M): operator price not captured; Expedia ~$162/person for 2
(secondary, do NOT use as fact).
- **Identity:** "Panoraamasauna" is the catalogue's label for the **Ylläs summit
  sauna (Huipun sauna)** at the gondola top station, run by Ylläsravintolat /
  Ylläs Ski Resort. It is NOT a separate venue called "Panoraamasauna" in the
  operator's material — flag the name mapping for the seed.
  Sources: https://yllasravintolat.fi/ (checked 2026-12-08/09),
  https://yllas.fi/
- **Prices (official operator webshop, yllasravintolat.fi, checked 2026-12-08/09):**
  - Day sauna **€300 / 2 people** (extra persons €15/person, max 12), ~2 h,
    12:00–17:00 while the gondola runs. Includes summit sauna, fireplace room,
    Novitek outdoor hot tub, towels. Gondola lift tickets bought separately
    from Ylläs Ski Resort (Ylläsjärvi ticket office).
  - Evening sauna **€1,200 / group** (max 12), ~2.5–3 h, includes snowcat
    ride up and down; outside gondola hours.
  - Sauna gondola **€2,300 / group** (max 12), includes gondola ride +
    snowcat down; sauna gondola fits 4 at a time, ~20 min per ride,
    3 circuits = up to 12 people; also includes summit sauna facilities.
  - Mostly private bookings; open public women's/men's shifts only in late
    winter/spring. Yllas.fi lists a price range €30–1,100 — the €30 figure is
    the low end for those open public shifts; do NOT present €30 as a
    standard price.
  - The old Expedia ~$162/person figure is superseded — do not use.
- **Contact / address:** +358 40 738 5307, yllaskammi@yllasravintolat.fi;
  Vaeltajantie 2, 95980 Ylläsjärvi (gondola station).
- Operator claim: the summit sauna is the highest sauna and hot tub in Finland
  (operator claim, not independently verified).

## 16. Kalajoki — Kylpylä SaniFani — pools, sauna, gym, accessibility FILLED

Prior gap (batch K-M): operator site does not list pool lengths/lanes/temps on
the hours page; sauna unknown from hours page.
- **Pools (official sanifani.fi front page, checked 2026-12-08/09):**
  - Spa side: tropical pool + flowing river **30 °C**; hot tubs **32 °C**;
    massage showers; small children's play pool **32 °C**; waterslide;
    cold well **8 °C**.
  - Hall side: **25 m fitness pool, 6 lanes** (2 reserved for water running),
    depth 1.2–4 m, **26.5 °C**; teaching pool 0.6–1.0 m, **29 °C**;
    diving board; virtual aquafit.
  Source: https://sanifani.fi/
- **LIPAS detail:** main 25×12 m **27 °C** (operator 26.5 °C — conflict);
  teaching 10 m **28 °C** (operator 29 °C — conflict); tropical river
  60×4 m 30 °C; hot tubs 32 °C; paddling 6 m 32 °C; slide 36 m.
  Source: https://uimahalliportaali.fi/SwimmingHalls/Details/209
- **Sauna:** yes — men's and women's saunas + free accessible inva sauna for
  those who need it (secondary saunahaaste.fi; operator front page mentions
  "lempeissä löylyissä" / relaxing heat). Treat sauna existence as confirmed
  via operator + secondary; inva-sauna detail is secondary-only.
- **Gym:** GoFit gym in same building (separate operator); combo ticket
  "Treeni&Sauna" €22 (gym + spa pools + saunas). **Accessibility:** pool lift
  to both spa and hall pools; free inva changing room with EU disability card;
  assistant free. **Classes:** guided water gym (weekly programme).
  Same operator source.
- **Christmas + New Year (official sanifani.fi front page, checked
  2026-12-08/09):** Wed 23.12 14–20 (no morning swim); **Thu 24.12 10–14;
  25–31.12 10–20** (no morning swim); **Fri 1.1.2027 10–18**; 2–5.1 normal;
  **Epiphany Wed 6.1 10–18** (no morning swim); 7–10.1 normal.
  Public holidays (Vappu, Ascension, Independence Day, Epiphany) 10–18,
  no morning swim. Entry to pool area ends 1 h before close; swimming ends
  15 min before close. Source: https://sanifani.fi/
- **Annual maintenance 2027 (official front page + Santa's Hotels):**
  **11–17.1.2027 ONLY THE SWIMMING HALL OPEN** (spa closed), Mon–Fri 14–20,
  Sat–Sun 10–18, no morning swim; **18.1–1.2.2027 FULL CLOSURE**;
  **from 2.2.2027 hall open** Mon–Fri 14–20, Sat–Sun 10–18, morning swim
  Wed 7–9. Santa's Hotels gives the spa closure as 11.1–19.2.2027 — spa
  reopening date not stated on the operator front page; treat 19.2 as the
  hotel arm's estimate.
  Source: https://sanifani.fi/ ; http://santashotels.fi/en/annual-maintenance-of-the-spa-2027/
- **Prices (official):** adult €21; child 4–15 €10.50; student/unemployed/
  pensioner/conscript/maternity/care-leave €10.50 (proof required); family
  (2 adults + 1–2 children) €50, extra child €9; morning swim €8.40;
  10× €77 (2-year validity); week ticket €48 / 2 people €83 / family €107;
  water-exercise passes 3/6/12 mo €125/€217/€350 (discount €106/€188/€307);
  Hyvinvointipassi (SaniFani + GoFit gym) €72/mo (€62.50 discount);
  Treeni&Sauna combo €22; lane rental €22/h; towel/swimsuit €6.
  JOKI/TIEKKÖ library cards: adult ticket €10.50; Kalajoki Academy passes €5.
- **Contact:** Jukupolku 3, 85100 Kalajoki; 044 728 5921,
  sanifani@hiekkasarkat.fi.
- **Demolition/lease-end 28.2.2027:** still UNCONFIRMED — blog only
  (kalajokinen.blogspot.com, Oct 2026: city decided the fixed-term lease ends
  28.2.2027 and the old SaniFani is to be demolished; new ~€20M water/sauna
  world planned 2027–2028). **No official city confirmation found.** The
  operator publishing hours through Feb 2027 + annual maintenance Jan–Feb
  2027 is consistent with operation into early 2027, but does not confirm
  or refute the demolition claim. Do NOT publish demolition as fact.

## 17. Kankaanpää — Kankaanpään uimahalli — Christmas hours FILLED + diving board

Prior gap (batch K-M): Christmas not found on pages seen; check the city's
exceptions page.
- **Christmas (official kankaanpaa.fi exceptions page, checked 2026-12-08/09):**
  18.12 Fri 10–18; **23.12 Wed 7–14; 24–26.12 closed; 31.12 Thu 10–16**.
  1.1 / 6.1 not in the table; regional wellbeing directory
  (hyvinvointimajakka.satakunnanhyvinvointialue.fi, secondary) lists 1.1.2027
  closed — secondary only.
  Source: https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/poikkeusaukioloajat/
- **Diving:** springboard ("ponkku") exists, **closed Tue + Thu**.
  **Lanes:** lane 1 water running, lane 2 fitness swimmers; Hydrohex at lane 1
  shallow end. Weekday school bookings may take lanes 3–6 + multi-use/small pools
  8–14. Source: https://www.kankaanpaa.fi/kulttuuri-liikunta-ja-nuoriso/liikunta/uimahalli/
- **Friday hours confirmed:** Fri 10–18 (FI page; the EN page truncation in
  batch K-M is superseded).

## 18. Kiuruvesi — Kiuruveden uimahalli — Saturday conflict resolved; Christmas still open

Prior gap (batch K-M): Christmas not published; older group timetable showed Sat
closed vs current notice Sat 10–15.
- **Saturday resolved:** current Ajankohtaista notice on kiuruvesi.fi says
  **Sat 10–15** (cash 10–14, swim to 14:30). The older group timetable showing
  Sat closed is stale — use Sat 10–15.
  Source: https://kiuruvesi.fi/palvelut/liikunta-ja-ulkoilu/liikuntapaikat-ja-luontopolut/uimahalli-ja-kuntosali/
- **New facts from same page:** morning swim Tue/Fri 6:45–8:00 (guided water gym
  7:10–7:30); guided daytime water gym Mon/Thu 14:15–14:45; virtual aquafit
  screen at main pool; gym 24/7 for monthly/annual card holders (min age 13).
- **Christmas hours:** still not published on pages seen — open (page notes
  "loma-aikoina aukioloaika saattaa muuttua" — hours may change in holiday periods).
- **LIPAS (uimahalliportaali.fi):** main pool 25×8 m, depth 1.2–2.2 m, lift access.
  Source: https://uimahalliportaali.fi/SwimmingHalls/Details/45

## 19. Porvoo — Haikon Kartano & Kylpylähotelli — spa hours, prices, Christmas FILLED

Prior gap (batch F-J): contact + Christmas unknown.
- **Spa hours (haikko.fi, checked 2026-12-08/09):** Mon–Thu 15–21,
  Fri–Sat 9–23, Sun 9–20. Visit 1.5 h/person; **advance booking required**
  (no walk-in guarantee). After 18:00 pools/saunas reserved for 12+.
  Day visitor: adult **€21**, child 4–12 **€16**, under 4 free (towel incl.).
  Single tickets NOT sold Sat all day or Sun (per spa page).
  Source: https://www.haikko.fi/fi/hotelli-ja-spa/kylpyla
- **Christmas (haikko.fi):** **24.12 spa 9–23** (candle swim 18–23);
  24–26.12 listed 12–23 in the exceptions block — **conflict with the
  Christmas programme page (24.12 9–23)**; programme page is more specific
  for 24.12, flag the conflict. 28–30.12 14–21; **31.12 12–23**.
  Christmas Eve also: log sauna by the sea + sea/ice-hole swim 15–21;
  men's/women's log saunas + outdoor hot tub (8 people) 15–21.
  Source: https://www.haikko.fi/fi/tietoa-meista/yhteystiedot-ja-aukioloajat
  and https://www.haikko.fi/fi/tarjoukset-ja-hotellipaketit/juhlapyhat/joulu
- **Closure:** spa **closed 11.1.–24.1.2027** for maintenance (spa page);
  the contact page says 11.1.–19.1.2027 — **conflict, flag it**; spa page
  (24.1) is the spa-specific page.
- **Gym:** Mon–Sun 7–21, age limit 12. Spa Cafe & Lounge: Mon–Thu 17–21,
  Fri 15–22, Sat 14–22, Sun 15–21.
- **Contact/address:** Haikkoontie 114, 06400 Porvoo. Sales myynti@haikko.fi,
  0800 115 131 (free). Hotel +358 (0)19 576 01, hotelli.haikko@haikko.fi
  (secondary: discoveringfinland.com).

## 20. Siilinjärvi — Kylpylä Fontanella — Christmas hours FILLED (from PDF)

Prior gap (batch K-M): Christmas summary link not yet opened.
- **Christmas (official PDF, fontanella.fi, checked 2026-12-08/09):**
  **Sun 6.12 closed; Tue 22.12 8–16; 23–25.12 closed; Sat 26.12 12–18;
  Thu 31.12 10–16; Fri 1.1 closed; Wed 6.1 12–18.** Other days normal hours.
  (Weekday labels verified against the 2026/27 calendar: 31.12 Thu, 1.1 Fri,
  6.1 Wed — all correct.)
  Source: https://fontanella.fi/wp-content/uploads/2026/11/kylpyla-joulukuu-vuodenvaihde-aukioloajat.pdf
- **Normal spa hours:** Mon/Wed/Thu/Fri 12–20, Tue 8–20, Sat 11–19,
  Sun 12–18. Pool area closes 20 min before close. Stay 2 h (Jun–Aug 2.5 h),
  overtime €2/30 min. Source: https://fontanella.fi/
- **Classes:** guided water gyms + groups on **Christmas break 23.12.2026–
  6.1.2027**, except Tue 29.12 and Tue 5.1 morning 8:25 water gyms (held).
  Source: https://fontanella.fi/kuntosali-ja-liikunta/ohjatut-ryhmaliikunnat/
- **Renovations:** changing/sauna facilities week 50 (7–13.12) — exceptional
  arrangements; gym renovation 2–22.12 (partial use, noise); **bowling closed
  2.12–25.12** (front page; bowling page said 2–22.12 — front page is newer,
  flag conflict); 26.12 & 6.1 bowling on Sunday hours.
- **21.12:** customer service opens 11 (staff training); gym access from 11
  (wristband from 6); spa opens normally 12.
- **Facts:** 10 pools, 2 slides (one 90 m), 4-lane bowling, 2 squash courts,
  2 gyms, restaurant Fonte (municipal page).
  Source: https://siilinjarvi.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/liikuntapaikat/virkistyskylpyla-fontanella/
- **Contact:** Kuiluntie 2, 71800 Siilinjärvi; myyntipalvelu@fontanella.fi,
  017 462 1200. Source: https://fontanella.fi/ota-yhteytta/

## 21. Teuva — Teuvan uimahalli — December schedule, prices, contacts FILLED; Christmas dates image-only

Prior gap (batch N-R): Christmas exceptions header on page but no dates in excerpt.
- **December schedule (teuva.fi, from 27.11.2026, checked 2026-12-08/09):**
  Mon closed; Tue–Fri 13–15 seniors/adults swim, 15–20 public;
  Sat 11–17 public; Sun closed. Pools close 30 min before close; stay 2 h.
  Source: https://teuva.fi/vapaa-aika-ja-matkailu/uimahalli-ja-kuntosali/
- **Christmas dates: IMAGE-ONLY.** The "Joulukuu ja tammikuun alun
  poikkeavat aukioloajat" are in an image
  (Uimahalli-joulukuu-tammikuun-alku-840x594.png) — text fetch cannot read
  it. **Needs a live-browser/image read; flag for parent.** Do not guess
  24–26.12 / 31.12 / 1.1 / 6.1 from the regular schedule.
- **Prices:** adult €6.50; students/children/seniors €3.50; under 6 free;
  adult swim+gym combo €10; Sat family ticket €10; 10× €60/€30; 20× €115/€55;
  5 months €137.50/€87.50; annual €275/€175. Towel/swimsuit rental €3.
  Fri 15–18 local children/families swim free.
- **Classes:** guided water gyms ended 27.11.2026, resume spring 2027.
- **Gym:** Tue 13–20, Wed 13–17:30, Thu/Fri 13–20, Sat 11–17; Mon/Sun closed.
  Gym price incl. shower + sauna; swim paid separately. Key-holder access
  when hall closed (€10 + valid series/annual card).
- **Pool facts:** big pool deep end 1.80 m (head-first jump allowed there
  only); slide; children's pool — older site.teuva.fi said CLOSED for repairs,
  but the current teuva.fi page does not mention it — **currency unclear,
  do not publish as closed**.
- **Contacts:** Rivakantie 8, 64700 Teuva. Jukka Tuisku 050 491 5480,
  jukka.tuisku@teuva.fi; Raisa Keskimäki 040 658 2726,
  raisa.keskimaki@teuva.fi; Markus Yli-Viitala 040 125 7544,
  markus.yli-viitala@teuva.fi.
  (Address conflict: Suomi.fi lists Rivakantie 10 — municipal page's 8 used.)
- **Accessibility (secondary, exa.ai):** building NOT accessible — secondary
  only, needs confirmation.

## 22. Salo — Salon uimahalli — legionella status + Christmas hours FILLED

Prior gap (batch S-T): legionella notice 2.12.2026 — check if resolved.
- **Legionella — CURRENT status (official salo.fi notice 2.12.2026, checked
  2026-12-08/09):** shower-water samples from 18.11.2026 exceeded action
  limits; **Legionella pneumophila NOT detected. Hall STAYS OPEN.**
  Disinfection intensified; environmental health advises **risk groups to
  avoid the shower rooms** until re-sampling confirms the measures worked.
  Re-samples early 2027; no illnesses reported. Swimming + drinking water safe.
  Source: https://tiedotteet.salo.fi/salon-uimahallin-peseytymistilojen-suihkuvesista-on-loytynyt-legionellabakteereja/
- **History (recurring):** hall closed 12.5–9.6.2026 (24 closure days),
  reopened 9.6; 29.6 samples exceeded again → disinfection 30.7, reopened
  4.8; 2.9 samples clean (16.9 notice); 18.11 samples exceeded again
  (2.12 notice). The 2.12 notice is the current status — do not present the
  September "all clear" as current.
- **Christmas (official salo.fi hall page, updated 3.12.2026):**
  **6.12 closed; 18.12 hall closes 17 (cash 16), Christmas sauna 19–22
  (tickets in advance from 1.12); 23.12 12–18; 24–26.12 closed;
  31.12 6–14; 1.1.2027 closed; 6.1.2027 closed.**
  Source: https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/
- **Normal hours:** Mon/Tue/Thu/Fri 6–21, Wed 12–20, Sat/Sun 11–18.
  Cash closes 1 h before close; training time ends 30 min before close;
  training time 2.5 h.

## 23. Kinnula — Uimahalli Heikinhalli — autumn-2026 opening conflict RESOLVED: OPEN

Prior gap (batch K-M): autumn-2026 opening unconfirmed (hall closed spring 2026).
- **Resolved (official kinnula.fi hours page, checked 2026-12-08/09): the hall
  IS open in autumn 2026.** Hours: Tue 18–20 (citizens' college 14–17:30),
  Wed 15:30–20, Thu 15:30–20, Fri 15:30–20; **even weeks (44, 46, 48, 50)
  Sat 10–18**. Mon/Sun closed.
  Source: https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/aukioloajat.html
- **Note:** these hours are SHORTER than the older "normal" times quoted by
  uinti.info (Tue 17:45–20:30, Wed 15:30–20:30, Thu 14:30–20:30, Fri
  15:30–20:30) — the municipal page is current; use it.
- **Pool (official hall page):** 16.7 m pool, sauna, hot tub, children's pool,
  in the parish hall basement, Jääjoentie 2, 43900 Kinnula. Private rental:
  all facilities 1 h €80, extra hour €40, via Juliusvaraus.fi.
  Source: https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli.html
- **Prices:** adult €5, child 6–17 €3; 10× €45/€27.
  Source: https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/hinnasto.html
- **Contacts:** hall 044 722 4718; leisure instructor Iida Urpilainen
  044 459 6226. (A Kuntarekry ad sought a lifeguard to 31.12.2026 — staffing
  is fixed-term; re-check opening in 2027.)
- **Christmas hours:** not published — open. Gym (separate, Keskuskoulu):
  Mon–Sun 6–22.

## 24. Hollola — Hollolan uimahalli — 31.12 conflict RESOLVED: 6–15 (newer decision)

Prior gap (batch K-M): 31.12 discrepancy — 6–14 vs 6–15.
- **Resolved (official customer notice PDF, confirmed by municipal decision
  §37 of 3.12.2026, checked 2026-12-08/09): 31.12 6–15.** The hollola.fi
  hall page still says 6–14 — that is the STALE figure; the decision-
  confirmed notice (3.12.2026) supersedes it.
  Source: https://hollola.cloudnc.fi/download/noname/%7Bb2d94de3-a5b1-4cce-b5a2-369a3a4e0f15%7D/222782
  Decision: https://hollola.cloudnc.fi/download/noname/%7Bf45fc493-e236-4e8a-9fd4-a360c8da0ee6%7D/222781
- **Full Christmas (same notice):** 6.12 closed; **23.12 8–15; 24.12 closed;
  25.12 closed; 26.12 11–17; 31.12 6–15; 1.1 closed; 6.1 11–17.**
- **Normal hours:** Mon 8–21, Tue 6–21, Wed 8–21, Thu 6–21, Fri 14–21,
  Sat/Sun 11–17 (Sun 10–11 special-groups swim). Ticket sales close 1 h
  before; swim ends 30 min before. Cafe during ticket hours.
  Source: https://hollola.fi/vapaa-aika/liikunta/uimahalli/
- **Contacts/address:** Terveystie 8, 15870 Hollola; ticket office
  044 780 1714; lifeguard station 044 780 1484.
- **Prices:** unclear from the garbled price-list excerpt (adult ~€6, child
  5–17 ~€3 incl. VAT) — do NOT publish until the price PDF is read cleanly.
- **History:** hall reopened 2.2.2026 after renovation (started spring 2024).

## 25. Raahe — Kuntokeidas Vesipekka — 23.12 conflict RESOLVED: 7:45–16

Prior gap (batch K-M): 23.12 start-time conflict — 06:15 vs 07:45.
- **Resolved (two official sources agree, checked 2026-12-08/09):
  23.12 7:45–16:00.** Vesipekka's own page and the Liikkuva Raahe hours
  page both say 7:45–16. uinti.info's 6:15 is the outlier (probably the
  normal Monday opening copied over) — do not use.
  Sources: https://liikkuvaraahe.jict.fi/kuntokeidas-vesipekka/kuntokeidas-vesipekka ;
  https://liikkuvaraahe.fi/aukioloajat
- **Full Christmas:** 5.12 10–16; 6.12 closed; **23.12 7:45–16;
  24–26.12 closed; 31.12 7:45–16.** 1.1 closed; 6.1 closed.
  (Minor conflict on 5.1 Epiphany eve: Vesipekka page 7:45–16 vs hours page
  7:45–18 — flag, unresolved.)
- **Normal winter hours:** Mon 6:15–21, Tue 7:45–21, Wed 6:15–21,
  Thu 7:45–20, Fri 7:45–20, Sat 10–18, Sun 10–16. Ticket sales end 1 h
  before; pool area closes 30 min before.
- **Contacts/address:** Uimahallintie 8, 92100 Raahe; service point/cafe
  08 221 474, info.vesipekka@raahe.fi; pool hall 08 221 473,
  liikunta.vesipekka@raahe.fi.
- **Extras:** Wibit water obstacle course in the deep pool 19–22.12, 10–19;
  multi-purpose pool water 34 °C (operator Facebook post).

## 26. Ilomantsi — Ilomantsin uimahalli — Christmas week FILLED; 31.12 still open

Prior gap (batch K-M): 31.12 hours unknown.
- **Christmas week (official ilomantsi.fi, checked 2026-12-08/09):**
  **Mon 21.12 14–20; Tue 22.12 7–14; Wed 23.12 14–18** (ticket sales close
  17); **24–25.12 closed; Sat 26.12 11–17.**
  Source: https://www.ilomantsi.fi/vapaa-aika/liikunta/uimahalli/
- **31.12: still open.** The Christmas-week list only covers 21–26.12, and
  the page's closed-days list (Independence Day, New Year's Day, Epiphany,
  May Day, Ascension) does not include 31.12. Do not guess — the municipal
  front page (7.12) lists year-end hours for municipal offices but the
  excerpt did not include the hall's 31.12. Re-check the front-page notice.
- **Maintenance closure: 11–17.1.2027 (hall closed).**
- **Normal hours (14.9.2026–9.5.2027):** Mon/Wed/Fri 14–20, Tue/Thu 7–14,
  Sat 11–17, Sun closed. Swim time 1.5 h; ticket sales end 1 h before;
  pool area closes 30 min before, saunas 15 min before. Self-service
  cashier + access control (customer-card barcode / ticket QR code).
- **Prices (official PDF, from 1.1.2026):** adult Mon–Fri €6,
  weekend/holiday €7. Source: https://www.ilomantsi.fi/wp-content/uploads/2026/02/uimahalliliput_26.pdf
- **Extras:** December "tunnelmauinnit" (atmospheric swims) Wed/Fri from
  14:00, 2–23.12; last-Saturday warm-water day 15–16:30 (29.8–28.11.2026 and
  30.1–29.5.2027); cafe Ilonpisara during hall hours.
  Address: Henrikintie 4, 82900 Ilomantsi.

## 27. Sipoo — Solbackan uima-allas — classification FILLED: group rental, NOT a public hall

Prior gap (batch F-J): slot hours/prices low-confidence.
- **Key fact (secondary huts.fi / finland-map.fi LIPAS, checked 2026-12-08/09):
  Solbacka is NOT a public pay-per-visit hall.** Fastighets Ab Sibbo
  Solbacka rents the Ingman Solbacka pool for **organised group use** in
  Söderkulla; rentals require your own instructor and lifeguard. Sipoo runs
  guided activity groups there; Rantakirppu holds swim schools. There are
  NO public slots — do not list public hours.
  Sources: https://www.huts.fi/finland/uusimaa/sipoo/swimming-halls/solbackan-uima-allas ;
  https://finland-map.fi/kylpyla.html?id=solbackan-uima-allas-sipoo
- **Pool (LIPAS):** **20×4.8 m, 96 m², max depth 2 m, 28 °C**, ~20 swimmers.
  Shared changing rooms + sauna. Address Massbyntie 101, 01150 Söderkulla.
- **Gym (same building, separate space):** ~110 m², member card, **weekdays
  15–23, weekends 7–23**, age 16+. Prices: monthly €47, 3 mo €125,
  6 mo €239, annual €415 (student/under-18 lower).
- **Water gym (Sipoo KuVa):** Thu 9:00–9:45, autumn term €65,
  10.9–26.12.2026. Note: pool steps are steep — not suitable for
  mobility-impaired visitors.
- **Contact:** 0201 424 570, solbacka@ingman.com, www.solbacka.fi.
  (Operator page not read directly — these facts are LIPAS/secondary;
  operator-page confirmation still desirable, but the classification is
  the seed-relevant fact.)

## 28. Siilinjärvi (Vuorela) — Kylpylähotelli Kunnonpaikka — contact + hours + Christmas FILLED

Prior gap (batch K-M): contact unknown.
- **Contact (kunnonpaikka.com, checked 2026-12-08/09):** Jokiharjuntie 3,
  70910 Vuorela (Siilinjärvi). Sales 010 208 7276, myynti@kunnonpaikka.com
  (Mon–Thu 8–18, Fri 8–16); rehab office 010 208 7230,
  kuntoutus@kunnonpaikka.com (call times Mon–Thu 9–11 + 13–14, Fri 9–11);
  spa reception/treatment booking 010 208 7275, hyvinvointi@kunnonpaikka.com;
  restaurant 010 208 7281, ravintola@kunnonpaikka.com. Hotel reception 24 h.
  Source: https://kunnonpaikka.com/info/yhteystiedot/
- **Spa hours:** Mon–Thu 7–20:30, Fri 7–21:30, Sat 8–20:30, Sun 8–19:30.
  Public holidays follow Sunday hours. Saunas stay warm 30 min after close.
  Spa reception Mon–Fri 9–20, Sat 10–18.
  Source: https://kunnonpaikka.com/info/aukioloajat/
- **Christmas:** **Wed 23.12 7–20:30; Thu 24.12 8–17:30; Fri 25.12 8–19:30;
  Sat 26.12 8–19:30.** Restaurant 23–26.12 7:30–22. Gyms daily 5–24.
  (31.12/1.1/6.1 not in the published Christmas block — still open.)
- **Pools:** fitness pool, entertainment pool, therapy pool, children's
  pool, hot tub, walking pool, cold pool + saunas + pool bar.
  Source: https://kunnonpaikka.com/majoitu-ja-rentoudu/kylpyla/
- **Note:** the EN hours page differs (Fri 7–20:30, Sun 7–19:30) — the FI
  page is authoritative. Price list exists but was not captured:
  https://kunnonpaikka.com/majoitu-ja-rentoudu/kylpyla/kylpylan-hinnasto/

## 29. Luosto — Ametistikylpylä (Lapland Hotels Luostotunturi) — contact, hours, prices FILLED

Prior gap (batch K-M): contact unknown.
- **Hours/prices (laplandhotels.com + luosto.fi, checked 2026-12-08/09):**
  **daily 10–21** (dates 1.6.2026–30.3.2027 on luosto.fi).
  15–21: adult **€18**, child 4–12 **€11**, family (2+2) **€48**.
  Happy hour 10–15: adult **€15**, child **€9**, family **€41**.
  Gym only €11; gym + spa €21. Spa use included in hotel room/suite price;
  gym included in all accommodation options.
  Sources: https://www.laplandhotels.com/fi/hotellit-ja-kohteet/luosto/lapland-hotels-luostotunturi/kylpyla ;
  https://www.luosto.fi/fi/ametistikylpyla
- **Pools/saunas:** ptarmigan-shaped main pool with massage points; hot tub
  in an amethyst-decorated grotto; traditional sauna (separate men's/women's)
  + shared steam sauna; gym; massage/beauty treatments.
- **Contact:** +358 16 620 400, luostotunturi@laplandhotels.com.
  Address: Luostontie 1, 99555 Luosto (hotel address; luosto.fi event page
  gives Luppokeino 1 — same hotel complex, use Luostontie 1).
- **Season:** hotel 1.6.2026–18.4.2027, then 31.5.2027–Apr 2028
  (i.e. closed ~19.4–30.5.2027 — confirm before publishing as a closure).
- **Christmas hours:** no Christmas exception published — daily 10–21 stated;
  still open for Christmas specifics.

## 30. Taivalkoski — Tiera Resort — contact + hours FILLED; location correction

Prior gap (batch K-M): contact unknown.
- **Correction: Tiera Resort is in TAIVALKOSKI, not Kittilä.**
  Address Taivalvaarantie 2, 93400 Taivalkoski. (The "Kittilä" in the gap
  note was wrong — if the catalogue lists it under Kittilä, that is a
  seed error to fix.)
- **Pool/sauna (tieraresort.fi, checked 2026-12-08/09):** **17 m pool**,
  Finnish sauna. **Open Mon/Wed/Fri 17–19, also for day visitors** (no
  advance booking normally needed). Exceptions announced on the same page.
  Source: https://tieraresort.fi/uimahalli/
- **Contact:** +358 50 555 9327, info@tieraresort.fi; booking service
  +358 29 170 7714; sales@tieraresort.fi (secondary, exa.ai).
  Restaurant/cafe on site (breakfast weekdays 7–10, weekends 8–10; lunch
  weekdays 11–15; cafe Mon–Sun 10–18).
- **Prices:** not published on the pool page — open.

## 31. Levi (Kittilä) — Water World Levi / Levi Hotel Spa — hours + Christmas FILLED

Prior gap: LIPAS item pending; hours/prices not in file.
- **Hours (levi.fi, checked 2026-12-08/09):** **daily 12–20;
  Christmas Eve 24.12 10–16.** Entry by 19:00; pools close 30 min before
  close. Bring your own seat cover for the sauna (biodegradable/cloth ones
  sold on site). Source: https://www.levi.fi/info/aukioloajat/
- **Pools (secondary huts.fi):** 20 m fitness lane, slide pool,
  year-round outdoor pools (usable to about −15 °C), **17 indoor + outdoor
  pools total**; Finnish, log and steam saunas; Levi Spa Bowling in the
  same building. Day ticket **€25** (huts.fi, secondary).
  Source: https://www.huts.fi/suomi/lappi/kittila/kylpylat/water-world-levi-kittila
- **Gym:** Levi Wellness Club (Levintie 1590, in the Levi Hotel Spa
  building) daily with access card 4–24; reception Mon–Sun 12–20.
  Single visits via webshop, spa or Design Hotel Levi reception.
- **Contact (secondary):** +358 16 646 301 (Levi Hotel Spa).
- **Annual maintenance:** closed 11.5–31.5.2026 (past — do not carry forward).
- **LIPAS id:** still not resolved — the venue facts above are from
  operator/secondary sources, not LIPAS.

## 32. Vuokatti (Sotkamo) — Vuokatti Areena uimahalli — contact, hours, prices, Christmas FILLED

Prior gap (batch K-M): contact unknown.
- **Contact (vuokattiareena.fi, checked 2026-12-08/09):** Opistontie 1,
  88610 Vuokatti; +358 44 414 8811; sales@vuokattiareena.fi
  (info@vuokattiareena.fi also listed). Operator Sport Fellows Oy; hall
  built 2020 by Sotkamo municipality.
  Source: https://vuokattiareena.fi/info/
- **Pools:** 25 m pool (depth 1.2–1.8 m); multi-function pool 0.82–1.2 m
  with waterslide, hydro-massage, baby pool, virtual aquafit. School swim
  lessons weekday mornings ~9–13 (multi-pool + slide closed to public then).
  Source: https://vuokattiareena.fi/uimahalli/
- **Hours (31.8.2026–31.5.2027):** Mon–Fri 8–21, Sat 11–19, Sun 10–18.
  Pools close 30 min before close. Public holidays follow Sunday hours
  unless stated otherwise. Source: https://vuokattiareena.fi/aukioloajat/
- **Christmas:** **24.12 closed; 25.12 10–18; 26.12 11–19; 31.12 8–18;
  1.1.2027 10–18; 6.1.2027 10–18.**
- **Prices:** adult €7.50; child 7–16 €4.50; pensioner €4; morning fitness
  swim €4.50 (arrival before 9:00); family €15 (2 adults + 1–2 children or
  1 adult + 2–3 children). Source: https://vuokattiareena.fi/hinnastot/
- **Note:** secondary sotkamovuokatti.fi gives Opistontie 4 — operator's
  Opistontie 1 used.

## 33. Suonenjoki — Lintharjun Liikuntakeskus uimahalli — contact, hours, Christmas FILLED

Prior gap (batch K-M): contact unknown.
- **Contact (suonenjoki.fi, checked 2026-12-08/09):** Kaatronkatu 1,
  77600 Suonenjoki. Lifeguard station 044 758 1482; service/cashier
  041 731 1515. Hall contact (LIPAS portal): Mauri Suikkanen 0400 404221,
  mauri.suikkanen@suonenjoki.fi.
  Source: https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/
- **Hours:** hall Mon–Fri 11–20, Sat–Sun 12–19; morning swim Tue/Thu 6–8
  (no saunas warm on Tue mornings). Sports centre (service/cafe/tourist
  info/ticket sales) Mon–Fri 9–20, Sat–Sun 12–19. Ticket sales end
  weekdays 19:15, weekends 18:15; pool closes 30 min before close.
  Gym with series/annual wristband daily 6–21 (exit by 22).
- **Christmas:** candle swim **22.12 hall + cafe 11–23** (20–23 age 16+);
  **FREE SWIM DAY 23.12 12–19; 24–27.12 closed;** 29.12 no morning swim;
  **31.12 hall 6–16, cafe 9–16; 1.1.2027 12–19;** 5.1 no morning swim;
  **6.1 12–19.** Group classes on Christmas break (citizens' college
  30.11–6.1; sports services 21.12–10.1).
- **Legionella — RESOLVED:** shower-water legionella delayed the summer
  2026 reopening by 4 weeks; samples 7.8.2026 showed levels below the safe
  limit and the health authority permitted reopening **18.8.2026**. Hall
  open since then. Source: https://suonenjoki.fi/lintharjun-liikuntakeskuksen-uimahalli-avataan-jalleen/
- **LIPAS data-quality note:** the LIPAS portal lists this hall as
  "Halli poistettu" (hall removed) — WRONG, the hall is open. Do not use
  that status. Source: https://www.uimahalliportaali.fi/SwimmingHalls/Details/124

## 34. Ylläsjärvi (Kolari) — Lapland Hotels Saaga kylpylä — hours, prices, contact FILLED; location correction

Prior gap: LIPAS item pending; hours/prices not in file.
- **Correction: Saaga is in YLLÄSJÄRVI, Kolari — NOT Saariselkä.**
  Address Iso-Ylläksentie 42, 95980 Ylläsjärvi. (If the catalogue places
  it in Saariselkä, that is a seed error to fix.)
- **Hours (laplandhotels.com, checked 2026-12-08/09):** spa **closed
  27.9–24.11.2026**; open **25.11.2026–30.4.2027 daily 13–21** (exit pool
  by 20:30). Hotel open 25.11.2026–2.5.2027 and 25.6–26.9.2027; in between
  (2.5–25.6.2027, 26.9.2027–end Nov) accommodation only, spa/restaurants
  closed. Source: https://www.laplandhotels.com/en/hotels-and-destinations/yllas/lapland-hotels-saaga/spa
- **Prices:** single adult **€18**, child 4–12 **€9** (includes gym by
  appointment); apartment guests spa package **€12/person/night** adult,
  **€6** child; towel rental €4.90, swimsuit €5. Spa included in hotel-room
  price.
- **Pools/saunas:** main pool with **20 m straight swim section** +
  massage showers; 2 hot tubs (one natural-stone grotto); children's
  wading pool (crocodile); traditional Finnish sauna + steam sauna,
  separate men's/women's (4 saunas total per saunahaaste.fi).
- **Gym:** 25.11–30.4 8–21, by appointment; 28.9–24.11 Mon–Fri 9–16.
- **Contact:** +358 16 323 600, saaga@laplandhotels.com.
- **Christmas:** open daily 13–21 in season — no Christmas exception
  published; still open for Christmas specifics.
- **LIPAS id:** still not resolved — facts above are operator/secondary.

## 35. Sysmä — Sysmän uimahalli — pools, hours, reopening FILLED

Prior gap: no LIPAS in catalogue; hours/pools not in file.
- **Reopening (sysma.fi, checked 2026-12-08/09):** hall **reopened
  17.9.2026** after a pipe renovation (closed since 15.6.2026).
  Source: https://sysma.fi/2026/09/11/sysman-uimahalli-avataan-torstaina-17-9-2026/
- **Hours (official sysma.fi):** Tue 7–9 + 16–20; Wed 7–9 + 13–20;
  Thu 7–9 + 16–20; Fri 7–9 + 15–17 and 18:30–20 (17–18:30 under-15 diving
  hour); Sat 10–15; Mon/Sun/public holidays closed. Pool closes 30 min
  before; ticket sales + cafe close 1 h before; exit by 20:00 (Sat 15:00).
  Source: https://sysma.fi/uimahalli/
- **Pools (LIPAS via finland-map.fi):** adult pool **17 m**, children's
  pool **10 m**, warm therapy pool; 3 pools, 144 m² water area; built
  1996, renovated 2022; virtual aquafit screen; same water treatment for
  all pools. **Temps not published** — therapy pool described only as
  "lämmin" (warm); still open.
  Source: https://finland-map.fi/kylpyla.html?id=sysman-uimahalli
  (Note: LIPAS records no pool dimensions in the structured fields —
  the 17 m / 10 m figures come from the operator's LIPAS description text.)
- **Sauna:** men's + women's saunas, electric (secondary saunahaaste.fi).
  **Gym:** 80 m², ~20 machines, self-service key daily 6–21.
  **Cafe:** Mon 9–19, Tue–Fri 7–19, Sat 9–14.
- **Contact:** Toivolantie 8 (Palvelutalo), 19700 Sysmä; group bookings
  044 713 4577, uimahalli.kuntosali@sysma.fi.
- **Christmas hours:** not published — open.

---

## 36. Rautalampi — Rautalammin uimahalli — length conflict RESOLVED; hours + Christmas FILLED

Prior gap: municipal page said pool length 8 m; LIPAS said 16.6 m.
- **Length conflict RESOLVED — pool is 16.6 m long × 8 m wide, 4 lanes.**
  The municipal page (rautalampi.fi) says "Uima-altaan pituus on kahdeksan
  metriä, ja altaassa on neljä uimarataa" — internally inconsistent (an 8 m
  pool cannot have 4 lanes; "kahdeksan metriä" is the WIDTH). LIPAS portal:
  main pool length 16.6, width 8, min depth 0.8, max depth 2, area 132.8 m²,
  lanes 0 (not recorded), temp 0 (not recorded).
  Source: https://uimahalliportaali.fi/SwimmingHalls/Details/180
  Corroborated by VisitRautalampi ("kahdeksan metriä leveä neliratainen
  uima-allas. Altaan pituus on 16,6 metriä"), uinti.info and huts.fi (all
  16.6 m long, 8 m wide, 4 lanes, depth 0.8–1.8/2 m). Conclusion: length
  **16.6 m**, width 8 m, 4 lanes; the municipal page's "pituus on kahdeksan
  metriä" is an error (it meant width) — flag it in the seed notes.
- **Water temperature:** not recorded in LIPAS (0) and not stated on the
  municipal page seen — still unknown.
- **Hours (official rautalampi.fi, season 1.9.2026–16.4.2027, decided by
  Hyvinvointilautakunta 26.11.2025 §120, checked 2026-12-08/09):**
  Mon 17–20:30 public; Tue 16–17:30 seniors, 17:30–20 water running +
  fitness swim; Wed 17–20:30 public; Thu 16–18:25 citizens' college water
  gym (no public swim); Fri 17–20:30 public; Sat/Sun closed. Pool area
  closes 30 min before close. Public holidays closed.
- **Christmas:** hall on Christmas break **closed 23.12.2026–3.1.2027**.
- **Address / contact:** Matti Lohen koulu, Koulutie 16, 77700 Rautalampi.
  Address variants: LIPAS says Koulutie 14; VisitRautalampi says Matti Lohen
  tie 4 — municipal page's Koulutie 16 used. Ticket office 040 178 7017.
  Source: https://rautalampi.fi/

## 37. Konnevesi — Konneveden terapia-allas — everything except temp FILLED; temp confirmed unfindable

Prior gap: therapy pool temp unknown.
- **Pool (official konnevesi.fi, checked 2026-12-08/09):** therapy pool in the
  health centre / service centre basement, Maijankuja 2, 44300 Konnevesi.
  Size **6 × 3.5 m (21 m²)**, depth adjustable to two heights. Built 2006
  (LIPAS via finland-map.fi). Use: rehabilitation, aqua gym, small children's
  swim schools, baby swimming. Guided aqua gyms (e.g. Mon 9:00–9:45 intensive
  water gym for seniors, 10:15–11:00 water gym for seniors — municipal group
  calendar, groups started 31.8.2026).
- **Access — booking only, NO fixed public hours:** slots only via the
  municipal Asio reservation system (book 7 days in advance); door code sent
  by email/SMS; entry via the laboratory entrance on the main-road (kantatie
  69) end of the building. Rental **€25/hour incl. VAT**; groups max 7 people,
  min 2 per session; a rescue-capable responsible person required on every
  session (municipality gives pool induction).
- **Contact:** sports instructor Tanja Wichmann 040 631 5838
  (etunimi.sukunimi@konnevesi.fi format, i.e. tanja.wichmann@konnevesi.fi);
  sports coordinator 040 748 2093 for induction. Booking page also lists
  liikuntakoordinaattori 040 748 2093.
- **Classification note:** Konnevesi has no separate swimming hall; this
  therapy pool is the municipality's main indoor swim venue.
- **Water temperature: NOT published on any source seen** (operator page,
  booking system, LIPAS all silent). Remains unknown — do NOT guess from
  "therapy pool" (typical 30–34 °C range is not a fact). Would need a phone
  call to the municipality.
  Source: https://konnevesi.fi/

## 38. Ikaalinen — Ikaalinen Spa & Resort (Kylpylä Vesitropiikki) — normal hours + prices FILLED; Christmas hours image-only

Prior gap: Christmas hours not captured.
- **Normal hours (official ikaalinenspa.fi, checked 2026-12-08/09):**
  Vesitropiikki Mon–Sat 8–21, Sun 8–19. Pools close 30 min before, saunas
  15 min before; entry to pools 1 h before close; morning wristbands at
  reception 8–10. Included in accommodation (except Budget rooms) from
  check-in to check-out, no time limit. Under-11s only with an adult.
  Sauna World Utu: Mon–Sat 12–20:30, Sun 12–18:30. Utu is K18 Fri/Sat
  evenings 18:30–20:30.
  Source: https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto
- **Prices (official, same page):** adult Mon–Thu €21, Fri–Sun €24, season
  €27; pensioner/student/child 4–14 Mon–Thu €14, Fri–Sun €17, season €20;
  family (2 adults + 2–3 children) €54 / €68 / €72; 10-card €177 adult /
  €130 discount; under-4 free. Season = ski-holiday weeks 8–9, Easter
  Thu–Mon, Midsummer–end July, autumn-holiday weeks 42–43, and **25.12–6.1**.
  Campaign "Kympillä kylpylään": spa only €10/person Mon–Fri 8–15,
  26.10.–23.12.2026. Rentals: bathrobe €5, towel €3, slippers €2,
  robe+slippers €6, pefletti rental €1 / own €9. Sauna World Utu extra:
  €9 on site / €7 pre-booked for guests; under-14 free with an adult.
- **Christmas:** the hours page has a "Poikkeukset aukioloajoissa /
  Exceptional opening hours" section, but its content is an **IMAGE**
  (ikaalinenspa-35.webp) — text fetch cannot read it. Christmas market
  19–20.12, 11–17 (spa tickets −20% during the market). Christmas holidays
  2026 on sale; a dedicated Christmas page exists
  (ikaalinenspa.fi/tapahtumat-keikat/sesongit/joulu-kylpylassa) but the
  excerpt gave no specific Christmas hours. Season pricing 25.12–6.1
  confirms the spa is open then at season prices, but exact Christmas hours
  are in the image — **needs a live-browser/image read; flag for parent.**
  Do not guess 24–26.12 / 31.12 / 1.1 / 6.1 hours from the normal schedule.
- **Contact / address:** Huvilatie 2, 39500 Ikaalinen; 0600 12340
  (€0.71/min); myynti@ikaalinenspa.fi; groups Tuomas Telemäki 045 123 3935,
  tuomas.telemaki@ikaalinenspa.fi. Reception in main building + R-Kioski 24/7.

## § LIPAS lookups (pending)

RESOLVED via uimahalliportaali.fi / finland-map.fi (LIPAS data) during this
session: Kotkan uimala Katariina, Karhulan uimahalli, Inkeroisten uimahalli,
Kuusankosken uimahalli, Valkealatalon uimahalli, Kristiinankaupungin
uimahalli, Kiteen uimahalli VesPeli, Piispalan uimahalli, KitinVaparin
uimahalli, Virkistysuimala Virkku, SaniFani (Kalajoki), Ilomantsin uimahalli,
Rautalammin uimahalli (length conflict resolved — 16.6 m, see §36),
Konneveden terapia-allas (size/depth from LIPAS; temp not recorded, see §37).
Luumäki allasosasto: NO LIPAS match found — venue exists (see §13) but is
not in LIPAS under any name tried; needs a new seed entry.
Sysmän uimahalli: no structured pool dimensions in LIPAS — the 17 m / 10 m
figures come from the operator's LIPAS description text (see §35).

Still to resolve: Levi Hotel Spa, Saagan kylpylä (venue facts filled from
operator sources instead; LIPAS ids not found), Konneveden terapia-allas
temp (not published anywhere — confirmed unfindable online, needs a phone
call).

---

## Venues remaining truly unknown (after digging, checked 2026-12-08/09)

These are the gaps that survived the detective method — operator/municipality
pages, LIPAS, booking pages, price lists and PDFs were all checked where
listed. "Unknown" here means not published anywhere findable online; a phone
call or a live-browser/image read may still resolve some.

### Christmas / New Year hours — not yet published (re-check close to Christmas)

- **Kitee — VesPeli (§5):** no Christmas hours published; the only "joulu"
  result is last year's city-hall notice, not VesPeli. Tried kitee.fi.
- **Piispala — PiiSpa (§6):** no Christmas hours published. Tried piispala.fi.
- **Kauhajoki — Virkku (§8):** no Christmas hours published; the hours page
  only runs to 13.12.2026 (seasonal page). Tried kauhajoki.fi.
- **Kuhmo — Kuhmon uimahalli (§10):** official page publishes only to 20.12;
  no 21.12–6.1 hours yet. A 2024 Christmas list exists on VisitKuhmo but is
  last year's — do NOT carry it to 2026. Tried kuhmo.fi.
- **Kinnula — Heikinhalli (§23):** no Christmas hours published. Tried
  kinnula.fi.
- **Sysmä — Sysmän uimahalli (§35):** no Christmas hours published. Tried
  sysma.fi.
- **Luosto — Ametistikylpylä (§29):** daily 10–21 stated, no Christmas
  exception published. Tried laplandhotels.com / luosto.fi.
- **Ylläsjärvi — Saaga kylpylä (§34):** open daily 13–21 in season, no
  Christmas exception published. Tried laplandhotels.com.
- **Kunnonpaikka (§28):** 31.12 / 1.1 / 6.1 not in the published Christmas
  block. Tried kunnonpaikka.com.

### Christmas / New Year hours — partially open

- **Kotka — Katariina (§1):** 31.12 / 1.1 / 6.1 not in the 2026 exceptions list.
- **Kotka — Karhula (§2):** 31.12 / 1.1 not published.
- **Ilomantsi (§26):** 31.12 not published (Christmas-week list covers 21–26.12
  only); municipal front-page year-end notice did not include the hall's 31.12
  in the excerpt seen — re-check the front-page notice.
- **Kankaanpää (§17):** 1.1 / 6.1 not in the official exceptions table
  (regional directory says 1.1 closed — secondary only).
- **Raahe — Vesipekka (§25):** 5.1 Epiphany eve conflict unresolved
  (7:45–16 vs 7:45–18, two official pages disagree).
- **Haikko (§19):** 24.12 conflict (spa page 12–23 vs Christmas programme
  9–23); spa maintenance closure conflict (11.1–24.1 vs 11.1–19.1).

### Christmas hours — image-only (needs live browser / image read)

- **Teuva — Teuvan uimahalli (§21):** December/January exception hours are in
  an image (Uimahalli-joulukuu-tammikuun-alku-840x594.png) on teuva.fi.
- **Ikaalinen — Vesitropiikki (§38):** exceptions are an image
  (ikaalinenspa-35.webp) on the hours page.

### Single facts — not published anywhere findable

- **Konnevesi — terapia-allas temp (§37):** water temperature not stated on
  operator page, booking system or LIPAS. Needs a phone call.
- **Rautalampi — pool temp (§36):** not recorded in LIPAS, not stated on the
  municipal page.
- **Sysmä — pool temps (§35):** therapy pool described only as "lämmin"
  (warm); no temperatures published.
- **Hollola — prices (§24):** price-list excerpt garbled (adult ~€6, child
  5–17 ~€3 incl. VAT) — do not publish until the price PDF is read cleanly.
- **Kunnonpaikka — prices (§28):** price list exists but was not captured
  (kunnonpaikka.com/majoitu-ja-rentoudu/kylpyla/kylpylan-hinnasto/).
- **Tiera Resort — prices (§30):** not published on the pool page.
- **SaniFani — demolition / lease-end 28.2.2027 (§16):** blog only
  (kalajokinen.blogspot.com, Oct 2026); no official city confirmation found.
  Do NOT publish as fact.
- **Teuva — children's pool closure (§21):** older site.teuva.fi said CLOSED
  for repairs, current teuva.fi does not mention it — currency unclear, do
  not publish as closed.
- **Raahe — 5.1 hours (§25):** see conflict above.
- **Levi Hotel Spa / Saaga kylpylä — LIPAS ids (§31/§34):** not resolved;
  venue facts filled from operator/secondary sources instead.
- **Solbacka (§27):** operator page not read directly — classification
  (group rental, no public slots) rests on LIPAS/secondary sources;
  operator-page confirmation still desirable.

