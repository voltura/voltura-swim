# Sweden visitor-facts audit — municipal Skåne (66 facilities)

> Archived research from 11 December 2026. Recheck the operator page before using any finding in the catalogue. Counts and open questions reflect the original review.

Evidence-only audit, verified 2026-12-11 (Europe/Stockholm). One new audit file; no
changes to scripts, catalogue data, hours, PR #46 or PR #49. Branch:
`skane-municipal-visitor-facts`, off main `59b438e` (merge PR #46).

## Method and rules

- Baseline compared first: the checked-in catalogue `data/registered-venues.json` on
  main. Facts already in the catalogue were NOT redone; only gaps were researched,
  and conflicts with the catalogue are recorded below.
- Official sources only: municipality/operator facility, basin, accessibility, class
  and booking pages. Aggregators are leads only, never a source of fact.
- Silence is not a negative: where an official page says nothing about a feature it
  is recorded as unknown/unverified, never as absent. Unknown stays unknown.
- No physical amenity is promoted into a promise of public access: each fact states
  who can use the pool or programme. Booking/member-only restrictions are recorded
  as such.
- Opening hours were NOT researched or reported in this audit.
- A brochure saying "5 pools" is useful, but no basin was invented and no children's
  feature was counted twice. Where official sources disagree, the conflict stays
  open with both sides visible instead of picking a winner.
- Photos: official gallery/sharing links and credits are recorded per facility. Reuse
  evidence is recorded as found — "prohibition found", "none found", or a licence +
  attribution requirement. "None found" is evidence, not a licence grant.
- Caveats: several page fetches hit a fetcher 429 rate limit mid-task; where possible
  the same facts were recovered from search-indexed copies of the same official pages
  and are marked index-only in the batch JSON. Bråhögsbadet, Trollabadet/Hanaskogsbadet
  and the Höganäs FAQ page should be re-checked on a fresh fetch before any wiring.

## Counts

| Group | Facilities checked | New verified facts | Unresolved gaps | Conflicts |
|---|---|---|---|---|
| A — Malmö, Lund, Landskrona, Burlöv, Staffanstorp, Vellinge | 17 | 130 | 70 | 2 |
| B — Northwest Skåne (Höganäs, Bjuv, Klippan, Åstorp, Båstad, Perstorp, Osby, Bromölla, Ängelholm) | 14 | 75 | 50 | 7 |
| C — Northeast Skåne (Kristianstad, Simrishamn, Tomelilla, Hässleholm, Östra Göinge) | 19 | 101 | 83 | 4 |
| D — South/central Skåne (Ystad, Trelleborg, Eslöv, Höör, Hörby, Sjöbo, Svedala) | 16 | 118 | 62 | 2 |
| **Total** | **66** | **424** | **265** | **15** |

Baseline on main: all 66 venues already had a pool count in the catalogue; 58 lacked
water temperatures, 29 lacked amenities, 32 lacked visit notes. Those are the gaps
this audit worked from.

## Headlines — check these first

- **Vanningen (Vellinge) adventure part closed** — bubbelpool, vågbassäng and
  rutschkana closed until further notice; only the 25 m pool (c. 28 °C) open.
  The catalogue still lists the adventure pools as available.
- **Höganäs Sportcenter — catalogue pool count wrong, half the hall closed until
  June 2027.** Municipality lists 4 pools (catalogue: 2); older part under renovation
  since midsummer 2026 — pools, jacuzzi, both saunas closed, planned reopening June
  2027, only hopptornsbassäng + multibassäng in use.
- **Hammenhögsbadet closed all summer 2026** (major water leak + repairs, per
  Simrishamn) with no reopening date — the catalogue has no closure note.
- **Catalogue badly undercounts pools** — Källbybadet 1→4 pools (incl. 400 cm
  hoppbassäng), Lindängsbadet 1→3, Oxievångsbadet 1→3, Simhallsbadet Malmö 1→3
  (hoppbassäng closed since March 2026 for renovation; public swim weekdays 09–13
  only, monthly card), Österåsbadet 3 pools vs at least 6 basins on official pages,
  Bromölla simhall has a 4th pool (12.5×6.25 m undervisningsbassäng) the catalogue
  and pool page do not mention.
- **Rosengårdsbadet indoor 25 m is associations/simskola only** — not public swim.
- **Bara badsjö is not a lake** — it is a constructed outdoor pool facility
  (Barabadet): round large pool + children's pool, 22 °C, changing rooms, kiosk,
  480-visitor cap, no sauna. Any catalogue text calling it a lake/natural bathing
  place is wrong.
- **Frenningebadet + Östra Färsbadet face major renovation, ready for the 2028
  season** (Sjöbo kommun, updated 16 Oct 2026); PCB found at Frenninge and remediated
  spring 2026. 2027 status is not stated anywhere official — must not be presented
  as open or closed in 2027.
- **Karlsrobadet mid-rebuild** — changing rooms + larger shared relax dept, target
  mid-April 2027; gender-neutral changing room + lift temporarily unusable;
  Vildforsen closed indefinitely (technical problems); candle night Tue 19:30–21:00
  is 19+.
- **Billesholm gym stated closed** with no reopening date; **Ugglebadet's catalogue
  hotTub may be stale** (bubbelpool removed in the 2024 renovation).
- **Orebadet sauna status ambiguous** — official summer-2026 text says "2025 är våra
  bastur stängda", unclear for 2026.

## Group A — Malmö, Lund, Landskrona, Burlöv, Staffanstorp, Vellinge

### Hylliebadet (`hylliebadet`) — Malmö stad

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Simmet | public, motion/training swim | 50 x 20.5 m, depth 120-380 cm, water 27°C; temporarily divided into two 25 m pools; starting blocks for diving along one short side | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |
| Bubblan | public, families | 600 sqm, depth 25-140 cm, water 29-30°C, air 32°C; contains small children's pool, warm pool, 2 water slides (ring slide; slide with sound/light), current channel, grotto | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |
| Flötet | public; simundervisning and drop-in for families with small children, baby swimming shared at stated times | 16.7 x 8.6 m, depth 85 cm, water 32-33°C, air 32-33°C; warm-water teaching pool | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |
| Vågen | public; specially adapted for people with disabilities, support person/family welcome | 16.7 x 8.6 m, depth 10-210 cm (adjustable bottom), water 32-33°C, air 32-33°C; lift plate for entry/exit; can be screened from view | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |
| Relax warm pools / cold pool | 18+ only; pre-booking required (allkort dagtid holders exempt) | 3 dry saunas, 1 steam sauna, 1 cold pool 13°C, 2 warm pools 38°C (one indoor, one outdoor), cold-water bucket; aufguss evenings some weeknights | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Relaxavdelningen/Besoka-relaxavdelningen.html) |
|  | public bathers | Dry sauna at changing room 1 (men) and changing room 6 (women) | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |
|  | public (gym access via bath/gym arrangements; lift to upper floor) | Gym with treadmills, crosstrainers, bikes, ski/rowing machines, strength machines, free weights; separate group-training room | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |
|  | public | Café in foyer (40 seats) and by the pools (40 seats, plus 30 seats for packed lunch, outdoor tables); badshop by reception | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |
| all pools | visitors with disabilities | Mobile lifts to all pools; fixed lift plate in Vågen; badrullstolar, bath lifts and flotation aids available to borrow from staff | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Tillganglighet-pa-Hylliebadet/Tillganglighet-i-vara-lokaler.html) |
|  | visitors with disabilities and support person | Changing rooms 7-9 adapted, gender-neutral: wheelchair-accessible lockers, lockable room 7 with shower and toilet, lockable showers 8-9, shower seats, shower wheelchairs, showering on a bench possible, badrullstolar, adapted toilets, height-adjustable hairdryer; also gender-neutral and family changing rooms, 4 lockable shower cubicles | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Tillganglighet-pa-Hylliebadet/Omkladningsrum.html) |
|  | Malmönyckeln holders | Support person enters free with Malmönyckeln | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Tillganglighet-pa-Hylliebadet.html) |
| Flötet | families with babies/small children | Baby swimming (babybad) shares Flötet at stated times; drop-in for small-child families | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |
|  | n/a | Official pages at malmo.se/Hylliebadet (gallery/images on facility pages); reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Hylliebadet/Besoka-Hylliebadet/Badets-olika-delar.html) |

**Still unknown:**

- Water temperature of Bubblan's warm pool separately from Bubblan as a whole
- Whether the relax warm pools' 38°C applies to both indoor and outdoor pools individually
- Diving: starting blocks only; no diving tower/board heights stated

**Conflicts (both sides visible):**

- **Water temperature, other pools**
  - Side A: Vattenkvalitet page: 50 m pool 27°C, other pools 31-34°C
  - Side B: Badets olika delar: Bubblan 29-30°C (below 31-34°C range); Flötet and Vågen 32-33°C (inside range)

**Photos:** No photo record in batch file.

### Oxievångsbadet (`oxievangsbadet`) — Malmö stad

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Stora bassängen | public; 2 of 4 lanes sometimes used for school swimming | 25 m, 4 lanes, 212 sqm, depth 120-180 cm, water 29°C, air 31°C; small slide, flotation toys | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Badets-olika-delar.html) |
| Undervisningsbassängen | public | 54 sqm, depth 60-90 cm, water 32°C, air 34°C (length not stated — do not infer 25 m) | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Badets-olika-delar.html) |
| Plaskbassängen | smallest children | 6 x 2.5 m, depth 45 cm, water 32°C, air 34°C | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Badets-olika-delar.html) |
|  | public bathers | One dry sauna on men's side, one on women's side | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Badets-olika-delar.html) |
|  | 18+ only, relax evenings Wednesdays and Fridays 16.30-20.30 (Aug-May) | Large sauna hut (bastukåta) and smaller infrared (IR) sauna in the sauna garden; aufguss sittings; swimming in the large pool to calm music between sauna visits | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Relax--avkoppling/Relaxkvallar-drop-in.html) |
|  | public | Café with 15 seats and badshop at reception/entrance | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Badets-olika-delar.html) |
| Stora bassängen | visitors with disabilities | Mobile lift for entry/exit in the large pool only (no lift stated for teaching or paddling pool) | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Tillganglighet.html) |
|  | visitors with disabilities | Adapted toilets, shower chairs in showers, wheelchair-accessible lockers, braille on all lockers and most fixed signs; gender-neutral/family changing rooms with private cubicles and a separate shower with curtain on each side; group changing rooms men/women | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Besok-Oxievangsbadet/Tillganglighet.html) |
| Undervisningsbassängen / Stora bassängen | public, booked/drop-in activities | Baby swimming (babybad) drop-in, minisim, water gymnastics (vattengympa) held outside ordinary hours | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet/Oppettider--priser.html) |
|  | n/a | Official pages at malmo.se/Oxievangsbadet; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Oxievangsbadet.html) |

**Still unknown:**

- Length of undervisningsbassängen (area only)
- Length/depth of plaskbassängen beyond 6x2.5 m / 45 cm
- Whether any lift/ramp serves the teaching or paddling pool
- Steam/spa/hot tub: no official mention — unknown, not absent

**Photos:** No photo record in batch file.

### Rosengårdsbadet (`rosengardsbadet`) — Malmö stad

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng (outdoor) | public in summer, 1 June-31 August | 50 m outdoor pool with lap lanes; separate plaskpool for smallest children; large lawn, benches, picnic space | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger/Rosengardsbadet/Besoka-Rosengardsbadet.html) |
| Plaskpool (outdoor) | smallest children, public in summer | Separate paddling pool for the smallest children (dimensions/temperature not stated officially) | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger/Rosengardsbadet/Besoka-Rosengardsbadet.html) |
| 25-metersbassäng (indoor) | NOT public — associations and swim school only; schools/associations in Malmö can book it | 25 m, 6 lanes; can be made fully screened from view; simskola by Malmö swim associations during term, Malmö stad simskola some school holidays | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger/Rosengardsbadet/Rosengardsbadet-inomhus.html) |
| Outdoor pools | public in summer | Children 0-11 only with a bathing adult (max 3 children under 12 per adult); age 12+ must have (free) membership to swim without an adult; membership registrable online or on site | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger/Rosengardsbadet/Besoka-Rosengardsbadet.html) |
|  | public in summer | Kiosk on site; daily summer activities/ games organised by staff | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger/Rosengardsbadet.html) |
| Indoor pool (lift also usable outdoors) | visitors with disabilities | Electric lift (Malmstens i-Swim2) for entry/exit at the indoor pool, also usable outdoors; badrullstolar (EasyRoller) available indoors and outdoors | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger/Rosengardsbadet/Tillganglighet-pa-Rosengardsbadet.html) |
|  | visitors with disabilities | Three changing rooms: women, men, and a gender-neutral accessible one; accessible room has shower chairs/stools and showering on a bench possible; HWC in foyer and in accessible changing room; tactile signs on lockers, pictograms and braille on most signs; each changing room has a lockable private shower; indoor pool can be fully screened | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger/Rosengardsbadet/Tillganglighet-pa-Rosengardsbadet.html) |
|  | n/a | Official pages at malmo.se/Rosengardsbadet; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://malmo.se/rosengardsbadet) |

**Still unknown:**

- Water temperatures for all three pools
- Depths/lane counts for outdoor 50 m pool and plaskpool
- Sauna/steam/hot tub: no official mention — unknown, not absent
- Lift/ramp into the outdoor 50 m pool itself (lift is described at the indoor pool, usable outdoors — exact outdoor placement not stated)
- Whether the indoor 25 m pool is open to the public at any time in summer (official pages say associations/simskola only)

**Photos:** No photo record in batch file.

### Simhallsbadet (`simhallsbadet-malmo`) — Malmö stad

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng | public for motionssim weekdays 09.00-13.00 (2 lanes); otherwise associations/schools | 50 x 20 m, depth 100-160 cm, water 26-27°C | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Simhallsbadet/Bassanger.html) |
| Undervisningsbassäng | public/associations (see access note) | 12.45 x 10 m, depth 90 cm, water 29-30°C | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Simhallsbadet/Bassanger.html) |
| Hoppbassäng | nobody — closed until further notice | 11.8 x 13.5 m, depth 430 cm, water 26.5-27.5°C; closed since March 2026 for renovation | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Simhallsbadet/Bassanger.html) |
|  | public during motionssim hours | Saunas in the changing rooms, running Monday-Friday during public hours (official page; a non-official sauna site claims the men's sauna is out of order — not verified officially, see gaps) | [source](https://malmo.se/simhallsbadet) |
| 50-metersbassäng | private individuals, weekdays only | Motionssim for private individuals 4 hours every weekday without public holiday, 09.00-13.00, 2 lanes; closed Sat-Sun; entry only as a monthly card bought at reception (adult 150 kr, youth 95 kr, child 65 kr) — no single entry stated; reception closes 12.30, all out of pool 13.00, out of building 13.30; otherwise open for bookings by associations registered with the leisure administration or schools in Malmö | [source](https://malmo.se/simhallsbadet) |
|  | n/a | Official pages at malmo.se/Simhallsbadet; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://malmo.se/simhallsbadet) |

**Still unknown:**

- Lift/ramp into any basin: no official accessibility page found for Simhallsbadet — unknown
- Accessible changing-room details: unknown
- Whether the men's sauna is out of order (claimed only by a non-official sauna site) — unverified
- Diving tower/board heights for the (closed) hoppbassäng: depth only stated
- Café/gym/classes/baby swimming: no official mention — unknown, not absent

**Photos:** No photo record in batch file.

### Lindängsbadet (`lindangsbadet`) — Malmö stad

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| all | public in summer | 3 pools, not 1: a 50 m pool, an undervisningsbassäng, and a smaller plaskbassäng | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger.html) |
| all | public in summer | Outdoor summer pool (open in summer; exact season dates not stated on the official overview page) | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger.html) |
|  | n/a | Official overview at malmo.se/Utomhusbassanger; no dedicated Lindängsbadet facility page found; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://malmo.se/Uppleva-och-gora/Bada-och-simma/Utomhusbassanger.html) |

**Still unknown:**

- Lengths/depths/temperatures per pool (50 m length is the only dimension stated)
- Sauna, café/kiosk, gym, classes, baby swimming: no official mention — unknown, not absent
- Lift/ramp into any basin and accessible changing rooms: no official mention — unknown
- Operator of summer operation (a non-official site names Malmö Kappsimningsklubb — lead only, not verified officially)
- Address/contact details on an official page

**Photos:** No photo record in batch file.

