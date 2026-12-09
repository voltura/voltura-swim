# Iceland — North & East (36 venues + Forest Lagoon) — Research report

**Checked: 2026-12-08. No GitHub writes made (research only).**

## Method & caveats
- Official municipal/operator pages only as fact. Aggregators (sundlaugar.is, laug.is, Visit North Iceland) only as leads, or explicitly flagged where sole source.
- `browser.open` hit upstream 429 rate-limiting repeatedly; Dalvík / Hrafnagili / Þelamörk / Grenivík / Svalbarðsströnd official pages could not be fetched directly in that batch, but search-result text from those same official domains supplied the data (cited as such).
- Unknown = unknown. Christmas/New Year hours unpublished for most small pools — only Akureyri (main pool), Hrafnagili, Laugum, Vök Baths, Earth Lagoon and (2025-pattern only) Glerárlaug publish them.
- Catalogue baseline (`/tmp/is-venues.json`, catalog.v1.json, 149 venues, generated 2026-12-08) already holds most pool lengths and phone/email contacts, mostly sourced from laug.is. Repeated below only where confirmed or corrected; new/conflicting values flagged.
- **Forest Lagoon = Skógarböðin**: confirmed — IS in the catalogue under Eyjafjarðarsveit as `is-skogarbod` (forestlagoon.is, 585 0090). Not a missing venue.

## Per-venue findings
Legend: `—` = not published / not found on official pages checked. Temps °C. Hours are public swim hours unless stated.

### Akureyri (6000)

**1. Sundlaug Akureyrar** — Skólastígur 4, 461 4455, sund@akureyri.is — akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar (updated 24 Nov 2026)
- Hours: Winter 29 Aug–30 May Mon–Fri 06:45–21:00, Sat–Sun 09:00–19:00. Summer 31 May–28 Aug Mon–Fri 06:45–21:00, Sat 08:00–21:00, Sun 08:00–19:30.
- Christmas/New Year (published): 23 Dec 06:45–18:00; 24 Dec 06:45–12:00; 25 Dec closed; 26 Dec 11:00–19:00; 31 Dec 06:45–12:00; 1 Jan 2027 closed. (27–30 Dec not listed; 2025 municipal notice gave 27 Dec 08:00–21:00, 28 Dec 08:00–19:30, 29–30 Dec 06:45–21:00 — do not carry forward as 2026 fact.)
- Pools: 2× outdoor 25 m, 1× indoor 12.5 m (indoor refurbished, reopened late summer 2026; ramp + overflow edges; weekdays heavily booked for lessons/groups, closes ~1 h before site, weekends open to public). 4 outdoor hot tubs + 1 warm indoor pot; large hot tub 38 °C. Lanes/temp per pool: —.
- Indoor/outdoor: both. Sauna: yes (steam bath; sauna on 2nd floor per accessibility audit). Hot tub yes. Gym: —. Classes: yes — pregnancy swim, baby swim, school swim, swim gymnastics, aqua-Zumba, rehab (indoor pool). Baby swim: yes. Diving tower: —. Cafe: —. Relax/spa: sunbathing area + artificial-grass play area in summer.
- Accessibility (detailed, official): good wheelchair access to changing rooms; dedicated changing rooms for people needing assistance; private changing room on 2nd floor, lift between floors, lockable lockers, movable bench, hand shower with support handle, support handles at WC, open to anyone on request; sling hoist available; chair lift to indoor pool, both outdoor pools and large hot tub (38 °C). Conflict: older GodAdgang audit says indoor pool (basement) has no lift access and portable lift cannot reach old hot tubs — verify on site before asserting full access.
- Access: public, single/period cards, same tariff as other Akureyri pools (adult 1,400 kr, child 6–17 310 kr, 2026). Booking not required.

**2. Glerárlaug** — Höfðahlíð, 462 1539, glerarlaug@akureyri.is (catalogue/laug.is gives sund@akureyri.is) — akureyri.is/ithrottir/sundlaugar/glerarlaug (updated 28 Sep 2026; Apr 2025 crawl stale — do not use)
- Hours: Winter 24 Aug–2 Jun Mon–Fri 06:45–08:00 and 16:00*–21:00, Sat–Sun 09:00–14:30. Summer 3 Jun–23 Aug Mon–Fri 06:45–21:00, Sat–Sun 09:00–14:30. *Winter weekday afternoons: outdoor area only 16:00–18:00 (pots + sauna); pool itself opens 18:00.
- Christmas/New Year 2026: unpublished. Only 2025 pattern (akureyri.is, 19 Dec 2025; Visit Akureyri Christmas PDF 2025): 23 Dec 06:45–13:00, 24 Dec 06:45–12:00, 25–26 Dec closed, 27–28 Dec 09:00–14:30, 29–30 Dec 06:45–21:00, 31 Dec 06:45–12:00, 1 Jan closed. sundlaugar.is repeats similar dates without a year — lead only.
- Pools: indoor 16.7 m (catalogue had no length — now confirmed). Lanes/temp: —.
- Indoor pool; outdoor area: 2 hot massage tubs, wading pool, cold tub, sauna. (One source calls it "steinagufa"/stone steam — official page says sauna; no steam bath confirmed.) Gym/classes/baby/diving/cafe: — (school swim pool; no cafe).
- Accessibility: good wheelchair access to changing rooms; pool lift in place; portable lift for outdoor tub area was "expected" (2025 text) — confirm whether installed.
- Access: public, municipal tariff as above.

**3. Sundlaugin Hrísey** — Austurvegi 5, 630 Hrísey, 461 2255 — akureyri.is/ithrottir/sundlaugar/sundlaugin-i-hrisey (also hrisey.is/en/what-to-do/geothermal-pool)
- Hours: Winter 17 Aug–5 Jun Mon–Thu 15:00–19:00, Fri 15:00–18:00, Sat–Sun 13:00–16:00. Summer 6 Jun–16 Aug Mon–Fri 10:30–19:00, Sat–Sun 10:30–17:00. (Second municipal page gives winter from 19 Aug / summer to 1 Jun — 1–2 day boundary drift; use pool page.)
- Christmas/New Year: published via sundlaugar.is (mirroring municipal data, year not stated): 23–26 Dec closed, 27 Dec 13:00–16:00, 28 Dec 13:00–16:00, 29 Dec 15:00–19:00, 30 Dec 15:00–19:00, 31 Dec–1 Jan closed. Second source (hrisey.is) gives different pattern (27 Dec 15:00–18:00, 28–29 Dec 13:00–16:00, 30 Dec 15:00–19:00) — conflict, verify with Akureyri before publishing. Closed 1 May, 17 Jun, Verslunarmannahelgi.
- Pools: outdoor 12.5 × 6 m, ~30–32 °C; children's pool; hot tub 38–40 °C; cold tub ~11 °C (summer only). Lanes: —.
- Outdoor. Sauna: infrared sauna + steam bath (municipal sports-centre page). Hot tub yes. Gym: yes — fitness room in sports centre. Classes/baby/diving/cafe: —.
- Accessibility: —. Access: public; swimwear/towel rental; sun loungers free in summer.

