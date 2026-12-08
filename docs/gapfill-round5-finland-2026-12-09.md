# Gap-fill round 5 — Finland

Date: 2026-12-08 (late evening CET). Research + adapter code only. NO GitHub writes, NO wiring, NO merges.

Targets were the round-4 leftovers only; no re-checking of already-resolved venues except where a new source changed the picture.

## Resolved this round

### Kuhmo 21–23.12 — RESOLVED (adapter built)

kuhmo.fi main page (`https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/`, crawled 2026-12-08 22:40 UTC) now publishes the 21.–27.12 block (hall hours): Mon 21.12 13.00–20.00, Tue 22.12 13.00–20.00, Wed 23.12 7.00–13.00, Thu 24.12 closed (jouluaatto), Fri 25.12 closed (joulupäivä), Sat 26.12 closed (tapaninpäivä), Sun 27.12 closed. The adapter emits swim closes (hall −30): Mon/Tue 13.00–19.30, Wed 7.00–12.30. 28–30.12 blocks still unpublished. 1.1 and 6.1 closed by the stated rule ("Juhlapyhinä halli on suljettu") — already recorded round 4, now encoded as dated closures in the adapter. 31.12 closes by 16:00 at the latest, no exact time — still not encoded.

### Karhula 1.1 — RESOLVED (adapter built)