### Högevall (`hogevall`) — Lunds kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Träningsbassäng | public motionssim | 50 m, 6 lanes, depth 120-180 cm, water 27°C; can be split into two 25 m pools with a bulkhead with starting blocks; usually 2x25 m weekdays, 50 m weekends | [source](https://lund.se/hogevall/vara-bassanger) |
| Tävlingsbassäng | public/associations; diving tower use subject to test jumps and staffing | 25 m x 12.5 m, 8 lanes, depth 180-500 cm, water 27°C; diving tower with fixed 10, 7.5, 5 and 3 m platforms plus 1 and 3 m springboards; 300 spectator seats; also used for underwater rugby and water polo | [source](https://lund.se/hogevall/vara-bassanger) |
| Kombibassäng | public (family swim times) | 10 x 7 m, height-adjustable bottom (upper limit not stated in the fetched snippet — do not use 170 cm); family-swim depth stated 75-80 cm | [source](https://lund.se/hogevall/vara-bassanger) |
| Undervisningsbassäng | public (rehab times, teaching) | Height-adjustable bottom; one of two undervisningsbassänger at Högevall (the other is Kombibassängen) — length and temperature not stated on the official pools page | [source](https://lund.se/hogevall/vara-bassanger) |
| Vågpool | public, adventure-bath ticket | Wave pool, depth to 180 cm, water 28°C, waves once an hour | [source](https://lund.se/hogevall/aventyrsbad) |
| Varmpool | public, adventure-bath ticket | Warm pool 38°C, surrounded by palms; running 15 minutes every half hour, otherwise cleaned | [source](https://lund.se/hogevall/aventyrsbad) |
| Djungelbadet | smallest children | Water 33-34°C; animals, bubbles and water jets | [source](https://lund.se/hogevall/aventyrsbad) |
| Utomhuspool | public, adventure-bath ticket | Outdoor pool with current and bubble seats, small outdoor terrace/lawn (temperature not stated officially) | [source](https://lund.se/hogevall/aventyrsbad) |
|  | public; Vildforsen alone from age 11, younger with adult; slides alone from age 7 | Vildforsen current ride running 20 past to 20 to each hour; two 213 m slides, Black Hole and Magic Eye (rings in Magic Eye); climbing wall over a pool | [source](https://lund.se/hogevall/aventyrsbad) |
|  | public bathers | Dry sauna in all changing rooms except Family and HBTQI; wet sauna on floor 1 for women and men; no swimwear in sauna, sit on a towel | [source](https://lund.se/hogevall/sa-funkar-det-pa-hogevall/omkladning-hygien-och-bastu) |
| Varmpool / våtbastu / Djungelbadet | annual/6-month card holders, Mon/Tue/Thu 06.30-11.00 at no extra cost | Guldkant includes warm pool, wet sauna and Djungelbadet in the morning slot | [source](https://lund.se/hogevall/oppettider-priser-och-kontakt/priser-pa-hogevall) |
|  | visitors using adapted changing rooms | 24 Nov-15 Dec 2026 the saunas in the accessible changing rooms on floor 1 are being rebuilt and are closed; visitors referred to floor 2 changing rooms | [source](https://lund.se/hogevall) |
|  | Actic members / single ticket — separate membership, not included in swim entry | Actic gym with modern equipment and group classes on site; motionssim entry does not include Actic gym | [source](https://lund.se/hogevall/sa-funkar-det-pa-hogevall/trana-pa-hogevall) |
|  | public | Café Jacky's in the adventure bath: food, fika, snacks; own packed lunch allowed at unmarked tables by the climbing wall | [source](https://lund.se/hogevall/aventyrsbad) |
|  | visitors with disabilities; white armband from reception required for yellow rooms/assistant room | Yellow changing rooms (women/men) by the undervisningsbassäng, specially adapted for people with disabilities, with several child seats and changing for baby play/water play; separate assistant room by the undervisningsbassäng; family, HBTQI (RFSL-certified 2016, first HBTQI-certified bath in Sweden) and blue (motionssim/Actic) changing rooms also exist | [source](https://lund.se/hogevall/sa-funkar-det-pa-hogevall/omkladning-hygien-och-bastu) |
|  | Kamratkort holders | Companion enters free with Kamratkortet; all people with disabilities can apply regardless of residence | [source](https://lund.se/hogevall/sa-funkar-det-pa-hogevall/tillganglighet-for-alla) |
| Undervisningsbassäng / Djungelbadet | families with babies/small children | Babylek and vattenlek changing in the yellow rooms; Djungelbadet for the smallest children | [source](https://lund.se/hogevall/sa-funkar-det-pa-hogevall/omkladning-hygien-och-bastu) |
|  | n/a | Official images on lund.se/hogevall pages (wave pool, warm pool, outdoor pool, slides, climbing wall, jungle pool); reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://lund.se/hogevall/aventyrsbad) |

**Still unknown:**

- Water temperature of Kombibassängen and Undervisningsbassängen
- Length of Undervisningsbassängen
- Lift/ramp into EACH basin: official accessibility page (flagged older than 12 months) describes wide walkways and lifts between floors, but no per-basin lift/ramp — unknown
- Steam sauna: no official mention — unknown, not absent; wet sauna is confirmed
- Water temperature of Utomhuspoolen

**Conflicts (both sides visible):**

- **Pool count framing**
  - Side A: Våra bassänger page: 'four pools for different needs' — tränings, tävlings, kombi and undervisnings
  - Side B: Same site's adventure-bath page adds Vågpool, Varmpool, Djungelbadet and Utomhuspool — 8 pools in total as in the catalogue. The 'four' is the sport-pool set, not the whole venue; not a true contradiction, but the framing is easy to misread.

**Photos:** No photo record in batch file.

### Dalbybadet (`dalbybadet`) — Lunds kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng | public in summer | 50 m outdoor, depth 120-180 cm | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Undervisningsbassäng | public in summer | Outdoor teaching pool, depth 80 cm (length not stated) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Plasken | smallest children, public in summer | Paddling pool, depth 30 cm (called 'barnbassäng' in the facilities list, 'Plasken' in the dimensions list — same pool, not two) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| all | public in summer | Generally 24°C, weather-dependent | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | public in summer | Sauna (already in catalogue), playground, handball court, bath toys, jumping cushion, small valuables lockers, kiosk; children under 12 only with a bathing, paying adult over 18; simkunnig 12+ may enter alone | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | public | All Lund outdoor pools closed for the season; welcome back summer 2027 | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | n/a | Official photo of Dalbybadet outdoor pool on lund.se/bad; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |

**Still unknown:**

- Lengths of undervisningsbassäng and Plasken
- Lift/ramp into any basin and accessible changing rooms: no official mention — unknown
- Classes/baby swimming at Dalbybadet specifically: summer simskola is held at Dalby in period 3 (3-14 Aug, per lund.se/sommarsimskola) but that is a programme, not a pool fact — recorded here as a lead to verify against the simskola page, not counted as a pool fact
- Gym/diving: no official mention — unknown

**Photos:** No photo record in batch file.

### Genarpsbadet (`genarpsbadet`) — Lunds kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public in summer | 25 m outdoor, depth 120-180 cm | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Undervisningsbassäng | public in summer | Outdoor teaching pool, depth 90 cm (length not stated) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Plasken | smallest children, public in summer | Paddling pool, depth 30 cm (same pool as 'barnbassäng' in the facilities list — not two pools) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| all | public in summer | Generally 24°C, weather-dependent | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | public in summer | Playground, beach football court, bath toys, small valuables lockers, kiosk; no sauna listed on the official page (see gaps — silence, not a negative) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | n/a | Official photo of Genarpsbadet on lund.se/bad; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |

**Still unknown:**

- Lengths of undervisningsbassäng and Plasken
- Sauna: not listed on the official facilities list — unknown, not recorded as absent
- Lift/ramp into any basin and accessible changing rooms: no official mention — unknown
- Gym/diving/classes/baby swimming: no official mention — unknown

**Photos:** No photo record in batch file.

### Källbybadet (`kallbybadet`) — Lunds kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng | public in summer | 50 m outdoor, depth 110-180 cm | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Hoppbassäng | public in summer | Diving pool, depth 400 cm, with hopptorn (tower/board heights not stated officially) — this is a 4th pool the catalogue (1 pool) missed | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Undervisningsbassängen | public in summer | Teaching pool, depth 60-80 cm (length not stated) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Plasken | smallest children, public in summer | Paddling pool, depth 30 cm (same pool as 'barnbassäng' in the facilities list — not two pools) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| all | public in summer | Generally 24°C, weather-dependent | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | public in summer | Sauna (already in catalogue), beach volleyball, basketball, football pitch, playground, jumping cushion, small and large valuables lockers, kiosk; paid parking outside the entrance (app/SMS) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | n/a | Official photo of Källbybadet on lund.se/bad; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |

**Still unknown:**

- Lengths of hoppbassäng, undervisningsbassäng and Plasken
- Hopptorn heights: tower confirmed, heights not stated — unknown
- Lift/ramp into any basin and accessible changing rooms: no official mention — unknown
- Classes/baby swimming: no official mention — unknown

**Photos:** No photo record in batch file.

### Sandbybadet (`sandbybadet`) — Lunds kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public in summer | 25 m outdoor, depth 110-180 cm | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Undervisningsbassäng | public in summer | Teaching pool, depth 100 cm (length not stated) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Plasken | smallest children, public in summer | Paddling pool, depth 20 cm (same pool as 'barnbassäng' in the facilities list — not two pools) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| all | public in summer | Generally 24°C, weather-dependent | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | public in summer | Sauna (already in catalogue), playground, beach volleyball court, basketball hoop, bath toys, jumping cushion, small and large valuables lockers, kiosk | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | n/a | Official photo of Sandbybadet on lund.se/bad; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |

**Still unknown:**

- Lengths of undervisningsbassäng and Plasken
- Lift/ramp into any basin and accessible changing rooms: no official mention — unknown
- Classes/baby swimming/diving: no official mention — unknown

**Photos:** No photo record in batch file.

### Veberödsbadet (`veberodsbadet`) — Lunds kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public in summer | 25 m outdoor, depth 130-165-365 cm (the 365 cm deep end is stated; no hopptorn is stated on the official page — do not infer one from the depth) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Undervisningsbassäng | public in summer | Teaching pool, depth 70-90 cm (length not stated) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| Plasken | smallest children, public in summer | Paddling pool, depth 30 cm (same pool as 'barnbassäng' in the facilities list — not two pools) | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
| all | public in summer | Generally 24°C, weather-dependent | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | public in summer | Sauna (already in catalogue), playground, valuables lockers, bath toys, kiosk | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |
|  | n/a | Official photo of Veberödsbadet on lund.se/bad; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://lund.se/uppleva-och-gora/idrott-motion-aktiviteter/bad) |

**Still unknown:**

- Lengths of undervisningsbassäng and Plasken
- Whether the 365 cm deep end has a hopptorn/diving board: not stated officially — unknown (a non-official family site claims trampoline/hopptorn at Veberöd and Källby — lead only)
- Lift/ramp into any basin and accessible changing rooms: no official mention — unknown
- Classes/baby swimming: no official mention — unknown

**Photos:** No photo record in batch file.

### Tillfälliga simhallen i Landskrona (`landskrona-tillfalliga-simhall`) — Landskrona stad

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public (motionssim and Saturday public swim), schools and associations | 25 m, 7 lanes, depth 120-180 cm (water temperature not stated officially) | [source](https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/tillfallig-simhall-2/) |
| 25-metersbassäng | families with babies | No baby-swim courses are held: baby swimming needs a smaller pool with higher water temperature than exists here | [source](https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/tillfallig-simhall-2/) |
| 25-metersbassäng | public (vattengympa needs a 10-card, no booking); simskola pupils | Vattengympa Mon and Thu; simskola and simträning continue here while the new hall is built | [source](https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/tillfallig-simhall-2/oppettider-i-tillfalliga-simhallen/) |
| 25-metersbassäng | public | Public access is motionssim weekday mornings/middays and public swim Saturdays 13.00-16.00 only (children under 18 must have an adult on Saturdays); children under 10 always with an adult; 10-17-year-olds may swim without a parent only if simkunnig (200 m) and a member of Badklubben; priority is statutory school swimming and associations | [source](https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/tillfallig-simhall-2/) |
|  | public | Temporary hall built inside the old ice hall, opened 12 Jan 2026, while a new simhall with badlekland is built in Karlslund, planned ready 2028; it replaces Karlslundsbadet and Läktarbadet (to be demolished) | [source](https://www.landskrona.se/nyheter/tillfalliga-simhall-oppnar-idag/) |
|  | public | Children to age 7 may accompany an adult into either changing room; children 8+ who change with an adult of another sex use the flexomklädningsrum (flex changing room); padlock needed for lockers (50 kr on site) | [source](https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/tillfallig-simhall-2/) |
|  | n/a | Official pages at landskrona.se/tillfallig-simhall; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://www.landskrona.se/uppleva-och-gora/idrott-motion-och-friluftsliv/badhus-och-friluftsbad/tillfallig-simhall-2/) |

**Still unknown:**

- Water temperature
- Sauna/steam/hot tub: no official mention — unknown, not absent
- Lift/ramp into the basin and accessible changing-room details: no official mention — unknown
- Café/gym/diving: no official mention — unknown

**Photos:** No photo record in batch file.

### Burlövsbadet (`burlovsbadet`) — Burlövs kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng | public motionssim; some lanes hired to associations | 50 m, can be split by a partition into 25 m and 23.5 m pools (lanes 1-4 / 5-8); competitions held here | [source](https://burlov.se/kulturfritid/burlovsbadet.4.7654173515940622032d762f.html) |
| Multibassäng | babysim, vattengymnastik, rehab and calm motionssim only; Sydsim teaching | Flexible pool with height-adjustable bottom 0-200 cm, standard depth 130 cm; at other times closed for school swimming or booked by Sydsim for training | [source](https://burlov.se/kulturfritid/burlovsbadet.4.7654173515940622032d762f.html) |
| Undervisningsbassäng | public; school swimming daytime, Sydsim simskola afternoons/weekends (other guests may bathe in a limited part during Sydsim training) | 25 m; for simundervisning and general bathing | [source](https://burlov.se/kulturfritid/burlovsbadet.4.7654173515940622032d762f.html) |
| Barnbassäng | smallest visitors | Paddling-friendly children's pool for safe play (dimensions/temperature not stated officially) | [source](https://burlov.se/kulturfritid/burlovsbadet.4.7654173515940622032d762f.html) |
|  | public bathers | Sauna in the men's and women's changing rooms; closed for cleaning Mon to 08.20 (men) and Tue to 08.20 (women); otherwise open | [source](https://burlov.se/kulturfritid/burlovsbadet/vanligafragorochsvar.4.7221ca38197a1d1ce5ae9ee.html) |
|  | public, age 15+ in gym (12+ with an adult present every time) | Gym with E-gym (virtual personal trainer, body scan via Fitness-hub) and two group-training rooms, one with interactive PRAMA (light projections) and one with Les Mills; vattengympa with Hydrohex in the multibassäng | [source](https://burlov.se/kulturfritid/burlovsbadet/gymochgrupptraning.4.5261febd17e2ec582e87fe20.html) |
| Multibassäng / Undervisningsbassäng | public, passes/courses booked in advance online | Babysim, gym, motionssim, gruppträning and vattengymnastik offered; passes/courses pre-booked online via the booking system, general entry bought at the desk | [source](https://burlov.se/kulturfritid/burlovsbadet.4.7654173515940622032d762f.html) |
|  | public | Bistro for fika, drinks and simpler dishes (mentioned on the sauna/visit page) | [source](https://burlov.se/kulturfritid/burlovsbadet/vanligafragorochsvar.4.7221ca38197a1d1ce5ae9ee.html) |
| all pools | visitors with disabilities | Official FAQ: 'hiss till samtliga bassänger' (lift to all pools), shower chairs in showers, accessible toilets in the hall — note: 'hiss' here is the FAQ's word; whether it means a pool lift or a building lift per pool is not spelled out, so record as stated, not as a per-basin pool lift | [source](https://burlov.se/kulturfritid/burlovsbadet/vanligafragorochsvar.4.7221ca38197a1d1ce5ae9ee.html) |
| all | public | Children 0-11 must have a bathing adult in the pool with them; one adult max 2 children under 12; from 12, children who can swim 50 m may bathe alone | [source](https://burlov.se/kulturfritid/burlovsbadet/trivselochtrygghetsregler.4.2a54744617f44b13a27e44c2.html) |
|  | n/a | Official pages at burlov.se/burlovsbadet; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://burlov.se/kulturfritid/burlovsbadet.4.7654173515940622032d762f.html) |

**Still unknown:**

- Water temperatures per pool: no temperatures on the official Burlöv pages found — unknown (a non-official site claims 27°C / 30.5°C — lead only, not counted)
- Depths of 50 m, undervisnings and barnbassäng (only multibassäng depth stated)
- Accessible changing-room details beyond shower chairs/accessible toilets: unknown
- Steam/spa/hot tub: no official mention — unknown, not absent
- Diving: no official mention — unknown

**Photos:** No photo record in batch file.

### Bråhögsbadet (`brahogsbadet`) — Staffanstorps kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
|  | public | Sauna available — visitors can 'bada, motionssimma, bada bastu' (official bath homepage); a sauna hut (bastukåta) is mentioned only by non-official sources, not verified here | [source](https://brahogsbadet.staffanstorp.se/) |
|  | public | Municipal bath in central Staffanstorp with simskola, indoor pools in winter and outdoor pool in summer | [source](https://staffanstorp.se/uppleva-och-gora/natur-kultur-och-sevart/badet/) |
|  | n/a | Official homepage brahogsbadet.staffanstorp.se; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://brahogsbadet.staffanstorp.se/) |

**Still unknown:**

- Pool dimensions, depths and temperatures per pool: the official homepage returned only a welcome text in the fetch; no official basin page with dimensions was found — unknown (dimensions/temps circulating on aggregator sites, e.g. 25 m 6 lanes 1.2-1.8 m, teaching pool 12.5x6.25 m 0.75 m, 27-28°C weekdays, are leads only, not verified)
- Lift/ramp into each basin and accessible changing rooms: no official mention found — unknown
- Steam/spa/hot tub/gym/café/classes/baby swimming/diving: no official mention found — unknown
- Kiosk: mentioned only by non-official sources — unknown

**Photos:** No photo record in batch file.

### Bråhögsbadets friluftsbad (`brahogsbadet-friluftsbad`) — Staffanstorps kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassängen (outdoor) | public in summer | Outdoor pool in summer (official municipal page: 'utebassäng på sommaren'); length/depth not verified on an official page — the catalogue's 50 m is not confirmed by the official sources found | [source](https://staffanstorp.se/uppleva-och-gora/natur-kultur-och-sevart/badet/) |
|  | n/a | Official pages brahogsbadet.staffanstorp.se / staffanstorp.se/badet; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://brahogsbadet.staffanstorp.se/om-brahogsbadet/utomhusbadet/) |

**Still unknown:**

- Outdoor pool length/depth/temperature and plaskbassäng dimensions: no official basin page found — unknown (aggregator claims 50 m, 6 lanes, depth to 3.6 m, hopptorn, plaskbassäng — leads only)
- Lift/ramp, accessible changing, sauna, kiosk, diving tower: no official mention found — unknown
- Exact summer season dates: not stated on the official pages found

**Photos:** No photo record in batch file.

### Vanningen (`vanningen`) — Vellinge kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public; only 2 lanes available to the public during simklubb activity | 25 m, 6 lanes, water c. 28°C; lane types: trivsel (calm), snabb (fast/crawl), motion (all strokes) | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/bassanger-bubbelpool-och-bastu) |
| Undervisningsbassängen | children under 7, max 20 bathers at a time, special public times | Water 33-34°C (length/depth not stated) | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/bassanger-bubbelpool-och-bastu) |
| Minivattenlandet | nobody — closed until further notice | For children to age 7, two dolphin fountains and a c. 2 m slide, water c. 29°C — but closed until further notice; do not present as available | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/bassanger-bubbelpool-och-bastu) |
| Bubbelpoolen | nobody — closed until further notice | Hot tub, max 15 min recommended — closed until further notice | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/bassanger-bubbelpool-och-bastu) |
| Vågbassängen | nobody — closed until further notice | Wave pool, water c. 29°C, deeper further out — closed until further notice | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/bassanger-bubbelpool-och-bastu) |
|  | nobody — closed until further notice | Slide, c. 8-10 seconds, one at a time, green light only; children under 7 on an adult's lap — closed until further notice | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/bassanger-bubbelpool-och-bastu) |
|  | public | Parts of the bath reopened 17 Oct 2026; the adventure part (bubbelpool, vågbassäng, rutschkana) is closed until further notice; only the träningsbassäng (25 m) is open per the opening-times page; temporary reduced prices apply and no 10/30/year cards are sold during this period; no children's parties at present | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen) |
|  | public bathers | Wet and dry sauna, each in connection with its own changing room — men and women fully separate departments | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/bassanger-bubbelpool-och-bastu) |
|  | public (non-bathers may wait in the café; entry fee needed to enter the pool hall) | Café on site; own food allowed in the pool hall (no glass/porcelain) | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/vanningens-trivselregler) |
| all | public | Children under 12 only with an adult; children under 7 or non-swimmers must have an adult in the pool with them the whole time; simkunnig children 12+ may bathe alone | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/vanningens-trivselregler) |
|  | n/a | Official pages at vellinge.se/vanningen; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen) |

**Still unknown:**

- Length/depth of undervisningsbassängen and minivattenlandet
- Lift/ramp into any basin and accessible changing-room details: no official mention found — unknown
- Gym: a gym/sports hall is mentioned only by non-official sources — unknown
- Classes: simskola/vattengympa at Vanningen specifically — no official programme page found in this check — unknown (do not import Västra Ingelstad's vattengympa here)
- Reopening date for the adventure part: not stated — unknown

**Photos:** No photo record in batch file.

### Badhuset Västra Ingelstad (`badhuset-vastra-ingelstad`) — Vellinge kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Bassäng | public; adult-only sessions 18+ at stated times | One pool, deepest part 130 cm (length not stated officially — do not use the 12x5 m figure, which comes from a non-official swim-school page) | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/badhuset-vastra-ingelstad) |
|  | public bathers | One shared (gemensam) sauna, open per the bath's opening times | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/badhuset-vastra-ingelstad) |
| Bassäng | public, booking by phone at least a week ahead, from Wed 17.30 | Water gymnastics Wednesdays 15.50-16.35, entry from 15.30, 30 kr plus entry; last session of the term 9 Dec (2026) | [source](https://vellinge.se/fritid-och-kultur/idrott-och-motion/bad/badhuset-vastra-ingelstad/vattengymnastik-badhuset-vastra-ingelstad/) |
| Bassäng | children, via external providers | Simundervisning run by Vellinge-Näset Simklubb (VNSK) and Aquasund, several course formats for children of different ages; babysim via Aquasund | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/badhuset-vastra-ingelstad) |
|  | public | Open to the public weekday afternoons/evenings only; closed Sat-Sun; children under 12 with an adult, children under 7 or non-swimmers with an adult in the pool; max 2 hours at high load | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/badhuset-vastra-ingelstad) |
|  | n/a | Official page at vellinge.se/badhuset-vastra-ingelstad; reuse permission: none found, no prohibition found, no licence/attribution found | [source](https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/badhuset-vastra-ingelstad) |

**Still unknown:**

- Pool length and water temperature: not stated on the official page — unknown (non-official figures 34°C / 34.5°C are leads only, not counted)
- Lift/ramp into the basin and accessible changing rooms: no official mention — unknown
- Gym/café/diving/steam/hot tub: no official mention — unknown, not absent

**Photos:** No photo record in batch file.

## Group B — Northwest Skåne (Höganäs, Bjuv, Klippan, Åstorp, Båstad, Perstorp, Osby, Bromölla, Ängelholm)

### Hoganas Sportcenter (`hoganas-sportcenter`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| all pools | public | 4 pools in total: 25-metersbassang with 6 lanes, 1.20-1.80 m deep, 27 degrees; hopptornsbassang with 6 lanes, 1.80-3.80 m deep, 27 degrees, with trampoline and 3 m diving tower; mellanbassang (children's pool) 0.65 m deep, 32 degrees, with small slide and toys; multibassang (warm-water pool) 12 x 6 m, height-adjustable floor max 1.40 m deep, 33 degrees. Catalogue lists only 2 pools (hopptornsbassang + multibassang). | [source](https://www.hoganas.se/besok--upplev/boka-och-hyra-lokaler/boka-idrottslokal.html) |
| multibassangen | public, incl. rehab and baby swimming | Multibassangen is equipped with a lift for people with disabilities or other needs; it is used for rehab swimming and baby/small-children swimming. | [source](https://www.hoganas.se/besok--upplev/boka-och-hyra-lokaler/boka-idrottslokal.html) |
| whole facility | public (reduced programme during renovation) | Renovation of the older part of the swim hall: pools, jacuzzi and steam sauna closed after midsummer 2026; changing rooms and sauna closed 29 June 2026; planned completion June 2027. During the renovation only the hopptornsbassang and multibassang are in use (motionssim, rehab-bad, bad for alla, bad med bebis). Both the dry sauna and the steam sauna are covered by the renovation (closed during it). | [source](https://www.hoganas.se/besok--upplev/hoganas-sportcenter/renovering-av-simhallen.html) |
| relax area | public (closed during renovation until planned June 2027) | Jacuzzi and steam sauna exist as facilities (prices page: 'Angbastu och jacuzzi ingar inte' in the shower/sauna clip card) but are closed during the renovation; the rebuilt relax area is planned to include jacuzzi, steam sauna and extended sauna options. | [source](https://www.hoganas.se/besok--upplev/hoganas-sportcenter/priser-for-bad-och-gym.html) |
| gym | public | Gym open during renovation (temporary premises in B-hallen from 2 November 2026; equipment moving to the renovated gym premises 11-12 December 2026). | [source](https://www.hoganas.se/besok--upplev/hoganas-sportcenter.html) |
| multibassangen / simskola | public; simskola via clubs | Rehab swimming and baby swimming (bad med bebis) take place in the multibassang; swimming school is run by clubs Hoganas Simsallskap, Bra Flyt and Aqua Delfin. Hoganas Simsallskap offers minisim from age 2-3, simskola, technique school, competition groups and adult swimming. | [source](https://www.hoganas.se/besok--upplev/hoganas-sportcenter/renovering-av-simhallen.html) |
| changing rooms | public | During the renovation, changing takes place in the four newer changing rooms by the reception; accessible changing rooms are available if needed. | [source](https://www.hoganas.se/besok--upplev/hoganas-sportcenter/renovering-av-simhallen.html) |
| whole facility | public, age/swim-ability rule | Children may bathe alone from the year they turn 12 if they can swim 200 m; younger children need an accompanying adult. | [source](https://www.hoganas.se/besok--upplev/hoganas-sportcenter/vanliga-fragor-och-allman-information.html) |

**Still unknown:**

- Water gymnastics / group training: no vattengympa or grupptranning found on official Hoganas pages (unknown, not absent)
- Jacuzzi water temperature: no official figure found (aggregator lead: 35 degrees, unverified)
- Mellanbassang length: no official figure found
- Lift into the 25 m pool / hopptornsbassang: only the multibassang lift is documented (unknown for other basins)

**Conflicts (both sides visible):**

- **Pool count: 4 (municipality) vs 5 (swim club)**
  - Side A: Municipal booking page lists 4 named pools; Hoganas Simsallskap (club using the hall) says 'tva 25m bassanger, en multibassang samt tva barnbassanger' (5 pools). An aggregator notes the plaskbassang 'tillhor mellanbassangen', so the club's second children's pool may be the plask part of the mellanbassang counted twice.
  - Side B: https://www.hoganas.se/besok--upplev/boka-och-hyra-lokaler/boka-idrottslokal.html; http://hoganassimsallskap.se/
- **Hopptornsbassang depth: 1.80-3.80 m (booking page) vs 1.20-1.80 m (FAQ excerpt)**
  - Side A: Booking page: 25-metersbassang 1.20-1.80 m deep, hopptornsbassang 1.80-3.80 m deep. FAQ page excerpt appears to attribute 120 cm shallow / 180 cm deep to the hopptornsbassang; the excerpt is truncated/ambiguous and the two 25 m pools may be merged in it.
  - Side B: https://www.hoganas.se/besok--upplev/boka-och-hyra-lokaler/boka-idrottslokal.html; https://www.hoganas.se/besok--upplev/hoganas-sportcenter/vanliga-fragor-och-allman-information.html

**Photos:** hoganas.se main page images (entrance, pool, gym, reception); no reuse prohibition found

### Billesholms simhall (`billesholms-simhall`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| sauna | public | Sauna exists ('Njut garna av bastun' in the official trivselregler). | [source](https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/simhallen-i-billesholm/trivselregler.html) |
| gym / friskvardsavdelning | public (currently stated closed); gym use requires age 16+ | Friskvardsavdelning (gym) exists but is stated closed on the official prices page ('Observera att friskvardsavdelningen ar stangd'); no reopening date given. Entry including friskvard is still priced, so the closure may be temporary — unverified. | [source](https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/entreavgifter-och-kort.html) |
| simskola | public | Simskola and simmarken offered (linked from the official hall page). | [source](https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/simhallen-i-billesholm.html) |
| whole facility | public, age/swim-ability rule | Children under 12 may not bathe without an adult (18+); children 12+ who can swim 200 m may bathe alone. A season card requires swim ability, checked by staff at first visit. | [source](https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/entreavgifter-och-kort.html) |
| whole facility | public | Year card is valid for swimming at both Simhallen i Billesholm and Friluftsbadet i Bjuv. | [source](https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/entreavgifter-och-kort.html) |

**Still unknown:**

- Pool length, lane count and water temperature: official Bjuv pages say nothing (aggregator leads: 25 m, 4 lanes — unverified)
- Lift into the basin / accessible changing: nothing found on official pages (unknown)
- Babysim, diving, cafe: nothing found on official pages (unknown)
- Whether the friskvardsavdelning closure is temporary or permanent, and any reopening date (unknown)

**Photos:** No photo gallery found on official Bjuv pages; no reuse prohibition found

### Friluftsbadet i Bjuv (`bjuvs-friluftsbad`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| whole facility | public (summer season only) | Seasonal outdoor pool; closed for the season, with Simhallen i Billesholm open instead. Address Bangatan 14, Bjuv. | [source](https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/friluftsbadet-i-bjuv.html) |
| whole facility | public | Year card is valid for swimming at both Friluftsbadet i Bjuv and Simhallen i Billesholm. | [source](https://www.bjuv.se/kultur-och-fritid/sim--och-badanlaggningar/entreavgifter-och-kort.html) |

**Still unknown:**

- Pool count, lengths and temperatures: official Bjuv pages say nothing. Catalogue lists 1 pool ('Utomhusbassang', no length); aggregator leads suggest 3 pools with different depths and a 50 x 18 m, 6-lane main pool (badplats.nu, places2swim.com) — unverified, do not count
- Sauna, lift/accessibility, cafe, classes, diving: nothing found on official pages (unknown)

**Photos:** No photo gallery found on official Bjuv pages; no reuse prohibition found

### Klippans badhus (`klippans-badhus`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| all pools | public | 4 pools: 25-meters motionsbassang, aktivitetsbassang, varmvattenbassang and a shallow barnbassang for the smallest children. | [source](https://www.klippan.se/uppleva--gora/klippans-badhus/simhall) |
| varmvattenbassangen | public (booked/rented at other times) | Varmvattenbassangen holds a higher temperature than the motionsbassang (no figure given) and has different water depths at different times: 70 cm, 130 cm and 128-148 cm. Max 45 people per hour. Closed Wednesdays; at other unlisted times the pool is rented out. | [source](https://www.klippan.se/uppleva--gora/klippans-badhus/simhall/varmvattenbassang) |
| sauna / steam sauna | public | Sauna and steam sauna (angbastu) by the changing rooms and showers; aufguss (sauna ritual) held some days, e.g. Mondays 19:25 on the women's side. | [source](https://www.klippan.se/uppleva--gora/klippans-badhus/oppettider-pa-klippans-badhus) |
| relaxation | public | Solrummet Bandsjon: a sun/relaxation room in the bath house (opened 18 March 2024), for relaxing in warmth and relief for joint/muscle pain. | [source](https://www.klippan.se/uppleva--gora/klippans-badhus) |
| gym / group training | public | Gym (friskvard) with cardio and strength equipment; group training including vattengympa and Hydrohex digital water training in the varmvattenbassang; booking via Actor Smartbook. | [source](https://www.klippan.se/uppleva--gora/klippans-badhus) |
| varmvattenbassangen / baby swim | public; bebismys: adult + child up to 1 year; relaxkvall 18+ | Bebismys on Mondays 16:00-17:20 in the varmvattenbassangen (128 cm): adult with a child up to 1 year, no children over 1 year. Smabarnssimskola, familjebad and relaxkvall (Monday evenings, 18+ age limit) also offered. | [source](https://www.klippan.se/uppleva--gora/klippans-badhus/oppettider-pa-klippans-badhus) |
| kiosk | public | Kiosk inside the pool area selling snacks, drinks and ice cream. | [source](https://www.klippan.se/uppleva--gora/klippans-badhus/simhall) |
| entrance / parking | public | Tillganglighetsdatabasen entry (published 28 August 2026 by Klippans kommun): 4 accessible parking spaces, 3.6 m wide, 32 m from the entrance, firm/level/non-slip surface; entrance door 98 cm wide with door opener, 35 mm threshold, free turning area at least 200 cm; assistance dogs allowed; no tactile guide strip from entrance to destinations. | [source](https://www.t-d.se/sv/TD4/Avtal/Klippans-kommun/Klippans-badhus/) |

**Still unknown:**

- Per-pool water temperatures: no figures published (varmvattenbassang only 'higher than motionsbassangen'; aggregator lead: motionsbassang 28 degrees — unverified)
- Lift/ramp into each basin: nothing found (unknown); the Tillganglighetsdatabasen excerpts seen cover parking/entrance only
- Accessible changing-room details: nothing found (unknown)
- Aktivitetsbassang and barnbassang dimensions/depths: nothing found (unknown)
- Diving (tower/board): nothing found (unknown)

**Photos:** klippan.se images on the badhus pages (pool, gym, Hydrohex, solrum); no reuse prohibition found

### Ljungbyheds friluftsbad (`ljungbyheds-friluftsbad`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| all pools | public (summer season only) | 3 pools: 50-meters bassang, mellanbassang and plaskbassang for the smallest children. Address Herrevads kloster 382 B, Ljungbyhed. | [source](https://www.klippan.se/uppleva--gora/idrott--fritid/friluftsbad) |
| gym / kiosk | public | Outdoor gym (utegym) next to the pool, usable all year round; kiosk on site; cashless (card or Swish only); free entry for visitors aged 70+. | [source](https://www.klippan.se/uppleva--gora/idrott--fritid/friluftsbad) |
| classes | public | Vattengympa drop-in Mondays 17:00-17:30, weeks 25-33 (summer 2026 programme). | [source](https://www.klippan.se/uppleva--gora/idrott--fritid/friluftsbad) |

**Still unknown:**

- Water temperatures per pool: nothing found (unknown)
- Mellanbassang and plaskbassang lengths/depths: nothing found (unknown)
- Sauna, lift/ramp into basins, accessible changing: nothing found (unknown, not absent)
- Diving, simskola: nothing found (unknown)

**Photos:** No photo gallery found on the official Klippan friluftsbad page; no reuse prohibition found

### Kvidinge friluftsbad (`kvidinge-friluftsbad`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| all pools | public (summer season only) | 3 pools: 25-metersbassang, barn- och undervisningsbassang and plaskdamm for the smallest children. All three are heated (tempererade) per the municipal listing; no per-pool temperature given. | [source](https://astorp.se/uppleva-och-gora/idrott-motion-och-friluftsliv/kvidinge-friluftsbad.html) |
| sauna | public (motionssimning only) | Sauna exists but is only open during motionssimning. | [source](https://astorp.se/uppleva-och-gora/idrott-motion-och-friluftsliv/kvidinge-friluftsbad.html) |
| kiosk / outdoor activities | public | Kiosk with simple sales; changing rooms; bouldering stones, beach volleyball, football, boule court and an outdoor gym; balls and water toys lent free to visitors. | [source](https://astorp.se/uppleva-och-gora/idrott-motion-och-friluftsliv/kvidinge-friluftsbad.html) |
| whole facility | public (summer season only) | Closed for the season; visitors welcomed back summer 2027. Children under 10 must be accompanied by an adult; swim ability requirement 200 m. | [source](https://astorp.se/uppleva-och-gora/idrott-motion-och-friluftsliv/kvidinge-friluftsbad.html) |

**Still unknown:**

- Water temperatures per pool: nothing found on official pages (aggregator lead: 25-26 degrees — unverified)
- Lift/ramp into basins, accessible changing: nothing found (unknown)
- Simskola / classes, diving: nothing found (unknown)

**Photos:** astorp.se page image of the pool; no reuse prohibition found

### Malenbadet (`malenbadet`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| all pools | public (summer season only) | 3 pools: large 50-meters bassang with 8 lanes (2 for motionssim, 1 for fast swimming), undervisningsbassang, and a large lek- och plaskbassang with water slides, water-spraying whale, bubble fountains and water toys. | [source](https://www.bastad.se/uppleva-och-gora/idrott-motion-och-friluftsliv/malenbadet.html) |
| all pools | public | All pools are filled with fresh seawater and hold at least 25 degrees. | [source](https://www.bastad.se/uppleva-och-gora/idrott-motion-och-friluftsliv/malenbadet.html) |
| accessibility | public | Lift to the pool for people with disabilities; accessible toilet with shower (handikapptoalett med dusch). | [source](https://www.bastad.se/uppleva-och-gora/idrott-motion-och-friluftsliv/malenbadet.html) |
| kiosk / simskola | public (summer season only) | Kiosk with restaurant; playground with swings; simskola in summer run by Bastad municipal staff. | [source](https://www.bastad.se/uppleva-och-gora/idrott-motion-och-friluftsliv/malenbadet.html) |
| whole facility | public (summer season only) | Closed for the season; reopens for summer 2027. | [source](https://www.bastad.se/uppleva-och-gora/idrott-motion-och-friluftsliv/malenbadet.html) |

**Still unknown:**

- Per-pool water temperatures: only 'at least 25 degrees' for all pools (unknown per pool)
- Undervisningsbassang and plaskbassang lengths: nothing found (unknown)
- Sauna: nothing mentioned on the official page (unknown, not absent)
- Diving (tower/board): nothing mentioned (unknown)

**Photos:** No photo gallery found on the official Bastad page; no reuse prohibition found

### Ugglebadet (`ugglebadet`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| indoor pools | public | Indoor pool: several heated pools, barnbassang, relaxpool (rekreationsbassang, 'reken') for relaxation, water slide, plenty of seating for fika. | [source](https://www.ugglebadet.se/bad/) |
| 25-metersbassangen / rekreationsbassangen | public | 25-metersbassangen 27 degrees; rekreationsbassangen 34 degrees (measured at the February 2024 reopening after the water-treatment renovation). Air and water temperature guaranteed above 25 degrees every day. | [source](https://www.perstorp.se/upplevagora/nyheter/valkommenbadpremiarpaugglebadet.5.1f935eae18da5398a1a90.html) |
| gym / classes | public | Halsoteket (gym) open all year round with newly installed equipment; spinning and vattengymnastik offered. | [source](https://www.perstorp.se/kommundemokrati/nyheter/valkommentillugglebadetbehagligtinomhusnardetarruggigtute.5.6b6a4d1199a31bd9ba9fa.html) |
| simskola / babysim | public | Simskola for all ages from 600 kr per term; babysim/minisim 700 kr. | [source](https://www.ugglebadet.se/) |
| sauna / solarium | public | Sauna available; solarium (standard and turbo) available, not included in the kombinationskort. | [source](https://www.perstorp.se/kommundemokrati/nyheter/valkommentillugglebadetbehagligtinomhusnardetarruggigtute.5.6b6a4d1199a31bd9ba9fa.html) |
| accessibility | public | Mobile pool lift (max 136 kg) usable indoors and outdoors, including at high pool edges; glide board, shower stools with handles, hygiene rollator and canes available to borrow free of charge. | [source](https://www.perstorp.se/upplevagora/nyheter/nybassangliftettlyftforugglebadet.5.348da407163a571b3943d13.html) |
| activities / cafe | public; ljuskvall 18+ | Rehab swimming offered ('motionssim, rekreation och rehab'); hinderbana (obstacle course) in the 25 m pool on some days; ljuskvall (candle-lit evening) for over-18s; cafe with food orders (can close temporarily at high load). | [source](https://www.ugglebadet.se/bad/) |

**Still unknown:**

- Aventyrsbassang, barnbassang and relaxpool dimensions/lengths: nothing found (unknown)
- Whether the circa-37-degree varmpool and the 34-degree reken are the same pool (unresolved, see conflicts)
- Accessible changing-room details: nothing found (unknown)
- Exact temperature of the barnbassang / aventyrsbassang: nothing found (unknown)

**Conflicts (both sides visible):**

- **Relax/recreation pool temperature: 34 degrees measured (Feb 2024) vs circa 37 degrees planned for the replacement warm pool**
  - Side A: Perstorps kommun news at the February 2024 reopening measured 27 degrees in the 25 m pool and 34 degrees in the rekreationsbassang ('reken'). A Perstorp renovation article says the bubbelpool was removed and replaced by a heated (circa 37 degrees) varmpool. It is unclear whether the circa-37-degree varmpool is the same pool as the 34-degree reken, or a separate warm pool in the relax area.
  - Side B: https://www.perstorp.se/upplevagora/nyheter/valkommenbadpremiarpaugglebadet.5.1f935eae18da5398a1a90.html; https://www.perstorp.se/upplevagora/nyheter/renoveringavprocessanlaggningislutfasensnartoppnarugglebadetigen.5.498cae7618d544604a0156.html
- **Catalogue hotTub vs removed bubbelpool (renovation 2024)**
  - Side A: Catalogue lists a hotTub amenity for ugglebadet. Perstorps kommun renovation article says the bubbelpool was removed and replaced by a varmpool, so the catalogue hotTub entry may be stale.
  - Side B: https://www.perstorp.se/upplevagora/nyheter/renoveringavprocessanlaggningislutfasensnartoppnarugglebadetigen.5.498cae7618d544604a0156.html

**Photos:** ugglebadet.se images; no reuse prohibition found

### Ugglebadet utomhus (`ugglebadet-utomhus`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| outdoor pools | public (summer season only) | Outdoor pool: 50-meters bassang, lek- och plaskbassanger, hopptorn and double water slides, plus grass areas for sunbathing. | [source](https://www.ugglebadet.se/utomhusbad/) |
| diving | public (summer season only) | Diving: jumps at 1 m, 3 m and 5 m heights outdoors. | [source](https://www.ugglebadet.se/bad/) |
| outdoor pools | public (summer season only) | Outdoor pools hold 25-27 degrees all summer, secured by waste heat from Perstorp AB via Perstorps Fjarrvarme. | [source](https://www.perstorp.se/upplevagora/nyheter/overskottsvarmesakrarbadtemperaturenhelasommaren.5.348da407163a571b394670.html) |
| accessibility | public (summer season only) | The mobile pool lift (max 136 kg) can be used outdoors as well, including at high pool edges. | [source](https://www.perstorp.se/upplevagora/nyheter/nybassangliftettlyftforugglebadet.5.348da407163a571b3943d13.html) |

**Still unknown:**

- Catalogue splits the outdoor small pools into 'undervisnings- och lekbassang' and 'plaskbassang'; official pages only say 'lek- och plaskbassanger' (undifferentiated) — whether there is a separate teaching pool outdoors is unverified
- Lengths/depths of the smaller outdoor pools: nothing found (unknown)
- Per-pool outdoor temperatures: only the 25-27 degree range for all outdoor pools (unknown per pool)

**Photos:** ugglebadet.se images; no reuse prohibition found

### Bromolla simhall (`bromolla-simhall`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| stora bassangen | public | Stora bassangen 25 x 12.5 m, depth 1.0-1.7 m, ca 27 degrees; 3 lanes reserved for motionssimning except Fridays, when an attraction is in the big pool. | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/bassang-och-bastu/) |
| barnbassangen | public | Barnaventyret (children's adventure pool) ca 120 m2, depth 0.20-0.90 m, ca 32 degrees, with spray figures, waterfall, 6 m water slide and play barrels. | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/bassang-och-bastu/) |
| bubbelpool | public | Bubbelpool for 10 people, ca 37 degrees. | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/bassang-och-bastu/) |
| undervisningsbassangen | public; classes via operators | Undervisningsbassang 12.5 x 6.25 m listed in the municipal booking system alongside the 25 m pool, children's adventure pool and bubble pool; Evas Vattenkul holds baby/child swimming in the 'undervisningsbassangen'. Not described on the municipality's pool page. | [source](https://fri.bromolla.se/bokning/objektinformation.aspx?objekt=39) |
| saunas | public; infrabastu 16+ | Infrabastu (11 people, mixed, 16+ age limit, circa 30 min recommended, salt stone lamps); angbastu 46 degrees, 100% humidity, light show, seasonal aromas; torrbastu circa 80 degrees by the ladies' and men's showers. | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/bassang-och-bastu/) |
| relax area | public | Warm mosaic hamam beds (hamam-sangar) in the relax area; relaxrum listed in the municipal booking system. | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/) |
| gym | public, 16+ | Gym with crosstrainers, treadmills, rowing machines, exercise bikes, 2 SKI-erg machines and rehab equipment (pilates balls, dumbbells 1-10 kg); age limit 16 years. | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/aktiviteter/) |
| cafe / private hire | public; private hire by booking | Cafe where you can buy from both the pool area and the entrance; private hire of the pool outside regular hours for e.g. children's parties (periods 15 April-31 May and 1 September-30 September); screen-free facility (no phones/tablets inside). | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/) |
| classes | public via operators; BOSS Friday family swim members only | Vattengympa run by Bromollaortens Simsallskap (BOSS); simskola for adults via BOSS; babysim/minisim/simskola and vattengympa run by Evas Vattenkul on some Saturdays in the simhall. BOSS family swim Friday evenings 19:30-21:00 is for club members only. | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/aktiviteter/) |
| whole facility | public; Wednesday evenings 16+ | Wednesday evening adult swim (vuxenkvall/skymningssim, from age 16). Municipal booking system lists the hall as wheelchair-friendly (handikappsvanligt: Ja) and lists massage and a relax room. | [source](https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/) |

**Still unknown:**

- Undervisningsbassang water temperature: nothing found (unknown)
- Lift/ramp into each basin (specific): nothing found beyond 'handikappsvanligt: Ja' in the booking system (unknown)
- Accessible changing-room details: nothing found (unknown)
- Diving (tower/board): nothing mentioned (unknown)

**Conflicts (both sides visible):**

- **Pool count: 3 (catalogue + pool page) vs 4 incl. a 12.5 x 6.25 m undervisningsbassang (booking system + class operator)**
  - Side A: Municipal booking system (fri.bromolla.se) lists a 'Bassang 12,5 m x 6,25 m' as well as the 25 m pool, barnaventyrsbad and bubbelpool, and Evas Vattenkul's schedule refers to an 'undervisningsbassang' in the simhall. The municipality's own pool page (bassang-och-bastu) describes only the barnbassang, stora bassang and bubbelpool. Catalogue lists 3 pools.
  - Side B: https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/bassang-och-bastu/; https://fri.bromolla.se/bokning/objektinformation.aspx?objekt=39; http://www.vattenkul.se/schema/
- **Pool temperatures: ca 27 / ca 32 degrees (current official page) vs 29 / 33 degrees (aggregator copies)**
  - Side A: Current official pool page: stora bassangen ca 27 degrees, barnaventyret ca 32 degrees. Aggregator copies (barnsemester.se, kikaofika.se) state 29 degrees and at least 33 degrees — likely older official text. Aggregators are leads only, not a source of fact; the current official values are 27/32.
  - Side B: https://www.bromolla.se/uppleva-och-gora/fritid/simhallen/bassang-och-bastu/; https://www.barnsemester.se/index.php?Itemid=55&id=2602&option=com_attractions&view=attraktioner

**Photos:** bromolla.se simhall images, credited 'Foto: Precious People'; no reuse prohibition found

### Osby simhall (`osby-simhall`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassangen | public | 25-meters bassang with 6 lanes and a 1 m diving board (svikt); water temperature ca 27 degrees. | [source](https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-osby-simhall.html) |
| sauna | public | Sauna exists: the official page quotes visitor-survey responses about the sauna ('Spola bastun oftare'). No dedicated sauna description on the page. | [source](https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-osby-simhall.html) |
| kiosk / classes | public | Kiosk selling fika (own food/matsack also allowed); motionssim, morgonbad, pensionarsbad, vattengymnastik and vuxensimskola offered. | [source](https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-osby-simhall.html) |
| whole facility | public at public-swim times; school/club use at other times | Weekday daytime the pool is occupied by school swimming (08:30-13:30) and club activities (swim club, diving club, adult swim school, water gymnastics); closed about 7 weeks in summer for holidays and deep cleaning. | [source](https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-osby-simhall.html) |

**Still unknown:**

- Lift/ramp into the basin, accessible changing: nothing found (unknown)
- Babysim, gym: nothing found (unknown)
- Diving beyond the 1 m board (e.g. tower): nothing found (unknown)

**Photos:** No photo gallery found on the official Osby page; no reuse prohibition found

### Lonsboda simhall (`lonsboda-simhall`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassangen | public | 25-metersbassang with 6 lanes, 1 m and 3 m diving boards (sviktar), ca 28 degrees. Under every public-swim session at least 2 lanes are kept for motionssim. | [source](https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-lonsboda-simhall.html) |
| undervisningsbassangen | public | Undervisningsbassang ('lilla Lagunen'), shallow with varied depth, used for babysim and rehab swimming; always at least 33 degrees per the venue page (see conflict: overview page says at least 32). | [source](https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-lonsboda-simhall.html) |
| sauna | public | Sauna exists; the men's sauna reopened 14 February 2025 after being closed on Fridays due to unauthorised alcohol and disturbance. | [source](https://www.osby.se/nyheter/nyheter-2025/2025/2025-02-14-bastu-i-lonsboda-simhall-oppnar-igen.html) |
| classes / babysim | public (booked courses) | Babysim 1000 kr (8 times); smabarnsimskola 2-4 years 800 kr (8 times); vattengympa/cirkelpass and combined water workout (kombinerat vattenpass, deep-water strength + warm-pool stretching); Simmis activity for children and adults with functional variations, with staff in the water. | [source](https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-lonsboda-simhall/aktiviteter-i-lonsboda-simhall.html) |
| kiosk / access | public | Kiosk selling fika (own food/matsack also allowed); swim cards valid in both Osby and Lonsboda simhall; children aged 8+ who can swim 200 m may stay alone in the hall. | [source](https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-lonsboda-simhall.html) |

**Still unknown:**

- Lift/ramp into basins, accessible changing: nothing found (unknown)
- Undervisningsbassang length/depth figures: nothing found (unknown)
- Gym: nothing found (unknown)

**Conflicts (both sides visible):**

- **Undervisningsbassang temperature: at least 33 degrees (venue page) vs at least 32 degrees (overview page)**
  - Side A: Venue page: 'I undervisningsbassangen ar det alltid minst 33 grader varmt.' Municipal overview page (Motionsanlaggningar): 'I undervisningsbassangen ar det alltid minst 32 grader varmt.' Both are official osby.se pages.
  - Side B: https://www.osby.se/se--gora/motionsanlaggningar/motionsanlaggningar/2017-11-01-lonsboda-simhall.html; https://www.osby.se/se--gora/motionsanlaggningar.html

**Photos:** No photo gallery found on the official Osby pages; no reuse prohibition found

### Toftabadet (`toftabadet`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassangen | public (September to early June; closed in summer) | 25-metersbassang with 28 degrees in the water. | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |
| sauna | public | Sauna by the showers and changing rooms on both the ladies' and men's sides; arombastu on Thursdays from 17:00. | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |
| kiosk | public | Kiosk selling coffee, ice cream and sweets. | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |
| simskola | public (booked); price differs by municipality registration | Simskola on Tuesdays, Wednesdays and Thursdays 15:00-16:05 (only motionssim otherwise during those times); 12 sessions, 825 kr for children registered in Angelholm municipality, 1000 kr otherwise. | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |
| whole facility | public; Thursday evenings 18+ only | Thursdays 17:00-20:00 only motionssim, 18+ age limit, dimmed lighting and calm music. Year cards and clip cards are valid at both Toftabadet and Vejbybadet. | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |

**Still unknown:**

- Lift/ramp into the basin, accessible changing: nothing found (unknown)
- Babysim, gym: nothing found (unknown)
- Any second pool: only the 25 m pool is described (unknown whether more exist)

**Photos:** No photo gallery found on the official Engelholm page; no reuse prohibition found

### Vejbybadet (`vejbybadet`)

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| all pools | public (summer season only) | 3 outdoor pools: 25-meters bassang, mellanbassang (also called undervisningsbassang/traningsbassang in renovation material) and plaskbassang. Open June-August; renovated for summer 2024. | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |
| sauna | public (summer season only) | Sauna with its own opening hours (bastu hours listed alongside pool hours). | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |
| accessibility | public (summer season only) | A bathing ramp (badramp) was cast in the mellanbassang in the 2024 renovation so visitors who have difficulty with ladders can bathe more easily; new accessible changing rooms and showers were built, plus 3 new larger accessible toilets with integrated showers. | [source](https://www.mynewsdesk.com/se/angelholmslokaler/pressreleases/ny-teknik-och-tillgaenglighet-fokus-naer-vejbybadet-byggs-om-3270289) |
| kiosk / simskola | public (summer season only) | Kiosk; playground; sommarsimskola Monday-Friday weeks 26-28, 825 kr, with beginner and continuation groups. | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |
| whole facility | public (summer season only) | Year cards and clip cards are valid at both Vejbybadet and Toftabadet. | [source](https://www.engelholm.se/uppleva-och-gora/bad/inomhusbad-och-vejbybadet.html) |

**Still unknown:**

- Water temperatures per pool: nothing found (unknown)
- Mellanbassang/traningsbassang length: catalogue says 12.5 m but no official source gives a figure (unverified)
- Pool lift (as opposed to the ramp): nothing found (unknown)
- Diving (tower/board): nothing mentioned (unknown)

**Photos:** engelholm.se page image of Vejbybadet; no reuse prohibition found

## Group C — Northeast Skåne (Kristianstad, Simrishamn, Tomelilla, Hässleholm, Östra Göinge)

### Kristianstads badrike (`kristianstads-badrike`) — Kristianstads kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Hoppbassäng | public | Diving tower with 1 m and 3 m springboards and a 5 m rigid platform; whole pool dedicated to diving/acrobacy | [source](https://Kristianstad.SE/en/kristianstadsbadrike/bada.4837.html) |
| Varmpool i vattenlandet | public | Separate hot-water pool, about 34 °C; open only certain days/hours; costs 40 kr/hour on top of admission | [source](https://Kristianstad.SE/en/kristianstadsbadrike/bada.4837.html) |
| Märlan | public | Ceiling lift (taklift) available in Märlan; under-18s must be accompanied by an adult | [source](https://www.kristianstad.se/kristianstadsbadrike/priserochoppettider.4869.html) |
|  | 18+ only | 18-year age limit in the relax; family days (whole family) first Tuesday of the month and during school holidays | [source](https://Kristianstad.se/kristianstadsbadrike/kopplaav/relax.4856.html) |
|  | 18+ only (see family days) | Seven named sauna/heat rooms: infrared 40–65 °C, Kelo aufguss sauna (45 people), Sanarium ~60 °C/50% humidity, Tepidarium 37–39 °C, dry sauna up to 100 °C, wood-fired sauna, steam bath 45–55 °C/100% humidity; plus indoor and outdoor warm baths, cold bath, Kneipp bath and roof terrace with warm pool | [source](https://Kristianstad.se/kristianstadsbadrike/kopplaav/relax.4856.html) |
| Motionsbassäng | public | Sauna in the motion-swim changing room, available during opening hours; motionsbassäng 25 m, 110–180 cm deep | [source](https://Kristianstad.se/kristianstadsbadrike/trana/motionssim.4851.html) |
|  | public (age-grouped) | Babysim, barnsimskola, vuxensimskola, vattengympa and aufguss offered | [source](https://www.kristianstad.se/kommunochpolitik/pressochinformationsmaterial/lattlast/lattlastfritid/lattlastkristianstadsbadrike.6303.html) |
|  | public | Servering reachable from the water park, reception and relax; municipal facility plan states three restaurants run by an external operator | [source](https://www.kristianstad.se/download/18.62f44a1c1961dfe2370535a3/1745414309730/Anl%C3%A4ggningsplan%20idrottsanl%C3%A4ggningar%202025-2034.pdf) |
| Träningsbassäng (skola och förening) | school and club only | 25 m training pool for föreningsliv (club/school use), not general public swimming; motionsbassäng is the separate public 25 m pool | [source](https://www.kristianstad.se/download/18.62f44a1c1961dfe2370535a3/1745414309730/Anl%C3%A4ggningsplan%20idrottsanl%C3%A4ggningar%202025-2034.pdf) |
|  | children under 12 | Children under 12 must always be accompanied by an adult in the water park | [source](https://www.kristianstad.se/kristianstadsbadrike/priserochoppettider.4869.html) |

**Still unknown:**

- Water temperature per pool (motionsbassäng, träningsbassäng, undervisningsbassäng, Vassen, Märlan, Uttern) — no per-pool temperatures found on official pages
- Lift/ramp into each basin except Märlan (ceiling lift) — not stated
- Accessible changing-room details — not stated
- Which pool Uttern is (catalogue lists it as a teaching pool; municipal plan mentions a rehab pool — identity not confirmed)
- Gym — not mentioned on official pages

**Photos:** gallery: https://www.kristianstad.se/kristianstadsbadrike.html; credit: kristianstad.se (two images on the Badriket landing page); reuse: none found — no reuse permission or licence statement found

### Arkelstorpsbadet (`arkelstorpsbadet`) — Kristianstads kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
|  | public (children) | Summer swim school (sommarsimskola) held at the bath; places released 18 May | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/arkelstorpsbadet.4925.html) |
|  | public | Season card is personal and valid at all municipally run friluftsbad in Kristianstad | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/arkelstorpsbadet.4925.html) |

**Still unknown:**

- Water temperature per pool — not stated
- Lift/ramp into any basin and accessible changing — not stated
- Sauna, kiosk/café, gym — not mentioned on the official page
- Lengths of the teaching and children's pools — not stated (catalogue 25 m main pool confirmed by page text)
- Hopptorn/diving — not mentioned

**Photos:** reuse: no photo found on the official page

### Forsakarsbadet (`forsakarsbadet`) — Kristianstads kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng | public | 3 m high diving tower at the 50 m pool | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/forsakarsbadet.4926.html) |
|  | public (children) | Summer swim school (sommarsimskola) held at the bath | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/forsakarsbadet.4926.html) |
|  | public | Season card is personal and valid at all municipally run friluftsbad in Kristianstad | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/forsakarsbadet.4926.html) |

**Still unknown:**

- Water temperature per pool — not stated (page does not say the water is heated)
- Lift/ramp into any basin and accessible changing — not stated
- Sauna, kiosk/café, gym — not mentioned on the official page
- Children's pool length/depth — not stated

**Photos:** reuse: no photo found on the official page

### Kantarellbadet (`kantarellbadet`) — Kristianstads kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| bassängen | visitors with disabilities | Portable lift (portabel hiss) to the pool | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html) |
| familjebad | visitors with disabilities | Family bath with sloping bottom (sluttande botten) | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html) |
|  | visitors with disabilities | Accessible toilet with shower (handikapptoalett med dusch); paved surfaces around the pools | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html) |
|  | visitors who need help getting in/out of the water at the beach | Three beach wheelchairs to borrow during opening hours; ask staff at the entrance, return before closing | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html) |
| badlandskap för de minsta | smallest children | Water-play landscape with a slide for the smallest children, by the beach | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html) |
|  | public (children) | Summer swim school (sommarsimskola) held at the bath | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html) |
|  | public | Season card is personal and valid at all municipally run friluftsbad in Kristianstad | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/kantarellbadet.4929.html) |

**Still unknown:**

- Water temperature per pool — not stated
- Sauna, kiosk/café, gym — not mentioned on the official page
- Whether the teaching pool and children's pool are separate basins (see conflict)

**Conflicts (both sides visible):**

- ****
  - Side A: Catalogue lists 3 separate pools: 25 m pool, teaching pool, children's pool
  - Side B: Official page describes one main bathing area with several lanes for lap swimming and areas of different depths for play, plus a separate water-play landscape with slide for the smallest — no separate teaching pool or children's pool is named

**Photos:** reuse: no photo found on the official page

### Tollarpsbadet (`tollarpsbadet`) — Kristianstads kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public | Single 25 m basin with a shallow part for play, a deep part and a diving tower (hopptorn) — no separate children's pool | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/tollarpsbadet.4931.html) |
|  | public (children) | Summer swim school (sommarsimskola) held at the bath | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/tollarpsbadet.4931.html) |
|  | public | Season card is personal and valid at all municipally run friluftsbad in Kristianstad | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/tollarpsbadet.4931.html) |

**Still unknown:**

- Hopptorn height — not stated
- Water temperature — not stated
- Lift/ramp into the basin and accessible changing — not stated
- Sauna, kiosk/café, gym — not mentioned on the official page

**Photos:** reuse: no photo found on the official page

### Väbadet (`vabadet`) — Kristianstads kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng | public | 50 m pool is heated/tempered (tempererad), for play and lap swimming; plus a splash pool for the smallest | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/vabadet.4932.html) |
|  | public (children) | Summer swim school (sommarsimskola) held at the bath | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/vabadet.4932.html) |
|  | public | Season card is personal and valid at all municipally run friluftsbad in Kristianstad | [source](https://www.kristianstad.se/upplevaochgora/badfriluftslivochmotion/friluftsbad/vabadet.4932.html) |

**Still unknown:**

- Water temperature in degrees per pool — not stated
- Lift/ramp into any basin and accessible changing — not stated
- Sauna, kiosk/café, gym — not mentioned on the official page
- Hopptorn/diving — not mentioned
- Children's pool dimensions — not stated

**Photos:** reuse: no photo found on the official page

### Korsavads simhall (`korsavads-simhall`) — Simrishamns kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
|  | public | Simhall reopened 8 September 2026 after renovation (was closed for renovation); the teaching pool reopened 26 November 2026 | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall) |
| 25-metersbassäng | public | Water gym via Hydrohex video-led sessions (30–45 min, strength/condition/mobility), no booking needed, included in ordinary entry; two lanes reserved during sessions — Tue 14:15 and 16:00, Wed 17:15, Fri 17:15 | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall) |
| Undervisningsbassäng | public (children) | Municipal swim school, 8 lessons; 800 kr for residents of Simrishamn, 1000 kr for others; groups from age 3 (Plask och lek) upwards | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/simskola) |
| Undervisningsbassäng | families with small children (club members) | Babysim (3 months–2 years) and minisim (2–4 years) on Sundays, run by Föreningen Österlen-Sim (club, not the municipality); term fee 1200 kr + family membership 450 kr | [source](https://osterlensim.web.sportadmin.se/nyheter/?ID=371271) |
|  | public | Sauna exists (house rules cover behaviour in the sauna: no food, screen ban in sauna areas); type, temperature and which changing rooms have one are not stated | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall) |
|  | public | Café exists (rules mention paying at the café by Swish) | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall) |
|  | public | Entry and cards can be bought online (goactivebooking); annual and term cards are also valid at the municipality's friluftsbad; cash-free (card/Swish) | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall) |
|  | children | Children may swim without adult supervision only if over 12 years old and able to swim at least 200 m; one adult may be responsible for max 3 children | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/korsavads-simhall) |

**Still unknown:**

- Water temperature per pool — not stated
- Lift/ramp into each basin and accessible changing-room details — not stated
- Teaching pool length/depth — not stated
- Sauna type, temperature, location (which changing room) — not stated
- Gym — the hall shares a building with bowling and a strength-training room per aggregators, but no official source confirms a gym for bath guests

**Photos:** gallery: https://www.simrishamn.se/images/200.403166311a01f5f1aa81c2ca/1787552701193/Korsavadshallen_Simrishamn_fotograf_Kentaroo_Tryman.jpg; credit: Fotograf Kentaroo Tryman, via simrishamn.se; reuse: none found — no reuse permission or licence statement found

### Tobisviksbadet (`tobisviksbadet`) — Simrishamns kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| samtliga bassänger | public | Pools heated to 22 °C, but affected by air temperature, weather and wind over the day; warmer when sunny | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
| 50-metersbassäng | public | 50 m competition pool with a new 3 m high diving platform, 1 m springboard, starting blocks, lane-line mounts and ladders | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
| Undervisningsbassäng | public (children) | Teaching pool for children with a rotatable water spray mounted on the pool deck | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
| Plaskbassäng | smallest children | Playful splash pool for the smallest, with a small fountain | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
|  | public | Sauna, separate in each changing room | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
|  | public | Kiosk with lighter food and sweets | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
|  | public (children) | Summer swim schools different weeks, from splash-and-play to badge groups | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |

**Still unknown:**

- Teaching pool and splash pool lengths/depths — not stated
- Lift/ramp into any basin and accessible changing — not stated
- Gym, café beyond the kiosk — not mentioned

**Photos:** gallery: https://www.simrishamn.se/images/18.1a8d942a19b3565a7561c97/1766146659923/Tobisviksbadet_foto_fritidsenheten_2024.jpg; credit: Foto Fritidsenheten 2024, via simrishamn.se; reuse: none found — no reuse permission or licence statement found

### Hammenhögsbadet (`hammenhogsbadet`) — Simrishamns kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
|  | public | CLOSED for summer 2026 due to a major water leak and repair work — the page states this explicitly; no reopening date given | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
| 25-metersbassäng | public | 25 m outdoor pool with two springboards (två trampoliner) and a separate teaching part, when open | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
| samtliga bassänger | public | Pools heated to 28 °C, but affected by air temperature, weather and wind; warmer when sunny | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
|  | public | Shared sauna (gemensam bastu) | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
|  | public | Kiosk with lighter food and sweets | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |
|  | public (children) | Summer swim schools different weeks, from splash-and-play to badge groups (when open) | [source](https://www.simrishamn.se/kultur/fritid-och-forening/bad/friluftsbad) |

**Still unknown:**

- Reopening date after the 2026 closure — none given on the official page
- Teaching-part length/depth — not stated
- Lift/ramp into any basin and accessible changing — not stated
- Springboard heights — not stated

**Photos:** gallery: https://www.simrishamn.se/images/200.681bdec619d24ddff5bdce1/1774600638083/Hammenh%C3%B6gs%20friluftsbad%20Foto%20Angelica%20Mujkovic.jpg; credit: Foto Angelica Mujkovic, via simrishamn.se; reuse: none found — no reuse permission or licence statement found

### Österlenbadet (`osterlenbadet`) — Tomelilla kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public | 26 °C; depth from 1.15 m (shallow) to 3.8 m (deep); 6 lanes, one lane contains a staircase and the climbing wall | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet/utbud/bassangerochanlaggningar.1165.html) |
| 25-metersbassäng | public | 5 m high climbing wall on one side, 1 m springboard and 3 m diving tower; pool used for play and lap swimming | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet/utbud/bassangerochanlaggningar.1165.html) |
| Barnpool | smallest visitors | 32.5 °C, 0.25 m deep; water-play landscape with spray toys, slide and waterfall; bench beside it for supervising adults | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet/utbud/bassangerochanlaggningar.1165.html) |
| Kombibassäng | public (also people with aches/stiff joints) | 32.5 °C, 12.5 m long × 8 m wide, height-adjustable floor (down to 1.8 m deep; set to 0.8 m when open to the public), wide staircase or lift platform (lyftplan); may be booked for activities at times, otherwise open to the public | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet/utbud/bassangerochanlaggningar.1165.html) |
|  | public | Steam sauna (ångbastu) in addition to the dry sauna; both saunas plus the solarium are open every day | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet.1156.html) |
| Kallvattenbad | public | Cold-water bath available | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet.1156.html) |
|  | public | Solarium room (solrum) on site | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet/utbud/bassangerochanlaggningar.1165.html) |
|  | public (also non-bathers) | Café selling simple food and drink; separate areas for bathers and non-bathers; can be visited without bathing | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet.1156.html) |
|  | public | Swim school for children of all ages, morning swim, ordinary water gym and Hydrohex video-led water gym; water gym for 65+ (bookable); swim school in spring and autumn terms | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet.1156.html) |
|  | public | Open all seasons except the summer season, when the friluftsbad are open instead (1 Sep–31 May hours published) | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet.1156.html) |
|  | children | Children up to 12 must be accompanied by an adult who changes and bathes with them; solo bathing from 12 years if able to swim 200 m | [source](https://tomelilla.se/upplevaochgora/badochsimskola/osterlenbadet/regler.1162.html) |

**Still unknown:**

- Lift/ramp into the 25 m pool and the children's pool — not stated (only the kombibassäng lift platform is confirmed)
- Accessible changing-room details — not stated
- Bubbelpool water temperature — not stated (catalogue already lists hotTub; temperature unknown)
- Gym — a visitor review mentions a gym, but no official source confirms one
- Babysim — swim school is for children of all ages per the municipality; a separate babysim programme is not confirmed on official pages (Österlen-Sim runs babysim at Korsavad, not here)

**Conflicts (both sides visible):**

- ****
  - Side A: Official Tomelilla page: 26 °C
  - Side B: Aggregators places2swim and kikaofika state 28 °C (aggregators are leads only, not a source of fact — official 26 °C stands)

**Photos:** reuse: no photo found on the official Österlenbadet pages read

### Eljarödsbadet (`eljarodsbadet`) — Tomelilla kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng och plaskbassäng | public | Both pools have tempered water (tempererat vatten); 25 m pool plus splash pool for the youngest, in leafy green surroundings | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public | Changing rooms, shower and kiosk on site; grass areas for play and ball games beside the bath | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public | Run jointly by Tomelilla kommun and Föreningen Eljarödsbadet; payment by Swish and card | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public (children, mainly 6–7 years) | Summer swim school, aimed mainly at 6- and 7-year-olds; season card valid at all four Tomelilla friluftsbad | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |

**Still unknown:**

- Water temperature in degrees per pool — not stated
- Lift/ramp into any basin and accessible changing — not stated
- Sauna, gym — not mentioned
- Splash pool dimensions — not stated
- Children swimming alone: the general Tomelilla rule (12 years + 200 m) applies to all friluftsbad

**Photos:** reuse: no photo found on the official page for this bath

### Smedstorpsbadet (`smedstorpsbadet`) — Tomelilla kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng och plaskbassäng | public | Both pools have tempered water (tempererat vatten) | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public | Kiosk and a 12-hole minigolf course on site; good opportunities for ball games and play | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public | Run jointly by Tomelilla kommun and Smedstorps Idrottsförening; payment by Swish and cash | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public (children, mainly 6–7 years) | Summer swim school, aimed mainly at 6- and 7-year-olds; season card valid at all four Tomelilla friluftsbad | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |

**Still unknown:**

- Water temperature in degrees per pool — not stated
- Lift/ramp into any basin and accessible changing — not stated
- Sauna, gym — not mentioned
- Pool dimensions beyond 25 m main pool — not stated

**Photos:** reuse: no photo found on the official page for this bath

### Välabadet (`valabadet`) — Tomelilla kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public | Pool is 25 × 17 m with a diving tower at the far short end and a demarcated shallower part at the front; both pools have tempered water | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
| 25-metersbassäng | public | Diving possible (simhopp) from the tower | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public | Kiosk with lighter lunch, coffee, sweets and ice cream; shower on site | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public | Seasonal campsite adjacent to the bath | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public | Run jointly by Tomelilla kommun and Tomelilla Idrottsförening; payment by Swish, card and cash | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |
|  | public (children, mainly 6–7 years) | Summer swim school, aimed mainly at 6- and 7-year-olds; season card valid at all four Tomelilla friluftsbad | [source](https://tomelilla.se/upplevaochgora/badochsimskola/friluftsbad.1154.html) |

**Still unknown:**

- Water temperature in degrees per pool — not stated
- Hopptorn height — not stated
- Lift/ramp into any basin and accessible changing — not stated
- Sauna, gym — not mentioned
- Splash pool dimensions — not stated

**Photos:** gallery: https://tomelilla.se/images/18.2f44580b19e64248c616bccc/1781005757262/valabadet.webp; credit: tomelilla.se (image on the friluftsbad page, captioned as Välabadet with diving tower); reuse: none found — no reuse permission or licence statement found

### Österåsbadet (`osterasbadet`) — Hässleholms kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Motionsbassäng | public | 25 × 20.5 m steel pool, 10 lanes for lap swimming (divisible into 8 competition lanes); 1 m springboard, 3 m diving tower, 6 m climbing wall in the deeper part; spectator stand for 250 | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/motionsbassangen) |
| Undervisningsbassängen | public (booked activities/school/club also use it) | 25 × 8.5 m multi pool, divisible, with height-adjustable and tiltable floors | [source](https://www.hassleholm.se/bygga-bo-och-miljo/stadsutveckling-oversiktsplan-och-detaljplaner/byggprojekt/osterasbadet) |
| Rehabbassängen | people with disabilities (limited public sessions) and bookers | 10 × 4 m steel pool with height-adjustable, tiltable floor; separate accessible changing rooms in the rehab department; water-adapted wheelchairs available | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/rehabbassangen) |
| Rehabbassängen | people with disabilities; companion free | Only open to the general public at limited times (e.g. week 44: Mon/Wed/Fri morning sessions, 110 kr/person, companion free); otherwise bookable by email to osterasbadet@hassleholm.se — not a drop-in public pool | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/rehabbassangen) |
| Familjebadet | public (families) | Children's pools in different depths and functions, beach pool, current channel, 3D play, two water slides (one with rings), Triple slide; family sauna with view over the outdoor bath; warm pool on the outdoor terrace (see separate fact) | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/familjebadet) |
| Varmpool (familjebadet) | public | Warm pool 37 °C on the outdoor terrace by the family bath, open all year round; water drained nightly into a tank and refilled each morning to save energy, money and chlorine | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/familjebadet) |
| Sommarpool | public | Seasonal outdoor pool 9 × 16.5 m with splash play for the younger children, open in the summer season | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/familjebadet) |
|  | public (age rules per relax page; family days exist) | Relax with japanpool, cold pool, 3 saunas (aufguss, steam, and a third), outdoor terrace with a year-round bubble pool; relax entry (max 3 h) also includes the motion pool and family bath | [source](https://www.hassleholm.se/bygga-bo-och-miljo/stadsutveckling-oversiktsplan-och-detaljplaner/byggprojekt/osterasbadet) |
|  | public | Café, badshop and serving on plan 2 by the reception; building lift (hiss) from the entrance level | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/ditt-besok) |
|  | public (children) | Simskola, babysim/minisim and adult swim school; registration for spring courses open | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet) |
|  | public | Drop-in water gym offered (e.g. 29 December session listed) | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet) |
|  | children | Children 12 years or younger must always be with a changed adult; from 12 years and able to swim 200 m they may bathe alone | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/familjebadet) |

**Still unknown:**

- Water temperature per pool (motionsbassäng, multibassäng, rehabbassäng, familjebad pools, sommarpool) — only the terrace warm pool (37 °C) is stated
- Lift or ramp into each basin — not stated (only the building lift and rehab water wheelchairs are confirmed)
- Accessible changing-room details outside the rehab department — not stated (changing rooms are divided into ladies/men/flex)
- Gym — not mentioned on official pages
- Relax age limit — family days exist but the general age rule is not stated on the pages read

**Conflicts (both sides visible):**

- ****
  - Side A: Catalogue lists 3 pools: motionsbassäng 25 m, familjebadet, undervisningsbassäng 25 m (booked activities)
  - Side B: Official municipal project page lists: motions/tävlingsbassäng 25 × 20.5 m, multibassäng 25 × 8.5 m, rehabbassäng 10 × 4 m, familjebad (multiple children's pools), seasonal outdoor pool 9 × 16.5 m, plus relax pools (japanpool, kallpool, bubbelpool) — the catalogue omits the rehab pool and the relax pools and merges the family area into one entry

**Photos:** gallery: https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/ditt-besok; credit: hassleholm.se (floor-plan sketch, 'Planskiss över Österåsbadet', on the Ditt besök page); reuse: none found — no reuse permission or licence statement found

### Österåsbadets utebad (`osterasbadet-utebadet`) — Hässleholms kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Sommarpool | public | Seasonal outdoor pool 9 × 16.5 m with splash play for younger children, open in the summer season | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/familjebadet) |
| Varmpool | public | Warm pool 37 °C on the outdoor terrace by the family bath, open all year round (not a seasonal outdoor pool) | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/osterasbadet/bad/familjebadet) |

**Still unknown:**

- Sommarpool water temperature — not stated
- Lift/ramp into the outdoor pool or warm pool — not stated
- Whether the catalogue entry is meant to be the sommarpool, the warm pool, or both (see conflict)

**Conflicts (both sides visible):**

- ****
  - Side A: Catalogue lists a single pool for this venue: 'Uteterrassens varmpool'
  - Side B: Official pages describe two different outdoor water features: a seasonal outdoor pool (sommarpool) 9 × 16.5 m with splash play, and a separate year-round 37 °C warm pool on the family-bath terrace. The catalogue entry appears to conflate them (or cover only the warm pool while missing the sommarpool).

**Photos:** reuse: no photo found on the official pages read for this entry (same facility as Österåsbadet)

### Vinslövs friluftsbad (`vinslovs-friluftsbad`) — Hässleholms kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public | 25 m pool has a teaching part (undervisningsdel) within the same basin — not a separate pool; plus a children's pool for the smallest | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/vinslovs-friluftsbad) |
|  | public | Kiosk selling ice cream, sweets and cold drinks; large grass areas for picnics | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/vinslovs-friluftsbad) |
| 25-metersbassäng | public | Lap swimming (motionssimning) offered at certain times for those who want to swim in peace | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/vinslovs-friluftsbad) |
|  | public | Photography is not allowed at the friluftsbad and dogs are not allowed in the area; entry and kiosk are card-only | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/vinslovs-friluftsbad) |
|  | public | Sparbanksstiftelsen Vinslöv pays half the ordinary entry fee (ordinary entry only, not season cards) | [source](https://www.hassleholm.se/uppleva-och-gora/simhall-och-friluftsbad/vinslovs-friluftsbad) |

**Still unknown:**

- Water temperature per pool — not stated
- Lift/ramp into any basin and accessible changing — not stated (a reduced entry price for 'funktionshinder' exists, but no access features are described)
- Sauna, gym — not mentioned
- Teaching-part dimensions — not stated

**Photos:** gallery: https://www.hassleholm.se/images/200.1870c3c518f384b837288ca6/1716206556773/Vinsl%C3%B6vs%20friluftsbad.jpg; credit: hassleholm.se (image on the Vinslöv page); reuse: none found — no reuse permission or licence statement found

### Broby simhall (`broby-simhall`) — Östra Göinge kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Simhallens bassäng | public | Water temperature about 28.5 °C every day | [source](https://www.ostragoinge.se/uppleva-och-gora/idrott-och-motion/simhall-och-friluftsbad) |
| Simhallens bassäng | public | Four lanes available for lap swimming during motionssim | [source](https://www.ostragoinge.se/uppleva-och-gora/idrott-och-motion/simhall-och-friluftsbad) |
| Simhallens bassäng | public | Water gym: lättgympa 60 kr/session and intensivgympa 80 kr/session; 10-cards 500/700 kr | [source](https://www.ostragoinge.se/uppleva-och-gora/idrott-och-motion/simhall-och-friluftsbad) |
|  | children | Children 12 years or older must be able to swim to bathe without an adult (able to swim at least 200 m and jump at the deep end; ability must be shown on request); one adult may be responsible for max 3 children | [source](https://www.ostragoinge.se/uppleva-och-gora/idrott-och-motion/simhall-och-friluftsbad) |
|  | public | Combined annual card for the simhall and the friluftsbad exists, sold only at Broby simhall during its opening hours | [source](https://www.ostragoinge.se/uppleva-och-gora/idrott-och-motion/simhall-och-friluftsbad) |

**Still unknown:**

- Pool length — the shared municipal page does not state a length (catalogue says 25 m, not re-confirmed here)
- Lift/ramp into the basin and accessible changing — not stated
- Sauna, gym, simskola, babysim — not mentioned on the shared page
- Whether the page's pool facts describe Broby only (the page is shared for simhall and friluftsbad; the temperature/lanes text sits in the simhall section)

**Photos:** reuse: no photo found on the official page

### Trollabadet (`trollabadet`) — Östra Göinge kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Stora bassängen | public | Lap swimming (motionssim) is offered in the large pool of each of the municipality's two friluftsbad | [source](https://ostragoinge.se/nyheter-och-evenemang/nyheter/nyheter-2026/2026-06-03-friluftsbaden-oppnar-for-sasongen---med-forlangd-sommar-och-fler-trivselvardar) |

**Still unknown:**

- Pool count and lengths — the municipal pages read do not describe the pools; the municipal Badplatser page (ostragoinge.se/uppleva-och-gora/friluftsliv/badplatser) could not be read in this session (rate-limited fetch) and needs a re-check
- Water temperature per pool — not stated on official pages read
- Hopptorn, kiosk, changing rooms — the local community site glimakra.org claims 3 heated pools, a diving tower, kiosk and changing rooms, but that is not a municipal/operator source, so it is a lead only and not recorded as fact
- Lift/ramp into any basin and accessible changing — not stated
- Sauna, simskola — not mentioned on official pages read

**Photos:** reuse: no photo found on the official pages read

### Hanaskogsbadet (`hanaskogsbadet`) — Östra Göinge kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Stora bassängen | public | Lap swimming (motionssim) is offered in the large pool of each of the municipality's two friluftsbad | [source](https://ostragoinge.se/nyheter-och-evenemang/nyheter/nyheter-2026/2026-06-03-friluftsbaden-oppnar-for-sasongen---med-forlangd-sommar-och-fler-trivselvardar) |
|  | children born 2017 or earlier (club swim school) | Summer swim school in the evenings at Hanaskogsbadet, Mon–Thu for 3 weeks, run by SS Delfin in cooperation with the municipality; several groups; enrolment on site | [source](https://www.ssdelfin.se/nyhetsarkiv/2024-04/120-sommarsimskola/) |

**Still unknown:**

- Pool count and lengths — the municipal pages read do not describe the pools (catalogue lists one 'Stora bassängen', length unknown); the municipal Badplatser page could not be read in this session (rate-limited fetch) and needs a re-check
- Water temperature — not stated on official pages read (aggregator badplats.nu calls it a tempered outdoor bath — lead only)
- Hopptorn — aggregator badplats.nu lists a diving tower; not confirmed by an official source
- Kiosk, changing rooms, sauna — not described on official pages read
- Lift/ramp into any basin and accessible changing — not stated

**Photos:** reuse: no photo found on the official pages read

## Group D — South/central Skåne (Ystad, Trelleborg, Eslöv, Höör, Hörby, Sjöbo, Svedala)

### Ystad Arena Bad (`ystad-arena-bad`) — Ystads kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Motionsbassäng (lap pool) | public | 25 m, 8 wide competition lanes (10 lanes on weekdays), 28°C; shallow end 1.2-1.6 m, deep end 3.8 m | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Motionsbassäng deep end | public at set times (lanes often booked for schools/club training in term time) | 1-metre trampolin and 3-metre hopptorn in the deep end | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Multibassäng (teaching/multi pool) | public when open; used for babysimskola and vattenträning; can be hired out for booked activities and is then closed to the public | Height-adjustable floor, wheelchair lift and articulated stairs; 30-34°C depending on activity; depth always 75 cm when open to the public | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Plaskbassäng | separate family-bath entry (includes motionsbassäng and multibassäng when open) | 32°C plaskbassäng for the smallest, with a small slide | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Lagoon basin (larger basin) | separate family-bath entry | 30°C basin with a sloping beach running into a play area | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Strömkanal and climbing-wall basin | separate family-bath entry | Current channel running around a basin with a climbing wall | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Varmbassäng (warm pool) | separate family-bath entry | 36°C warm pool with underwater jets, for relaxation | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Water slides | age 7+ alone; children 3-6 with an adult | Two slides from 9.5 m height: Black Hole with timing (98 m) and Aqua Racer (103 m, single/double rings) | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Dry sauna and steam sauna | public | Traditional dry sauna in the ladies' and men's departments; shared steam sauna (swimwear) by the motionsbassäng. NOTE: steam sauna open but at limited temperature due to technical problems (stated on the facility page) | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |
| Motionsbassäng and multibassäng | public | Lift platform in both the motionsbassäng and the multibassäng lowers/raises wheelchair users; portable lift with fixed seat for moving between pools; all pool stairs have straight handrails and contrasting step edges; tactile signs/pictograms and guide strips indoors and outdoors to entrance, café, reception and pools; sloping beach bottom in the lagoon has a curved handrail following the pool edge | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/bra-att-veta-infor-ditt-besok/tillganglighet-pa-ystad-arena-bad) |
| Accessible changing rooms | public | Specially adapted changing rooms with a changing bed in the shower, located separately; plus two gender-neutral changing rooms for disability use or extra privacy | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/bra-att-veta-infor-ditt-besok/tillganglighet-pa-ystad-arena-bad) |
| Whole facility | public; age limit 12 to swim alone; family bath should be pre-booked at weekends and holidays (weekdays drop-in) | Café on site; own food allowed. Baby swimming school (babysimskola) in the multibassäng; vattenträning offered | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/ystad-arena-bad/om-ystad-arena-bad) |

**Still unknown:**

- Gym: no gym mentioned on any official Ystad Arena Bad page
- Multibassäng dimensions (17x8 m appears only in a 2014 third-party article, not on current official pages)
- Water temperature of the lagoon/climbing-wall basin: not stated
- Steam sauna temperature: not stated

**Photos:** reuse: none found; No photo URL captured from ystad.se for Ystad Arena Bad in this audit.

### Nybrostrandsbadet (`nybrostrandsbadet`) — Ystads kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Outdoor pools | public in summer season; closed for the season, welcomes visitors back 29 May 2027 | Outdoor facility 100 m from the sea; tempered water, about 25°C (facility-wide figure, not per pool) | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/nybrostrandsbadet) |
| 25-metersbassäng | public | 25 m outdoor pool with 1-metre and 3-metre trampolins | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/nybrostrandsbadet) |
| Undervisningsbassäng | public | Teaching pool (exists; no length, depth or temperature stated) | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/nybrostrandsbadet) |
| Plaskbassäng | public | Plaskbassäng plus a water slide | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/nybrostrandsbadet) |
| Dry sauna; accessible toilet | public | Dry sauna (torrbastu) in each changing department; a larger accessible toilet with a baby changing table sits between the changing rooms | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/nybrostrandsbadet) |
| Kiosk | public | Kiosk sells sweets, ice cream, simple food and drinks; own picnic allowed | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/nybrostrandsbadet) |
| Whole facility | age limit 12 plus swimming ability to swim alone | Summer simskola for children offered here and at Ystad Arena Bad; photo ban across the whole site | [source](https://ystad.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bad/nybrostrandsbadet) |

**Still unknown:**

- Water temperature per pool: only the facility-wide ~25°C is stated
- Depths of all three pools: not stated
- Lift/ramp into pools: not stated on the official page
- Baby swimming: not mentioned (only summer simskola)
- Gym/café: none mentioned (kiosk only)

**Photos:** galleries: https://ystad.se/images/18.443f02ed19c9877de2532dd7/1773139172093/DJI_20250623085501_0041_D.jpg; reuse: none found; One aerial photo on the official facility page.

### Trelleborgs badhus (`trelleborgs-badhus`) — Trelleborgs kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Gamla 25:an and Nya 25:an | public | Two 25 m pools; Gamla 25:an used for play and motionssim, Nya 25:an for motionssim and competition swimmers | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/) |
| Äventyrsbad (leisure pool) | public; adults-only (18+) after 17:00 on Wednesdays | Leisure pool with trampoliner; café food may be eaten at the äventyrsbad | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/) |
| Rehabbassäng / warm-water pool | public with extra fee beyond entry (adult 20 kr, youth 7-18 10 kr with adult); max 20 bathers per period | 33°C, adjustable depth down to 1.5 m; ideal for rehabilitation; used for babysim | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/infor-ditt-besok/) |
| Bubbelpool, ångbastu, torrbastu, relaxavdelning | relaxavdelning 18+ only, with women-only and men-only times on different days | Bubble pool, steam sauna, ordinary sauna and a relax department | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/) |
| Café | public | Café on site; fika may be eaten at the äventyrsbad, own food at Gamla 25:an | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/infor-ditt-besok/) |
| Whole facility | public | Adapted for people with disabilities: lift (hiss), portable lift and shower trolleys (duschvagnar) | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/infor-ditt-besok/) |
| Babysim, minisim, simskola, vattengymnastik | public (programme pages linked from the official facility page) | Babysim, minisim and simskola plus vattengymnastik offered | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/) |
| Whole facility | public; closed Mondays for cleaning; closed 15-16 December for staff training | Everyone pays entry even if not swimming; cash desk closes 1 hour before the pools close | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/) |
| Gamla 25:an / äventyrsbad | public | Trampoliner confirmed on the official page (heights not stated officially) | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/badhus/) |

**Still unknown:**

- Water temperature of Gamla 25:an, Nya 25:an and äventyrsbadet: not stated on official pages
- Diving heights: 1/3/5 m appears only on Wikipedia and aggregator sites, not on official pages
- Gym: none mentioned on official pages
- Which pools the portable lift serves: not stated
- Accessible changing-room detail: not stated

**Photos:** galleries: https://www.trelleborg.se/app/uploads/2020/05/nya_bassangen-768x512.jpg; reuse: none found; One photo (Nya 25-metersbassängen) on the official facility page.

### Anderslövs friluftsbad (`anderslovs-friluftsbad`) — Trelleborgs kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng and barnpool | public, open during the summer holiday only | 25 m outdoor pool and a children's pool with sloping bottom | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/anderslovs-friluftsbad/) |
| 25-metersbassäng and changing rooms | public | Ramp down into the 25 m pool; two accessible changing rooms; badrullstol (pool wheelchair); paving slabs around the pools; accessible parking spaces | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/anderslovs-friluftsbad/) |
| Vattengympa (drop-in) | public, drop-in, no booking needed | Water gym offered in summer, Mon/Thu mornings and Tue evenings; part of the pool is closed to others during sessions | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/anderslovs-friluftsbad/aktiviteter-pa-friluftsbadet/) |
| Summer simskola | children 6+ (club-run) | Summer simskola run by Trelleborg Sim (club) at the outdoor pool — source is the club's site, not the municipality | [source](https://www.trelleborgsim.se/nyheter/?ID=283298&NID=1040615) |
| Whole site | public | Showers, changing rooms, boulebana, beach volleyball court, sandbox, barbecue and green area | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/anderslovs-friluftsbad/) |
| Whole site | public; multi-visit/season cards for Trelleborgs badhus are also valid here | Card/Swish only, no cash | [source](https://www.trelleborg.se/uppleva-gora/idrott-motion-och-friluftsliv/simhallar-badhus/anderslovs-friluftsbad/) |

**Still unknown:**

- Water temperature: not stated on any official page (daily readings appear only on the venue's social posts)
- Depths of both pools: not stated officially
- Sauna: none mentioned on official pages
- Kiosk/café: none mentioned on official pages (aggregators claim a kiosk)

**Photos:** galleries: https://www.trelleborg.se/app/uploads/2020/05/anderslovsfriluftsbadovanweb-768x512.jpg; reuse: none found; One photo on the official facility page (inauguration 6 June 2016).

### Karlsrobadet (`karlsrobadet`) — Eslövs kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Stora bassängen (lap pool) | public; at least two lanes for motionssim during simhall opening times | 25 m, 28°C; 1-metre svikt and 3- and 5-metre hopptorn | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/simhall/) |
| Undervisningsbassäng | public | Shallow teaching pool for swim training and water confidence, 28°C | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/simhall/) |
| Varmvattenbassäng | public, bookable in 30-min slots for training, rehabilitation or relaxation; Hydrohex virtual water-gym passes, 7 places per session | 34°C, 8 x 4.5 m; limited public hours during the rebuild | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/simhall/) |
| Äventyrsbad, Plaskan, bubbelpooler, varmpool | public | Adventure pool approx 30°C; Plaskan (children's splash pool) approx 32°C with a cave; bubble pools approx 38°C; warm pool 38°C; four water slides; climbing wall; water current. Vildforsen is closed until further notice due to technical problems | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/aventyrsbadet/) |
| Dry, wet and steam sauna | public | Dry sauna and wet sauna in both the ladies' and men's departments, plus a shared steam sauna outside the changing rooms | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/aventyrsbadet/) |
| Changing rooms and relax department | public; bath stays open but some parts may be temporarily closed or limited | Changing rooms being modernised and a larger shared heated relax/recreation department built; larger accessible changing rooms/showers and more family changing rooms. Gender-neutral changing room and its lift temporarily unusable during the works. Target opening mid-April 2027 (date may move); older refurbished basement changing rooms in use meanwhile | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/vi-bygger-om-sa-paverkas-ditt-besok/) |
| Whole facility | children under 11 only with a swimming adult (max 3 children per adult); children 11+ must be able to swim 200 m (50 m on back) to visit alone; from age 9 use the changing room matching your gender, family/gender-neutral rooms available | Everyone pays entry even if not swimming; screen-free environment | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/sakerhet-och-trivselregler/) |
| Simskola, babysim, minisim, vattengymnastik | public | Simskola (water confidence in teaching pool and large pool), babysim and minisim, drop-in vattengympa in the 25 m pool and Hydrohex sessions in the warm-water pool | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/vattengymnastik-och-aktiviteter/) |
| 25-metersbassäng | 19+ only, Tuesdays 19:30-21:00 | Candle night in the 25 m pool | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/oppettider/) |
| Whole facility | Eslöv residents who turn 75 this year; free bath card Mon-Fri 08:00-15:00 (Wed from 06:15, Thu from 12:00); covers motionssim and sauna, combinable with drop-in water-gym add-on but not with the adventure-pool add-on | Free senior bath card (wristband itself 100 kr) | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/) |
| Bowling hall restaurant (same building) | public | No kiosk in the bath itself; food/drink available from the bowling hall restaurant in the same building | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/utomhusbad/) |

**Still unknown:**

- Lift/ramp into each basin: no per-basin lift stated on official pages (only that the gender-neutral changing room's lift is temporarily out of use)
- Gym: no gym in the bath mentioned; price list mentions an Actic add-on, which is a separate gym operator, not a bath facility
- Café inside the bath: none mentioned
- Outdoor slide status: municipal plan says a new outdoor slide with its own landing pool is planned and the old slide (which landed in the 50 m pool) cannot be reinstalled for safety reasons — current status not stated on the facility pages

**Photos:** galleries: https://eslov.se/wp-content/uploads/rog5335-scaled-1920x1280.webp; https://eslov.se/wp-content/uploads/rog4992-scaled-1920x1280.webp; https://eslov.se/wp-content/uploads/rog5839-scaled-1920x1280.webp; https://eslov.se/wp-content/uploads/rog5595-scaled-1920x1280.webp; https://eslov.se/wp-content/uploads/rog5100-scaled-1920x2879.webp; reuse: none found; Photo gallery on the official Äventyrsbadet page (eslov.se uploads).

### Karlsrobadets utomhusbad (`karlsrobadet-utomhusbad`) — Eslövs kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng | public in summer | 50 x 21 m, 1.2-1.8 m deep | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/utomhusbad/) |
| 25-metersbassäng (mellanbassäng) | public in summer | 25 m basin, 0.6-0.9 m deep | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/utomhusbad/) |
| Plaskbassäng | public in summer | Plaskbassäng for the smallest children; official page states depth as '10-30 decimeter' — recorded as written; this is almost certainly a typo for centimetres, but the official text says decimeter | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/utomhusbad/) |
| Outdoor area | public | No kiosk on the outdoor area; bring own fika; bowling hall restaurant in the same building | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/karlsrobadet/utomhusbad/) |

**Still unknown:**

- Water temperature of all three outdoor pools: not stated
- Lift/ramp into the outdoor pools: not stated
- Outdoor slide: not mentioned on the outdoor-bath page; municipal plan mentions a planned new slide (see karlsrobadet)

**Photos:** galleries: https://eslov.se/wp-content/uploads/Karlsrobadet_DJI_0622-1920x1281.webp; https://eslov.se/wp-content/uploads/nat85559-1920x2890.webp; reuse: none found; Aerial photos on the official outdoor-bath page.

### Marieholmsbadet (`marieholmsbadet`) — Eslövs kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public, June-August | 25 x 12.5 m; shallowest 0.9 m, deepest 4 m | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/marieholmsbadet/) |
| Plaskbassäng | public, June-August | Plaskbassäng for the smallest children | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/marieholmsbadet/) |
| 25-metersbassäng (diving end) | public | Hopptorn 3 m and 5 m; no stairs down to the diving pool, only a ladder | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/marieholmsbadet/) |
| Whole facility | children visiting without an adult must be 11+ and able to swim 200 m (50 m on back) | Age/swimming-ability rule as stated; cash-free (card or Swish) | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/marieholmsbadet/) |
| Whole facility | Marieholmsbadet card holders | A Marieholmsbadet card also works at Karlsrobadet in Eslöv for a 10 kr/person/visit supplement | [source](https://eslov.se/uppleva-gora/idrott-motion-och-friluftsliv/simhall-och-friluftsbad/marieholmsbadet/) |

**Still unknown:**

- Water temperature: not stated
- Lift/ramp into pools and accessible changing rooms: not stated
- Sauna: none mentioned
- Kiosk/café: none mentioned
- Simskola/classes/baby swimming: not mentioned on the official page

**Photos:** reuse: none found; No photo URL captured from eslov.se for Marieholmsbadet in this audit.

### Höörs Bad och Sportcentrum (`hoors-bad-och-sportcentrum`) — Höörs kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public; some lanes sometimes booked | 25 m, five lanes, approx 27°C; 180 cm deep at the starting blocks, 130 cm at the shallow end | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/) |
| Undervisningsbassäng | public; used for babysim, rehab training, simskola and play | 10 x 5 m, height-adjustable floor 0-180 cm, approx 32°C | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/bokning-av-simhall/) |
| Barnlagun and second children's basin | public | Two basins: Barnlagunen for the smallest (shallow water with play animals) and a second basin 94 cm deep, approx 32°C, for play; slide running afternoons and weekends | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/) |
| Bubbelpool | public | Bubble pool, 36°C water with bubbles and water jets | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/) |
| Ångbastu | public | Steam sauna inside the simhall with recliners, high humidity, around 42°C | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/) |
| Torrbastu | public | Dry sauna in the ladies' and men's changing rooms respectively | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/) |
| Cafeteria | public; open when the bath is open to the public | Cafeteria selling simple food and drink (pancakes, Pan Pizza, toast, coffee, cakes, ice cream); can order from inside the simhall through a hatch (physical card only); own packed lunch allowed (no glass/porcelain in the bath) | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/) |
| Changing room and pools | public; call ahead (0413-280 80) if lift/assistance is needed | Door openers at entrance and inside; one single changing room for a person with an assistant, with a lift to a height-adjustable changing bench (bring own sling); movable lift in the simhall that can lower a person from a chair into both the 25 m pool and the teaching pool | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/tillganglighetsanpassning/) |
| Relax evenings | 18+ only, Fridays in the winter half-year 18:00-20:00 | Relax evenings with dimmed lights and Aufguss (sauna ritual with essential oils) | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/relax/) |
| Vattengympa, simskola; three sport halls | public; sport halls bookable | Vattengympa and simskola offered; three adjacent sport halls (sporthallen, idrottshallen, budohallen) can be booked | [source](https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/) |

