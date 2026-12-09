# Gap-fill round 4 — Finland

Date: 2026-12-08 (evening CET). Research + adapter code only. NO GitHub writes, NO wiring, NO merges.

Round 3 left unknown: temps Konnevesi therapy pool, Rautalampi, Sysmä; Christmas for Kitee, Piispala, Virkku, Kuhmo 28.12–6.1, Kinnula gaps, Ikaalinen, Kunnonpaikka 31.12, Uusikaupunki 6.1, Katariina 1.1/6.1, Karhula 6.1, Luumäki all; SaniFani demolition status; Tiera Resort operator outcome; conflicts Kuhmo small-pool temp +31 vs +30, Rautalampi length 8 m vs 16.6 m LIPAS, Rautalampi address Koulutie 14 vs 16; Kinnula even-Saturday limitation.

## Resolved this round

### SaniFani Christmas — FULLY RESOLVED (adapter built)

Source: `https://sanifani.fi/` (crawled 2026-12-08 22:53 UTC). Week: Mon–Fri 14–20, Sat 10–20, Sun 10–18; Wed morning swim 7–9. Public holidays (Vappu, Helatorstai, Independence Day, Epiphany) 10–18, no morning swim. Entry ends 60 min before close, swim ends 15 min before close. Christmas list: 23.12 14–20 (no morning swim), 24.12 10–14, 25.–31.12 10–20 (no morning swim), 1.1 10–18, 2.–5.1 normal week, 6.1 10–18 (no morning swim), 7.–10.1 normal, 11.–17.1 pool-only (same hours), **18.1.–1.2.2027 full closure**, from 2.2 normal (Mon–Fri 14–20, Sat–Sun 10–18, Wed morning swim 7–9). Temps confirmed on the same page: tropical pool +30 °C, hot tubs +32, children's pool +32, cold well +8, 25 m lane pool +26.5 (6 lanes, depth 1.2–4 m), teaching pool +29. **Demolition still unconfirmed officially** — the operator is publishing hours through Feb 2027; do not publish demolition as fact.

### Ikaalinen Vesitropiikki — PARTLY RESOLVED (adapter built)

Week from `https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto` (crawled 2026-12-08 22:53 UTC): Mon–Sat 8–21, Sun 8–19; pool exit −30, entry −60; season prices 25.12–6.1. Christmas programme page `https://ikaalinenspa.fi/tapahtumat-keikat/sesongit/joulu-kylpylassa` (crawled 2026-12-08 22:53 UTC): Vesitropiikki **24.12 8:00–20:00, 25.12 8:00–21:00, 26.12 8:00–21:00**. The "Poikkeukset aukioloajoissa" image on the hours page (`ikaalinenspa-35.webp`) was downloaded and visually read — it is a decorative photo of people in bathrobes, no text. New Year page `https://ikaalinenspa.fi/tapahtumat-keikat/uusivuosi` (crawled 2026-12-08 22:41 UTC) says only "Lisätietoa vuoden 2026 uudenvuoden bileistä tulossa myöhemmin!" — no hours. 23.12, 31.12, 1.1, 6.1 still unknown.

### Kinnula even Saturdays — FIXED (adapter-level)

ISO weeks verified with `date` in Europe/Helsinki on 2026-12-08: 12.12.2026 Sat week 50 (even, open), 26.12 Sat week 52 (even, open — already in the Christmas list), 2.1.2027 Sat week 53 (odd, closed), 9.1 Sat week 01 (odd, closed), 16.1 Sat week 02 (even, open), 23.1 Sat week 03 (odd, closed), 30.1 Sat week 04 (even, open). **Round-3 README was wrong** claiming 9.1/23.1 were wrongly closed — they are odd weeks, correctly closed. Wrongly closed in round 3 were 12.12, 16.1, 30.1. Fix: dated records 12.12, 16.1, 30.1 Sat 10–18. Corroboration for extending the rule past the page's parenthetical "(Vko 44, 46, 48, 50)": the general wording is "Parillisina viikkoina" (on even weeks) and the Christmas list already opens 26.12 (week 52). Page: `https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/aukioloajat.html` (crawled 2026-12-08 22:41 UTC). Christmas list still ends 30.12; 31.12/1.1/6.1 still unconfirmed. Note: the live page uses LONG weekday names ("Tiistai klo 18.00-20.00 ..."), unlike the short forms the round-3 fixture used — the round-4 parser reads the long forms.