**4. Sundlaugin í Grímsey** — Vallargata, 611 Grímsey, 461 3155 (catalogue also lists 467 3155 via laug.is), sund@akureyri.is — akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey (updated 4 Sep 2026)
- Hours: 1 Oct–14 May Mon–Fri 17:00–18:15; 15 May–30 Sep Mon–Fri 17:30–18:45; closed Sat–Sun. Holidays: different hours, see notice in Grímsey shop. Christmas: unpublished.
- Pools: indoor 12.5 m (12.6 × 6 m per sundlaugar.is); hot tub; cold plunge; steam bath (per sundlaugar.is). No geothermal on island — all water heated. Lanes/temp: —.
- Indoor. Sauna: — (steam bath only, per secondary). Hot tub yes. Gym/classes/baby/diving/cafe: —.
- Accessibility (detailed, official): no dedicated facilities for disabled people; a wheelchair can move around indoors. Children <10 only with a swimmer aged 15+ (max 2 per adult unless parent/guardian).
- Note: pool closed 24 Oct 2025 for maintenance, reopening expected Nov 2025 — no 2026 closure notice found; assume open, verify by phone.

### Norðurþing (6100)

**5. GeoSea Sjóböð** — Vitaslóð 1, 640 Húsavík, 464 1210, geosea@geosea.is — geosea.is (prices: geosea.is/en/prices)
- Hours: 1 Jun–31 Aug daily 10:00–24:00 (bathing to 23:45); 1 Apr–31 May & 1–30 Sep daily 10:00–22:00; 1 Oct–31 Mar daily 12:00–22:00 (bathing to 21:45). Note: operator homepage currently also shows "Mon–Thu 16:00–22:00, Fri–Sun 12:00–22:00" in one crawl and a closure notice "closed 12–16th" (month/year cut off) — verify current winter hours + any closure before publishing. Christmas: unpublished.
- Pools: geothermal sea baths, 38–39 °C, outdoor cliffside pools (no lap pool). Lanes: n/a.
- Outdoor. Sauna: not listed on operator pages checked (—; do not assert absent). Hot tub: n/a (pools are the bathing). Gym/classes/baby/diving/cafe: —. Relax: yes, bathing facility with view over Skjálfandi Bay.
- Accessibility: reduced-price ticket for disabled guests (ID at reception); step-free detail —.
- Access: timed-entry booking online strongly advised; e-ticket for date/time, no guaranteed entry if slot missed; refunds 100% >3 days, 50% 1–3 days, none <24 h. Prices (operator, Icelandic page): adult 7,490 kr, child 6–16 3,990 kr, 0–5 free, senior/disabled/student 5,190 kr; towel 1,590, swimsuit 1,290, bathrobe 2,790. Price conflict: operator English price list shows lower figures (adult 6,490 / child 3,290 in one third-party check) — verify in booking flow.

**6. Heiðarbær** — Heiðarbær, 641 Húsavík, 464 3903, bjarmi68@gmail.com — heidarbaer.is/sundlaug
- Hours: summer only, 15 Jun–31 Aug, daily 10:00–22:00. Outside season: occasional opening days announced on Facebook; winter = phone ahead. Restaurant 18:00–20:30 in season. Campsite 15 Jun–31 Aug. Christmas: closed (out of season).
- Pools: small outdoor pool (size/temp —; "small enough to cross in a few strokes"), 1 hot tub. Lanes: n/a.
- Outdoor. Sauna: no (per third-party summary; operator page lists only pool + hot tub, sun loungers, floats/toys). Hot tub yes. Gym/classes/baby/diving: —. Cafe/restaurant: yes (pizzas, burgers, snacks, coffee, ice cream).
- Accessibility: —. Access: public day visitors; adult 1,200 kr, child 6–16 500 kr, 0–6 free, senior/disabled 900 kr; shower 500 kr, swimsuit/towel rental 500 kr each. No booking mentioned.

**7. Sundlaug Húsavíkur** — Laugarbrekka 2, 640 Húsavík, 464 6190, sundlaug@nordurthing.is — nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur (also /is/moya/page/opnunartimar-stofnana)
- Hours (official, "Opnunartími 2026"): Mon–Thu 07:15–20:15, Fri 07:15–17:45, Sat–Sun 10:00–16:15. Conflict: North Iceland / older sources give summer weekdays 06:45–21:00, weekends 10:00–18:00; winter weekdays 06:45–09:30 & 14:30–21:00, weekends 11:00–16:00 — superseded by 2026 municipal page; use latter, flag conflict. Christmas: unpublished (Easter 2026 per sundlaugar.is PDF: 10:00–14:00 Maundy Thu–Sat, 10:00–16:15 Easter Mon).
- Pools: 16.67 m (catalogue length confirmed); small children's pool, warmer; 2 hot tubs, one massage tub; 1 large slide (+2 small in summer). Lanes/temp: —.
- Indoor/outdoor: — (not stated; pool is indoor per most listings — do not assert). Sauna: —. Hot tub yes. Gym: —. Classes: swim lessons (school + adult courses, preschool courses late May). Baby/diving/cafe: —.
- Accessibility: —. Contact: manager Harpa Steingrímsdóttir, 464 6196. Access: public; ~76,000 visits/year incl. school swimming.

**8. Sundlaug Raufarhafnar** — Skólabraut, 675 Raufarhöfn, 694 4554, manouck@nordurthing.is (also sport@raufarhofn.is) — nordurthing.is facility page + /is/moya/page/opnunartimar-stofnana
- Hours: Summer 1 Jun–1 Sep Mon–Fri 14:00–19:30, Sat–Sun 12:00–16:30. Winter Mon/Wed/Fri 17:00–19:30, Sat 14:00–16:30. Conflict: Norðurþing institutional-hours page says winter Mon/Wed/Fri 17:00–19:00; pool's own Facebook (29 Aug 2026) says 17:00–19:30 — use 19:30, flag.
- Pools: indoor pool (length —; catalogue has none). Lanes/temp: —.
- Indoor. Sauna: yes (listed; closed outside public swim hours). Hot tub: — (not stated; sundlaugar.is says steam bath, gym, sports hall). Gym: yes — key-card access daily 06:00–22:00 (pool/changing rooms/sauna stay closed outside swim hours). Classes/baby/diving/cafe: —.
- Accessibility: —. Access: public swim hours as above; gym/sports hall via key card bought at Raufarhöfn town hall on weekdays. Christmas: unpublished.

### Fjallabyggð (6250)

Official page fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar — **hours published as images/PDF only** (winter-hours image + "Vetraropnun 2025-2026" PDF at fjallabyggd.is/static/files/2025/Myndir/imf-opnun-2025-2026-v4.pdf). Text below is from sundlaugar.is mirroring the municipal timetable + municipal news item — flag as needing visual verification against image/PDF before use as fact. Christmas hours are in an image on official page ("Opnunartímar um jól og áramót") — unreadable in text fetch; unconfirmed.

**9. Sundlaug Ólafsfjarðar** — Tjarnarstíg 1, 625 Ólafsfjörður, 464 9250 / 866 9136, olosund@fjallabyggd.is (catalogue email skarphedinn@fjallabyggd.is is a personal address — prefer olosund@)
- Hours (sundlaugar.is mirror): Winter Mon 06:30–08:10 & 13:10–19:45, Tue 06:30–19:45, Wed 06:30–08:10 & 09:10–19:45, Thu 06:30–19:45, Fri 06:30–11:00 & 13:10–19:45, Sat 10:00–14:00, Sun 14:00–18:00. Summer Mon–Fri 06:30–19:00, Sat–Sun 10:00–18:00. Gaps are school swimming (pool closed to public then). Municipal news: Tue/Thu extended opening to 20:00 in Ólafsfjörður — conflicts with 19:45 close; verify.
- Pools: outdoor 8 × 25 m; 2 hot tubs 38 °C (with massage) and 40 °C; waterfall pool ("fosslaug"), children's pool; 2 slides (3.5 m snake + 52.5 m black-hole). Lanes: —.
- Outdoor. Sauna yes, cold tub yes. Hot tub yes. Gym: yes (fitness room). Classes/baby/diving/cafe: —. Accessibility: —. Sales end 15 min before closing.