**Still unknown:**

- Barnlagun water temperature and depth: not stated
- Gym: none mentioned on official pages
- Diving (hopptorn/trampolin): none mentioned on official pages

**Conflicts (both sides visible):**

- **Pool count**
  - Side A: Five different pools in the simhall: 25 m pool, warm teaching pool, bubble pool, barnlagun and 'a further warm-water pool' (https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/)
  - Side B: Simhall page describes four basins (25 m, teaching pool, barnlagun, 94 cm children's basin) plus the bubble pool separately — i.e. the 'further warm-water pool' is the 94 cm children's basin, and the bubble pool is the fifth item (https://www.hoor.se/uppleva-gora/hoors-bad-och-sportcentrum/simhall-badhus/) — Counting convention, not a factual disagreement: the catalogue's 4 pools + hotTub matches the simhall page if the bubble pool is counted as the hot tub.

**Photos:** reuse: none found; No photo URL captured from hoor.se in this audit.

### Lågedammsbadet (`lagedammsbadet`) — Hörby kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public; at least two lanes for motionssim even during activities such as simskola and babysim | 25 m, six lanes, sloping bottom 1.10-1.80 m; stairs at the shallow end, ladders elsewhere, starting blocks at the deep end. Water temperature NOT stated on official pages | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Hoppbassäng | public; no flotation devices or toys allowed in the diving pool | 3.8 m deep, 27-28°C; climbing wall, 1-metre trampolin and 3-metre hopptorn | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Varmpool | public | 38°C warm pool with a steam sauna right next to it | [source](https://www.horby.se/uppleva-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Barnbassäng | public | 25 cm deep, at least 32°C, with water-spraying animals | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Övningsbassäng | public | 10 x 7 m, sloping bottom 0-1.10 m, at least 32°C; two water jets (concentrated stream and shower-like) plus two jet-stream jets for massage or gentle swimming | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Bubbelpool | public | Bubble pool listed among the facilities in the facility intro ('bastu, bubbelpool, barnbassäng och rutschkana'). NOTE: the warm-pool section's image file is named 'bubbelpoolen', suggesting the warm pool and the bubble pool may be the same basin — do not count as two separate pools without further verification | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/) |
| Slide, sun room, sauna cabin | public; bastustuga and solarium 18+ only | Water slide; solrum (light room with artificial grass indoors, full-spectrum lamps, not sunbed UV lamps, three programmes Bali/Mauritius/Miami, drop-in 65 kr/person); bastustuga (outdoor sauna cabin) with accompanying cold pool; two solarium beds (18+, 55 kr/20 min) | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/bastustugan/) |
| Relax evening | 18+ only, Thursdays 18:00-21:00 in autumn/spring season | Child-free calm swim with dimmed lights, candles and music; aroma sauna sittings (30 places, book in reception); Bastuextrem sittings available | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/bastustugan/) |
| Whole facility | children under 12 need a swimming adult (except when attending simskola); solo swimming from 12 + able to swim 200 m | Mobile-free and photo-free zone in the simhall and outdoor pool area; everyone who swims buys a ticket | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Gender-neutral changing room | public | Gender-neutral changing room for families changing together, with separate showers (ladies/men); children over 8 change in the room matching their gender identity | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Kiosk hatch; simskola and babysim | public | Kiosk hatch (marked payment zone) and an outdoor pickup area for food ordered from the bowling alley; simskola and babysim run in the 25 m pool | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |

**Still unknown:**

- Water temperature of the indoor 25 m pool: not stated on official pages (28°C appears only on aggregator sites)
- Lift/ramp into each basin: not stated on official pages
- Accessible changing-room detail beyond the gender-neutral room: not stated
- Gym: none mentioned on official pages

**Photos:** galleries: https://www.horby.se/wp-content/uploads/hoppbassangen-800x450.webp; https://www.horby.se/wp-content/uploads/bubbelpoolen-800x450.webp; https://www.horby.se/wp-content/uploads/barnbassang-800x450.webp; https://www.horby.se/wp-content/uploads/ovningsbassangen-800x472.webp; https://www.horby.se/wp-content/uploads/50m-bassangen-800x450.webp; reuse: none found; Pool photos on the official 'Våra bassänger' page.

### 50-metersbassängen utomhus (Lågedammsbadet) (`lagedammsbadet-utomhus`) — Hörby kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng (outdoor) | public in the outdoor season; at least two lanes for motionssim in summer | 50 m outdoor pool, eight lanes, sloping bottom 1.10-1.80 m; stairs at the shallow end, ladders elsewhere, starting blocks at the deep end per lane | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Floating obstacle course | public on set days in high season | Obstacle course in the water on set days during high season | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/vara-trivselregler/) |
| Whole Lågedammsbadet | public | Official pages treat the outdoor 50 m pool as part of Lågedammsbadet (one facility, indoor + outdoor pools); the catalogue splits it into a separate venue entry | [source](https://www.horby.se/uppleva-och-gora/idrott-motion-och-friluftsliv/horby-sportcenter/lagedammsbadet/) |

**Still unknown:**

- Water temperature of the outdoor 50 m pool: not stated on official pages
- Lift/ramp into the outdoor pool: not stated
- Outdoor children's pool: a contractor page (Moelven) mentions an outdoor children's pool at 27°C — not an official source, unverified

**Photos:** galleries: https://www.horby.se/wp-content/uploads/50m-bassangen-800x450.webp; reuse: none found; Photo on the official 'Våra bassänger' page.

### Sjöbo Simanläggning (`sjobo-simanlaggning`) — Sjöbo kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng (competition pool) | public; can be divided into up to 10 lanes | 25 x 21 m, 28°C; depth 1.2 m shallow, 1.8 m deep; walk-friendly stairs plus a lift platform (lyftplan) so a wheelchair user can enter independently (special pool wheelchair recommended) | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/bassanger-och-temperaturer.html) |
| Multibassäng (teaching/multi pool) | public, except closed to the public when booked activities run | 10 x 16 m, 32-34°C, height-adjustable floor 0-180 cm; walk-friendly stairs plus lift platform | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/bassanger-och-temperaturer.html) |
| Barnbassäng / barnpool | public | 34°C, depth 0-0.3 m, with a beach at one end | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/bassanger-och-temperaturer.html) |
| Utvändig bubbelpool (outdoor hot tub) | public | Outdoor bubble pool 38°C, set into the large sun deck; part of the relax department | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/bassanger-och-temperaturer.html) |
| Relax department: steam sauna, dry sauna, Aufguss | public; Aufguss must be booked | Relax department with steam sauna and dry sauna; accessible; Aufguss sessions offered | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/tillganglighet-och-trivsel.html) |
| Changing rooms, showers, pools, café | public; book lift/assistance at least one day before the visit | Adapted changing rooms, one with a ceiling-mounted person lift; hooks, soap, paper towels and lockers at reachable height; shower chair/transport chair/shower bed and wheelchair that can be rolled out to the pool area; pools have lifts and stairs with handrails; automatic door openers from changing rooms to pools; accessible toilets in entrance and changing rooms; tactile guide strips and tactile signage indoors and outdoors; accessible café. Private aids (walker, wheelchair etc.) are NOT allowed in the pool departments for hygiene reasons | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/tillganglighet-och-trivsel.html) |
| Café and shop | public; café accessible for wheelchair/pram | Café with simple food and fika; shop selling swimwear, shorts, goggles and other swim accessories | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning.html) |
| Babysim, minisim, simskola, vattengympa, motionssim, relax | public | Babysim, minisim and simskola for young and old, motionssim, school swimming, vattengympa and relax; private swimming lessons; children's parties and SPA evenings bookable | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning.html) |
| Årskort (year card) | year-card holders only | Exclusive access to the facility including the relax department, free vattengymnastik and shop discount; year-card holders can motionssim from 10:00 on Wednesdays and Thursdays (others from 12:00) | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning.html) |
| Whole facility | public | Three pools in the facility: 25 m pool, multibassäng and barnbassäng, plus the outdoor bubble pool in the relax department | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning.html) |