Kymenlaakso welfare-region service directory `https://hyvinvointia.kymenhva.fi/palveluhakemisto/uimahallit/` (crawled 2026-12-08 23:02 UTC, text by Kotkan kaupunki) lists under Karhula exceptions: "Uudenvuodenpäivä — Suljettu 1.1.2027". Combined with the kotka.fi eve rule ("Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00") and Thu week hours 6.30–21.00 → hall closes 18.00, swim ends 17.30 (the "uintiaika päättyy 30 min ennen" rule is on the same page) → **31.12 swim open 6.30–17.30**. 6.1 still unknown (not listed). Side note: the same directory gives Karhula pool temps (25 m pool +26.5 °C, children's +27 °C, cold pool +5 °C) — but kotka.fi currently says "Huom! Kylmäallas toistaiseksi kiinni teknisen vian vuoksi!" — cold pool closed until further notice, contradicting the +5 °C listing. Do not publish the cold pool as open.

### Katariina 1.1/6.1 — still unknown, but narrower

The hyvinvointia directory's Katariina exceptions are unlabeled ("Suljettu" ×8, "11.00–18.00" ×2) and cannot be mapped to dates — unusable, as in round 4. kotka.fi "Poikkeusaukioloajat 2026" list still ends 26.12. The eve rule implies 31.12 closes 18:00 IF 1.1 is a closure, but 1.1 itself is unconfirmed for Katariina, so nothing encoded. Demolition Sep 2027 re-confirmed on the page.

### Ikaalinen 23.12/31.12/1.1/6.1 — RESOLVED as DERIVED (adapter built, flagged)

Two operator statements, both current on ikaalinenspa.fi: the Vesitropiikki page says "Vesitropiikkimme palvelee vuoden jokaisena päivänä!" (open every day of the year), and the week table is Mon–Sat 8:00–21:00, Sun 8:00–19:00. The only published exception for the season is 24.12 (8:00–20:00, Christmas programme page). No exception is published for 23.12, 31.12, 1.1 or 6.1, and the New Year events page lists a 31.12 party (LeeWings) with no pool-closure notice. Adapter therefore emits normal week hours for those four dates, each marked `derived: true`, as swim hours (hall −30, so close 20:30, not 21:00): 23.12 Wed 8–20:30, 31.12 Thu 8–20:30, 1.1 Fri 8–20:30, 6.1 Wed 8–20:30. The 24.12 programme row likewise emits 8:00–19:30 swim (hall 8:00–20:00). This is a derivation from an explicit operator claim, not a guess — but the 24.12 exception proves exceptions do happen, so **Lenovo must check for a published exception before wiring**. If Joakim prefers, drop the four derived records and keep only 24/25/26.12.

### Rautalampi pool length — RESOLVED: 16.6 m wins (seed fact)

The conflict (municipal page/poster "8 m" vs catalogue/LIPAS 16.6 m) is settled by the municipality's own tourism site, `https://visitrautalampi.fi/fi_FI/liikkeelle/sisaliikuntapaikat/rautalammin-uimahalli`: "Uimahallissa on kahdeksan metriä leveä neliratainen uima-allas. Altaan pituus on 16,6 metriä" — 8 m WIDE, 16.6 m long. LIPAS / uimahalliportaali agree: 16.6 × 8 m, area 132.8 m², depth 0.8–2 m, 4 lanes. The rautalampi.fi page text ("pituus on kahdeksan metriä") mixes up length and width. Seed should be length 16.6 m, width 8 m. Minor follow-on: depth — municipal page says deep end 1.8 m, LIPAS/visitrautalampi say ~2 m; keep LIPAS 0.8–2 m. Address: a third variant appeared — visitrautalampi.fi gives "Matti Lohen tie 4" alongside Koulutie 14 (LIPAS, tourism PDF) and Koulutie 16 (municipal site, poster). Round-4 recommendation (Koulutie 14) stands; the "Matti Lohen tie 4" variant is flagged for the seed decision, not re-litigated here.

### Teuva wash/close — still open, and the conflict is ON the live page

Current teuva.fi page (`https://teuva.fi/vapaa-aika-ja-matkailu/uimahalli-ja-kuntosali/`, crawled 2026-12-08 22:41 UTC) says BOTH: info bullet "Pesu ja pukutilat suljetaan 15 min. ennen sulkemisaikaa" AND the Järjestyssäännöt section "Allasosasto sulkeutuu 30 min ja pesutilat 10 min ennen sulkeutumisaikaa". The old site.teuva.fi pages carry the same split (15 min on the info page, 10 min in the rules). Neither value wins — the operator contradicts itself on its own current page. Seed decision / phone call needed; do not encode either. Bonus: the same page has a "Joulukuu ja tammikuun alun poikkeavat aukioloajat" IMAGE (`Uimahalli-joulukuu-tammikuun-alku-840x594.png`) — text fetch returns no readable content, so Teuva Christmas hours could not be read this round; needs a visual read on Lenovo or a browser session.

### Tiera Resort operator outcome — RESOLVED (watch item, no venue-status change)

Taivalkoski kunnanhallitus, meeting 1.12.2026 (via Kuntamonitori summary of the minutes, `https://kuntamonitori.fi/fi/hankinta/35271`, detected 4.12.2026): the council decided to **terminate the pool service agreement with Tiera Resort Oy** following the contract's notice period and terms, and authorised education services to define refined service needs/volumes and start negotiations with the pool service producer on future arrangements. The council noted there is only one pool-service producer in the area and the service is necessary for statutory duties (notably school swim teaching), so procurement can proceed as a direct award under procurement act §40. Decision unanimous. tieraresort.fi still lists the pool as operating, Mon/Wed/Fri 17–19, no exceptions — no service interruption is published. Outcome: termination + renegotiation, Tiera remains the only producer. Watch for the new agreement; do not change venue status. (Expedia notes hotel renovations 24.11–31.12.2026 affecting select guestrooms only, not the pool.)

### Kunnonpaikka 31.12 — partly resolved (fact only, no adapter)

The opening-hours page still lists Christmas hours only through 26.12. But the resort's own New Year packages (`https://kunnonpaikka.com/majoitu-ja-rentoudu/kylpylalomat/`) sell a 1-day package 31.12.2026–1.1.2027 and a 2-day package 31.12.2026–2.1.2027, both including "kylpylän vapaan käytön" (free spa use), a New Year's Eve buffet on 31.12 and dance tickets for 31.12 21:00–0:00. The spa is therefore almost certainly open on 31.12, but **no hours are published** — normal Thu 7:00–20:30 is implied, not stated. Recorded as a fact for the seed; no hours encoded.

### Luumäki — still no Christmas hours, but pool facts found (seed)

Page `https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto` unchanged (week Mon–Thu 14–19, Fri 10–17, Sat 8:30–13, Sun 10–14; no Christmas list). New seed facts from luumaki.fi "Muut liikuntapaikat": pool 15 × 5 m, depth 1.2–1.6 m, water 28.5 °C, hot tub and neck-massage points, counter-current unit. Note: huts.fi says ~27 °C — luumaki.fi (operator/municipality) wins at 28.5 °C. Contact: Anne Pylväläinen 040 583 3719 (operator: Sotiemme Luumäen Veteraanit ry). Christmas dates remain unknown.

### Kitee 24/25/26.12 — likely closed, aggregator-sourced, NOT adapter-grade

miunhyvinvointi.fi (regional service directory) lists for VesPeli: 6.12, 24.12, 25.12, 26.12.2026 closed. This fits the city's own pattern (news item 15.10.2026: 31.10, a public holiday, closed). BUT the miunhyvinvointi page mixes several service points' data (it also shows Kesälahden asiointipiste hours and a 1.1.2027 closure that cannot be attributed to VesPeli), so the attribution is not clean enough for an adapter. kitee.fi itself still publishes no Christmas list. Recorded as a likely-closed fact with the caveat; 23.12, 31.12, 1.1, 6.1 remain unknown. The Kitee online calendar (kitee.asio.fi) may hold the Christmas slots — worth a look on Lenovo/browser, not fetchable as text here.

### Uusikaupunki 6.1 — still unknown

The pool calendar (`https://uusikaupunki.fi/fi/uimahallin-kalenteri`, crawled 2026-12-08 23:02 UTC) runs only through week 53 (28.12–3.1): Mon 28.12 8–21:30, Tue 29.12 6–21:30, Wed 30.12 12–21:30, Thu 31.12 closed, Fri 1.1 closed, Sat 2.1 9–17:30, Sun 3.1 12–17:30 — all matching the published exceptions list. Week 1 (4–10.1.2027, incl. 6.1) is not published yet. The 2026 exceptions decision covers 2026 only, so the "every public holiday closed" pattern cannot be carried into 6.1.2027 without a source. Still unknown.

### Piispala — still no Christmas hours; week hours confirmed (seed facts)

No Christmas list anywhere (ajankohtaista, pool page, piispala-info all re-checked). Confirmed week hours from `https://piispala.fi/piispala-info/`: Tue 11.30–13.00 and 16.30–20, Thu 16.30–20, Sat 10–16; reception closed Mon. Tue morning session ends 15.12 (ajankohtaista). Pool facts re-confirmed: 25 m 4-lane (depth 1.2–4 m), diving pool 4 m, 7×12 m multi-pool, 5×8 m teaching pool. Christmas dates remain unknown.

### Virkku — still no Christmas hours

kauhajoki.fi Virkku page re-checked: week 28.9.2026–30.4.2027 (Mon/Tue/Thu 13–20, Wed 7–9 + 13–20, Fri 7–9 + 13–18, Sat 12–18, Sun closed; pool −30, wash −15) and the 17–18.12 renovation closure, but no Christmas list. Christmas dates remain unknown.

### Kinnula — Christmas list unchanged

`https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/aukioloajat.html` (crawled 2026-12-08 22:41 UTC) still ends at 30.12: Mon 21.12 14–20, Tue 22.12 14–20, Sat 26.12 10–18, Mon 28.12 14–20, Tue 29.12 14–20, Wed 30.12 14–20. 23/24/25/31.12, 1.1, 6.1 still unconfirmed. Note: 23.12 is a Wed — normal week would be 15.30–20, but the Christmas list deliberately replaces the week and does not include 23.12, so do not assume normal hours.

## Temps — confirmed still unpublished (phone-only)

- **Konnevesi therapy pool**: official page (`https://konnevesi.fi/vapaa-aika-ja-kulttuuri/vapaa-aika/sisaliikuntapaikat/terapia-allas/`) gives size 6 × 3.5 m, adjustable depth, €25/h, booked via Asio — no temperature anywhere. Still phone-only.
- **Rautalampi pool temp**: no temperature on the municipal page, poster, LIPAS (temp 0) or huts.fi ("—"). Still phone-only.
- **Sysmä pool temps**: official page (`https://sysma.fi/uimahalli/`) gives week hours (Tue–Fri 7–9 + afternoons, Sat 10–15; Mon/Sun/public holidays closed; pool −30) and a water-test report link, but no temperatures. LIPAS: adult pool 17 m, children's 10 m, "lämmin terapia-allas" (warm therapy pool) — no numbers. Still phone-only.

## Adapters delivered (round 5)

Directory: `~/workspace/voltura-swim-work/adapters-2026-12-09/round5/finland/`

- `scripts/finnish-pool-hours-r5.mjs` — 3 parsers: `parseKuhmoR5` (21–27.12 week block + rule-based 1.1/6.1 closures; emits swim closes, hall −30), `parseKarhulaR5` (31.12 swim 06:30–17:30, hall closes 18:00, + 1.1 closed, from kotka.fi eve rule + hyvinvointia exception), `parseIkaalinenR5` (week + Christmas programme; 23.12/31.12/1.1/6.1 marked `derived: true`; emits swim closes, hall −30).
- `scripts/finnish-pool-hours-r5-registry.mjs` — registry entries; Ikaalinen SUPERSEDES the round-4 entry, Kuhmo and Karhula are new.
- `tests/finnish-pool-hours-r5.test.mjs` — 13 tests, all passing locally 2026-12-08/09 (`node --test`). Fixtures reproduce only lines captured from the live pages 2026-12-08. No dependencies — plain Node built-ins only.
- `README.md` — per-venue status, edition window, Lenovo validation caveats.

Lenovo validation caveats: Kuhmo — confirm raw-HTML layout of the week blocks; Ikaalinen — the four derived records MUST be checked against a published exception before wiring (drop them if unsure); Karhula — confirm the hyvinvointia 1.1.2027 closure is still listed and the eve rule still applies; Teuva Christmas image needs a visual read; Kitee calendar (kitee.asio.fi) needs a browser look.

## Still unknown

Christmas: Kitee 23.12/31.12/1.1/6.1 (24/25/26 likely closed, aggregator only), Piispala all dates, Virkku all dates, Kuhmo 28–30.12 (31.12 closes by 16:00, exact time unpublished), Kinnula 23/24/25/31.12 + 1.1/6.1, Kunnonpaikka 31.12 hours (open, hours unpublished), Uusikaupunki 6.1, Katariina 1.1/6.1, Karhula 6.1, Luumäki all dates, Teuva Christmas (image-only source, unread). Temps: Konnevesi, Rautalampi, Sysmä (all phone-only). SaniFani demolition still unconfirmed. Teuva wash/close 15 vs 10 min — operator contradicts itself on its own live page, needs a phone call or seed decision.