**10. Sundlaug Siglufjarðar (Sundhöllin)** — Hvanneyrarbraut 52, 580 Siglufjörður, 464 9170 / 866 9136, siglosund@fjallabyggd.is
- Hours (sundlaugar.is mirror, winter 2 Sep–31 May): Mon 06:30–19:45, Tue 06:30–08:30 & 12:00–19:45, Wed 06:30–12:30 & 13:30–19:45, Thu 06:30–08:30 & 13:30–19:45, Fri 06:30–19:45, Sat 14:00–18:00, Sun 10:00–14:00. Summer 7 Jun–31 Aug Mon–Fri 06:30–19:00, Sat–Sun 10:00–18:00. Municipal news: Tue/Thu extended to 20:30 in Siglufjörður — conflicts with 19:45; verify. 17 Jun closed.
- Pools: indoor 10 × 25 m; outdoor large hot tub with massage, cold tub. Lanes/temp: —.
- Indoor pool + outdoor tub area. Sauna yes (outdoor). Hot tub yes. Gym: yes (fitness room + multi-use sports hall). Classes/baby/diving/cafe: —. Accessibility: —. Note: renovation works in progress in 2026 ("new materials around pool basin and changing rooms; area being redesigned") — check for closures.

### Dalvíkurbyggð (6400)

**11. Bjórböðin (Beer Spa)** — Öldugata 22, Árskógssandur, 621 Dalvík, 414 2828 / 699 0715, bjorbodin@bjorbodin.is — bjorbodin.is (operator site reachable via search cache; "401" in task brief could not be reproduced from search results — possibly a booking endpoint, not homepage)
- **CRITICAL CONFLICT — do not publish hours until verified**: operator opening-hours page says SPA & outdoor tubs Fri & Sat 12:00–20:00, restaurant/bar Fri & Sat 12:00–22:00, Sun 13:00–20:00; operator homepage says Thu 16:00–21:00, Fri–Sat 12:00–21:00. Visit Akureyri "Summer Activities and Opening hours 2026" PDF says: "Beer Spa: Kaldi Beer Spa, Árskógssandur 4142828 — Closed through 2026 and into 2027 due to major renovations, including new accommodation and expanded experience packages." Cannot both be true; operator site may show stale/pre-renovation hours or partial reopening. Needs direct check (phone/operator) by parent.
- Offer: 7 private wooden beer tubs, 25–30 min soak + 20–25 min relaxation room; couples bath 19,900 kr, single 14,900 kr; outdoor area with hot tubs; restaurant & bar; Hotel Kaldi nearby. No lap pool. Lanes n/a.
- Sauna: —. Hot tub: yes (outdoor tubs). Gym/classes/baby/diving: n/a. Cafe/restaurant/bar: yes. Accessibility: —.
- Access: booking required (timed private tubs, book on bjorbodin.is; small venue, sells out). Age: under-20s welcome in bath (bath water contains no alcohol); draught beer at tub only 20+; under-16s with an adult.

**12. Fjöruböðin á Hauganesi** — Hafnargata 6, 621 Hauganes, fjorubodin@fjorubodin.is, 892 9795 (contact Elvar Reykjalín, via Visit Akureyri) — fjorubodin.is/hauganes-beach (operator: Ektaböð ehf, kt. 490922-0670)
- Hours: daily 09:00–20:00, all year. Tubs cool automatically after 20:00; use outside hours only by prior arrangement with named responsible person. Christmas: unpublished (no exception stated — assume daily hours, verify).
- Pools: no lap pool — 3 large hot tubs set in sand + heated hot-water boat ("Viking ship" tub) on Sandvík beach; steam bath with ocean view; changing rooms/showers/toilets. Temps: —.
- Outdoor. Sauna/steam: yes (steam bath). Hot tub yes. Gym/classes/baby/diving/cafe: —. Accessibility: — (beach site, unstaffed, video-monitored; guests bathe at own risk).
- Access: pay online at fjorubodin.is (day pass; booking page also sells it as 90-min session — conflict: operator homepage says "access valid for the day", booking engine says 90-min session; flag). Adult 13+ 2,800 kr, child 6–12 1,000 kr, 0–5 free. No booking required within hours.

**13. Sundlaug Dalvíkur** — Svarfaðarbraut 34, 620 Dalvík, 460 4940, sundlaug@dalvikurbyggd.is — dalvikurbyggd.is/thjonusta/fjolskyldan/ithrottir-og-tomstundir/ithrottamannvirki/throttamidstod-sundlaug-dalvikur
- Hours: same all year — Mon–Thu 06:15–20:00, Fri 06:15–19:00, Sat 09:00–17:00, Sun 11:00–17:15 (changed 1 Jul 2025). Gym same except Sat–Sun 09:00–17:00. Christmas: unpublished (Easter 2026: 10:00–18:00 daily per sundlaugar.is PDF).
- Pools: 12.5 × 25 m; hot tubs; children's + relaxation pool; waterslide; water mushroom; steam bath. Lanes/temp: —.
- Indoor/outdoor: — (pool hall; outdoor area not stated). Sauna: new sauna opened 21 Oct 2026 (municipal news: seats 6–8, automatic water system, view south into Svarfaðardalur). Steam bath ("eimbað") closed for repairs since 19 Jan 2026, no reopening date (per Saunologist summary of municipal notice — verify). Hot tub yes. Gym: yes, well-equipped, in sports centre. Classes/baby/diving/cafe: —. Accessibility: —.
- Access: public; adult 1,400 kr (2026 tariff), child 500 kr per secondary sources. Single/period cards.

### Eyjafjarðarsveit (6513)

**14. Skógarböðin / Forest Lagoon** — Vaðlaskógur, 605 Akureyri, 585 0090, info@forestlagoon.is (email from secondary source, not verified on operator homepage snippet) — forestlagoon.is
- Hours: operator homepage: every day 10:00–midnight, out of water by 23:30. Conflict: sundlaugar.is + Guide to Iceland say 09:00–midnight (and 2027 seasonal hours 10:00–23:30 Jan–May/Sep–Dec, 09:00–23:30 Jun–Aug per Guide to Iceland). Use 10:00–24:00 as operator-primary, flag. Christmas: unpublished.
- Pools: 2 geothermal pools, larger 530 m² + smaller 330 m², both ~37 °C (operator homepage). Conflict: operator FAQ says 830 m² pool at 37–39 °C + warmer pool 39–41 °C + cold pool ~12 °C; terms say 37–40 °C. Cold pool 11 °C (homepage). No lap pool/lanes.
- Outdoor (forest slope above Eyjafjörður). Sauna: Finnish dry sauna ~80 °C, ~20% humidity, swimsuits required, fjord view. Hot tub: n/a (pools are the bathing). Gym/classes/baby/diving: —. Cafe: Skógur Bistro (light dishes, fireplace, terrace; open to 21:00, 22:00 Fri–Sat per secondary). Relax/spa: yes — spa, 3 swim-up bars.
- Accessibility: —. Access: timed-entry tickets online (Warm 7,490 kr; Calm 10,150 incl. drink+towel; Delight 11,210 incl. 2 drinks+towel; youth 13–15 / child 6–12 3,790 kr, last entry 18:30; 5 and under free, last entry 18:30). Booking recommended; walk-ins subject to availability. Children <12 not allowed after 20:00 per one secondary source (conflicts with 18:30 last-entry rule — flag). Towel rental 1,400 kr. Free shuttle from Akureyri harbour/city centre (seasonal).