**Still unknown:**

- Gym: none mentioned on official pages
- Diving (hopptorn/trampolin): none mentioned on official pages

**Conflicts (both sides visible):**

- **Multibassäng name and temperature**
  - Side A: Multibassäng, 32-34°C (https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/bassanger-och-temperaturer.html)
  - Side B: 'Specialbassängen' with height-adjustable floor 10-180 cm, water temperature 33°C (https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/sjobo-simanlaggning/tillganglighet-och-trivsel.html) — 33°C sits inside the 32-34°C range, so no real disagreement; the two official pages use different names for what appears to be the same pool.

**Photos:** reuse: none found; No photo URL captured from sjobo.se in this audit.

### Orebadet (`orebadet`) — Sjöbo kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 50-metersbassäng | public in summer | 50 m outdoor pool, with an undervisningsbassäng alongside it (lengths beyond 50 m not stated on the official page) | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/orebadet.html) |
| Undervisningsbassäng and plaskpool | public in summer | Teaching pool plus a separate plaskpool for the smallest children (plaskpool confirmed on the municipality's Orans friluftsområde page) | [source](https://www.sjobo.se/uppleva-och-gora/natur-lekplatser-och-parker/naturomraden/orans-friluftsomrade.html) |
| Hopptorn | public in summer | Hopptorn 5 m and 3 m | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/orebadet.html) |
| Stora bassängen (50 m pool) | public | Handikappshiss (accessible lift) to the large pool | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/orebadet.html) |
| Kiosk | public | Kiosk with ice cream, snacks, hot and cold drinks and light food; large green area with benches | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/orebadet.html) |
| Whole facility | public | Renovated ahead of the 2026 season: pool concrete lined with pool liner, new water treatment plant, pool cover halving the energy cost of heating the water; new modern ladders on the large pool | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/renovering-av-friluftsbad-.html) |
| Bastur (saunas) | public | The summer-2026 section of the official page states '2025 är våra bastur stängda' (in 2025 our saunas are closed) — it is unclear from the page whether the saunas were closed in 2026 as well; do not present the saunas as either open or closed | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/orebadet.html) |