### Rautalampi 6.1 — RESOLVED (closed)

The season poster on the municipal page (`https://www.rautalampi.fi/wp-content/uploads/2026/08/Uimahallin-aukioloajat-26-27-730x1031.jpg`, downloaded 2026-12-08, visually read) states "Juhlapyhinä uimahalli on suljettu." (public holidays closed) and covers season 1.9.26–16.4.27. This resolves the round-3 conflict (break-ends-3.1 derivation vs holidays-closed rule) in favour of closed: **6.1 closed**. Poster also confirms week (Mon 17–20:30 public, Tue 16–17:30 pensioners + 17:30–20 water running/fitness swim, Wed 17–20:30 public, Thu 16–18:25 citizens' college water gym, Fri 17–20:30 public; pool closes 30 min before close). Municipal page re-crawled 2026-12-08 22:53 UTC: Christmas break 23.12.2026–3.1.2027 closed, same week, length still stated as 8 m. Poster transcription is in the adapter repo: `adapters-2026-12-09/round4/finland/tests/fixtures/rautalampi-poster-2026-27.txt`.

### Rautalampi address — RESOLVED: Koulutie 14 wins

Catalogue (LIPAS 508202, facts checked 2026-12-07) says Koulutie 14, 77700 Rautalampi; municipal tourism PDF 2024 says Koulutie 14; Matti Lohen koulu (the school the pool belongs to) is Koulutie 14 per Wikipedia, Suomi.fi, and the welfare region (searched 2026-12-08). Sole dissent: the 2026/27 season poster footer says "Koulutie 16, 77700 Rautalampi" — noted as possibly the pool entrance number; recommend 14, flag for seed decision.

### Kuhmo 1.1/6.1 — RESOLVED by stated rule (closures, not adapter hours)

Kuhmo main page `https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/` (crawled 2026-12-08 22:40 UTC) still publishes week blocks only through 27.12 (21–27.12 block unchanged; small pool still **+31 °C**, big pool +27 °C — kuhmo.fi wins over Suomi.fi +30 °C, which still says +30 in search results). But the linked "Ohjattu toiminta ja tapahtumat" page `https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/ohjattu-toiminta-ja-tapahtumat/` (crawled 2026-12-08 22:54 UTC) states: "Juhlapyhinä halli on suljettu, juhlapyhien aattoina halli suljetaan viimeistään klo 16.00" → **1.1 and 6.1 closed**; 31.12 closes by 16:00 at the latest (no exact time — unconfirmed, do not encode exact hours). 28–30.12 week blocks still unpublished. No Kuhmo adapter change: the round-3 parser's entry is valid 21–27.12 only, and emitting dated closures outside the entry window would be dangling records; record as verified facts for seed/next edition.

### Virkku temps — RESOLVED (seed facts, not hours)

Kauhajoki page `https://kauhajoki.fi/hyvinvointi-ja-vapaa-aika/liikuntapalvelut/virkistysuimala-urheilutalo-virkku/uimala/` (crawled 2026-12-08 22:53 UTC): big pool +27 °C, wading/teaching/therapy/hot tub +32 °C, cold pool +5 °C; big pool 5×25 m. virkku.fi (crawled 2026-12-08 22:40 UTC) still shows no Christmas hours; week + 17–18.12 renovation closure confirmed as in round 3.

### Uusikaupunki temps — RESOLVED (seed facts)

Page `https://uusikaupunki.fi/fi/uimahalli?p=liikunta` (crawled 2026-12-08 22:55 UTC): lane pool ~27 °C, diving pool ~27, teaching ~30, wading ~30, multi-purpose ~30, cold pool 4–8 °C. Contact page `https://uusikaupunki.fi/fi/yhteystiedot/uudenkaupungin-uimahalli` (crawled 2026-12-08 22:33 UTC) unchanged: closed 23–25.12, 31.12, 1.1; 26.12 12–17:30; **6.1 still not listed → still unknown**.

### Katariina demolition — CONFIRMED as planned

Kotka page `https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/` (crawled 2026-12-06 03:54 UTC): "Katariinan uimahalli suljetaan suunnitellusti syyskuussa 2027 uimahallin purkutöiden alkaessa." 2026 exceptions unchanged (6.12, 24–25.12 closed, 26.12 11–18, eve rule → close 18:00). Suomi.fi feed page (crawled 2026-12-08 22:55 UTC, last updated 17.12.2024 — stale) has an unlabeled exceptions list that cannot be mapped to dates. **1.1/6.1 still unknown.**

### Kunnonpaikka English rule re-confirmed; 31.12 still unknown

English page `https://kunnonpaikka.com/en/opening-hours/` (search result, crawled <1 h before 2026-12-08 ~23:00 UTC): "On public holidays, the spa follows Sunday opening hours." Christmas 23–26.12 only, no 31.12 listing. 31.12 is not a public holiday; normal Thu 7–20:30 is implied but not stated → still unknown.

## Still unknown

### Temps (phone-call-only)

- **Konnevesi therapy pool** (4 rounds searched; Konnevesi gym page `https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/sisaliikuntapaikat/kuntosali/` crawled 2026-12-08 22:55 UTC has no pool info; pool is 6×3.5 m booked via municipal Asio service; Kela pool-therapy provider list does not include Konnevesi).
- **Rautalampi pool temp** (not on municipal page or poster; LIPAS search returned nothing usable).
- **Sysmä pool temps** (the linked test report `https://sysma.fi/wp-content/uploads/2026/11/090438.pdf`, report 12.11.2026, is **beach water** — Sysmä winter-swimming place, water 4.4 °C — NOT the indoor pool; Sysmä got a €50,000 state grant for pool renovation, sysma.fi news 24.11.2026).

### Christmas

- Kitee 23.12/31.12/6.1 (kitee.fi page `https://www.kitee.fi/vespelin-aukioloajat` freshly crawled 2026-12-08 22:53 UTC — week confirmed Mon–Thu 14:30–20, Tue/Thu morning swim 6:15–8, Sat 11–17, Sun closed, Fri public session closed rest of 2026, ticket sales end 19:00 weekdays, pool −30 — but no Christmas list; web searches found nothing).
- Piispala all dates (ajankohtaista crawled 2026-12-08 22:41 UTC — avantouinti Wed 9.12, vesijumppa Thu 10.12, Tue morning swim ends 15.12, Jouluateria 9.12/16.12; pool page `https://piispala.fi/liikuntatilat/` crawled 2026-12-08 22:55 UTC gives pool facts only: 25 m 4-lane, diving pool 4 m, 7×12 m multi-pool, 5×8 m teaching pool, no hours/temps/Christmas).
- Virkku all Christmas dates.
- Kuhmo 28–30.12 (blocks unpublished; 31.12 closes by 16:00, exact time unpublished).
- Kinnula 23/24/25/31.12, 1.1, 6.1.
- Ikaalinen 23.12/31.12/1.1/6.1.
- Kunnonpaikka 31.12.
- Uusikaupunki 6.1.
- Katariina 1.1/6.1.
- Karhula 6.1 (kotka.fi page crawled 2026-12-08 06:17 UTC unchanged; cold pool +7 °C confirmed, eve rule → 23.12 closes 18:00).
- Luumäki all dates (page `https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto` crawled 2026-12-08 22:23 UTC unchanged — "YLEISET VUOROT 2026" Mon–Thu 14–19, Fri 10–17, Sat 8:30–13, Sun 10–14; no water-gym groups currently, virtual aquafit screen; searches found no Christmas hours).

### Other watch items

- **SaniFani demolition:** still no official confirmation; operator publishing hours through Feb 2027.
- **Tiera Resort operator outcome:** page `https://tieraresort.fi/uimahalli/` (crawled 2026-12-08 22:42 UTC) still operating as Tiera Resort, Mon/Wed/Fri 17–19, no exceptions listed, 17 m pool; web search found nothing on the 1.12.2026 council termination/renegotiation (note: "Tiera Oy" hits in search are an unrelated ICT company). Still a watch item, do not change venue status.

## Conflicts still open

- **Rautalampi pool length** — municipal page/poster say 8 m, catalogue/LIPAS 508202 says 16.6 m (catalogue entry read 2026-12-08 from `public/pilots/fi/catalog.v1.json` at HEAD 41bc0b69; LIPAS entry lists only length 16.6, no width; a 16.6 × 8 m pool with 4 lanes is physically sensible, but the operator page explicitly says length 8 m — unsettled, seed decision, needs phone call/on-site check).
- Kuhmo small-pool temp +31 (kuhmo.fi, wins) vs +30 (Suomi.fi, stale) — resolved operator-wins.
- Rautalampi address — resolved, Koulutie 14 wins (see above).
- Teuva wash/changing close 15 min vs 10 min on the same page (round 3, untouched).

## Adapters delivered (round 4)

Directory: `~/workspace/voltura-swim-work/adapters-2026-12-09/round4/finland/`

- `scripts/finnish-pool-hours-r4.mjs` — 4 parsers: `parseSaniFaniPool` (new), `parseIkaalinenPool` (new, two pages), `parseKinnulaR4Pool` (supersedes round 3), `parseRautalampiR4Pool` (supersedes round 3).
- `scripts/finnish-pool-hours-r4-registry.mjs` — same shape as round 3; Kinnula and Rautalampi entries supersede the round-3 entries on merge.
- `tests/finnish-pool-hours-r4.test.mjs` — 10 tests, all passing locally 2026-12-08/09. Fixtures reproduce only lines captured from the live pages 2026-12-08 (or research notes where flagged in the parser comments).
- `tests/fixtures/rautalampi-poster-2026-27.txt` — transcription of the season poster text as visually read 2026-12-08.
- `README.md` — per-venue status, edition window, Lenovo validation caveats.

Lenovo validation caveats: wordings reproduce research notes where byte-exact page text is unavailable; Ikaalinen week parsing and programme rows need raw-HTML confirmation; Rautalampi 6.1 rests on the poster image, not page text; Kinnula hours may be hall or swim hours (no pool-early-close rule found).

## Catalogue ids verified at HEAD (41bc0b69) via GitHub connector read-only + catalogue download

`fi-kylpyla-sanifani` (Kylpylä SaniFani), `fi-ikaalisten-kylpyla` (Ikaalisten kylpylä), `fi-sysman-uimahalli`, `fi-luumaen-palvelukeskuksen-allasosasto`, `fi-piispalan-uimahalli`, `fi-virkistysuimala-virkku`, `fi-kiteen-uimahalli-vespeli`, `fi-kuhmon-uimahalli`, `fi-kylpylahotelli-kunnonpaikka`, `fi-karhulan-uimahalli`, `fi-kotkan-uimala-katariina`, `fi-rautalammin-uimahalli` (address Koulutie 14, pool length 16.6, contact email minna.laitinen@rautalampi.fi — stale vs current page's Inna Kääriäinen, already noted round 3). Kinnula id `fi-uimahalli-heikinhalli` verified in round 3.