**15. Sundlaugin Hrafnagili** — Hrafnagilsskóli, 605 Akureyri, 464 8140, sundlaug@esveit.is — esveit.is/eyjafjardarsveit/thjonusta/ferdathjonusta/sundlaug-eyjafjardarsveitar
- Hours: Summer from 30 May 2026 Mon–Fri 06:30–22:00, Sat–Sun 10:00–20:00. Winter from 22 Aug 2026 Mon–Thu 06:30–08:00 & 14:00–22:00, Fri 06:30–08:00 & 14:00–19:00, Sat–Sun 10:00–19:00.
- Christmas/New Year (official page): Þorláksmessa 10:00–14:00; Aðfangadagur 09:00–11:00; Jóladagur closed; Annar í jólum closed; Gamlársdagur closed; Nýársdagur closed. Other red days: weekend hours apply.
- Pools: 10 × 25 m, ~30 °C (per sundlaugar.is); hot tub, wading pool, large slide, steam bath. Lanes: —.
- Indoor/outdoor: — (sports centre pool). Sauna: steam bath yes; dry sauna —. Hot tub yes. Gym: yes (per secondary listings; gym weekdays 08:00–15:00 per one source — unverified). Classes/baby/diving/cafe: —. Accessibility: —.
- Access: public; e-cards purchasable online (municipal e-shop). Campsite next door.

### Hörgársveit (6515)

**16. Heiti potturinn á Hjalteyri** — Hjalteyri, 604 Akureyri — catalogue website horgarsveit.is/is/mannlif/ferdathjonusta/gisting (municipal accommodation page, not a pool page)
- Checked-and-absent: no official operator page, hours, price, temp or contact found. Only leads: a hot tub on the shore at Hjalteyri, run by Strýtan dive centre — "ask for permission / pay for access" (Epic Iceland, 2022); Hörgársveit accommodation page mentions "heitur pottur í fjörunni" (hot tub on the shore) at Hjalteyri. No booking channel, no hours. Recommend: keep as minimal venue with hours/contact null, or confirm with Strýtan / Hörgársveit before publishing; do not invent hours.
- Pools: 1 hot tub only. All other fields: —.