**Still unknown:**

- Water temperature of all pools: not stated on official pages
- Depths of the pools: not stated on official pages
- Accessible changing rooms/toilets: not stated
- Undervisningsbassäng length (catalogue says 23 m): not stated on official pages

**Photos:** reuse: none found; No photo URL captured from sjobo.se in this audit.

### Frenningebadet (`frenningebadet`) — Sjöbo kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public in summer | 25 m outdoor pool with stairs | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/frenningebadet.html) |
| Undervisningsbassäng and plaskisbassäng | public in summer | Teaching pool plus a plask pool for the smallest children | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/frenningebadet.html) |
| Kiosk | public | Kiosk with ice cream, snacks, hot and cold drinks and light food; large green area with benches | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/frenningebadet.html) |
| Sommarsimskola | public (children) | Summer simskola offered at Frenningebadet | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/sommarsimskola.html) |
| Whole facility | public | Extensive renovation needed; the facility is in worse condition than Orebadet. PCB was found in the concrete structures and remediated in spring 2026. Plan: both Frenningebadet and Östra Färsbadet to be renovated and ready to open for the 2028 season. The page does not state the 2027 status — do not present the pool as open or closed in 2027 | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/renovering-av-friluftsbad-.html) |

**Still unknown:**

- Water temperature: not stated
- Depths: not stated
- Lift/ramp and accessible changing rooms: not stated
- Diving: a hopptorn is claimed only by aggregator sites, not on official pages