**17. Þelamörk (Jónasarlaug)** — Þelamerkurskóli, 604 Akureyri, 460 1780, sundlaug@horgarsveit.is — horgarsveit.is/is/thjonusta/ithrottir-og-tomstundarstarf/ithrottamidstodin-a-thelamork (mirror: jonasarlaug.is)
- Hours: Winter 24 Aug–5 Jun Mon–Thu 16:00–22:30, Fri closed, Sat 11:00–18:00, Sun 11:00–22:30. Summer 6 Jun–23 Aug Sun–Thu 11:00–22:00, Fri–Sat 11:00–18:00. Red days 11:00–18:00 (Maundy Thu, Good Fri, Easter Sun/Mon, First Day of Summer, 1 May, Ascension, Whit Sun/Mon, Verslunarmannahelgi Sun/Mon); 17 Jun closed.
- Christmas: municipal news 21 Dec 2025 gives 23 Dec 16:00–22:30, 24 Dec 10:00–12:00, 25–26 Dec closed, 31 Dec 10:00–12:00, 1 Jan closed — dated 2025; 2026 Christmas unpublished. Do not carry forward as 2026 fact without verification.
- Pools: main outdoor pool 33–35 °C (one of Iceland's warmest); 2 hot tubs 38–40 °C and 40–42 °C; wading pool 35–37 °C (summer; second source says 37–39 °C — flag); slide landing pool 36–38 °C; steam bath 44–46 °C; cold tub. Length/lanes: — (catalogue lists no length; leisure pool, not lap pool).
- Outdoor. Sauna: steam bath yes; dry sauna —. Hot tub yes. Gym/classes/baby/diving/cafe: — (slide yes). Accessibility: —.
- Access: public; online access purchase ("Kaupa aðgang" on municipal page); 2026 price list on page (amounts not captured in snippet — re-read needed). Note: older sources (2024) show winter Fri 17:00–20:00 — superseded by current "Fri closed".

### Svalbarðsstrandarhreppur (6601)

**18. Sundlaug Svalbarðsstrandar** — Svalbarðseyri, 606 Akureyri, 464 5500 (municipal office), postur@svalbardsstrond.is — svalbardsstrond.is/is/thjonusta/ithrottir-tomstundir/sundlaug
- Hours: summer only. 2026: reopened 1 Jul after renovations (new hot tub, deck, windbreak); Sun–Thu 16:00–20:00. Last day of summer season Mon 31 Aug 2026; September weekends only Sat–Sun 12:00–16:00. Winter: closed (no winter hours published). Christmas: closed.
- Pools: 6 × 12.5 m, depth 0.8–1.2 m; 1 hot tub (new 2026). Temp: —. Lanes: n/a.
- Outdoor (school pool). Sauna: no. Hot tub yes. Gym/classes/baby/diving/cafe: —. Accessibility: —.
- Access: public, free of charge ("Engin gjaldtaka") during public hours. Children <10 with a swimmer 15+ (max 2 per adult unless parent/guardian).

### Grýtubakkahreppur (6602)

**19. Sundlaugin Grenivík** — Grenivík, 610, 414 5420, bjornandri@grenivik.is (manager Björn Andri Ingólfsson, gsm 699 4092) — grenivik.is/is/thjonusta/ithrottir-tomstundir/sundlaug + hours page grenivik.is/is/moya/news/sundlaug-opnunartimi
- Hours: Winter from 1 Nov 2026: Mon 16:00–19:00, Tue 08:00–10:00 & 16:00–19:00, Wed 16:00–19:00, Thu evening 17:00–21:00, Fri 16:00–19:00, Sat–Sun 11:00–15:00. Summer (from 5 Jun): Mon–Fri 09:00–19:00 (North Iceland says 11:00–19:00 — conflict, use municipal), Sat–Sun 10:00–18:00. Closed 17–21 Aug 2026 for cleaning/maintenance (past). Christmas: unpublished.
- Pools: outdoor 8 × 16.67 m, ~29–30.5 °C; large hot tub 39 °C; wading pool 37 °C, 30 cm deep; cold tub 7 °C (one source says 12 °C — flag). Lanes: —.
- Outdoor pool + indoor sports centre (reception, showers/changing, sauna, gym, built 2005; new tub facility Dec 2020). Sauna yes. Hot tub yes. Gym yes. Classes/baby/diving/cafe: —.
- Accessibility (detailed, official): significantly improved summer 2022 — electric door openers, improved shower facilities, portable pool lift purchased.
- Access: public; 2026 tariff on municipal site (adult price truncated in snippet — re-read needed). Campsite adjacent.

### Skútustaðahreppur (6613)

**20. Illugastaðir** — Illugastaðir, Fnjóskadalur, 607 Akureyri, 462 6199, illugastadir@simnet.is — illugastadir.is/sundlaugin
- Hours: summer only. 2026 season 10 Jun–22 Aug (last day Sat 22 Aug). From 4 Aug: daily except Thu 12:00–16:00 (may stay to 16:30). Earlier summer 2026 (per union notice): Fri 12:00–16:00, Sat–Wed 11:00–17:00, Thu closed — internal inconsistency between operator page versions; use operator page's late-season hours and flag. Winter/Christmas: closed.
- Pools: outdoor 16.5 m; 2 hot tubs; sunbathing area. Temp/lanes: —.
- Outdoor. Sauna: —. Hot tub yes. Gym/classes/baby/diving/cafe: —. Accessibility: —.
- Access: public (holiday-home settlement, open to all); adult 1,200 kr, senior/disabled 600 kr, child 6–16 400 kr; 10-visit cards available (not valid for groups, usable within one family). Extra openings announced on settlement's Facebook page.

**21. Earth Lagoon Mývatn** (formerly Mývatn Nature Baths / Jarðböðin við Mývatn) — Jarðbaðshólar, 660 Mývatn, 464 4411, info@jardbodin.is — earthlagoon.is
- Names: current English name Earth Lagoon Mývatn; Icelandic name Jarðböðin retained; former English name Mývatn Nature Baths. Closed 1 Jan 2026 for full rebuild, reopened summer 2026 — reopening date conflicts: operator announcement 27 Jul 2026 vs secondary sources saying 9 Jul 2026; flag. Same operator, phone and jardbodin.is email unchanged.
- Hours: usually daily 12:00–22:00 (from 1 Sep; summer to 23:00 per Guide to Iceland — flag). Christmas/New Year (operator): 24 Dec 12:00–16:00, 25 Dec 12:00–16:00, 31 Dec 12:00–16:00, 1 Jan closed. Occasional early closures posted on site (e.g. closed 16:00 Fri 27 Nov; closed 16:30 Fri 21 Nov, reopened 13:00 Sat 22 Nov — dates from operator notices, year not stated in snippet).
- Pools: milky-blue geothermal lagoon, 36–40 °C (secondary sources; operator page snippet gives no temp — flag as secondary), sulphur-rich, chlorine-free; hot tub; steam bath / steam cave; new fissure-style pool section (2026). No lap pool. Lanes n/a.
- Outdoor lagoon + indoor facilities. Sauna: steam bath yes; dry sauna —. Hot tub yes. Gym/classes/baby/diving: —. Cafe: Earth Bistro (discount with Signature/Exclusive). Relax: Exclusive tier has private lagoon, relaxation area with fireplace.
- Accessibility: — (not published; Exclusive tier min. age 20).
- Access: online booking, dynamic pricing by time of day/attendance. Earth Essential from 7,900 kr (operator homepage also shows "from 7,400 kr" in one crawl — conflict), Signature from 9,900 kr (towel, drink, Lava changing rooms, bistro discount), Exclusive from 52,000 kr pp (private changing room for 2, towels/robes, Prosecco). Children 5 and under free with adult; teens 13–15 from 3,900, children 6–12 from 2,500 (Essential). Swimsuit rental 1,100 kr, towel 1,200 kr.

**22. Sundlaugin á Laugum** — Laugar, Reykjadalur, 650, 862 3822, sundlaugin@thingeyjarsveit.is (manager Magnús Már Þorvaldsson, 862 1398) — thingeyjarsveit.is/is/thjonusta/stofnanir/sundlaugar-og-ithrottahus/sundlaugin-a-laugum
- Hours: Summer 1 Jun–31 Aug (municipal page says to 18 Aug; sundlaugar.is/Facebook say to 31 Aug, with cleaning week 1–6 Sep 2026 — use 1 Jun–31 Aug, flag) daily 10:00–21:00. Winter from 7 Sep: Mon–Thu 07:30–09:30 & 15:00–21:30, Fri 07:30–09:30 & 13:00–19:00, Sat 12:00–16:00, Sun closed. (Ferdalag/Visit Iceland still show older winter Fri morning-only + Sat–Sun 12:00–16:00 — superseded.)
- Christmas/New Year (sundlaugar.is mirror): Þorláksmessa 12:00–16:00, Aðfangadagur 09:00–12:00, Jóladagur closed, Annar í jólum 12:00–16:00, Gamlársdagur 09:00–12:00, Nýársdagur closed.
- Pools: 25 m (12 × 25 m) — catalogue says 12 m, which is the width; correct to 25 m length. 2 large hot tubs, wading pool. In same building as sports hall. Lanes/temp: —.
- Indoor/outdoor: — (pool described as outdoor in one secondary source, "glæsileg 25 m laug" — do not assert; likely outdoor given "útisundlaug" in laug.is summary).
- Sauna: —. Hot tub yes. Gym: yes (sports hall + fitness; summer gym hours = pool hours). Classes/baby/diving/cafe: —. Accessibility: —.
- Access: public; Facebook page is live source for hours changes.

**23. Sundlaugin á Stórutjörnum** — Stórutjarnaskóli, 641 Húsavík, 464 3220, postur@storutjarnaskoli.is — storutjarnaskoli.is/is/foreldrafelag/sundlaug (also Þingeyjarsveit page)
- Hours: Winter 15 Aug–31 May Mon 18:30–19:30, Thu 19:30–21:30 only. Summer 1 Jun–16 Jul Tue & Thu 16:00–18:00. Closed 17 Jul–14 Aug. Conflict: school's own news page (2 Jan 2026) says Mon 18:30–20:30 — use 19:30 as on pool page, flag.
- Pools: outdoor 25 m, 5 lanes (catalogue lanes=5 confirmed by laug.is); 1 hot tub. Temp: —.
- Outdoor (school pool). Sauna: —. Hot tub yes. Gym/classes/baby/diving/cafe: —. Accessibility: —.
- Access: public at stated (very limited) hours; admission 500 kr, free for primary-school age and younger and for 60+.

### Langanesbyggð (6710)

**24. Sundlaugin Þórshöfn** — Langanesvegur 18b, 680 Þórshöfn, 468 1515, sund@langanesbyggd.is — langanesbyggd.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki (updated 26 Jun 2025)
- Hours: Summer 15 Jun–20 Aug pool Mon–Fri 08:00–19:30, Sat–Sun 11:00–17:00; gym Mon–Fri 08:00–20:00, Sat–Sun 11:00–17:00. Winter 21 Aug–15 Jun pool Mon–Fri 15:00–19:30, Sat 11:00–16:00, Sun closed; gym Mon–Fri 08:00–20:00, Sat 11:00–16:00. (Third-party listings show Sat winter 11:00–14:00 — superseded by municipal page.)
- Pools: indoor 16.6 m, ~30 °C; 2 hot tubs; steam bath; cold tub; chess table (per VisitorsGuide). Lanes: —.
- Indoor. Sauna: infrared sauna cabin on lowest floor + steam bath ("gufubað"). Hot tub yes (×2). Gym: yes (well-equipped fitness room; open when formal activities run in building). Classes/baby/diving/cafe: — (33 × 22 m sports hall in same centre). Accessibility: —.
- Access: public; municipal office 468 1220 (weekdays 10:00–14:00). Christmas: unpublished.

### Fjarðabyggð (7300) — all five on one official page

Source for all five: fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar (crawled 2026-12-08 21:20 UTC). One pool card per pool, stable tables. Cards valid in all Fjarðabyggð pools; under-16s free; 50% discount for seniors/disabled with TR card. Online ticket shop: fjardabyggd.skiperformance.com. Christmas hours: unpublished on this page — none of the five lists holiday exceptions; verify before Christmas.

**25. Stefánslaug Norfirði (Neskaupstaður)** — Miðstræti 15, 740, 477 1243, itr.nesk@fjardabyggd.is
- Hours: Winter 1 Sep–31 May Mon–Thu 07:00–20:00, Fri 07:00–18:00, Sat 11:00–18:00, Sun 13:00–18:00. Summer 1 Jun–31 Aug Mon–Thu 07:00–21:00, Fri 07:00–21:00, Sat–Sun 10:00–18:00.
- Pools: outdoor 25 m (catalogue); hot tubs, steam bath, 2 long slides, sunbathing area. Lanes/temp: —.
- Outdoor. Sauna: steam bath yes; dry sauna —. Hot tub yes. Gym: yes — fitness room on lower floor, same hours as pool; cards usable outside normal hours. Classes/baby/diving/cafe: —. Accessibility: —.

**26. Sundlaug Eskifjarðar** — Dalbraut 3a, 735, 476 1218, itr.esk@fjardabyggd.is
- Hours: Winter 1 Sep–31 May Mon–Thu 07:00–20:00, Fri 07:00–18:00, Sat–Sun 11:00–16:00. Summer 1 Jun–31 Aug Mon–Fri 07:00–21:00, Sat–Sun 10:00–18:00.
- Pools: outdoor pool (length —; catalogue has none); hot tubs, steam bath, children's wading pool, 3 slides. Lanes/temp: —.
- Outdoor. Sauna: steam bath yes. Hot tub yes. Gym: yes (municipal gym tariff covers Eskifjörður/Norðfjörður/Breiðdalur, one card for all). Classes/baby/diving/cafe: —. Accessibility: —.

**27. Sundlaug Stöðvarfjarðar** — Skólabraut 20, 755, 475 8930, itn.stod@fjardabyggd.is
- Hours: summer only. Winter 1 Sep–14 May closed all days. Summer 15 May–31 Aug Mon–Fri 10:00–19:00, Sat–Sun 13:00–17:00.
- Pools: small outdoor pool + hot tub. Length/temp: —. Outdoor. Sauna: —. Hot tub yes. Gym/classes/baby/diving/cafe: —. Accessibility: —.

**28. Sundlaugin í Breiðdal (Breiðdalsvík)** — Selnes 25, 760, 470 5575, johanna.gudnadottir@fjardabyggd.is
- Hours: summer only, with September overlap flagged in task: Winter table says closed 1 Sep–14 May; Summer table says open 1 Jun–15 Sep, Mon–Fri 14:00–20:00, Sat–Sun 13:00–17:00. Two windows overlap 1–15 Sep (winter row says closed, summer row says open). Direct visitors to confirm in September; do not encode either as certain for 1–15 Sep.
- Pools: small outdoor pool + hot tub. Length/temp: —. Outdoor. Sauna: —. Hot tub yes. Gym: yes (municipal gym tariff lists Breiðdalur among three gym sites). Classes/baby/diving/cafe: —. Accessibility: —.

**29. Sundlaugin Fáskrúðsfirði** — Skólavegi 41, 750, 475 9070, sund.fask@fjardabyggd.is
- Hours: winter only. Winter 1 Sep–14 May Mon 16:00–19:00, Tue 16:00–20:00, Wed 16:00–19:00, Thu 16:00–19:00, Fri 16:00–20:00, Sat–Sun closed. Summer 15 May–31 Aug closed all days.
- Pools: indoor 12.5 m (catalogue); outdoor hot tub. Lanes/temp: —.
- Indoor pool + outdoor tub. Sauna: —. Hot tub yes. Gym/classes/baby/diving/cafe: —. Accessibility: —.

### Múlaþing (7400) — all on one official page

Source: mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod (updated 8 Sep 2026). Cards via midi.mulathing.is (cashless/wallet solution). Christmas hours: unpublished on this page for all three.

**30. Sundhöll Seyðisfjarðar** — Suðurgata 5, 710 Seyðisfjörður, 470 2340, sundholl.seydisfjardar@mulathing.is
- Hours: Winter 1 Sep–31 May Mon/Wed/Fri 07:00–11:00 & 16:00–20:00, Tue/Thu 07:00–11:00, Sat 11:00–14:00, Sun closed. Summer 1 Jun–31 Aug Mon–Fri 07:00–11:00 & 16:00–20:00, Sat 11:00–14:00, Sun closed.
- Pools: indoor 12.5 × 7 m (built 1948, architect Guðjón Samúelsson); outdoor hot tub, cold tub; garden access. Often heated — "ideal for baby swimming". Lanes/temp: —.
- Indoor pool + outdoor tub. Sauna yes (indoor). Hot tub yes. Gym: — (separate Seyðisfjörður sports centre has gym — see below). Classes: baby swimming implied ("tilvalin fyrir ungbarnasund") — not a confirmed scheduled class. Diving/cafe: —. Accessibility: —.
- Note: Íþróttamiðstöð Seyðisfjarðar (sports centre, Austurvegur 4, 470 2341, dadi.sigfusson@mulathing.is) is a separate facility in catalogue's orbit but NOT a separate catalogue venue: sports hall, full gym, steam, cold tub, hot tub. Hours winter Mon–Thu 08:00–20:00, Fri 08:00–19:00, Sat 10:00–14:00, Sun closed; summer Mon–Thu 08:00–20:00, Fri 08:00–19:00, closed weekends. Do not merge into Sundhöll.

**31. Sundlaug Egilsstaða** — Tjarnarbraut 26, 700 Egilsstaðir, 470 0777, ithrottamidstod.egilsstadir@mulathing.is
- Hours (pool): Winter 1 Sep–31 May Mon–Fri 06:30–20:30, weekends 09:00–17:00. Summer 1 Jun–31 Aug Mon–Fri 06:30–21:30, weekends 09:00–17:00. Gym (Héraðsþrek) winter Mon–Thu 06:30–22:00, Fri 06:30–20:30, Sat–Sun 09:00–17:00; summer Mon–Fri 06:30–21:30, weekends 09:00–17:00.
- Pools: outdoor 25 m; 2 hot tubs; children's pool; cold tub; wading pool; steam bath; slide. Lanes/temp: —.
- Outdoor. Sauna: steam bath yes; dry sauna —. Hot tub yes (×2). Gym yes (Héraðsþrek, upper floor; small gymnastics hall in basement). Classes: — (multi-use hall in Fellabær, 323 m², is part of centre). Baby/diving/cafe: —. Accessibility: —.

**32. Sundlaugin Djúpavogi** — Varða 4, 765 Djúpivogur, 470 8730, ithrottamidstod.djupivogur@mulathing.is
- Hours: Winter 1 Sep–15 Jun Mon–Fri 07:00–20:15, Sat 11:00–15:00, Sun closed. Summer 15 Jun–31 Aug Mon–Fri 07:00–20:15, Sat 10:00–18:00, Sun 10:00–18:00.
- Pools: pool with hot tubs (size/length/temp —; catalogue has none). Sports hall, fitness room ("þreksalur").
- Indoor/outdoor: —. Sauna: —. Hot tub yes (plural). Gym yes. Classes/baby/diving/cafe: —. Accessibility: —.

**33. Vök Baths** — Vök by lake Urriðavatn, 701 Egilsstaðir, 470 9500, hello@vokbaths.is — vokbaths.is (hours: vokbaths.is/hours-prices)
- Hours: 15 Jun–15 Sep daily 10:00–23:00; 16 Sep–14 Jun daily 12:00–22:00. Out of pools 15 min before closing; last entry 45 min before closing.
- Christmas/New Year (operator page): 24 Dec 11:00–15:00, 25 Dec 11:00–15:00, 31 Dec 11:00–15:00 (page text reads "11:00-:15:00", evidently a typo for 15:00), 1 Jan 16:00–22:00; Vök Bistro closed those days. Conflict: sundlaugar.is gives 10:00–16:00 on all four days; third-party tracker notes operator changed these hours during Nov 2026 — verify against live operator page/booking engine before publishing.
- Pools: floating geothermal pools on Lake Urriðavatn (Iceland's only floating pools); steam bath; cold plunge; wild lake access. Temps: not found on operator pages checked — do not guess. No lap pool/lanes.
- Outdoor (floating pools) + indoor facilities. Sauna: steam bath yes; dry sauna —. Hot tub: pools themselves; no separate hot tub listed. Gym/classes/baby/diving: —. Cafe: Vök Bistro (summer 15 Jun–30 Sep daily 12:00–21:00; winter 1 Oct–14 Jun Fri–Sun 12:00–21:00; kitchen closes 21:00, soup of the day always available) + herbal tea bar included in admission.
- Relax/spa: yes — spa experience (Slaka/Njóta/Dekra tiers).
- Accessibility (detailed, operator FAQ): guests needing help in changing rooms get complimentary admission for a personal assistant (email to book in advance). Step-free detail —.
- Access: timed-entry tickets, book online in advance strongly advised; walk-ins NOT accepted 1 Jun–31 Aug. Min. age 16 to enter alone; under-16s with guardian. Prices: Slaka adult 16+ 7,690 kr; student/senior 67+/disabled 5,290 kr; youth 6–15 3,590 kr; 0–5 free. Towel/swimsuit rental 1,390 kr, bathrobe 1,990 kr. Note: operator site currently shows notice about Microsoft outage affecting email/booking confirmations — check before relying on email contact.

### Vopnafjarðarhreppur (7502)

**34. Selárlaug** — Selárdalur, 690 Vopnafjörður (3.5 km from road 85, 12 km from village), 473 1499 — vopnafjardarhreppur.is/thjonusta/ithrottir-og-tomstundir/sundlaug (hours subpage: …/sundlaug/opnunartimar; price list: …/sundlaug/verdskra)
- Hours: Summer 1 Jun–31 Aug Mon–Fri 10:00–22:00, Sat–Sun 10:00–18:00. Winter 1 Sep–31 May Mon–Fri 14:00–19:00, Sat–Sun 12:00–18:00. Note: sundlaugar.is gives winter weekends 12:00–16:00 — municipal page says 18:00; use municipal. Seasonal hours focus confirmed — long summer evenings vs short winter afternoons.
- Pools: outdoor pool on bank of Selá river in shallow gorge (length/temp —; catalogue has none); large hot tub; children's pool; large sun deck; picnic facilities. Lanes: n/a.
- Outdoor. Sauna: —. Hot tub yes. Gym/classes/baby/diving/cafe: —. Accessibility: —.
- Access: public; 2026 prices: adult 16–66 1,100 kr single, child 0–16 400 kr; 10-visit and 6-month/annual cards; towel rental 600 kr, swim nappies 300 kr. Children to age 16 and disability/old-age pensioners resident in municipality swim free in 2026. Weather closures occur (closed 25–26 Mar 2026 for weather; closed Good Friday & Easter Sunday 2026; staff training day 25 Sep 2026) — phone before driving out in winter. Christmas: unpublished.

**35. Sauna í Íþróttahúsi Vopnafjarðar** — Lónabraut 16, 690 Vopnafjörður, 473 1492 — vopnafjardarhreppur.is/thjonusta/ithrottir-og-tomstundir/ithrottahus (hours: …/ithrottahus/opnunartimar; prices: …/ithrottahus/verdskra)
- Hours (sports hall; no sauna-specific hours published): Winter 1 Sep–31 May Mon 13:40–21:30, Tue 15:00–21:30, Wed–Thu 13:40–21:30, Fri 13:00–21:30, Sat 10:00–14:00, Sun closed. June 1 Jun–1 Jul reduced hours; closed all July 2026; August reduced hours. 3 Dec 2026 notice mentions changed gym hours — re-check.
- Facility: sports hall 27 × 16 m; gym (~20 machines, mostly on upper floor, former spectator stand); sauna cabin; also sunbed ("ljósabekkur") and steam per regional listings.
- Sauna sold separately — confirmed: sauna single session 850 kr pp; 5-session card 3,100 kr; 10-session card 5,400 kr. Gym separate again: single 950 kr, 10× 7,200 kr, monthly 7,800 kr, 3-mo 16,800 kr, 6-mo 30,000 kr, 12-mo 43,500 kr; 50% discount for schoolchildren (weekdays to 19:00) and seniors/disabled (disability card required). Hall rental: hall 6,000 kr/h, badminton 2,100 kr/h.
- No pool at this venue (pool is Selárlaug, separate). Accessibility: —. Access: public during hall hours; school uses hall daily in winter for PE; Einherji youth club trains there in winter.

### Fljótsdalshreppur (7505)

**36. Laugarfell** — Laugarfell, Eastern Highlands (edge of Vatnajökull National Park, ~1 h from Ring Road via roads 931/933/910, 2 km unpaved from road 910), 440 8822 (catalogue/laug.is), info@laugarfell.is (secondary source — not verified on operator homepage snippet) — laugarfell.is/hot-springs/
- Season: 1 Jun–30 Sep only for ordinary visitors. Day visitors 10:30–21:00; overnight guests 09:00–22:30 (camping page says hot springs open daily 09:00–22:30 for camping guests — consistent with overnight hours).
- Winter: closed to day visitors. Hut available only as private full rental, super-jeep access only, road closed in winter; self-service; bookings by email; suited to guests experienced with mountain huts/winter conditions or travelling with professional guide. Winter activities for groups on request.
- "Winter closure through 31 May 2027" (task brief): not found verbatim on operator site. What operator says supports closure Oct–May with reopening 1 Jun; 31 May 2027 end date is consistent with seasonal pattern but unverified as stated date — do not publish as quoted operator date.
- Pools: 2 natural hot springs (no lap pool): large 37–39 °C, small 42–44 °C. Lanes n/a.
- Outdoor. Sauna: —. Hot tub: n/a (natural pools). Gym/classes/baby/diving: —. Cafe: food/drinks on site in season (accommodation/camping operation). Relax: —.
- Accessibility: — (remote highland site, unpaved road; not step-free in any published sense).
- Access: day-visitor entrance fee (secondary source FAR Travel: adult 13+ 2,700 kr, child 12 and under 1,900 kr, senior 1,900 kr — flag as secondary, operator pricing page not captured); entrance included for overnight/camping guests. No booking system found for day visits; email first for late-evening arrival (per secondary).

## Adapter candidates (new)

Strongest, by stable structure + multi-pool coverage:
1. **akureyri.is** — 4 pools (Akureyri, Glerárlaug, Hrísey, Grímsey), one URL pattern `/ithrottir/sundlaugar/<slug>`, HTML tables for winter/summer + Christmas table on main pool page. Pages updated Sep–Nov 2026. Note Glerárlaug's winter split (outdoor-only 16:00–18:00) needs section-level hours kind.
2. **fjardabyggd.is** — 5 pools on ONE page, HTML tables with explicit seasonal windows per pool; ideal single adapter with per-pool sections. Watch Breiðdalur 1–15 Sep overlap.
3. **mulathing.is** — 3 pools on one page, stable text sections with explicit winter/summer windows; separate gym hours at Egilsstaðir.
4. **vopnafjardarhreppur.is** — new municipal site with per-facility `/opnunartimar` and `/verdskra` subpages (Selárlaug + Íþróttahús); structured, stable.
5. **nordurthing.is** — Húsavík pool page + institutional-hours page + Raufarhöfn facility page; usable but Raufarhöfn has 19:00/19:30 conflict and key-card gym access needs separate access kind.
6. **thingeyjarsveit.is / storutjarnaskoli.is** — Laugum (25 m correction) + Stórutjörnum (2 evenings/week); stable text, small.
7. **esveit.is, horgarsveit.is / jonasarlaug.is, grenivik.is, langanesbyggd.is** — one pool each, stable HTML tables/text; low effort, include in a "small municipalities" adapter.
8. **Spas (single-venue, low adapter value, mostly static text + booking engines)**: vokbaths.is, geosea.is, forestlagoon.is, earthlagoon.is, fjorubodin.is, heidarbaer.is, illugastadir.is, laugarfell.is, bjorbodin.is. Recommend manual/seasonal-window entries rather than scrapers, except Vök/GeoSea/Forest/Earth Lagoon where hours are stable seasonal text.

**Not adaptable as HTML**: fjallabyggd.is — hours are images + PDF (imf-opnun-2025-2026-v4.pdf); needs PDF/image parsing or manual entry. Do NOT substitute sundlaugar.is text as fact for these two pools.

## Draft adapter notes (re: scripts/finnish-icelandic-pool-hours.mjs)

- Worker did not re-read the adapter file in this session (research-only, no repo writes); notes follow pattern as briefed (strict Icelandic pattern: per-fact source URL + checkedAt, explicit windows, null for unpublished) and observed page structures. Parent should verify against file before coding.
- One adapter per municipality/operator, keyed by catalogue venue id; seasons as explicit dated windows (e.g. winter: 2026-08-29–2027-05-30, summer: 2027-05-31–2027-08-28 for Akureyri main pool), with separate `holiday` kind for Christmas/New Year where published — and no holiday kind at all where unpublished (do not copy 2025 dates forward).
- Section-level hours where site splits them: Glerárlaug winter outdoor-only 16:00–18:00 vs pool 18:00–21:00; Raufarhöfn key-card gym 06:00–22:00 vs public swim hours (pool/changing/sauna closed outside swim hours); Egilsstaðir pool vs Héraðsþrek gym; Þórshöfn pool vs gym; Vopnafjörður sports hall vs sauna sessions (separately priced).
- Seasonal-closure kinds needed: `summer-only` (Svalbarðsströnd, Illugastaðir, Stöðvarfjörður, Breiðdalur, Heiðarbær, Laugarfell), `winter-only` (Fáskrúðsfjörður), `closed-window` (Stórutjörnum 17 Jul–14 Aug; Laugum cleaning week 1–6 Sep 2026), `private-rental-only` (Laugarfell Oct–May).
- Price/dynamic-pricing fields: GeoSea, Earth Lagoon, Vök, Forest Lagoon use dynamic/tiered pricing — store `priceFrom` + booking URL, never a single fixed price; Bjórböðin prices are per private tub session, not admission.
- Name handling: Earth Lagoon needs `formerNames: ["Mývatn Nature Baths", "Jarðböðin við Mývatn"]` (Icelandic name retained); Forest Lagoon `icelandicName: "Skógarböðin"`; Þelamörk `alsoKnownAs: "Jónasarlaug"`; Laugum length correction 12 m → 25 m (12 m is width).
- Accessibility: schema needs a free-text/detail field, not just boolean — evidence: Akureyri (lift types + private changing room), Glerárlaug (pool lift, portable tub lift pending), Grenivík (electric doors + portable lift), Grímsey (explicitly no dedicated facilities, wheelchair can move indoors), Vök (free assistant admission).

## Open questions / unconfirmed items (needs parent or Joakim)

1. **Bjórböðin**: open or closed through 2026 into 2027 for renovations? Operator site shows hours; Visit Akureyri 2026 PDF says closed. Phone operator (414 2828) before any entry.
2. **Vök Baths Christmas hours**: operator page (11:00–15:00 / 1 Jan 16:00–22:00) vs sundlaugar.is (10:00–16:00); operator reportedly changed them in Nov 2026. Verify in booking engine.
3. **GeoSea**: current winter hours + "closed 12–16th" notice (month cut off); Icelandic vs English price discrepancy (7,490 vs 6,490 kr adult).
4. **Earth Lagoon**: reopening date 9 Jul vs 27 Jul 2026; adult "from" price 7,400 vs 7,900 kr; water temp 36–40 °C is secondary-only; accessibility detail unpublished.
5. **Forest Lagoon**: opening time 09:00 vs 10:00; pool sizes/temps conflict between homepage and FAQ; children's last-entry/after-20:00 rules conflict; email info@forestlagoon.is unverified on operator site.
6. **Fjallabyggð**: winter + Christmas hours exist only as images/PDF — needs visual read (browser agent) of official page/PDF; also Tue/Thu extended hours (20:00/20:30) vs 19:45 close conflict.
7. **Glerárlaug Christmas 2026**: unpublished — only 2025 pattern exists. Same for Húsavík, Raufarhöfn, all five Fjarðabyggð pools, all three Múlaþing pools, Dalvík, Grenivík, Þórshöfn, Selárlaug, Vopnafjörður sauna, Laugarfell (closed), Heiðarbær (closed), Illugastaðir (closed), Svalbarðsströnd (closed).
8. **Hrísey Christmas**: two sources give different 27–29 Dec hours.
9. **Raufarhöfn winter close**: 19:00 (municipal institutions page) vs 19:30 (pool Facebook / sundlaugar.is).
10. **Stórutjörnum Monday**: 18:30–19:30 vs 18:30–20:30 on school's own pages.
11. **Laugum**: summer end 18 Aug (municipal page) vs 31 Aug (sundlaugar.is/Facebook); winter Friday afternoon 13:00–19:00 vs older morning-only version.
12. **Þelamörk Christmas 2026**: only 21 Dec 2025 news post found; 2026 hours unpublished. Wading-pool temp 35–37 °C vs 37–39 °C conflict.
13. **Hjalteyri hot tub**: no official hours/price/contact at all — confirm with Strýtan dive centre / Hörgársveit, or keep hours/contact null.
14. **Laugarfell**: "closed through 31 May 2027" not found verbatim; day-visitor prices (2,700/1,900 kr) are secondary-only; email info@laugarfell.is unverified on operator site.
15. **Dalvík steam bath**: closed for repairs since 19 Jan 2026 — reopening date unknown; new sauna (Oct 2026) confirmed open.
16. **Grímsey**: 2025 maintenance closure — confirm pool is actually open in winter 2026/27 (phone 461 3155).
17. **Húsavík hours**: 2026 municipal page (07:15–20:15 etc.) vs older split-day hours still on North Iceland — use municipal, but confirm.
18. **Missing per-pool data everywhere**: lanes and per-pool water temps unpublished for nearly all municipal pools (only Þelamörk, Grenivík, Hrísey, Þórshöfn, Hrafnagili ~30 °C, Akureyri large tub 38 °C publish temps). Classes/baby-swim schedules and diving facilities likewise mostly unpublished — recorded as unknown, not absent.