**Photos:** reuse: none found; No photo URL captured from sjobo.se in this audit.

### Östra Färsbadet (`ostra-farsbadet`) — Sjöbo kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| 25-metersbassäng | public in summer; simskola groups have priority access in weeks 25-27 | Single 25 m outdoor pool with a svikt (diving board) | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/ostra-farsbadet.html) |
| Kiosk | public | Kiosk with ice cream, snacks, hot and cold drinks and light food; large green area with benches | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/ostra-farsbadet.html) |
| Sommarsimskola | public (children) | Summer simskola and badge tests in weeks 25, 26 and 27; limited public access to the pool during those weeks | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/sommarsimskola.html) |
| Whole facility | public | Extensive renovation needed; plan is for Frenningebadet and Östra Färsbadet to be renovated and ready to open for the 2028 season. The page does not state the 2027 status — do not present the pool as open or closed in 2027 | [source](https://www.sjobo.se/uppleva-och-gora/idrott-motion-och-aktiviteter/bada-i-sjobo/friluftsbad/renovering-av-friluftsbad-.html) |

**Still unknown:**

- Water temperature: not stated
- Depth: not stated
- Lift/ramp and accessible changing rooms: not stated
- Sauna: none mentioned

**Photos:** reuse: none found; No photo URL captured from sjobo.se in this audit.

### Svedala friluftsbad (`svedala-friluftsbad`) — Svedala kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Simbassäng | public in summer | 50 x 21 m, depth 1.2-1.9 m | [source](https://svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/svedala-friluftsbad/) |
| Undervisningsbassäng | public in summer | 25 x 12.5 m, depth 0.7-0.9 m | [source](https://svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/svedala-friluftsbad/) |
| Barnbassäng | public in summer | Children's pool (depth not stated) | [source](https://svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/svedala-friluftsbad/) |
| All pools | public | Normal water temperature 22°C (facility-wide figure, not per pool); varies with weather; measured five times per day | [source](https://svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/svedala-friluftsbad/) |
| Omklädningsrum | public | Separate ladies' and men's changing rooms with showers, sauna (type not stated), toilets and lockable lockers; outdoor shower also available | [source](https://svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/svedala-friluftsbad/) |
| Pools and toilets | public | Accessible toilets; ramp to get down into the pools; shower chair available to borrow | [source](https://svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/svedala-friluftsbad/) |
| Kiosk and playground | public | Kiosk selling simple food, drinks, sweets and swim items; playground; green area | [source](https://svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/svedala-friluftsbad/) |

**Still unknown:**

- Water temperature per pool: only the facility-wide 22°C is stated
- Sauna type (dry/steam): not stated
- Diving: none mentioned
- Simskola/classes/baby swimming: not mentioned on the official page

**Photos:** reuse: none found; No photo URL captured from svedala.se in this audit.

### Bara badsjö (`bara-badsjo`) — Svedala kommun

| Pool / programme | Who can use it | Verified fact | Source |
|---|---|---|---|
| Whole site (Barabadet) | public in summer | Despite the name 'badsjö' (bathing lake), this is NOT a lake or natural bathing place: it is an outdoor pool facility (friluftsbad) at the Bara sports ground, Henriette Coyets gata 16, Bara, with two constructed pools in a green area | [source](https://www.svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/bara-badsjo/) |
| Stora bassängen | public in summer | Large pool, round-shaped with a sloping floor (no length or depth stated) | [source](https://www.svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/bara-badsjo/) |
| Barnbassäng | public in summer | Children's pool (depth not stated) | [source](https://www.svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/bara-badsjo/) |
| All pools | public | Normal water temperature 22°C (facility-wide figure, not per pool); varies with weather; measured five times per day | [source](https://www.svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/bara-badsjo/) |
| Omklädningsrum | public | Separate ladies' and men's changing rooms with showers and lockable lockers; outdoor shower; toilets near the pool area and near the changing rooms. NO sauna mentioned here (unlike Svedala friluftsbad) | [source](https://www.svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/bara-badsjo/) |
| Pools and toilet | public | Accessible toilet; ramp to get down into the pools; shower chair available to borrow | [source](https://www.svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/bara-badsjo/) |
| Kiosk | public; max 480 visitors on site | Kiosk selling simple food, drinks, sweets and swim items; green area for sunbathing/picnic; season card shared with Svedala friluftsbad | [source](https://www.svedala.se/uppleva/kultur-och-fritid/idrott-motion-och-friluftsliv/friluftsliv-och-motion/badplatser/bara-badsjo/) |

**Still unknown:**

- Pool dimensions and depths: not stated for either pool
- Diving: none mentioned
- Simskola/classes: weekday mornings were reserved for simundervisning before 14 June 2026, but no class details on the facility page
- Baby swimming: not mentioned

**Photos:** reuse: none found; No photo URL captured from svedala.se in this audit. (A photo credit 'Jorchr, CC BY-SA 3' appears on the aggregator badplats.nu, not on an official page.)

## Skipped facilities (46, with reasons)

All other Skåne venues in the catalogue (112 total) were skipped as not
municipal-operated, or already covered by active work:

| Venue | Operator | Reason |
|---|---|---|
| Andrum Spa – Stiftsgården Åkersberg (`akersberg-andrum-spa`) | Stiftsgården Åkersberg | Association/club-operated, not municipal |
| Aquasund Malmö (`aquasund-malmo`) | Aquasund | Private operator, not the municipality |
| Arilds utebassäng (`arilds-utebassang`) | Arilds Byalag | Association/club-operated, not municipal |
| Hotel Skansen Spa, Båstad (`bastad-hotel-skansen-spa`) | Hotel Skansen | Hotel/spa, not municipal |
| Brösarps Gästgifveri & SPA (`brosarps-gastgifveri-spa`) | Brösarps Gästgifveri | Hotel/spa, not municipal |
| Citadellbadet (`citadellbadet`) | Landskrona Simsällskap | Association/club-operated, not municipal |
| Clarion Hotel Sea U – Takpool (`clarion-sea-u-takpool`) | Clarion Hotel Sea U | Hotel/spa, not municipal |
| Delphinenbadet (`delphinenbadet`) | Actic | Actic-operated — already covered by the Medley/Actic audit (PR #49) |
| Drottninghögsbadet (`drottninghogsbadet`) | Helsingborgshem | Operated by Helsingborgshem (housing company), not the municipality |
| Elisefarm Spa (`elisefarm-spa`) | Elisefarm | Not municipal-operated |
| Falsterbo utomhuspool (`falsterbo-utomhuspool`) | Vellinge-Näsets Simklubb | Association/club-operated, not municipal |
| Filborna Arena (`filborna-arena`) | Filborna Arena | Operated by Filborna Arena (private company), not the municipality |
| First Camp Mölle utebad (`first-camp-molle-utebad`) | First Camp | Operated by First Camp (private company), not the municipality |
| Furuboda simhall (`furuboda-simhall`) | Föreningen Furuboda | Association/club-operated, not municipal |
| Gamlegårdsbadet (`gamlegardsbadet`) | AB Kristianstadsbyggen | Operated by AB Kristianstadsbyggen (housing company), not the municipality |
| Härslövsbadet (`harslovsbadet`) | Landskrona Simsällskap | Association/club-operated, not municipal |
| Simhallsbadet (`helsingborg-simhallsbadet`) | Actic | Actic-operated — already covered by the Medley/Actic audit (PR #49) |
| Hotel 1622 Spa (`hotel-1622-spa`) | Hotel 1622 | Hotel/spa, not municipal |
| Hotel Riviera Strand – Poolhuset (`hotel-riviera-strand-poolhus`) | Hotel Riviera Strand | Hotel/spa, not municipal |
| Huarödsbadet (`huarodsbadet`) | Huaröds byalag | Association/club-operated, not municipal |
| Kalk Spa by Face Fairy (`kalk-spa-face-fairy`) | Kalk Spa by Face Fairy | Hotel/spa, not municipal |
| Kiviks Hotell Spa (`kiviks-hotell-spa`) | Kiviks Hotell | Hotel/spa, not municipal |
| Kockum Fritid simhall (`kockum-fritid-simhall`) | Kockum Fritid | Operated by Kockum Fritid (private company), not the municipality |
| Maryhill Estate – Pool Club & Spa (`maryhill-estate-pool-club`) | Maryhill Estate | Hotel/spa, not municipal |
| Hotell Mossbylund Spa (`mossbylund-spa`) | Hotell Mossbylund | Hotel/spa, not municipal |
| Örkelljunga simhall (`orkelljunga-simhall`) | Sim & Motion Bowling | Operated by Sim & Motion Bowling (private company), not the municipality |
| Mårtenslunds varmbassäng – Piggelins barnsim (`piggelins-martenslund`) | Piggelins barnsim | Private operator, not the municipality |
| Rönnens varmbassäng – Piggelins barnsim (`piggelins-ronnen`) | Piggelins barnsim | Private operator, not the municipality |
| Pilängsbadet (`pilangsbadet`) | Kunskapsporten AB | Operated by Kunskapsporten AB (private company), not the municipality |
| Quality Hotel Öresund – Rooftop Spa (`quality-hotel-oresund-rooftop-spa`) | Quality Hotel Öresund | Hotel/spa, not municipal |
| Råå Vallars utomhusbad (`raa-vallar`) | First Camp | Operated by First Camp (private company), not the municipality |
| Ribersborgs kallbadhus (`ribersborgs-kallbadhus`) | Ribersborgs Kallbadhus | Operated by Ribersborgs Kallbadhus (association), not the municipality |
| Röstånga friluftsbad (`rostanga-friluftsbad`) | First Camp | Operated by First Camp (private company), not the municipality |
| Sankt Olofsbadet (`sankt-olofsbadet`) | Sankt Olofs IF | Association/club-operated, not municipal |
| Segevångsbadet (`segevangsbadet`) | Simklubben Ran | Association/club-operated, not municipal |
| Skurups friluftsbad (`skurups-friluftsbad`) | Kunskapsporten AB | Operated by Kunskapsporten AB (private company), not the municipality |
| Smygehus Havsbad – Spa & Relax (`smygehus-havsbad-spa`) | Smygehus Havsbad | Hotel/spa, not municipal |
| Solvikens barnbassäng (`solvikens-barnbassang`) | Mölle By- och Kulturförening | Association/club-operated, not municipal |
| Spjutstorpsbadet (`spjutstorpsbadet`) | Spjutstorps Idrottsförening | Association/club-operated, not municipal |
| Honulele Spa – The Lodge (`the-lodge-honulele-spa`) | The Lodge | Hotel/spa, not municipal |
| Torsebrobadet (`torsebrobadet`) | Torsebro Friluftsbad ekonomisk förening | Association/club-operated, not municipal |
| Tosselilla Vattenlandet (`tosselilla-vattenlandet`) | Tosselilla Sommarland | Commercial water park, not a municipal pool |
| Trampoolin Parkmöllan (`trampoolin-parkmollan`) | Trampoolin | Private operator, not the municipality |
| Vattnets Hus Ängelholm (`vattnets-hus-angelholm`) | Kunskapsporten AB | Operated by Kunskapsporten AB (private company), not the municipality |
| Noory Spa & Pool Club – Willow Hotel (`willow-noory-spa`) | Willow Hotel | Hotel/spa, not municipal |
| Ystad Saltsjöbad – Lido Club & Spa (`ystad-saltsjobad`) | Ystad Saltsjöbad | Not municipal-operated |

## Verification

- `npm run lint`: 0 warnings, 0 errors (oxlint).
- The audit file is not covered by any test and no code changed, so no test run applies.
- Branch contains only this one new file.
