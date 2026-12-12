# Sweden visitor-facts audit — Medley (36 facilities) and Actic (11 facilities)

> Archived research from 11 December 2026. Recheck the operator page before using any finding in the catalogue. Counts and open questions reflect the original review.

Evidence-only audit, verified 2026-12-11 (Europe/Stockholm). One new audit file; no
changes to scripts, catalogue data, hours, or PR #46. Branch: `medley-visitor-facts-audit`,
off main `aab9cbe` (merge PR #45).

## Method and rules

- Baseline compared first: the checked-in catalogue `public/data/catalog.v1.json`
  (generated 2026-12-03) on main. Facts already in the catalogue were NOT redone; only
  gaps were researched, and conflicts with the catalogue are recorded below.
- Official sources only: medley.se / actic.se facility pages (home, /bad/, accessibility,
  /priser/, /infor-besoket/, /hitta-hit/, /utomhusbad/, /babysimskola/ where present) plus
  municipality/operator pages for the same facility. Aggregators are leads only, never a
  source of fact.
- Silence is not a negative: where an official page says nothing about a feature it is
  recorded as unknown/unverified, never as absent. Unknown stays unknown.
- No physical amenity is promoted into a promise of public access: each fact states who
  can use the pool or programme. Booking/member-only restrictions are recorded as such.
- Opening hours were NOT researched or reported in this audit.
- Image/logo reuse (Joakim 2026-12-11): if a source does NOT explicitly state that
  images/logos cannot be reused, they are noted as reusable, with the source URL. Only
  hold back where reuse is explicitly prohibited — none was found at any of the 47
  facilities checked (see per-venue reuse notes; one Wikimedia Commons photo at
  Kristiansborgsbadet needs attribution, CC BY-SA 4.0).
- Caveats: several page fetches hit a fetcher 429 rate limit mid-task; where possible the
  same facts were recovered from search-indexed copies of the same official pages and are
  marked as such in the batch JSON. Lidingö Simhall per-basin lift/ramp detail and
  Skärblackabadet accessibility (video-only) remain unresolved for that reason.

## Counts

| Operator | Facilities checked | New verified facts | Unresolved gaps | Conflicts |
|---|---|---|---|---|
| Medley (A — Stockholm north/west) | 8 | 91 | 48 | 8 |
| Medley (B — Stockholm south/central) | 7 | 114 | 29 | 12 |
| Medley (C — Halland / Södermanland / Kävlinge / Västerås) | 10 | 120 | 47 | 14 |
| Medley (D — Östergötland / Mölndal + municipal-registered) | 11 | 77 | 54 | 2 |
| Actic (E — Actic, first half) | 6 | 58 | 60 | 5 |
| Actic (F — Actic, second half) | 5 | 38 | 36 | 6 |
| **Total** | **47** | **498** | **274** | **47** |

## Already verified on main (not redone)

From the checked-in catalogue (2026-12-03) for the 32 Medley facilities: pool lengths for
most lap pools, temperatures for most pools, lanes for many 25/50 m pools, and amenity
flags sauna / hotTub / gym / classes / cafe / divingTower (some) / relaxArea (8/32) /
accessible flag (25/32, bare `available: true`, no detail). Photos already collected
(1–11 per facility). For the 11 Actic facilities: 25 m lap pools mostly present with
lengths, sauna / hotTub / gym / classes flags, photos (1–5 per facility). Hours were already
covered by the refreshers and are out of scope here.

## New verified facts

### Medley — Group A — Stockholm north/west

#### Järfällabadet (`medley-jarfallabadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools: one 50x25 m pool, 2 multibassänger, 1 barnpool | all pools | public | https://www.medley.se/jarfallabadet/bad/ | 2026-12-11 |
| 50 m pool is 50x25 m (Olympic size), divisible into 25x25 m and 23.5x25 m, 10 lanes, 28°C, depth 1.20-3.80 m | 50 m motionsbassäng | public (shared with clubs/associations) | https://www.medley.se/jarfallabadet/bad/familjebad/ | 2026-12-11 |
| 2 multibassänger, 32-33°C, depth 0-2 m, height-adjustable floor | Multibassäng 1 and 2 | public; Multi 2 mainly used by schools and swim schools | https://www.medley.se/jarfallabadet/bad/familjebad/ | 2026-12-11 |
| Barnplask 34°C, depth 0-40 cm, play landscape with water-spraying turtle and crocodile, suits ages 0-6 | Barnplask | public, small children with adult | https://www.medley.se/jarfallabadet/bad/familjebad/ | 2026-12-11 |
| Bubbelpool 36°C | Bubbelpool | public | https://www.medley.se/jarfallabadet/bad/familjebad/ | 2026-12-11 |
| Hopptorn 3 m | Hopptorn | public | https://www.medley.se/jarfallabadet/bad/ | 2026-12-11 |
| 2 diving boards (svikter), 1 m and 3 m — NEW: divingBoard not in catalogue | Svikter | public | https://www.medley.se/jarfallabadet/bad/familjebad/ | 2026-12-11 |
| 2 water slides, one with rings and timing | Vattenrutschkanor | public | https://www.medley.se/jarfallabadet/bad/ | 2026-12-11 |
| 3 saunas in total: sauna by men's and women's changing rooms plus a shared sauna at the 50 m pool | Bastur | public | https://www.medley.se/jarfallabadet/bad/familjebad/ | 2026-12-11 |
| Relax department with bubbelpool, cold pool (kallbassäng), sun terrace, 2 saunas and a heated rest room with recliners; Aufguss sessions bookable (~8-10 min, sauna host, essential oils) — NEW relax detail | Relaxavdelning / Aufguss | public; Aufguss booked and paid per session | https://www.medley.se/jarfallabadet/relax/boka-aufguss/ | 2026-12-11 |
| FLEX changing rooms with cabins, one with a lifting device, plus shower bed (duschbrits); pool lift platforms (lyftplan) at Multibassäng 1 (reached directly via FLEX, staff assistance needed) and at the 50 m pool | Multibassäng 1; 50 m pool; FLEX omklädningsrum | visitors who need to change/shower alone or with an assistant | https://www.medley.se/jarfallabadet/tillganglighetsinformation/ | 2026-12-11 |
| Tactile paths from parking to entrance and reception, lift, hearing loop in café, braille on changing-room signs, 6 disabled parking spaces, gym on floor 3 reached by lift | whole facility | public | https://www.medley.se/jarfallabadet/tillganglighetsinformation/ | 2026-12-11 |
| Café in entrance hall and by the pool hall; shop | Café / shop | public | https://www.medley.se/jarfallabadet/bad/familjebad/ | 2026-12-11 |
| Babysimskola for babies 3-12 months, one adult in the water with the child — NEW: babySwim not in catalogue | Babysimskola | babies from 3 months (min 4 kg, healed navel) with a parent; booking required, login needed | https://www.medley.se/jarfallabadet/babysimskola/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming, paying adult, regardless of swimming ability | all pools | public (rule for under-12s) | https://www.medley.se/jarfallabadet/bad/ | 2026-12-11 |

Unresolved gaps:

- Steam (ångbastu): not mentioned on official pages — unknown, not absent
- Spa: no spa mentioned — unknown
- Per-pool temperature assignment for the two multibassänger (only the 32-33°C range is stated)
- Barnpool vs barnplask naming (catalogue 'Barnplask' vs /bad/ 'barnpool') is the same basin, assumed but not explicitly equated

Conflicts between official sources (both recorded, neither silently resolved):

- Street address — Catalogue lists Mjölnarvägen 9; accessibility page lists Mjölnarvägen 1B — https://www.medley.se/jarfallabadet/tillganglighetsinformation/

#### Sollentuna Simhall (`medley-sollentuna-sim-och-sporthall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 3 pools: 25 m pool, teaching pool, children's pool | all pools | public | https://www.medley.se/sollentuna-sim-och-sporthall/bad/ | 2026-12-11 |
| 25 m pool, 7 lanes, 27°C, depth 1.10-3.80 m (see conflict: familjebad prose says 1.10-3.70 m) | 25-metersbassäng | public | https://www.medley.se/sollentuna-sim-och-sporthall/bad/ | 2026-12-11 |
| Teaching pool 29°C; depth stated as 90 cm-1.20 m on /bad/ and 75-95 cm on /familjebad/ (conflict); reserved for children's swim school Tue/Thu 15:45-18:00 | Undervisningsbassäng | public except reserved swim-school times | https://www.medley.se/sollentuna-sim-och-sporthall/familjebad/ | 2026-12-11 |
| Children's adventure pool (barnplask) 29-30°C, depth 30 cm (familjebad lists '0,30 cm', evidently a typo for 30 cm) | Barnplask / äventyrsbad | public, smallest visitors | https://www.medley.se/sollentuna-sim-och-sporthall/familjebad/ | 2026-12-11 |
| 1 diving board (svikt), 3 m — NEW: divingBoard not in catalogue | Svikt (25 m pool) | public | https://www.medley.se/sollentuna-sim-och-sporthall/familjebad/ | 2026-12-11 |
| Relax department: bubbelpool, steam sauna (ångbastu), minispa with recliners — NEW: steam and spa not in catalogue; 18+ age limit, mixed all days, swimwear mandatory in bubbelpool, towel in sauna | Relaxavdelning | public aged 18+ | https://www.medley.se/sollentuna-sim-och-sporthall/relax/ | 2026-12-11 |
| 4 saunas in total, 2 of them in the relax department — NEW count (catalogue: sauna true, no count) | Bastur | public; relax saunas 18+ | https://www.medley.se/sollentuna-sim-och-sporthall/familjebad/ | 2026-12-11 |
| Patient lifts (patienthissar) at the 25 m pool and the teaching pool, for use with a special chair | 25-metersbassäng; Undervisningsbassäng | visitors needing assisted pool entry | https://www.medley.se/sollentuna-sim-och-sporthall/tillgaenglighetsinformation/ | 2026-12-11 |
| Adapted changing room inside the relax department for changing/showering alone or with an assistant, with a lifting device; RWC in men's, women's and relax changing areas; lift to gym and group-training room; 4 disabled parking spaces | Relaxavdelning omklädningsrum; whole facility | visitors with particular changing needs (relax changing room is 18+) | https://www.medley.se/sollentuna-sim-och-sporthall/tillgaenglighetsinformation/ | 2026-12-11 |
| Babysimskola for babies 3-12 months, one adult in the water — NEW: babySwim not in catalogue | Babysimskola | babies from 3 months (min 4 kg, healed navel) with a parent; booking required | https://www.medley.se/sollentuna-sim-och-sporthall/babysimskola/ | 2026-12-11 |
| Simhall and relax reopened 10 Oct 2026 after major renovation (closed since 2 Jun 2025); gym stayed open during renovation — context: pre-renovation descriptions may be stale | whole facility | public | https://www.sollentuna.se/nyheter--press/nyhet-uppleva--gora/sollentuna-simhall-har-oppnat/ | 2026-12-11 |

Unresolved gaps:

- 25 m pool depth: 3.70 vs 3.80 m unresolved
- Teaching pool depth: 90-120 vs 75-95 cm unresolved
- Lift/ramp access into the children's pool (barnplask): not stated — unknown
- Whether the 3 m platform mentioned by the municipal landlord SKAB for the renovated pool exists in addition to the 1 svikt (Medley pages only state 1 svikt, 3 m) — municipal source only, not Medley-verified
- 25 m pool width not stated

Conflicts between official sources (both recorded, neither silently resolved):

- 25 m pool depth — /bad/ and familjebad facts list say 1.10-3.80 m; familjebad prose says 1.10-3.70 m — https://www.medley.se/sollentuna-sim-och-sporthall/bad/, https://www.medley.se/sollentuna-sim-och-sporthall/familjebad/
- Teaching pool depth — /bad/ says 90 cm-1.20 m; /familjebad/ says 75-95 cm — https://www.medley.se/sollentuna-sim-och-sporthall/bad/, https://www.medley.se/sollentuna-sim-och-sporthall/familjebad/

#### Täby Simhall (`medley-taby-simhall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools: 50x25 m pool, 2 multibassänger, familjebad (family pool/leisure area) | all pools | public | https://www.medley.se/taby-simhall/bad/ | 2026-12-11 |
| 50 m pool 50x25 m, divisible, 10 lanes; water temperature for the 50 m pool is NOT stated individually (overall range 28-34°C on main page, 30-34°C on familjebad page) | 50 m simbassäng | public (shared with clubs/associations) | https://www.medley.se/taby-simhall/bad/familjebad/ | 2026-12-11 |
| 2 warm multibassänger with height-adjustable floor; individual temperatures NOT stated | Multibassäng 1 and 2 | public; used for swim school, babysim, rehab, water aerobics | https://www.medley.se/taby-simhall/bad/ | 2026-12-11 |
| Family pool with play area: bubble zone, current channel (strömkanal) pool 1.2 m deep, smaller slides, grotto, small-children's pool; children's bubble pool 0.5 m deep; barnplask 0.2 m deep | Familjebad | public, families; suits ages 0-13 | https://www.medley.se/taby-simhall/bad/familjebad/ | 2026-12-11 |
| Adult bubbelpool 36°C, age 12+ | Vuxenbubbelpool | public aged 12+ | https://www.medley.se/taby-simhall/bad/ | 2026-12-11 |
| Hopptorn 3 m | Hopptorn | public | https://www.medley.se/taby-simhall/bad/familjebad/ | 2026-12-11 |
| 2 diving boards (svikter/trampoliner), 1 m each — NEW: divingBoard not in catalogue | Svikter | public | https://www.medley.se/taby-simhall/bad/familjebad/ | 2026-12-11 |
| Water slides: 2 per /bad/, 3 per /familjebad/ — count conflict, see conflicts | Vattenrutschkanor | public | https://www.medley.se/taby-simhall/bad/familjebad/ | 2026-12-11 |
| 2 saunas — NEW count (catalogue: sauna true, no count) | Bastur | public | https://www.medley.se/taby-simhall/bad/familjebad/ | 2026-12-11 |
| Multibassäng 1 and 2 and the 50 m pool are accessibility-adapted with stairs and a lift (hiss) down into the pool | Multibassäng 1; Multibassäng 2; 50 m pool | public | https://www.medley.se/taby-simhall/tillganglighetsinformation/ | 2026-12-11 |
| FLEX changing rooms with cabins, one with a lifting device, plus shower bed (duschbrits); sauna by men's and women's changing rooms; gym ramp to lower gym level; wheelchair place on the spectator stand; 4 disabled parking spaces; tactile paths and lift | FLEX omklädningsrum; gym; läktare | visitors who need to change/shower alone or with an assistant | https://www.medley.se/taby-simhall/tillganglighetsinformation/ | 2026-12-11 |
| Babysimskola for babies 3-12 months, one adult in the water — NEW: babySwim not in catalogue | Babysimskola | babies from 3 months (min 4 kg, healed navel) with a parent; booking required | https://www.medley.se/taby-simhall/babysimskola/ | 2026-12-11 |
| Café (warm food) and shop; children under 12 must be accompanied by a changed, swimming, paying adult | Café / shop; all pools | public | https://www.medley.se/taby-simhall/bad/familjebad/ | 2026-12-11 |

Unresolved gaps:

- 50 m pool water temperature: not stated individually — unknown
- Multibassäng temperatures: not stated individually — unknown
- Number of water slides: 2 vs 3 unresolved
- Steam (ångbastu): not mentioned on official pages — unknown
- Relax area / spa: no relax section on official Medley pages for Täby — unknown
- Lift/ramp access into the family pool / barnplask: not stated — unknown

Conflicts between official sources (both recorded, neither silently resolved):

- Number of water slides — /bad/ says 2 water slides; /familjebad/ facts list says 3 — https://www.medley.se/taby-simhall/bad/, https://www.medley.se/taby-simhall/bad/familjebad/
- Overall water temperature range — Main page nav lists 28-34; /familjebad/ says 30-34°C (adult bubbelpool 36°C) — https://www.medley.se/taby-simhall/, https://www.medley.se/taby-simhall/bad/familjebad/

#### Vilundabadet (`medley-vilundabadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools — NEW: poolCount was missing in catalogue | all pools | public | https://www.medley.se/vilundabadet/bad/familjebad/ | 2026-12-11 |
| 25 m pool for bathing, play, exercise and training, ~27°C; overall water depth range 30-180 cm across pools | 25-metersbassäng | public | https://www.medley.se/vilundabadet/bad/familjebad/ | 2026-12-11 |
| Teaching pool with height-adjustable floor, depth 120-160 cm, ~32°C | Undervisningsbassäng | public | https://www.medley.se/vilundabadet/tillganglighetsinformation/ | 2026-12-11 |
| Multibassäng / rehab pool with height-adjustable floor, ~32°C, equipped with a ceiling lift (taklyft) for wheelchair users | Multibassäng / rehabbassäng | public; ceiling lift for wheelchair users | https://www.medley.se/vilundabadet/tillganglighetsinformation/ | 2026-12-11 |
| Family/adventure pool: beach and current pool (strand- och strömbassäng), slide, small splash area for the youngest; barnplask 30 cm deep; wheelchair ramp down into the family pool | Familjebad / äventyrsbad | public, incl. wheelchair users via ramp; suits ages 0-14 | https://www.medley.se/vilundabadet/tillganglighetsinformation/ | 2026-12-11 |
| Bubbelpool; temperature not stated | Bubbelpool | public | https://www.medley.se/vilundabadet/bad/familjebad/ | 2026-12-11 |
| 2 water slides, including Fritt Fall | Vattenrutschkanor | public | https://www.medley.se/vilundabadet/ | 2026-12-11 |
| 2 saunas — NEW count (catalogue: sauna true, no count) | Bastur | public | https://www.medley.se/vilundabadet/bad/familjebad/ | 2026-12-11 |
| Disabled (hk) changing room with wheelchairs to borrow adapted to the swim hall; every changing room has an RWC with changing table; 8 disabled parking spaces; automatic door openers; gym and group-training rooms on floor 2 reached by lift | hk omklädningsrum; whole facility | public | https://www.medley.se/vilundabadet/tillganglighetsinformation/ | 2026-12-11 |
| Babysimskola for babies 3-12 months — NEW: babySwim not in catalogue | Babysimskola | babies 3-12 months with a parent; booking required | https://www.medley.se/vilundabadet/simskola-simkurser/ | 2026-12-11 |
| Café and shop; children under 12 must be accompanied by a changed, swimming, paying adult | Café / shop; all pools | public | https://www.medley.se/vilundabadet/bad/familjebad/ | 2026-12-11 |

Unresolved gaps:

- Bubbelpool temperature: not stated — unknown
- Diving tower/board: none mentioned on official pages — unknown
- Steam (ångbastu): not mentioned — unknown
- Relax area / spa: no relax section on official pages — unknown
- 25 m pool depth/lanes: catalogue has 8 lanes, 27°C; depth not stated individually — unknown
- Whether 'multibassäng' and 'rehabbassäng' are one basin or two (pages use both names for the height-adjustable pool)

#### Norskogsbadet (`medley-norskogsbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Outdoor pool (utomhusbad) in Centralparken, Täby; seasonal — 'Vi öppnar utebadet 25 maj!' on /bad/ | whole facility | public (seasonal) | https://www.medley.se/norskogsbadet/bad/ | 2026-12-11 |
| 25 m heated exercise pool, 24°C | 25-meters motionsbassäng | public | https://www.medley.se/norskogsbadet/bad/ | 2026-12-11 |
| Children's splash pool (barnplask) 24°C, plus a shallower play pool described on the outdoor-pools directory page — pool count conflict, see conflicts | Barnplask / barnpool | public, small children | https://www.medley.se/norskogsbadet/bad/ | 2026-12-11 |
| Well-equipped outdoor gym (utegym) next to the pool — NEW: catalogue gym is null | Utegym | public | https://www.medley.se/norskogsbadet/bad/ | 2026-12-11 |
| Sauna, changing rooms and showers by the pools | Bastu / omklädningsrum | public | https://www.medley.se/norskogsbadet/bad/ | 2026-12-11 |
| Small café: ice cream, coffee and food | Café | public | https://www.medley.se/norskogsbadet/bad/ | 2026-12-11 |
| Group training (gruppträning) offered — NEW: catalogue classes is null | Gruppträning | public; family classes from age 10 with a guardian, from 13 alone | https://www.medley.se/norskogsbadet/grupptraning/ | 2026-12-11 |
| Babysimskola for babies 3-12 months, one adult in the water — NEW: babySwim not in catalogue (notable for a seasonal outdoor pool) | Babysimskola | babies from 3 months (min 4 kg, healed navel) with a parent; booking required | https://www.medley.se/norskogsbadet/babysimskola/ | 2026-12-11 |
| No own membership: Norskogsbadet is included in Täby Simhall membership | Medlemskap | Täby Simhall members; single-entry tickets also sold | https://www.medley.se/norskogsbadet/bli-medlem/ | 2026-12-11 |
| Children under 12 must be accompanied by a changed, swimming, paying adult; one adult may bring at most 3 children | all pools | public (rule for children) | https://www.medley.se/norskogsbadet/infor-besoket/ | 2026-12-11 |
| Playground and large grass areas for play and ball games next to the pools | Lekplats / gräsytor | public | https://www.medley.se/norskogsbadet/bad/ | 2026-12-11 |

Unresolved gaps:

- Pool count: 2 vs 3 unresolved — likely 25 m + play pool + splash pool, but /bad/ says 2
- Accessibility: no accessibility page found for Norskogsbadet on medley.se — lift/ramp/changing detail unknown
- 25 m pool lanes: not stated — unknown
- Diving tower/board: none mentioned — unknown
- Steam / relax / spa: not mentioned — unknown
- Hot tub: not mentioned — unknown (catalogue: null)

Conflicts between official sources (both recorded, neither silently resolved):

- Pool count — /bad/ says 'Vi har 2 bassänger. En 25 metersbassäng och en barnpool.'; the facility main page lists '3 Bassänger'; the Medley outdoor-pools directory describes a 25 m pool, a shallower play pool and a splash pool (3) — https://www.medley.se/norskogsbadet/bad/, https://www.medley.se/norskogsbadet/, https://www.medley.se/utomhusbad/

#### Söra Simhall (`medley-sora-simhall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 3 basins: 25 m pool, teaching pool, children's splash pool — plus a bubbelpool. NEW: poolCount was missing in catalogue | all pools | public | https://www.medley.se/sora-simhall/tillganglighetsinformation-sora-simhall/ | 2026-12-11 |
| 25 m pool 25x12.4 m, depth 1.90 m, 6 lanes; temperature 28°C per operator-supplied profile (see gap note: Medley pages state only the 28-32°C range, per-pool assignment is aggregator-sourced) | 25-metersbassäng | public | https://www.medley.se/sora-simhall/bad/ | 2026-12-11 |
| Teaching pool 9x6 m, depth 70-80 cm; temperature 32°C per operator-supplied profile (same caveat as 25 m pool) | Undervisningsbassäng | public | https://www.medley.se/sora-simhall/bad/ | 2026-12-11 |
| Children's splash pool (barnplask) ~30 cm deep; temperature not stated | Barnplask | public, smallest children | https://www.medley.se/sora-simhall/bad/ | 2026-12-11 |
| Bubbelpool; temperature not stated | Bubbelpool | public | https://www.medley.se/sora-simhall/bad/ | 2026-12-11 |
| Sauna by the men's and women's changing rooms | Bastu | public | https://www.medley.se/sora-simhall/tillganglighetsinformation-sora-simhall/ | 2026-12-11 |
| No lift or ramp into any basin is stated on the official accessibility page. Changing: cabins for private changing, shower chair by the men's shower room, changing tables on WCs in both changing rooms, children's chairs by the showers; reception one floor up, reached by stairs or lift; 2 disabled parking spaces | Simhallen; omklädningsrum | public | https://www.medley.se/sora-simhall/tillganglighetsinformation-sora-simhall/ | 2026-12-11 |
| Babysimskola for babies 3-12 months, one adult in the water — NEW: babySwim not in catalogue | Babysimskola | babies from 3 months (min 4 kg, healed navel) with a parent; booking required | https://www.medley.se/sora-simhall/babysimskola/ | 2026-12-11 |
| Gym on the entrance floor, EasyLine room opposite reception (lift/stairs); café and shop by reception; children under 12 must be accompanied by a changed, swimming, paying adult | Gym; café / shop; all pools | public | https://www.medley.se/sora-simhall/tillganglighetsinformation-sora-simhall/ | 2026-12-11 |
| Solskiftesbadet is included in Söra Simhall membership | Medlemskap | Söra Simhall members | https://www.medley.se/sora-simhall/bli-medlem/ | 2026-12-11 |

Unresolved gaps:

- Per-pool temperatures (28°C / 32°C): Medley pages state only the overall 28-32°C range; the per-pool assignment in the catalogue comes from farledare.se (aggregator/lead only) — needs Medley per-pool confirmation
- Barnplask temperature: not stated — unknown
- Bubbelpool temperature: not stated — unknown
- Sauna count: not stated — unknown
- Lift/ramp into pools: not stated on the official accessibility page — unknown (an aggregator profile mentions stairs with rails to the big pool; lead only, not verified)
- Diving tower/board: none mentioned — unknown
- Steam / relax / spa: not mentioned — unknown

#### Solskiftesbadet (`medley-solskiftesbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 2 pools: warm pool (varmbassäng) and bubbelpool, plus a sauna — NEW: poolCount was missing in catalogue | all pools | booked activities only (see restriction facts) | https://www.medley.se/solskiftesbadet/bad/ | 2026-12-11 |
| Warm pool 12 m long, depth 90 cm-1.5 m; temperature 33°C per /bad/ and /oppet-bad/ vs 32°C per /terminsbad/ (conflict) | Varmbassäng / rehabbassäng | booked open swim, term swim, whole-facility hire, water training | https://www.medley.se/solskiftesbadet/tillganglighetsinformation-solskiftesbadet/ | 2026-12-11 |
| Bubbelpool ~38°C | Bubbelpool | booked open swim / term swim / hire | https://www.medley.se/solskiftesbadet/oppet-bad/ | 2026-12-11 |
| Sauna by the shower rooms | Bastu | booked visitors | https://www.medley.se/solskiftesbadet/tillganglighetsinformation-solskiftesbadet/ | 2026-12-11 |
| Pool lift for getting in/out of the pools plus a chair lift to the big pool; changing rooms with lifts, shower beds and shower chairs; single-storey building; 2 disabled parking spaces; facility described as adapted for people with reduced mobility | Varmbassäng; Bubbelpool; omklädningsrum | visitors with reduced mobility; guide/assistant accompanies free of charge at term swims | https://www.medley.se/solskiftesbadet/tillganglighetsinformation-solskiftesbadet/ | 2026-12-11 |
| Open ONLY in connection with booked activities. Open swim (öppet bad): fixed sessions under 2 hours, booked and paid per session, pool + bubbelpool + sauna included, limited places; children welcome, one adult per child, under-1s max 30 min | Öppet bad | public, only via per-session booking | https://www.medley.se/solskiftesbadet/oppet-bad/ | 2026-12-11 |
| Term swim (terminsbad): booked for a whole term (~18 sessions), for people who benefit from warmer water; guide/assistant free; limited places | Terminsbad | public via term booking | https://www.medley.se/solskiftesbadet/terminsbad/ | 2026-12-11 |
| Whole facility can be hired for single occasions or a regular term slot; water training (vattenträning) and badkalas offered; Klubb JOY (60+) meets Thursdays | Hyr badet; vattenträning; badkalas; Klubb JOY | public via booking/hire; Klubb JOY 60+ | https://www.medley.se/solskiftesbadet/bad/ | 2026-12-11 |
| Babysimskola and minisimskola offered — NEW: babySwim not in catalogue | Babysimskola / minisimskola | babies/children with a parent; booking required | https://www.medley.se/solskiftesbadet/bad/ | 2026-12-11 |
| Medley Plus Träning covers only water training here, NOT general bathing or gym; Solskiftesbadet is included in Söra Simhall membership | Medlemskap | members per above limits; open-swim cost applies even to members | https://www.medley.se/villkor/ | 2026-12-11 |

Unresolved gaps:

- Warm pool temperature: 33°C vs 32°C unresolved
- Gym: not mentioned on official pages — unknown (catalogue: null)
- Café: not mentioned — unknown
- Diving tower/board: none mentioned — unknown
- Steam / relax / spa: not mentioned — unknown
- Whether the 12 m warm pool has lanes: not stated — unknown

Conflicts between official sources (both recorded, neither silently resolved):

- Warm pool temperature — /bad/ and /oppet-bad/ say 33°C; /terminsbad/ says the rehab pool is 32°C — https://www.medley.se/solskiftesbadet/bad/, https://www.medley.se/solskiftesbadet/terminsbad/

#### Myrsjö Badhus (`medley-myrsjo-badhus`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| NOT OPEN YET. Planned opening end of February 2027 (Medley job ad: 'Planerad öppning är i slutet på februari 2027'; winter campaign: membership starts when it opens in February). Main page: 'Snart öppnar Myrsjö badhus'. | whole facility | not open to the public yet; memberships on pre-sale | https://medley.teamtailor.com/jobs/8695306-personlig-tranare-sokes-till-myrsjo-som-oppnar-i-februari-2027 | 2026-12-11 |
| 25 m exercise/training pool, 25x20 m, with spectator stand | Motions- och träningsbassäng | public after opening | https://www.medley.se/myrsjo-badhus/bad/ | 2026-12-11 |
| Multibassäng 12.5 m with height-adjustable floor | Multibassäng | public after opening | https://www.medley.se/myrsjo-badhus/bad/ | 2026-12-11 |
| Family pool with children's pool and teaching pool | Familjebad: barnbassäng; undervisningsbassäng | public after opening, families | https://www.medley.se/myrsjo-badhus/bad/ | 2026-12-11 |
| Water temperature 28-34°C across pools (overall range only; no per-pool temperatures published) | all pools | public after opening | https://www.medley.se/myrsjo-badhus/bad/ | 2026-12-11 |
| 3 saunas: 1 family sauna plus separate women's and men's saunas (catalogue already has count 3) | Bastur | public after opening | https://www.medley.se/myrsjo-badhus/bad/ | 2026-12-11 |
| Café — NEW: catalogue has no café key for Myrsjö | Café | public after opening | https://www.medley.se/myrsjo-badhus/bad/ | 2026-12-11 |
| Gym and group training offered; swim school (simskola) offered; themed badkalas offered — NEW: classes confirmed (catalogue classes was null) | Gym; gruppträning; simskola; badkalas | public after opening | https://www.medley.se/myrsjo-badhus/ | 2026-12-11 |
| Children under 12 must be accompanied by a changed, swimming, paying adult (standard Medley rule, stated on the Myrsjö /bad/ page) | all pools | public after opening (rule for under-12s) | https://www.medley.se/myrsjo-badhus/bad/ | 2026-12-11 |
| Pre-sale memberships (Bas/Plus/Max) start on the February opening date; Nacka's third swim hall, operated by Medley for Nacka kommun | Medlemskap | public after opening | https://www.medley.se/myrsjo-badhus/vinterkampanj/ | 2026-12-11 |

Unresolved gaps:

- Pool count: 3 vs 4 basins unresolved
- 25 m pool lanes: not stated — unknown
- Per-pool water temperatures: not stated — unknown
- Accessibility: no accessibility page found for Myrsjö — lift/ramp/changing detail unknown
- Baby swimming: no babysimskola page published yet — unknown
- Hot tub: not mentioned — unknown (catalogue: null)
- Diving tower/board: not mentioned — unknown
- Steam / relax / spa: not mentioned — unknown

Conflicts between official sources (both recorded, neither silently resolved):

- Pool count — Catalogue lists 3 named pools (25 m, teaching, children's). Medley /bad/ names a 25 m pool, a multibassäng and a family pool with children's + teaching pools; Nacka kommun lists 25 m pool, multibassäng, family pool with children's and teaching pools (4 basins). Unresolved whether multibassäng and undervisningsbassäng are the same basin or two. — https://www.medley.se/myrsjo-badhus/bad/, https://www.nacka.se/stadsutveckling-trafik/nyheter-om-stadsutveckling-och-trafik/2025/04/spadtag-blir-simtag-nu-byggs-nackas-tredje-simhall/

Group image-reuse note: {"detail": "No explicit prohibition on reusing photos or logos was found on any checked medley.se facility page or on https://www.medley.se/villkor/ (membership terms only, no image/copyright clause). Photos are served from cdn.medley.se and the catalogue already carries them with publisher Medley. No per-facility restriction found.", "rule": "Joakim 2026-12-11: if a source does NOT explicitly state images/logos can't be reused, note them as reusable with the source URL. Only hold back when reuse is explicitly prohibited.", "source": "https://www.medley.se/villkor/", "statusAllVenues": "reusable"}

### Medley — Group B — Stockholm south/central

#### Nacka simhall (`medley-nacka-simhall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 3 pools: 25-metersbassang, undervisningsbassang, barnplask. | whole facility | public, pay-per-visit entry | https://www.medley.se/nacka-simhall/bad/ | 2026-12-11 |
| 25 m, 6 lanes, depth 1.10-1.60 m. | 25-metersbassang | public | https://www.medley.se/nacka-simhall/bad/ | 2026-12-11 |
| Teaching pool, depth 0.70-1 m. | undervisningsbassang | public; used for swim school and lessons | https://www.medley.se/nacka-simhall/bad/ | 2026-12-11 |
| Water temperature 27-29 C. Medley pages state no temperature; this figure is from the municipality (Nacka kommun), which owns the facility and commissions Medley to run it. | all pools | public | https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/ | 2026-12-11 |
| Sauna available (count not stated). | sauna | public bathers | https://www.medley.se/nacka-simhall/bad/ | 2026-12-11 |
| Reception/cafe on plan 2 (reached by lift from plan 1). Nacka kommun also lists a kiosk and serving in connection with the sports hall. | cafe | public | https://www.medley.se/nacka-simhall/tillganglighetsinformation/ | 2026-12-11 |
| Small shop selling swimwear and bathing accessories. | shop | public | https://www.medley.se/nacka-simhall/ | 2026-12-11 |
| Group training offered, passes on land and in water; places booked via the Medley app. Family sessions from age 10 with a guardian; from 13 alone. | grupptraning | public; booking via app, drop-in subject to availability | https://www.medley.se/nacka-simhall/grupptraning/ | 2026-12-11 |
| Mobile lift from the pool edge down into the pool. | bassangerna (unspecified which basin) | visitors who need lift assistance | https://www.medley.se/nacka-simhall/tillganglighetsinformation/ | 2026-12-11 |
| Automatic door openers to the changing rooms and out to the pool hall. RWC (accessible WC) on the shower section of both the men's and women's changing rooms, plus changing table. A special changing room exists, e.g. for people with a companion of the opposite sex; it has no shower or toilet. | omkladningsrum | public; special changing room for visitors with an opposite-sex companion | https://www.medley.se/nacka-simhall/tillganglighetsinformation/ | 2026-12-11 |
| Disabled parking by Nacka sportcentrum. Lift in the building from plan 1 to plan 2, where reception/cafe are. | building | public | https://www.medley.se/nacka-simhall/tillganglighetsinformation/ | 2026-12-11 |
| No babysimskola page recorded for Nacka simhall in the worktree's verified data (babysim.json entry is null). Not confirmed present or absent live in this round. | babysimskola | unknown | data/babysim.json (worktree verified data) | 2026-12-11 |
| Klubb JOY, an exclusive club for visitors aged 60+. | Klubb JOY | visitors aged 60+ | https://www.medley.se/nacka-simhall/bad/ | 2026-12-11 |
| Wibit obstacle course in the pool during some school holidays. | Wibit hinderbana | public during the holiday periods it is set up | https://www.medley.se/nacka-simhall/bad/ | 2026-12-11 |
| Pool birthday parties (badkalas) can be booked. | badkalas | public, by booking | https://www.medley.se/nacka-simhall/bad/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming-capable, paying adult, regardless of swimming ability. | children under 12 | children under 12 only with such an adult | https://www.medley.se/nacka-simhall/bad/ | 2026-12-11 |
| Single-visit BadEntre (adult 90 kr, child 7-19 35 kr, pensioner/student/jobseeker 55 kr, minigroups) and Traning ink bad single entry 140 kr; 10-visit cards and year cards. Year cards are valid at both Nacka simhall and Nackenbadet; Nackenbadet is included in Nacka simhall membership. | entry and membership | public pay-per-visit; membership optional, not required for bathing | https://www.medley.se/nacka-simhall/priser/ | 2026-12-11 |

Unresolved gaps:

- Pool temperatures on Medley pages: Medley states none; 27-29 C comes only from nacka.se.
- Gym: catalogue has gym null. Medley's facility training page mentions trying gym/group training, but no dedicated gym page or facility-specific gym confirmation was found; do not claim a gym.
- Steam, spa, relax area, hot tub, diving: Medley pages silent; unknown, not absent.
- Babysim: no babysimskola page found/recorded for Nacka; unresolved, not absent.
- Which basin(s) the mobile pool lift serves (25 m pool and/or teaching pool) is not stated.

Conflicts between official sources (both recorded, neither silently resolved):

- 25-metersbassang depth — Medley /bad/: 1.10-1.60 m; nacka.se: 1.10-1.65 m
- undervisningsbassang depth — Medley /bad/: 0.70-1 m; nacka.se: 0.60-1.00 m

Image/logo reuse: reusable

#### Nackenbadet (`medley-nackenbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 25 m pool in two depth zones: 4 lanes at 2.00 m depth and 2 lanes at 0.80-1.30 m depth; 6 lanes total. Water temperature 28 C in the pools. | 25-metersbassang | public | https://www.medley.se/nackenbadet/bad/ | 2026-12-11 |
| 2 saunas. (Catalogue-carried: source is nacka.se, the municipality.) | sauna | public bathers | https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/ | 2026-12-11 |
| Cafe available. (Catalogue-carried from the Medley main page.) | cafe | public | https://www.medley.se/nackenbadet/ | 2026-12-11 |
| Group training/classes offered; passes bookable (Boka pass link). (Catalogue-carried from the Medley main page.) | grupptraning / Boka pass | public; booking via app/site | https://www.medley.se/nackenbadet/ | 2026-12-11 |
| Lift inside the pool hall to get down into both pools ('hiss for att komma ner i bagge bassangerna'). | basseangerna | visitors who need lift assistance | https://www.medley.se/nackenbadet/tillganglighetsinformation-nacka-simhall/ | 2026-12-11 |
| RWC on the shower section of both the men's and women's changing rooms. A flex changing room with both shower and toilet, e.g. for people with a companion of the opposite sex. | omkladningsrum | public; flex room for visitors with an opposite-sex companion | https://www.medley.se/nackenbadet/tillganglighetsinformation-nacka-simhall/ | 2026-12-11 |
| Disabled parking by the pool hall. | building | public | https://www.medley.se/nackenbadet/tillganglighetsinformation-nacka-simhall/ | 2026-12-11 |
| Babysimskola (swim school for babies) offered; dedicated page 'Simskola for baby Nackenbadet'. | babysimskola | babies with a parent/guardian, by booking | https://www.medley.se/nackenbadet/babysimskola/ | 2026-12-11 |
| Klubb JOY, an exclusive club for visitors aged 60+. | Klubb JOY | visitors aged 60+ | https://www.medley.se/nackenbadet/bad/ | 2026-12-11 |
| Obstacle course set up on weekends and school holidays. | hinderbana | public during those periods | https://www.medley.se/nackenbadet/bad/ | 2026-12-11 |
| Pool birthday parties (badkalas) can be booked. | badkalas | public, by booking | https://www.medley.se/nackenbadet/bad/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming-capable, paying adult, regardless of swimming ability. | children under 12 | children under 12 only with such an adult | https://www.medley.se/nackenbadet/bad/ | 2026-12-11 |
| A women-only swimming session is offered (12-year age limit noted). Session times are out of scope for this audit and are not reported here. | kvinnosim (women-only swimming) | women and girls only during that session (12-year age limit noted) | https://www.medley.se/nackenbadet/oppettider/ | 2026-12-11 |
| Single-visit BadEntre offered (adult/child/pensioner/minigroup rows); entrance band fee may apply. Public pay-per-visit entry, no membership required for bathing. Year cards shared with Nacka simhall (see Nacka simhall fact). | entry | public pay-per-visit | https://www.medley.se/nackenbadet/priser/ | 2026-12-11 |

Unresolved gaps:

- Pool count/basins: /bad/ describes one 25 m basin in two depth zones; the accessibility page says 'both pools'. Whether there are one or two basins is unresolved (see conflicts).
- Gym, steam, spa, relax area, hot tub, diving: Medley pages silent; unknown, not absent.
- Cafe: carried from catalogue only; not re-confirmed on pages fetched in this round.
- Sauna count (2): carried from nacka.se via the catalogue; not re-verified on a Medley page in this round.

Conflicts between official sources (both recorded, neither silently resolved):

- number of basins — Medley /bad/: one 25 m pool, 4 lanes at 2.00 m + 2 lanes at 0.80-1.30 m; Medley accessibility page: lift 'ner i bagge bassangerna' (into both pools); Catalogue: 1 pool

Image/logo reuse: reusable

#### Tyreso Aquarena (`medley-tyreso-aquarena`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 5 pools: training/motion pool, multibassang, barnpool/barnplask, bubbelpool, aventyrsbad (adventure pool). | whole facility | public, pay-per-visit entry | https://www.medley.se/tyreso-aquarena/bad/familjebad/ | 2026-12-11 |
| 25 x 20 m training/motion pool, 10 lanes (catalogue-carried, lanes source bassangschema), water temperature about 27 C. | tranings- och motionsbassang (25 m) | public; some lanes may be occupied during water-training classes, whole pool sometimes used for school-holiday activities | https://www.medley.se/tyreso-aquarena/bad/familjebad/ | 2026-12-11 |
| 16 x 7 m, height-adjustable (hoj- och sankbar), water temperature about 32 C. | multibassang | public | https://www.medley.se/tyreso-aquarena/bad/familjebad/ | 2026-12-11 |
| Plask pool for the youngest visitors, depth 30 cm, in the adventure section. | barnplask / barnpool | youngest visitors with an adult | https://www.medley.se/tyreso-aquarena/bad/familjebad/ | 2026-12-11 |
| Water temperature 28-33 C overall (familjebad 'Fakta'). | all pools | public | https://www.medley.se/tyreso-aquarena/bad/familjebad/ | 2026-12-11 |
| Bubbelpool (hot tub) available to relax in. | bubbelpool | public bathers | https://www.medley.se/tyreso-aquarena/bad/ | 2026-12-11 |
| Adventure pool (tropical family section) with a water slide you can race friends on, plus a current/stream pool ('strombassang') and a small pool for the smallest children. | aventyrsbad / vattenrutschbana | public, families | https://www.medley.se/tyreso-aquarena/bad/familjebad/ | 2026-12-11 |
| 2 saunas. | bastu | public bathers | https://www.medley.se/tyreso-aquarena/bad/familjebad/ | 2026-12-11 |
| Cafe in the entrance hall; food and light refreshments can also be bought from the adventure pool through a hatch to the cafe. | cafe | public | https://www.medley.se/tyreso-aquarena/tillganglighetsinformation/ | 2026-12-11 |
| Shop listed among the facility's facts. | shop | public | https://www.medley.se/tyreso-aquarena/bad/familjebad/ | 2026-12-11 |
| Gym on plan 3, reached by lift or stairs via the corridor. | gym | public; gym access via membership or single entry (see admission) | https://www.medley.se/tyreso-aquarena/tillganglighetsinformation/ | 2026-12-11 |
| Group training/classes offered; passes bookable (Boka pass link). (Catalogue-carried from the Medley main page.) | grupptraning / Boka pass | public; booking via app/site | https://www.medley.se/tyreso-aquarena/ | 2026-12-11 |
| The multibassang is equipped with a lift for wheelchair users; ask staff for help using it. | multibassang | wheelchair users, with staff help | https://www.medley.se/tyreso-aquarena/tillganglighetsinformation/ | 2026-12-11 |
| No lift or ramp is stated for the 25 m pool or the adventure pool on the accessibility page; only the multibassang lift is stated. | 25-metersbassang and aventyrsbad | unknown | https://www.medley.se/tyreso-aquarena/tillganglighetsinformation/ | 2026-12-11 |
| Three types of changing rooms: men's, women's, group and accessible (hk) changing rooms. Each has an RWC with changing table; in the hk changing room there is a wheelchair to borrow, adapted to the pool hall. | omkladningsrum | public; hk room for visitors with accessibility needs | https://www.medley.se/tyreso-aquarena/tillganglighetsinformation/ | 2026-12-11 |
| 2 disabled parking places outside the facility. Door button on entrance doors; tactile paths in the entrance hall lead to the till where staff help; space for prams and aids in the entrance hall (ask staff). RWC with changing table in the entrance hall. | building | public | https://www.medley.se/tyreso-aquarena/tillganglighetsinformation/ | 2026-12-11 |
| Babysimskola (swim school for babies) offered; dedicated page 'Simskola for baby Tyreso Aquarena'. | babysimskola | babies with a parent/guardian, by booking | https://www.medley.se/tyreso-aquarena/babysimskola/ | 2026-12-11 |
| Klubb JOY, an exclusive club for visitors aged 60+. | Klubb JOY | visitors aged 60+ | https://www.medley.se/tyreso-aquarena/bad/ | 2026-12-11 |
| Obstacle course set up on weekends (if staff available) and school holidays (not in summer). | hinderbana | public during those periods | https://www.medley.se/tyreso-aquarena/bad/ | 2026-12-11 |
| Pool birthday parties (badkalas) can be booked. | badkalas | public, by booking | https://www.medley.se/tyreso-aquarena/bad/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming-capable, paying adult, regardless of swimming ability. | children under 12 | children under 12 only with such an adult | https://www.medley.se/tyreso-aquarena/bad/ | 2026-12-11 |
| Single-visit Bad entry offered (Bad heading on the price page). Public pay-per-visit entry, no membership required for bathing. | entry | public pay-per-visit | https://www.medley.se/tyreso-aquarena/priser/ | 2026-12-11 |

Unresolved gaps:

- Lift/ramp access to the 25 m pool and adventure pool: not stated; unknown, not absent.
- Steam, spa, relax area, diving: Medley pages silent; unknown, not absent.
- Barnplask temperature: not stated separately; only the 28-33 C overall range.
- 25 m pool lanes (10): carried from the catalogue (bassangschema source); not stated on the /bad/ or familjebad pages.

Conflicts between official sources (both recorded, neither silently resolved):

- water temperatures — Familjebad text: about 27 C in the big pool, about 32 C in the multi pool; Familjebad 'Fakta': 28-33 C overall; Catalogue: 25 m 27 C, multi 32 C

Image/logo reuse: reusable

#### Solna Simhall (`medley-solna-simhall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools: 25-metersbassang, undervisningsbassang, multibassang, barnbassang. | whole facility | public, pay-per-visit entry | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| 25 m, 12 lanes, 27 C, depth 1.2-1.8 m. | 25-metersbassang | public | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| Teaching pool 12 x 7.5 m, depth 0.9 m, 29 C. Used for play and swim school. | undervisningsbassang | public; swim school | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| Multi pool 10 x 5 m, depth 2 m, 33 C, with height-adjustable bottom (hoj- och sankbar botten). | multibassang | public | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| Children's pool, 30 C, room for splashing and bathing with small children. | barnbassang | small children with an adult | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| 2 saunas. One by the showers ('i anslutning till duschrummen'); the accessibility page places a sauna in the men's and women's changing rooms, by the shower section. | bastu | public bathers | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| Cafe in the entrance hall; food can also be bought from the pool area. | cafe | public | https://www.medley.se/solna-simhall/tillganglighetsinformation-solna-simhall/ | 2026-12-11 |
| Gym offered (own Gym programme in the catalogue hours data, sourced from the official oppettider page). (Catalogue-carried.) | gym | public; gym access via membership or single entry | https://www.medley.se/solna-simhall/oppettider/ | 2026-12-11 |
| Group training/classes offered; passes bookable (Boka pass link). (Catalogue-carried from the Medley main page.) | grupptraning / Boka pass | public; booking via app/site | https://www.medley.se/solna-simhall/ | 2026-12-11 |
| No pool lift or ramp is stated on the accessibility page for any basin. The page lists the pools (25 m pool 1, teaching pool 2, multi pool 3, plus a barnplask) and says the pool hall is reached directly via FLEX changing rooms. | bassangerna (25 m, undervisning, multi, barnplask) | unknown | https://www.medley.se/solna-simhall/tillganglighetsinformation-solna-simhall/ | 2026-12-11 |
| Three types of changing rooms: men's, women's, FLEX, plus a group changing room. FLEX rooms have cabins for people who need to change and shower alone or with an assistant. Sauna in the men's and women's changing rooms by the shower section. RWC in men's and women's changing rooms, fitted with changing tables. | omkladningsrum | public; FLEX rooms for visitors with special changing needs | https://www.medley.se/solna-simhall/tillganglighetsinformation-solna-simhall/ | 2026-12-11 |
| 2 disabled parking places directly by the entrance; covered cycle parking by the entrance; door opener on the post left of the entrance. Tactile paths in the entrance lead to the till; braille signs to the changing rooms; a pram room in the entrance; cafe and RWC in the entrance hall. | building | public | https://www.medley.se/solna-simhall/tillganglighetsinformation-solna-simhall/ | 2026-12-11 |
| Group changing rooms are directly by the 25 m pool, which is mainly used by schools and swim clubs. | gruppomkladningsrum | schools and swim clubs mainly | https://www.medley.se/solna-simhall/tillganglighetsinformation-solna-simhall/ | 2026-12-11 |
| Babysimskola (swim school for babies) offered; dedicated page 'Simskola for baby Solna Simhall'. | babysimskola | babies with a parent/guardian, by booking | https://www.medley.se/solna-simhall/babysimskola/ | 2026-12-11 |
| Klubb JOY, an exclusive club for visitors aged 60+. | Klubb JOY | visitors aged 60+ | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| Pool birthday parties (badkalas) can be booked. | badkalas | public, by booking | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| Huvudstabadet, an outdoor pool at Huvudsta strandpromenad by Ulvsundasjon, belongs to Solna simhall (see separate Huvudstabadet entry). | utomhusbad Huvudstabadet | public | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming-capable, paying adult, regardless of swimming ability. | children under 12 | children under 12 only with such an adult | https://www.medley.se/solna-simhall/bad/ | 2026-12-11 |
| Single-visit entry for bathing ('engangsEntre Bad'); entrance band fee may apply. Public pay-per-visit entry, no membership required for bathing. Huvudstabadet has no membership of its own and is included in Solna simhall membership. | entry | public pay-per-visit | https://www.medley.se/solna-simhall/priser/ | 2026-12-11 |

Unresolved gaps:

- Pool lift/ramp into any basin: not stated on the accessibility page; unknown, not absent.
- Steam, spa, relax area, hot tub, diving, shop: Medley pages silent; unknown, not absent.
- Gym: carried from the catalogue's Gym hours programme only; no descriptive gym fact found on the pages fetched.

Image/logo reuse: reusable

#### Svedenbadet (`medley-svedenbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 2 pools: one 25 m pool and one children's pool. Newly renovated outdoor pool. | whole facility | public, pay-per-visit entry | https://www.medley.se/svedenbadet/bad/ | 2026-12-11 |
| Newly renovated, tempered 25 m pool, 6 lanes, for lap swimming. No water temperature in degrees stated; no depth stated. | 25-metersbassang | public | https://www.medley.se/svedenbadet/bad/ | 2026-12-11 |
| Children's pool for play with younger children. No depth or temperature stated. | barnbassang | younger children with an adult | https://www.medley.se/svedenbadet/bad/ | 2026-12-11 |
| Small cafe selling ice cream, coffee and food, plus a swim shop (badshop). | cafe / shop | public | https://www.medley.se/svedenbadet/bad/ | 2026-12-11 |
| Changing rooms and showers by the pools. | omkladningsrum | public bathers | https://www.medley.se/svedenbadet/bad/ | 2026-12-11 |
| Stairs lead down into the big pool; no lift is stated. A ramp leads down to the facility. | 25-metersbassang | public; stairs into the pool, ramp to the facility | https://www.medley.se/svedenbadet/infor-besoket/ | 2026-12-11 |
| A wheelchair can be used on the stone slabs around the pools. Accessible toilet available on the women's and men's sides. | pool area | wheelchair users | https://www.medley.se/svedenbadet/infor-besoket/ | 2026-12-11 |
| Babysimskola (swim school for babies) offered; dedicated page 'Simskola for baby Svedenbadet'. Babies can start from 3 months old, at least 4 kg, with healed navel; one adult in the water with the baby. Booking requires a Medley account/login. | babysimskola | babies 3-12 months with an adult in the water, by booking | https://www.medley.se/svedenbadet/babysimskola/ | 2026-12-11 |
| Swim school for children offered (minisim to swim school, private lessons, swimfun). | simskola barn | children 1-10 years, by booking | https://www.medley.se/svedenbadet/simskola-simkurser/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming-capable, paying adult, regardless of swimming ability. | children under 12 | children under 12 only with such an adult | https://www.medley.se/svedenbadet/bad/ | 2026-12-11 |
| Single-visit BadEntre offered (0-4 years free, 5-17 years 50 kr; adult and pensioner prices shown on the page but truncated in the search copy). 10-visit cards offered. Public pay-per-visit entry, no membership required for bathing. | entry | public pay-per-visit | https://www.medley.se/svedenbadet/priser/ | 2026-12-11 |
| Reopened 30 May 2026 after extensive renovation. Medley has run Solna simhall and the outdoor pools Huvudstabadet and Svedenbadet on behalf of Solna stad since April 2024. | whole facility | public | https://www.mynewsdesk.com/se/medley-ab/pressreleases/medley-nyinviger-svedenbadet-tillsammans-med-solna-stad-3450361 | 2026-12-11 |

Unresolved gaps:

- Water temperatures in degrees for both pools: only 'tempererad' is stated; the bassangschema page shows no 'Fakta' temperature block in the search copy (unlike Huvudstabadet).
- Pool depths: not stated anywhere on the official pages checked.
- Sauna, gym, classes, steam, spa, relax area, hot tub, diving: Medley pages silent; unknown, not absent. (The training page lists only swimming.)
- Accessible changing-room detail beyond the accessible toilets: not stated.
- Children's pool count: /bad/ says one children's pool (2 pools total) but the reopening press release says 'barnbassanger' (plural); unresolved nuance.

Conflicts between official sources (both recorded, neither silently resolved):

- children's pools — Medley /bad/: '2 bassanger, varav en barnbassang' (2 pools, one children's pool); Medley press release 27 May 2026: '25-metersbassang, barnbassanger och stora gronytor' (plural)

Image/logo reuse: reusable

#### Huvudstabadet (`medley-huvudstabadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Tempered 50 m lap pool, 8 lanes. Lanes 1-8 depth 120-180 cm; a teaching section (undervisningsdel) depth 60 cm. Water temperature about 25 C depending on the weather. | 50-metersbassang | public, pay-per-visit entry | https://www.medley.se/huvudstabadet/bassangschema/ | 2026-12-11 |
| Children's pool(s) for play with younger children; barnplask depth 15-34 cm, water about 25 C depending on the weather. | barnbassang / barnplask | younger children with an adult | https://www.medley.se/huvudstabadet/bassangschema/ | 2026-12-11 |
| Sauna in the changing rooms (count not stated). | bastu | public bathers | https://www.medley.se/huvudstabadet/bad/ | 2026-12-11 |
| Small cafe selling ice cream, coffee and food, plus a swim shop (badshop). Warm food served until 16:00. | cafe / shop | public | https://www.medley.se/huvudstabadet/bad/ | 2026-12-11 |
| Changing rooms, showers and sauna by the pools. | omkladningsrum | public bathers | https://www.medley.se/huvudstabadet/bad/ | 2026-12-11 |
| Babysimskola (swim school for babies) offered; dedicated page 'Simskola for baby Huvudstabadet'. Babies can start from 3 months old, at least 4 kg, with healed navel; one adult in the water with the baby. Booking requires a Medley account/login. | babysimskola | babies 3-12 months with an adult in the water, by booking | https://www.medley.se/huvudstabadet/babysimskola/ | 2026-12-11 |
| Swim school for children 1-10 years (minisim to swim school, private lessons, swimfun), youth from 10 years, adults (private lessons to crawl and open water). | simskola | public, by booking | https://www.medley.se/huvudstabadet/simskola-simkurser/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming-capable, paying adult, regardless of swimming ability. | children under 12 | children under 12 only with such an adult | https://www.medley.se/huvudstabadet/bad/ | 2026-12-11 |
| Everyone entering Huvudstabadet must pay entry. Prams can be brought in (tell the entrance, you are let in through the gate). Cash-free facility; alcohol and tobacco banned; screen/photo ban in changing and shower rooms. | entry rules | public | https://www.medley.se/huvudstabadet/infor-besoket/ | 2026-12-11 |
| Single-visit BadEntre: 0-4 years free, 5-17 years 50 kr, from 18 years 100 kr, from 65 years 70 kr, family (2 adults + 2 children) 200 kr. 10-visit cards offered. Huvudstabadet has no membership of its own; it is included in Solna simhall membership (choose Solna simhall as the facility). Public pay-per-visit entry, no membership required for bathing. | entry and membership | public pay-per-visit | https://www.medley.se/huvudstabadet/priser/ | 2026-12-11 |

Unresolved gaps:

- Pool count: 2 or 3 pools depending on whether there is one or two children's pools (see conflict). The catalogue lists 2 pools (1 barnbassang).
- Accessibility (lift/ramp into pools, accessible changing rooms/toilets): no dedicated accessibility page found for Huvudstabadet and the infor-besoket copy is silent on it; unknown, not absent.
- Sauna, gym, classes, steam, spa, relax area, hot tub, diving: Medley pages silent; unknown, not absent. (No gym/classes pages found for the outdoor pool; training membership is via Solna simhall.)
- 50 m pool max depth: /bad/ says max depth 1.85 m; bassangschema says lanes 1-8 are 120-180 cm (see conflict).

Conflicts between official sources (both recorded, neither silently resolved):

- children's pools — Medley /bad/ intro: 'en 50-meters motionsbassang och en barnbassang' (one children's pool); Medley /bad/ body: 'tva grundare barnbassanger' (two shallower children's pools); Medley bassangschema Fakta: 'Barnplask' (singular)
- 50 m pool max depth — Medley /bad/: 'Maxdjup i stora bassangen ar 1,85 meter'; Medley bassangschema Fakta: 'Bana 1-8: Djup 120-180 cm'

Image/logo reuse: reusable

#### Lidingo Simhall (`medley-lidingo-simhall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 3 pools: 25-metersbassang, multibassang, and a barnplask in three parts. (Medley: 'tva bassanger, en barnplask och bastu'.) | whole facility | public, pay-per-visit entry | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| 25 x 25 m, depth 1.25-3.8 m, temperature 27-28 C, 10 lanes (catalogue-carried, lanes source bassangschema). | 25-metersbassang | public | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| 8 x 16.67 m, adjustable depth 0-1.8 m, temperature 32-34 C. | multibassang | public; for teaching, rehab and training | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Children's pool in three parts, with water play and play figures. Water depth 0.15-0.6 m, temperature 30-32 C, max load 20 bathers per hour. | barnplask | small children with an adult | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Water 28-34 C overall, per the /bad/ summary text. | all pools | public | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| 1 m springboard (svikt) and 3 m trampoline (trampolin) for diving/jumping. The section is headed 'Hopptorn & Svikter' but the text names a springboard and a trampoline, not a tower height. | hopptorn & svikter | public bathers | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Sauna available ('Njut av varmen i var bastu'). Count not stated numerically on the Medley page. | bastu | public bathers | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Cafe for food/drink ('cafe for att stilla hungern'); Lidingo stad lists a serving with lighter food and fika. | cafe | public | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Shop listed among the facility's features on the Medley main page. | shop | public | https://www.medley.se/lidingo-simhall/ | 2026-12-11 |
| Gym offered (own Gym programme in the catalogue hours data, sourced from the official oppettider page); Lidingo stad lists a gym and a group-training room. | gym | public; gym access via membership or single entry | https://www.medley.se/lidingo-simhall/oppettider/ | 2026-12-11 |
| Group training/classes offered; passes bookable (Boka pass link). (Catalogue-carried from the Medley main page.) | grupptraning / Boka pass | public; booking via app/site | https://www.medley.se/lidingo-simhall/ | 2026-12-11 |
| 28 parking places at the pool hall, 4 with EV charging, plus 2 disabled places. More parking at Dalenum sports ground and nearby streets/parking garage. | parking | public | https://www.medley.se/lidingo-simhall/infor-besoket/ | 2026-12-11 |
| Babysimskola (swim school for babies) offered; dedicated page 'Simskola for baby Lidingo Simhall'. | babysimskola | babies with a parent/guardian, by booking | https://www.medley.se/lidingo-simhall/babysimskola/ | 2026-12-11 |
| Klubb JOY, an exclusive club for visitors aged 60+. | Klubb JOY | visitors aged 60+ | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Obstacle course set up during all school holidays. | hinderbana | public during school holidays | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Pool birthday parties (badkalas) with different themes can be booked. | badkalas | public, by booking | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming-capable, paying adult, regardless of swimming ability. | children under 12 | children under 12 only with such an adult | https://www.medley.se/lidingo-simhall/bad/ | 2026-12-11 |
| Everyone entering the pool hall must pay entry; an entrance-band fee may apply. Prams are left in the entrance/reception as space allows and cannot be taken into the facility. | entry | public | https://www.medley.se/lidingo-simhall/infor-besoket/ | 2026-12-11 |
| Single-visit entry ('Engangsentre') offered; entrance band fee may apply. Public pay-per-visit entry, no membership required for bathing. | entry | public pay-per-visit | https://www.medley.se/lidingo-simhall/priser/ | 2026-12-11 |
| New pool hall at Brostugevagen 4 in Dalenum, inaugurated 30 August 2025, replacing Gangsatrabadet. Medley runs daily operations; Lidingo stad owns the property and handles technical operation/water treatment. | whole facility | public | https://lidingo.se/kultur-fritid/idrott-och-friluftsliv/bad-och-simhallar/lidingo-simhall-och-andra-bassangbad/ | 2026-12-11 |

Unresolved gaps:

- Accessibility per basin (lift/ramp into the 25 m pool, multi pool, barnplask) and accessible changing-room detail: the dedicated accessibility page fetch was blocked by a fetcher 429 and not retried, and the infor-besoket copy only links to it. An aggregator (badhusguide.com) claims a pool lift/ramp and adapted changing rooms, but aggregators are leads only, never a source of fact — so this stays unresolved.
- Steam, spa, relax area, hot tub: Medley pages silent; unknown, not absent.
- Sauna count: Medley says 'var bastu' (singular wording) but gives no number; a Lidingo stad press release mentions several changing rooms with sauna. No firm count recorded.
- 25 m pool lanes (10, adaptable to 12 per lidingo.se): carried from the catalogue; the /bad/ page does not state lanes.

Conflicts between official sources (both recorded, neither silently resolved):

- 25 m pool temperature — Medley /bad/: 27-28 C; lidingo.se: 28 C
- multibassang temperature — Medley /bad/: 32-34 C; lidingo.se: 34 C
- barnplask temperature — Medley /bad/: 30-32 C; lidingo.se: 32 C (family pool)
- diving equipment — Medley /bad/: '1m-svikt och 3m trampolin' (1 m springboard, 3 m trampoline); lidingo.se: 'Svikt och hopptorn (1 och 3 meter hoga)' (springboard and diving tower, 1 and 3 m high); Catalogue: divingTower:true
- 25 m pool lanes — Catalogue: 10 lanes; lidingo.se: 10 lanes, adaptable to 12

Image/logo reuse: reusable

### Medley — Group C — Halland / Södermanland / Kävlinge / Västerås

#### Fjärås Simhall (`medley-fjaras-simhall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 2 pools in total | whole facility | public, entry fee; children under 12 only with a paying, swimming adult | https://www.medley.se/fjaras-simhall/bad/ | 2026-12-11 |
| 25 m pool, 6 lanes, 29 °C | motionsbassäng (25 m) | public (motionssim lanes; some sessions members-only per timetable — hours not researched) | https://www.medley.se/fjaras-simhall/bad/ | 2026-12-11 |
| Children's pool / barnplask, 33 °C | barnbassäng | public, small children with adult | https://www.medley.se/fjaras-simhall/bad/ | 2026-12-11 |
| Minivattenrutschkana (small water slide) | barnbassäng area | public, small children | https://www.medley.se/fjaras-simhall/bad/ | 2026-12-11 |
| 2 saunas (bastur) by the shower rooms | bastu | public bathers | https://www.medley.se/fjaras-simhall/bad/ | 2026-12-11 |
| Gym on site | gym | public / members (entry or training membership) | https://www.medley.se/fjaras-simhall/ | 2026-12-11 |
| Group training and water training offered | gruppträning / vattenträning | members / bookable classes | https://www.medley.se/fjaras-simhall/ | 2026-12-11 |
| Café and shop on site | café / shop | public | https://www.medley.se/fjaras-simhall/ | 2026-12-11 |
| Swim school and baby swimming school (babysim from 3 months, min 4 kg, healed navel) | simskola / babysimskola | booked course participants (babies 3–11 months with adult in water) | https://www.medley.se/fjaras-simhall/babysimskola/ | 2026-12-11 |
| Badkalas (pool birthday parties) offered | badkalas | bookable | https://www.medley.se/fjaras-simhall/bad/ | 2026-12-11 |
| Accessibility: no pool lift is mentioned on the accessibility page; shower chairs in all shower rooms; RWC on entrance and lower floor; lift from entrance to gym/group rooms on lower floor; a toilet with shower inside the pool hall can be used for changing (e.g. with an opposite-sex companion — ask reception); braille orientation map in entrance | whole facility / accessibility | public; changing toilet via reception | https://www.medley.se/fjaras-simhall/tillganglighetsinformation/ | 2026-12-11 |

Unresolved gaps:

- Pool lift / ramp into either basin: official pages silent — unknown, not absent.
- Steam, spa, hot tub, relax area: official pages silent — unknown.
- Diving (tower/board): no mention on official pages — unknown.
- Outdoor pools: no outdoor pool mentioned — unknown whether any exists.
- Changing-room detail beyond the pool-hall toilet/shower and shower chairs: no accessible changing-room description found.

Conflicts between official sources (both recorded, neither silently resolved):

- Facility-page badge shows temperature range '28' while the /bad/ page states 29 °C (25 m pool) and 33 °C (children's pool). The per-pool figures are used here.

Image/logo reuse: reusable — no explicit restriction found

#### Kungsbacka Badhus (`medley-kungsbacka-badhus`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 50 m pool, 50x25 m, depth 1.2–3.8 m, divisible (25 m lanes on Sundays) | motionsbassäng (50 m) | public; lanes for motionssim and fast lanes; shared with associations/courses | https://www.medley.se/kungsbacka-badhus/bad/familjebad/ | 2026-12-11 |
| 2 multibassänger (teaching/multi pools) with height-adjustable floor and warmer water | multibassäng (2) | public; simskola and 'lugnt vatten' rehab sessions | https://www.medley.se/kungsbacka-badhus/bad/ | 2026-12-11 |
| Family pool / adventure pool with slides and children's adventure area; barnplask depth 0.15–0.25 m, ages 0–6 | familjebad / barnplask | public, families | https://www.medley.se/kungsbacka-badhus/bad/familjebad/ | 2026-12-11 |
| Water temperature range across pools 27–37 °C | whole facility | public | https://www.medley.se/kungsbacka-badhus/bad/familjebad/ | 2026-12-11 |
| 4 water slides | familjebad | public | https://www.medley.se/kungsbacka-badhus/bad/familjebad/ | 2026-12-11 |
| 2 bubble pools (bubbelpooler), one in the family area and one in relax | bubbelpool | public (relax bubble pool requires relax access) | https://www.medley.se/kungsbacka-badhus/bad/familjebad/ | 2026-12-11 |
| 6 saunas | bastu | public bathers; relax saunas require relax access | https://www.medley.se/kungsbacka-badhus/bad/familjebad/ | 2026-12-11 |
| Relax area: sauna, steam sauna (ångbastu), aufguss sauna, bubble pool, cold pool (kallkälla), warm pool (varmkälla), outdoor terrace with bubble pool, food/drink; bookable, 2-hour visit | relax | 18+ only (Sundays family day: nappy-free children from 3 years with responsible adult); booked via app, separate relax entry | https://www.medley.se/kungsbacka-badhus/relax/ | 2026-12-11 |
| Diving: hopptorn 3 m and 1 svikt 1 m (familjebad facts); 1 trampolin and hopptorn 3 m (bad page) — see conflicts | hoppbassäng / diving | public | https://www.medley.se/kungsbacka-badhus/bad/familjebad/ | 2026-12-11 |
| Gym, group training and water training offered | gym / gruppträning / vattenträning | members / bookable classes | https://www.medley.se/kungsbacka-badhus/ | 2026-12-11 |
| Café and shop on site | café / shop | public | https://www.medley.se/kungsbacka-badhus/bad/familjebad/ | 2026-12-11 |
| Swim school and baby swimming school (babysim 3–12 months) | simskola / babysimskola | booked course participants | https://www.medley.se/kungsbacka-badhus/babysimskola/ | 2026-12-11 |
| Accessibility: portable lift available at the 50 m pool, family pool and multipools; special changing rooms with shower and WC (one also with bench and ceiling lift), loanable bath wheelchairs, RWC on all floors, lifts to gym (floor 1) and relax (floor 3), tactile guide paths and braille signs; companions must show personal certificate | whole facility / accessibility | public; lift on loan, ask staff | https://www.medley.se/kungsbacka-badhus/tillganglighetsinformation/ | 2026-12-11 |
| Public access: everyone entering the pool hall pays entry; children under 12 only with a paying, swimming adult; youths 12–17 visiting without a responsible adult are registered with guardian contact details | whole facility / admission | public with entry fee | https://www.medley.se/kungsbacka-badhus/infor-besoket/ | 2026-12-11 |

Unresolved gaps:

- 50 m pool lane count: Medley pages silent — unknown. (Supplier Malmsten states 10 lanes; not an official Medley/municipal source, so not used as fact.)
- Per-pool water temperatures: only the 27–37 °C range is published — individual pool temperatures unknown.
- Undervisningsbassäng (teaching pool) temperature and size: not stated per pool.
- Steam beyond the relax ångbastu, and any standalone spa: relax is described as 'SPA-känsla' (spa feeling), not a separate spa.

Conflicts between official sources (both recorded, neither silently resolved):

- Pool count: /bad/ page says '5 bassänger' (50x25 m, 2 multibassänger, barnpool) while /bad/familjebad/ says '9 bassänger' — the higher count evidently includes relax pools/bubble pools. Both figures recorded; true count unresolved.
- Diving equipment: /bad/ page says '1 trampolin och ett hopptorn på 3 meter' and prose mentions 'hoppsviktar på 1 och 3 meter'; /bad/familjebad/ facts say 'Hopptorn om 3 meter, 1 svikter om 1 meter'. Trampolin vs svikt and 1 m vs 3 m board differ between Medley pages.

Image/logo reuse: reusable — no explicit restriction found

#### Pingvinen (`medley-pingvinen`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 6 pools in total: 50 m pool, 2 multibassänger, bubble pool, children's pool, activity pool | whole facility | public, entry fee; children under 12 only with a paying, swimming adult | https://www.medley.se/pingvinen/bad/ | 2026-12-11 |
| 50 m pool, 28 °C | 50-metersbassäng | public motionssim; shared with associations/courses | https://www.medley.se/pingvinen/bad/familjebad/ | 2026-12-11 |
| Multi 1: 33 °C; Multi 2: 31 °C (both with height-adjustable floor) | multibassäng 1 and 2 | public; Multi 2 also only for schools, swim school, associations, booked activities and group training at some times | https://www.medley.se/pingvinen/bad/familjebad/ | 2026-12-11 |
| Plaskbassäng (children's splash pool): 34 °C | plaskbassäng | public, small children | https://www.medley.se/pingvinen/bad/familjebad/ | 2026-12-11 |
| Aktivitetsbassäng (activity pool): 31 °C, with slides, stream vortex and climbing net | aktivitetsbad | public | https://www.medley.se/pingvinen/bad/familjebad/ | 2026-12-11 |
| Varmpool (warm pool): 37 °C | varmpool / bubbelpool | public | https://www.medley.se/pingvinen/bad/familjebad/ | 2026-12-11 |
| Water slides: 4 per /bad/ page, 5 per /bad/familjebad/ page — see conflicts | vattenrutschkanor | public; large slides closed Mondays 09:00–11:00 | https://www.medley.se/pingvinen/bad/ | 2026-12-11 |
| Hopptorn 3 m and 1 trampolin; tower open weekends and holidays only | hopptorn / trampolin | public (weekends/holidays) | https://www.medley.se/pingvinen/bad/ | 2026-12-11 |
| 3 saunas, including one by the activity pool; bookable Aufguss sessions | bastu / aufguss | public bathers; Aufguss bookable | https://www.medley.se/pingvinen/bad/familjebad/ | 2026-12-11 |
| Gym approx 750 m² with Technogym machines, free weights and functional area | gym | members / training entry | https://www.medley.se/pingvinen/gym/ | 2026-12-11 |
| Group training and water training offered | gruppträning / vattenträning | members / bookable classes | https://www.medley.se/pingvinen/ | 2026-12-11 |
| Café (reachable from entrance hall and from inside the pool) and shop | café / shop | public | https://www.medley.se/pingvinen/ | 2026-12-11 |
| Multibassängerna suit rehab training, water aerobics, baby swimming and swim teaching (municipal source); Klubb JOY 60+ club | multibassäng / babysim / Klubb JOY | public; Klubb JOY for 60+ | https://varberg.se/uppleva-och-gora/idrott-motion-och-friluftsliv/simhallar-och-badhus | 2026-12-11 |
| Accessibility: lift tables (lyftbord) at the 50 m pool and multipools; mobile lift usable at the warm pool and activity pool; flex changing rooms with separate shower cubicles; separate changing room with bench and ceiling lift; lockers for prostheses and loanable bath wheelchairs; accessible lockers/showers/WC in all changing rooms; braille signs, tactile paths, hearing loop at reception; 5 wheelchair spectator places on the stand | whole facility / accessibility | public; lifts via staff | https://www.medley.se/pingvinen/tillganglighetsinformation/ | 2026-12-11 |

Unresolved gaps:

- 50 m pool lane count: Medley pages silent — unknown.
- No dedicated Medley babysimskola page found for Pingvinen — baby swimming confirmed only via Varberg municipality suitability note, not a Medley course page.
- Steam, spa, relax area: no mention on official pages — unknown.
- Diving board (svikt): a trampolin and hopptorn are confirmed; a diving board is not mentioned — unknown.

Conflicts between official sources (both recorded, neither silently resolved):

- Water slides: /bad/ page says 4, /bad/familjebad/ says 5 vattenrutschkanor.
- Pool-temperature source split: /bad/ page gives no per-pool temperatures; /bad/familjebad/ gives 28/33/31/34/31/37 °C. Varberg municipality gives Multi 31 °C and 34 °C (order unspecified), consistent with the familjebad figures.

Image/logo reuse: reusable — no explicit restriction found

#### Simstadion (`medley-simstadion`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Outdoor-only facility: 4 pools, chlorinated tempered seawater, 24–26 °C | whole facility (utomhusbad) | public, entry fee; children under 12 only with a paying, swimming adult | https://www.medley.se/simstadion/bad/ | 2026-12-11 |
| 50 m outdoor pool, 8 lanes | motionsbassäng (50 m) | public; shared with associations/courses | https://www.medley.se/simstadion/bad/ | 2026-12-11 |
| Hoppbassäng with svikter 1 and 3 m plus trampolin (Medley); Visit Varberg describes 1 m svikt and 3 m trampolin — see conflicts | hoppbassäng / diving | public | https://www.medley.se/simstadion/bad/ | 2026-12-11 |
| Undervisningsbassäng (teaching pool) for swim schools and learners | undervisningsbassäng | public / swim school | https://www.medley.se/simstadion/bad/ | 2026-12-11 |
| Large children's splash pool (barnplask) | barnplask | public, small children | https://www.medley.se/simstadion/bad/ | 2026-12-11 |
| Sauna (bastu) on site | bastu | public bathers | https://www.medley.se/simstadion/bad/ | 2026-12-11 |
| Changing rooms with shower / WC / HWC; reception and café selling coffee, ice cream and light food; sun deck and large green areas | omklädningsrum / café | public | https://www.medley.se/simstadion/bad/ | 2026-12-11 |
| Group training offered; swim school and baby swimming school (babysim from 3 months, min 4 kg, healed navel) | gruppträning / simskola / babysimskola | members / booked course participants | https://www.medley.se/simstadion/babysimskola/ | 2026-12-11 |
| Public access: everyone entering pays entry; prams may be brought in via the gate (tell reception) | whole facility / admission | public with entry fee | https://www.medley.se/simstadion/infor-besoket/ | 2026-12-11 |

Unresolved gaps:

- No dedicated accessibility page exists for Simstadion (https://www.medley.se/simstadion/tillganglighetsinformation/ returns 404, checked 2026-12-11); no lift/ramp into any basin is described anywhere — unknown.
- Per-pool water temperatures: only the 24–26 °C range for all pools is published.
- Undervisningsbassäng size/depth and barnplask depth: not stated.
- Gym, steam, spa, hot tub, relax area: no mention on official pages — unknown.
- Accessible changing-room detail: only 'HWC' in the changing rooms is stated.

Conflicts between official sources (both recorded, neither silently resolved):

- Diving equipment: Medley /bad/ says svikter 1 and 3 m plus trampolin; Visit Varberg (municipal visitor site) says 1 m svikt and 3 m trampolin. Heights of board vs trampoline differ between the two official sources.

Image/logo reuse: reusable — no explicit restriction found

#### Hjortenbergsbadet (`medley-hjortensbergsbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 10 pools incl. outdoor pools (per /bad/ page); indoor pools include 25 m pool, teaching pool, 'simma ut' pool and warm pool — see conflicts on count | whole facility | public, entry fee; children under 12 only with a paying, swimming adult | https://www.medley.se/hjortensbergsbadet/bad/ | 2026-12-11 |
| 25 m indoor pool (motionsbassäng) | motionsbassäng (25 m) | public; shared with associations/courses | https://www.medley.se/hjortensbergsbadet/bad/familjebad/ | 2026-12-11 |
| Varmbassäng (warm pool) 34 °C | varmbassäng | public | https://www.medley.se/hjortensbergsbadet/bad/ | 2026-12-11 |
| Undervisningsbassäng (teaching pool) and 'simma ut-bassäng' | undervisningsbassäng / simma ut-bassäng | public / swim school | https://www.medley.se/hjortensbergsbadet/bad/ | 2026-12-11 |
| Water temperature range 28–34 °C (indoor) | whole facility (indoor) | public | https://www.medley.se/hjortensbergsbadet/bad/familjebad/ | 2026-12-11 |
| 3 bubble pools (bubbelpooler) | bubbelpool | public | https://www.medley.se/hjortensbergsbadet/bad/ | 2026-12-11 |
| Relax area: bubble pool, cold pool 13 °C, sauna, steam sauna (fuktbastu/ångbastu); relax page lists large dry sauna, light sauna and steam sauna; 18+ age limit in relax | relax | 18+ only; bookable relax | https://www.medley.se/hjortensbergsbadet/relax/ | 2026-12-11 |
| Outdoor pool area (utomhusbad): 3 pools incl. plaskpool; hopptorn and trampolines (see conflicts); outdoor café, large grass area, outdoor gym, playground | utomhusbad | public (summer season) | https://www.medley.se/hjortensbergsbadet/utomhusbad/ | 2026-12-11 |
| 3 water slides; climbing wall (klättervägg); adventure pool and mini-land for youngest children; barnplask depth 0.2–0.3 m | familjebad / äventyrsbad | public, families | https://www.medley.se/hjortensbergsbadet/bad/familjebad/ | 2026-12-11 |
| 4 saunas | bastu | public bathers (saunas in ladies/gents shower rooms; relax saunas 18+) | https://www.medley.se/hjortensbergsbadet/bad/familjebad/ | 2026-12-11 |
| Gym on site, plus outdoor gym (utegym) at the outdoor pool | gym / utegym | members / public | https://www.medley.se/hjortensbergsbadet/ | 2026-12-11 |
| Café and shop on site | café / shop | public | https://www.medley.se/hjortensbergsbadet/bad/familjebad/ | 2026-12-11 |
| Swim school and baby swimming school (babysim from 3 months, min 4 kg, healed navel) | simskola / babysimskola | booked course participants | https://www.medley.se/hjortensbergsbadet/babysimskola/ | 2026-12-11 |
| Accessibility: kombi-omklädningsrum (combined changing room) with shower, locker, shower chair, toilet and height-adjustable chair; height-adjustable chair/lift into the pool on request (ask staff); direct access from kombi room to the 25 m pool and teaching pool; 'Mixen' changing room for both sexes, disability-adapted; saunas in the ladies/gents shower rooms | whole facility / accessibility | public; pool-entry chair via staff | https://www.medley.se/hjortensbergsbadet/tillgaenglighetsinformation/ | 2026-12-11 |

Unresolved gaps:

- 25 m pool lane count: Medley pages silent — unknown.
- Undervisningsbassäng temperature: not stated per pool (only the 28–34 °C range).
- Outdoor pool length: Nyköping municipality states a 50 m outdoor pool; Medley utomhusbad page states 3 pools but no lengths — unresolved conflict, see below.
- Per-basin lift: the height-adjustable chair is described generally, not per basin; whether the outdoor pools, adventure pool or relax cold pool have lifts is unknown.
- Diving board heights outdoors: conflicting Medley statements (see conflicts).

Conflicts between official sources (both recorded, neither silently resolved):

- Pool count: /bad/ page says '10 bassänger' while /bad/familjebad/ says 'fyra bassänger' (its facts list says '10 bassänger (ink utebadet)'). The 4 appears to count indoor family pools only.
- Outdoor diving: /bad/ page says '3 Hopptorn utomhus om 1, 2, 3 meter och 2 svikter utomhus'; /utomhusbad/ page says 'ett hopptorn med 3 trampoliner och en plaskpool'. Tower count and trampoline vs board differ.
- Outdoor pool length: nykoping.se lists a 50 m outdoor pool; Medley pages do not state any outdoor pool length.

Image/logo reuse: reusable — no explicit restriction found

#### Ramdalens Simhall / Ramdalens Sportcenter (`medley-ramdalens-sportcenter`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools in total | whole facility | public, entry fee; children under 12 only with a paying, swimming adult | https://www.medley.se/ramdalens-sportcenter/bad/ | 2026-12-11 |
| 25 m pool with diving (hoppdel) and trampoline | motionsbassäng (25 m) | public; shared with associations/schools | https://www.medley.se/ramdalens-sportcenter/bad/familjebad/ | 2026-12-11 |
| Undervisningsbassäng (teaching pool), depth 0.7–0.9 m, renovated; 28 °C | undervisningsbassäng | public / swim school | https://www.medley.se/ramdalens-sportcenter/bad/familjebad/ | 2026-12-11 |
| Children's water-play landscape (badlandskap) with 3 small slides, depth 0.3–0.4 m; 28 °C | barnplask / badlandskap | public, small children | https://www.medley.se/ramdalens-sportcenter/bad/familjebad/ | 2026-12-11 |
| 3 pools at 28 °C; cold pool (kallpool) in relax at 11 °C | whole facility / relax kallpool | public (cold pool in relax, 17+) | https://www.medley.se/ramdalens-sportcenter/bad/ | 2026-12-11 |
| Hopptorn 3 m and 2 trampoliner 1 and 3 m | hopptorn / trampolin | public | https://www.medley.se/ramdalens-sportcenter/bad/ | 2026-12-11 |
| Relax area: sauna, warm room (varmrum), Aufguss, cold pool, bookable BastuSPA (120 min, 3 sauna sittings, face mask, body peel); 17+ age limit; whole department rentable Saturday evenings from 17:00 | relax | 17+ only; BastuSPA bookable | https://www.medley.se/ramdalens-sportcenter/relax/ | 2026-12-11 |
| 3 saunas | bastu | public bathers; relax saunas 17+ | https://www.medley.se/ramdalens-sportcenter/bad/familjebad/ | 2026-12-11 |
| Gym, group training, virtual training, PT and water training; sport hall; disc golf course with 18 holes next to the facility | gym / gruppträning / discgolf | members / bookable; disc golf public | https://www.medley.se/ramdalens-sportcenter/ | 2026-12-11 |
| Café and shop on site | café / shop | public | https://www.medley.se/ramdalens-sportcenter/ | 2026-12-11 |
| Accessibility: chair lift (stollift) into the pools with staff help; larger cabins with bench on ladies and gents; separate shower cubicles; shower chairs in all shower rooms; 'Romerska' (Roman) department closed to the public Wed 08:00–10:30 and Sun 09:00–11:00 for people with special needs (with cabins, shower room, warm room, sauna, cold pool); flex changing room at Romerska | whole facility / accessibility | public; lift via staff; Romerska special-needs sessions Wed/Sun mornings | https://www.medley.se/ramdalens-sportcenter/tillgaenglighetsinformation/ | 2026-12-11 |

Unresolved gaps:

- 25 m pool lane count: Medley pages silent — unknown.
- Baby swimming school: simskola is listed but no Medley babysimskola page found for Ramdalen — unknown whether baby courses run here.
- Steam: no steam sauna mentioned (relax has a 'varmrum', not a steam room) — unknown.
- Bubble pool: the /bad/familjebad/ prose mentions a bubbelpool but its facts list does not — see conflicts; unverified.
- Per-basin lift: the chair lift is described generally ('ner i bassängerna'), not per basin.

Conflicts between official sources (both recorded, neither silently resolved):

- Bubble pool: /bad/familjebad/ introductory prose lists 'bubbelpool' among the facilities, but the same page's facts list (4 pools, 3 saunas, relax, café, shop) contains no bubble pool, and the /bad/ page does not mention one.

Image/logo reuse: reusable — no explicit restriction found

#### Munktellbadet (`medley-munktellbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools: divisible 50x25 m pool, 2 multibassänger with height-adjustable floor, plus family pool | whole facility | public, entry fee; children under 12 only with a paying, swimming adult | https://www.medley.se/munktellbadet/bad/ | 2026-12-11 |
| 50 m pool, divisible to 25 m; lanes for motionssim and fast lanes | motionsbassäng (50 m) | public; shared with associations/courses | https://www.medley.se/munktellbadet/bad/familjebad/ | 2026-12-11 |
| 2 multibassänger with height-adjustable floor | multibassäng 1 and 2 | public / courses | https://www.medley.se/munktellbadet/bad/ | 2026-12-11 |
| Water temperature range 27–31 °C across pools (familjebad facts); facility badge range 28–36 °C (see conflicts) | whole facility | public | https://www.medley.se/munktellbadet/bad/familjebad/ | 2026-12-11 |
| Bubbelpool (warm pool) 37 °C | bubbelpool / värmebassäng | public bathers | https://www.medley.se/munktellbadet/bad/familjebad/ | 2026-12-11 |
| Children's splash pool (barnplask) in the adventure harbour, depth 0–0.3 m, 32 °C, suitable to age 4–5 | barnplask / äventyrshamn | public, small children | https://www.medley.se/munktellbadet/bad/ | 2026-12-11 |
| Family pool: 1 water slide, stream channel 'Rushing river', climbing wall, 'Blå lagunen', aquarium pool (Akvariebassängen) | familjebad | public, families | https://www.medley.se/munktellbadet/bad/familjebad/ | 2026-12-11 |
| Relax 'River Relax': warm spring (varma källan) 38 °C, steam sauna 'Steam' approx 40 °C at 100% humidity with starry sky, cold plunge (Kallsvallet) 8 °C, experience shower, sun room (solrum), free Aufguss sittings for relax guests; 3-hour visit; 18+ age limit; family days (from 10 years) on holidays/selected days | relax / River Relax | 18+ only (family days from 10 years); FullService/SelfService/Lyx entry, bookable | https://www.medley.se/munktellbadet/relax/upplev-relaxen/ | 2026-12-11 |
| 2 saunas (facility badge; relax also has saunas incl. steam sauna) | bastu | public bathers; relax saunas 18+ | https://www.medley.se/munktellbadet/ | 2026-12-11 |
| Gym on site (Eskilstuna Gym in the same building; Medley-app entry at unstaffed times) | gym | members / training entry | https://www.medley.se/munktellbadet/infor-besoket/ | 2026-12-11 |
| Group training and water training offered; swim school and courses | gruppträning / vattenträning / simskola | members / booked course participants | https://www.medley.se/munktellbadet/ | 2026-12-11 |
| Café/servering and shop on site | café / shop | public | https://www.medley.se/munktellbadet/bad/familjebad/ | 2026-12-11 |
| Accessibility: lift platform (lyftplan) at Multibassäng 1, reachable directly via activity/flex changing room, usable with a special wheelchair (ask staff for assistance); portable lift at the 50 m pool; group changing rooms directly by the 50 m pool (mainly used by schools/associations) | whole facility / accessibility | public; lifts via staff | https://www.medley.se/munktellbadet/tillganglighetsinformation-munktellbadet/ | 2026-12-11 |

Unresolved gaps:

- 50 m pool lane count: Medley pages silent — unknown. (Wikipedia states 10 lanes; not an official source, not used.)
- Per-pool temperatures for the 50 m pool and the 2 multibassänger: only the 27–31 °C range is published.
- Diving tower / diving board / trampoline: Medley pages silent — unknown. (Eskilstuna municipal visitor sites mention hopptorn/trampolin and a diving pool; not Medley pages, not used as fact.)
- Baby swimming school: no Medley babysimskola page found for Munktellbadet — unknown whether baby courses run here.
- Gym operator: Medley lists a gym; whether it is run by Actic (per Wikipedia) is unverified from official sources.

Conflicts between official sources (both recorded, neither silently resolved):

- Temperature range: /bad/familjebad/ facts say 27–31 °C while the facility-page badge says 28–36 °C; the 37 °C bubble pool and 38 °C relax spring sit outside both ranges, so the ranges evidently cover different pool sets.
- Pool counting: /bad/ says '4 bassänger' (divisible 50x25 m pool, 2 multibassänger, family pool) while the family pool itself contains several water areas (barnplask, aquarium pool, stream channel) — the counting basis is unclear.

Image/logo reuse: reusable — no explicit restriction found

#### Safiren (`medley-safiren`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 3 pools: motionsbassäng, varmpool, undervisningsbassäng | whole facility | public, entry fee; children under 12 only with a paying, swimming adult | https://www.medley.se/safiren/bad/ | 2026-12-11 |
| 25 m motionsbassäng, 4 lanes (2 always for motionssim, 2 for play), 27–28 °C | motionsbassäng (25 m) | public | https://www.medley.se/safiren/bad/ | 2026-12-11 |
| Varmpool approx 5x5 m, 34 °C (called 'rehabpool' on the accessibility page — see conflicts) | varmpool / rehabpool | public | https://www.medley.se/safiren/bad/ | 2026-12-11 |
| Undervisningsbassäng 12x5 m, deepest part 0.9 m, 32–33 °C; used for swim school and bathing with small children | undervisningsbassäng | public / swim school | https://www.medley.se/safiren/bad/ | 2026-12-11 |
| Sauna (bastu) by the shower rooms | bastu | public bathers | https://www.medley.se/safiren/bad/ | 2026-12-11 |
| Gym, group training and water training offered | gym / gruppträning / vattenträning | members / bookable classes | https://www.medley.se/safiren/ | 2026-12-11 |
| Café and shop on site | café / shop | public | https://www.medley.se/safiren/ | 2026-12-11 |
| Swim school for children and youths (simskola barn/ungdom) | simskola | booked course participants | https://www.medley.se/safiren/simskola-barn/ | 2026-12-11 |
| Accessibility: kombi-omklädningsrum (combined changing room, own entrance at the back) with shower, locker, shower chair, toilet and height-adjustable chair; direct access from kombi room to motionsbassäng, rehabpool and undervisningsbassäng; height-adjustable chair into the pool on request (ask staff); toilet with shower inside the pool hall; disabled parking by the entrance; lift to gym/group rooms on lower floor; RWC on entrance and lower floor | whole facility / accessibility | public; pool-entry chair via staff | https://www.medley.se/safiren/tillganglighetsinformation/ | 2026-12-11 |

Unresolved gaps:

- Baby swimming school: no Medley babysimskola page found for Safiren — unknown whether baby courses run here.
- Steam, spa, hot tub, relax area: official pages silent — unknown.
- Diving (tower/board): no mention on official pages — unknown.
- Outdoor pools: no outdoor pool mentioned — unknown whether any exists.
- Per-basin lift: the height-adjustable chair is described generally for the pools reachable from the kombi room, not per basin.

Conflicts between official sources (both recorded, neither silently resolved):

- Warm pool naming: /bad/ calls it 'varmpool', the accessibility page calls the same pool 'rehabpool' (listed alongside motionsbassäng and undervisningsbassäng as reachable from the kombi room).

Image/logo reuse: reusable — no explicit restriction found

#### Harjagersbadet (`medley-harjagersbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools: 25x25 m pool, 2 multibassänger, children's water landscape (barnlandskap/lekland) | whole facility | public, entry fee; children under 12 only with a paying, swimming adult | https://www.medley.se/harjagersbadet/bad/ | 2026-12-11 |
| 25x25 m pool (motionsbassäng) | motionsbassäng (25 m) | public; shared with associations/courses | https://www.medley.se/harjagersbadet/bad/ | 2026-12-11 |
| 2 warm multibassänger with height-adjustable floor | multibassäng (2) | public / swim school / water aerobics | https://www.medley.se/harjagersbadet/bad/ | 2026-12-11 |
| Barnlandskap (children's water landscape) at 34 °C; water temperature range across pools 28–34 °C | barnlandskap | public, small children | https://www.medley.se/harjagersbadet/bad/ | 2026-12-11 |
| Hopptorn 3 m (Kävlinge municipality) and 1 svikt | hopptorn / svikt | public | https://www.kavlinge.se/uppleva-och-gora/sporthallar-idrottsplatser-och-badhus | 2026-12-11 |
| 1 water slide, age limit 8 years (younger children not allowed even with a parent) | vattenrutschkana | public, 8+ only | https://www.medley.se/harjagersbadet/bad/ | 2026-12-11 |
| Relax area: large sauna approx 80 °C, Japanese bubble pool 36 °C, experience shower (Tropical storm / Tropical rain), cold-water bucket, relaxation chairs, outdoor terrace with sun loungers; food/drink for sale; Aufguss offered | relax | 18+ only (relax supplement 50 kr on top of bath/training entry; profile registration at reception + valid ID each visit; Sunday family relax 10:00–17:00) | https://www.medley.se/harjagersbadet/relax/ | 2026-12-11 |
| Family sauna (familjebastu) in the pool hall, plus shared sauna by the 25 m pool | familjebastu / bastu | public bathers | https://www.medley.se/harjagersbadet/ | 2026-12-11 |
| Gym, group training and water training offered | gym / gruppträning / vattenträning | members / bookable classes | https://www.medley.se/harjagersbadet/ | 2026-12-11 |
| Café and shop on site | café / shop | public | https://www.medley.se/harjagersbadet/ | 2026-12-11 |
| Swim school and baby swimming school (babysim from 3 months, min 4 kg, healed navel); swim school for children with special needs (NPF) 5–7 years | simskola / babysimskola | booked course participants | https://www.medley.se/harjagersbadet/babysimskola/ | 2026-12-11 |
| Accessibility: FLEX changing rooms with cabins, one with a lifting device, shower bench in FLEX; lift platforms (lyftplan) at Multibassäng 1 (directly via FLEX, special wheelchair, ask staff), and also at the 25 m pool and Multibassäng 2; 4 disabled parking places by the entrance; tactile paths, automatic doors, lift, braille signs, hearing loop at reception; kombi-omklädningsrum for children 8+ needing opposite-sex parent help | whole facility / accessibility | public; lift platforms via staff | https://www.medley.se/harjagersbadet/tillganglighetsinformation/ | 2026-12-11 |

Unresolved gaps:

- 25 m pool lane count: Medley pages silent — unknown. (Sweco project page states 12 lanes / 8 competition lanes; not an official Medley/municipal source, not used.)
- Per-pool temperatures for the 25 m pool and the 2 multibassänger: only the 28–34 °C range is published.
- Steam sauna: no ångbastu mentioned in the relax description — unknown.
- Diving board (svikt) height and trampoline: a svikt and hopptorn are confirmed; board height and any trampoline are not stated — unknown.

Image/logo reuse: reusable — no explicit restriction found

#### Lögarängsbadet (`medley-logarangsbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 5 indoor pools, 27–33 °C, plus 2 outdoor pools in summer; indoor pool open all year | whole facility | public, entry fee; under-12s only with a paying, swimming adult; to bathe alone you must be 12+ and able to swim (Västerås municipality) | https://www.medley.se/logarangsbadet/bad/familjebad/ | 2026-12-11 |
| 50x25 m pool, 27 °C, depth 1.2–2 m on the 25 m side and 2 m on the 50 m side; lanes set at 25 m Sep–May and 50 m in summer; some lanes sometimes rented to associations/courses | motionsbassäng / tävlingsbassäng (50 m) | public motionssim | https://www.medley.se/logarangsbadet/bad/familjebad/ | 2026-12-11 |
| Multibassäng 11.5x12.5 m, depth 0–1.8 m, height-adjustable floor, 30 °C | multibassäng | public / courses | https://www.medley.se/logarangsbadet/bad/familjebad/ | 2026-12-11 |
| Hoppbassäng 12.5x12.5 m, depth 3.8 m, height-adjustable floor, 30 °C | hoppbassäng | public (per timetable) | https://www.medley.se/logarangsbadet/bad/familjebad/ | 2026-12-11 |
| Undervisningsbassäng 9x17 m, depth 0–1.8 m, height-adjustable floor, 33 °C | undervisningsbassäng | public / swim school | https://www.medley.se/logarangsbadet/bad/familjebad/ | 2026-12-11 |
| Children's play landscape (leklandskap) 0–0.4 m with rain-drop tree, 32 °C | barnplask / leklandskap | public, smallest children | https://www.medley.se/logarangsbadet/bad/familjebad/ | 2026-12-11 |
| Varmpool (warm pool) with jet streams, in the competition-pool hall | varmpool | public bathers | https://www.medley.se/logarangsbadet/bad/ | 2026-12-11 |
| Outdoor pool: large pool 40x25 m, smaller pool and splash area, 2 water slides, 26 °C; changing cubicles and showers outdoors; café | utomhusbad | public (summer season) | https://www.medley.se/logarangsbadet/utomhusbad/ | 2026-12-11 |
| 3 indoor water slides; hopptorn (height stated literally as 'x meter' on the Medley page — unknown) and 2 trampoliner | vattenrutschkanor / hopptorn / trampolin | public | https://www.medley.se/logarangsbadet/bad/ | 2026-12-11 |
| 3 saunas, including a unisex sauna in the competition-pool hall | bastu | public bathers | https://www.medley.se/logarangsbadet/bad/ | 2026-12-11 |
| Gym (800 m² per Medley press release) with group-training activity hall; café/restaurant and shop | gym / café / shop | members / public | https://www.medley.se/logarangsbadet/ | 2026-12-11 |
| Swim school and baby swimming school (babysim 3–12 months); swim school for children 1–10 years, youths from 10, adults incl. crawl/open water from 16 | simskola / babysimskola | booked course participants | https://www.medley.se/logarangsbadet/simskola-simkurser/ | 2026-12-11 |
| Accessibility: lift platforms (lyftplan) to ALL pools, usable with a special wheelchair (ask staff for assistance); kombi changing department; warm pool and unisex sauna in the competition-pool hall; RWC and WC in all pool halls; hearing loop on the top two grandstand rows; tactile paths to automatically opening entrance doors; 4 disabled parking places by the entrance | whole facility / accessibility | public; lift platforms via staff | https://www.medley.se/logarangsbadet/tillganglighetsinformation/ | 2026-12-11 |

Unresolved gaps:

- 50 m pool lane count: Medley pages silent — unknown.
- Varmpool temperature: not stated — unknown.
- Hopptorn height: Medley /bad/ page literally says 'x meter' (unfilled placeholder) — unknown.
- Steam, spa, relax area: no mention on official pages — unknown.
- Whether the outdoor pools have lift access: accessibility page covers indoor pools ('samtliga bassänger' in the indoor context); outdoor lift access unknown.

Conflicts between official sources (both recorded, neither silently resolved):

- Water slides: /bad/ page says 3 water slides (indoor) while /utomhusbad/ says 2 water slides (outdoor) — different areas, noted to avoid adding them together.

Image/logo reuse: reusable — no explicit restriction found

Group image-reuse note: Per Joakim 2026-12-11: if a source does NOT explicitly state images/logos can't be reused, note them as reusable with the source URL. No explicit prohibition on image/logo reuse was found on any medley.se facility page or in Medley's köpvillkor (checked 2026-12-11). Note: medley.photos is an unrelated photo-album company, not Medley AB, and was disregarded. Image reuse status per facility is therefore 'reusable — no explicit restriction found'.

### Medley — Group D — Östergötland / Mölndal + municipal-registered

#### Centralbadet, Norrköping (`medley-centralbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 indoor pools: 25 m lap pool, multibassäng, äventyrsbad (Oasen), barnpool / Croco Island leklandskap. | Indoor pools (all) | Public (paying visitors; under-12s only with a changed, swimming, paying adult) | https://www.medley.se/centralbadet/bad/ | 2026-12-11 |
| 4 outdoor pools: 50x25 m lap pool, hoppbassäng, 25 m pool, lekland for the smallest children; plus beach volleyball court and playground on the green area. | Outdoor pools (all) | Public, summer season | https://www.medley.se/centralbadet/bad/ | 2026-12-11 |
| 2 bubbelpooler indoors (one in the relax, one by the äventyrsbad). | Bubbelpool | Public; relax bubbelpool is 18+ (see relax fact) | https://www.medley.se/centralbadet/bad/ | 2026-12-11 |
| 3 waterslides in total: 2 in the indoor äventyrsbad, 1 on the outdoor 25 m pool. | Vattenrutschkanor | Public | https://www.medley.se/centralbadet/bad/ and https://www.medley.se/centralbadet/tillganglighetsinformation/ | 2026-12-11 |
| Indoor: hopptorn 3 and 5 m plus 1 m trampoline. Outdoor: hopptorn at the diving pool. | Hopptorn & svikter | Public | https://www.medley.se/centralbadet/bad/ | 2026-12-11 |
| Relax with bastu, ångbastu (steam sauna), varmrum (warm room), kallpool (cold pool), bubbelpool and rest areas. SpaMys and Bastu Exclusive (2-3 h, 4 sittings) programmes; whole relax can be hired privately. | Relax / spa | 18+ only. Mondays ladies only, Thursdays men only, other days mixed. Members on autogiro/annual card can add relax entry per visit; training entry (18+) includes gym, group training, bath and relax. | https://www.medley.se/centralbadet/relax/ | 2026-12-11 |
| Ångbastu confirmed in the relax (catalogue has no steam key). | Steam sauna | 18+ (relax rules) | https://www.medley.se/centralbadet/relax/ and https://www.medley.se/centralbadet/tillganglighetsinformation/ | 2026-12-11 |
| Ramp adapted for prams and wheelchair users at the entrance, pool hall and outdoor pool. 2 disabled parking bays directly by the entrance. No pool lift is stated anywhere on the page — lift into a basin is unverified, not absent. | Accessibility — pools & building | Public | https://www.medley.se/centralbadet/tillganglighetsinformation/ | 2026-12-11 |
| Changing rooms reached via a corridor from the entry barriers; men's/women's changing rooms have shower area, two saunas, hk-dusch (accessible shower) and skötrum/toaletter. Gym and spinning room upstairs, reached by lift or stairs from reception. | Accessibility — changing rooms | Public | https://www.medley.se/centralbadet/tillganglighetsinformation/ | 2026-12-11 |
| Café by the entrance hall / pool hall (food, fika, ice cream, drinks) with WC and RWC and a conference room; mini shop by reception sells swimwear, goggles etc. | Café & shop | Public | https://www.medley.se/centralbadet/tillganglighetsinformation/ | 2026-12-11 |
| Klubb JOY is an exclusive club for visitors 60+. | Klubb JOY | Visitors 60+ | https://www.medley.se/centralbadet/bad/ | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swimming, paying adult, regardless of swimming ability. Solo swimming from age 12 if able to swim 200 m. Max 2 children 0-11 per paying swimming adult. Adults must sign the safety rules when visiting with children under 12 (rule since 4 Dec 2023). | Safety rules (whole facility) | All visitors | https://www.medley.se/centralbadet/infor-besoket/ and https://www.medley.se/centralbadet/bad/ | 2026-12-11 |

Unresolved gaps:

- Outdoor pool water temperatures: not published on the pages checked.
- Outdoor 50 m and 25 m pool lane counts: not published on the pages checked.
- Pool lift into any basin: not stated on the accessibility page (only ramps) — unknown, not absent.
- Baby swimming as a named programme at Centralbadet: not stated on the pages checked (simskola exists).
- Diving board (svikt) outdoors: not stated; indoor trampoline confirmed.
- Medley main page lists an unlabeled '28-30' item among the pool rules — plausibly a water temperature, but no unit/label in the official text, so NOT recorded as a temperature.

Conflicts between official sources (both recorded, neither silently resolved):

- Naming note: the catalogue lists an 'Undervisningsbassäng' indoors; the Medley /bad/ page calls the second pool a 'multibassäng' and the children's pool 'barnpool' (Croco Island). Likely the same pools under different labels — flagged, not treated as a conflict. — https://www.medley.se/centralbadet/bad/

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Ljungsbro Fritidscenter, Linköping (`medley-ljungsbro-fritidscenter`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 3 pools: undervisningsbassäng, 25 m lap pool (7 lanes, per catalogue from bassangschema), hoppbassäng. The catalogue lists only 2 pools — the hoppbassäng is missing from the catalogue entry. | Pools (all) | Public | https://www.medley.se/ljungsbro-fritidscenter/bad/ | 2026-12-11 |
| Diving pool with hopptorn up to 3 m. | Hoppbassäng / hopptorn | Public | https://www.medley.se/ljungsbro-fritidscenter/bad/ | 2026-12-11 |
| Relaxavdelning with bubbelpool and shared sauna; no advance booking required. | Relax | Public | https://www.medley.se/ljungsbro-fritidscenter/bad/ | 2026-12-11 |
| Handikappstege (accessible ladder) to the 25 m pool. No pool lift is stated — lift is unverified, not absent. | Accessibility — pools | Public | https://www.medley.se/ljungsbro-fritidscenter/tillganglighetsinformation/ | 2026-12-11 |
| Two changing rooms (men's, women's); each has shower area, sauna and RWC. Relax has a shared sauna and a toilet with changing table. No special/flex changing room is mentioned. | Accessibility — changing rooms | Public | https://www.medley.se/ljungsbro-fritidscenter/tillganglighetsinformation/ | 2026-12-11 |
| Ishall (3-wall ice rink hall), vandrarhem (hostel) on site, gym, gruppträning, café (can order from the pool hall), simskola including steps for children needing extra support. | Other facilities | Public | https://www.medley.se/ljungsbro-fritidscenter/bad/ and https://www.medley.se/ljungsbro-fritidscenter/ | 2026-12-11 |

Unresolved gaps:

- Pool water temperatures (25 m, undervisningsbassäng, hoppbassäng): not published on the pages checked.
- Undervisningsbassäng length/depth: not published on the pages checked.
- Pool lift or ramp into a basin: only a handikappstege is stated — lift/ramp unknown.
- Steam / spa / baby swimming: not stated on the official pages checked.
- Diving board (svikt): not stated in official text (aggregators mention 2 svikter — lead only, not a fact).

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Skärblackabadet, Norrköping (`medley-skarblackabadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 2 pools: 25 m lap pool (6 lanes, per catalogue from bassangschema) and barnplask (children's splash pool). | Pools (all) | Public | https://www.medley.se/skarblackabadet/ and https://www.medley.se/skarblackabadet/bad/ | 2026-12-11 |
| Hopptorn (3 m tower) and trampoline listed among the facility's features. | Hopptorn & trampolin | Public | https://www.medley.se/skarblackabadet/ | 2026-12-11 |
| Sauna, café, simskola and vattenträning offered; badkalas (pool parties) bookable. | Bastu, café, simskola | Public | https://www.medley.se/skarblackabadet/ and https://www.medley.se/skarblackabadet/bad/ | 2026-12-11 |
| Accessibility information is published as a VIDEO on the /infor-besoket/ page (cdn.medley.se mp4). No text version was found, so per-basin lift/ramp and changing-room detail could not be verified in text form. | Accessibility | Public | https://www.medley.se/skarblackabadet/infor-besoket/ | 2026-12-11 |
| Free parking up to 4 h. Mobile/screen ban in pool hall, showers and changing rooms. Children under 8 may accompany a parent into the changing room regardless of gender. Payment by card, Swish or gift card. Same under-12 accompaniment and 200 m solo-swim safety rules as other Medley pools. | Visit rules | All visitors | https://www.medley.se/skarblackabadet/infor-besoket/ | 2026-12-11 |

Unresolved gaps:

- Pool water temperatures: not published in official text. The main page lists an unlabeled '28' item among pool rules — plausibly 28°C, but no unit/label, so NOT recorded as a temperature (aggregator places2swim says 28°C — lead only).
- Per-basin lift/ramp and accessible changing-room detail: only published as video; unverified in text.
- Hot tub / relax area / steam / spa / baby swimming: not stated on the official pages checked.
- Waterslide: mentioned by norrkoping.com (visitor site) but not on Medley pages — unverified from official Medley sources.
- Diving board heights: hopptorn 3 m confirmed via the pool schedule page text; trampoline height not stated.

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Åbybadet, Norrköping (`medley-abybadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Single pool: rehabbassäng, 32°C warm water. Warm water described as weight-relieving, pain-relieving and muscle-relaxing, suited to people with limited mobility who cool down easily. | Rehabbassäng | Public; whole facility can also be hired privately (see below) | https://www.medley.se/abybadet/hyr/ | 2026-12-11 |
| Pool count is 1 pool (rehabbassäng) plus 1 bubbelpool. The catalogue has poolCount missing and lists only the rehab pool — confirmed complete. | Pools (all) | Public | https://www.medley.se/abybadet/hyr/ and https://www.medley.se/abybadet/ | 2026-12-11 |
| Bubbelpool and sauna available when hiring the facility; catalogue hotTub/sauna flags confirmed. | Bubbelpool & bastu | Public / private hire | https://www.medley.se/abybadet/hyr/ | 2026-12-11 |
| Bassänglyft (pool lift), beds and shower chairs available. No further changing-room detail stated on the pages checked. | Accessibility — pool & changing | Public, including visitors with limited mobility | https://www.medley.se/abybadet/hyr/ | 2026-12-11 |
| Whole facility can be booked for single occasions or a standing term-time slot: pool, bubbelpool and sauna, max 12 people; a lifeguard is on site but the hirer is responsible for all bathers; booked time includes shower and changing before/after. | Private hire | Private hire groups (max 12) | https://www.medley.se/abybadet/hyr/ | 2026-12-11 |
| Åbybadet has no membership of its own; it is included in Centralbadet's membership. | Membership | Centralbadet members | https://www.medley.se/abybadet/bli-medlem/ | 2026-12-11 |
| Simskola and vattenträning offered (norrkoping.se: simskola, dam-, herr-, ungdoms- och familjebad). | Simskola & vattenträning | Public | https://norrkoping.se/se-och-gora/fritid-och-aktiviteter/simhallar-och-utomhusbassanger and https://www.medley.se/abybadet/ | 2026-12-11 |

Unresolved gaps:

- Accessible changing-room detail (which room, what it has): not stated in text on the pages checked; the /infor-besoket/ page links to accessibility information whose format/content was not verified in text.
- Café / gym: not stated on the official pages checked.
- Baby swimming as a named programme: not stated (simskola exists).
- Diving / steam / spa: not stated on the official pages checked.
- The Medley /bad/ page for Åbybadet contains no Åbybadet-specific content — it redirects visitors to Centralbadet's bad page.

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Råsslabadet i Kolmården, Norrköping (`medley-rasslabadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 1 pool: described as a 16 m pool in the catalogue and as a 'Multibassäng' in Medley's own feature list — same single pool under two labels. Pool count is therefore 1 (catalogue poolCount was missing). | Pools (all) | Public | https://www.medley.se/rasslabadet/ | 2026-12-11 |
| Sauna and café available; simskola and allmänbad offered; open to the public. | Bastu & café | Public | https://www.medley.se/rasslabadet/ and https://norrkoping.se/se-och-gora/fritid-och-aktiviteter/simhallar-och-utomhusbassanger | 2026-12-11 |
| Whole facility can be booked for single occasions or a standing term-time slot: pool and sauna, max 12 people; a lifeguard is on site but the hirer is responsible for all bathers; booked time includes shower and changing before/after. | Private hire | Private hire groups (max 12) | https://www.medley.se/rasslabadet/hyr/ | 2026-12-11 |
| Råsslabadet has no membership of its own; it is included in Centralbadet's membership. | Membership | Centralbadet members | https://www.medley.se/rasslabadet/bli-medlem/ | 2026-12-11 |

Unresolved gaps:

- Pool water temperature: not published in official text. The main page lists an unlabeled '28' item among pool rules — plausibly 28°C, but no unit/label, so NOT recorded as a temperature.
- Pool depth / lanes: not published on the pages checked.
- Per-basin lift/ramp and accessible changing-room detail: not verified in text on the pages checked (catalogue carries only a bare accessible flag).
- Hot tub / gym / relax / steam / spa / baby swimming / diving: not stated on the official pages checked.
- The Medley /bad/ page for Råsslabadet contains no Råsslabadet-specific content — it redirects visitors to Centralbadet's bad page.

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Tinnerbäcksbadet, Linköping (`medley-tinnerbacksbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 7 pools in total: 50 m lap pool (10 lanes, 2.30 m deep, 27.5°C), 25 m lap pool (6 lanes, adjustable floor, 28-28.5°C), undervisningsbassäng (adjustable floor, 30-32°C), varmbassäng (adjustable floor, 36°C), hoppbassäng (tower 1/3/5 m, 2 svikter 1 & 3 m, 4.00 m deep, 28-28.5°C), upplevelsebad (wave pool, current channel, splash, bubbelpool, small-children area; 30°C adult/older-children part, 32°C small-children part), outdoor 50 m pool (Tinnis). | Pools (all) | Public (varmbassäng has priority times — see separate fact) | https://www.medley.se/tinnerbacksbadet/bad/ and https://www.medley.se/tinnerbacksbadet/bad/familjebad/ | 2026-12-11 |
| 3 waterslides: White river, Fast river, and a ring slide. | Vattenrutschkanor | Public | https://www.medley.se/tinnerbacksbadet/bad/ | 2026-12-11 |
| Diving tower 1, 3 and 5 m; 2 springboards (svikter) 1 and 3 m; diving pool 4.00 m deep, 28-28.5°C. | Hopptorn & svikter | Public | https://www.medley.se/tinnerbacksbadet/bad/ and https://www.medley.se/tinnerbacksbadet/bad/familjebad/ | 2026-12-11 |
| 'Spa och relax' with bubbelpool, rest chairs, sauna and bookable aufguss sittings; extra entry fee applies. The relax has a large dry sauna, light sauna, steam sauna (ångbastu), bubbelpool, relaxation pool (avslappningspool), rest areas, food service and an outdoor sun terrace. | Spa & relax | 18+ (age limit; family day on Sundays excepted — children from 3 yrs, nappy-free, welcome 10:00-15:00). One relax visit lasts 3 hours. | https://www.medley.se/tinnerbacksbadet/bad/, https://www.medley.se/tinnerbacksbadet/relax/ and https://www.medley.se/tinnerbacksbadet/relax/boka-relax/ | 2026-12-11 |
| Ångbastu confirmed in both the upplevelsebad and the relax; 3 saunas in total at the facility. | Steam sauna | Public (relax ångbastu 18+) | https://www.medley.se/tinnerbacksbadet/bad/familjebad/ | 2026-12-11 |
| Pool lift available in: 50 m pool, 25 m pool, undervisningsbassäng, varmbassäng. | Accessibility — pools | Public, including visitors with mobility impairments | https://www.medley.se/tinnerbacksbadet/tillganglighetsinformation-tinnerbacksbadet/ | 2026-12-11 |
| Special changing rooms with shower and toilet, usable e.g. by people with a companion of the opposite sex; one is equipped with a bench (brits) and ceiling lift (taklift). Lockers and badrullstolar (pool wheelchairs) to borrow. RWC on all floors. Lifts from entrance (plan 10) to gym (plan 11) and relax (plan 12), plus lifts to the waterslide and the spectator stand. Tactile guide paths to reception and changing rooms. | Accessibility — changing rooms | Public | https://www.medley.se/tinnerbacksbadet/tillganglighetsinformation-tinnerbacksbadet/ | 2026-12-11 |
| Varmbassäng has adjustable floor, stairs into the pool and a transfer platform where a shower wheelchair can be lowered; accessible sauna and accessible changing rooms (with ceiling lift) adjacent. Weekdays, Social- och omsorgsförvaltningen (municipal care services) has priority times for health-promoting activities for its target groups; outside those times the pool is bookable and also open as part of an ordinary pool visit. Guests may be asked to leave the pool temporarily when a person is moved in/out on a stretcher or bed. | Varmbassäng — access restriction | Care-needs groups at priority times; bookable / ordinary visitors at other times | https://www.medley.se/tinnerbacksbadet/varmbassang/ and https://www.medley.se/tinnerbacksbadet/bad/ | 2026-12-11 |
| Photo/screen ban from 30 Nov 2026 in changing rooms, showers, all pool areas and the relax (exceptions: purchases at the café, medical reasons). | Visit rules | All visitors | https://www.medley.se/tinnerbacksbadet/infor-besoket/ | 2026-12-11 |
| Café, gym, group training and shop on site. Outdoor pool (Tinnis) 50 m, described as 'perfekt tempererad' with no number stated. | Café, gym, shop | Public | https://www.medley.se/tinnerbacksbadet/bad/familjebad/ and https://www.medley.se/tinnerbacksbadet/ | 2026-12-11 |

Unresolved gaps:

- Outdoor 50 m pool and outdoor barnbad: water temperature and lane count not published on the pages checked.
- Baby swimming as a named programme at Tinnerbäcksbadet: not stated on the pages checked (simskola exists).
- Pool-count conflict: live page says 7 pools, search-index snippet for the same URL says 10 — needs a re-check against the live page later; live page treated as primary for now.

Conflicts between official sources (both recorded, neither silently resolved):

- CONFLICT: the live /bad/familjebad/ page states 'Fakta: 7 bassänger', but the search-index snippet for the same URL says 'Här finns hela 10 bassänger'. The live page (crawled 2026-12-10) is treated as primary; the '10' figure may be a stale index entry. The catalogue lists 4 indoor + 2 outdoor pools and has no hoppbassäng pool entry (only a divingTower flag) — the hoppbassäng is the missing 7th pool. — https://www.medley.se/tinnerbacksbadet/bad/familjebad/

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### GoCo Active, Mölndal (`medley-goco`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 25x8 m, 1.30-2.00 m deep; lanes always available for lap swimming, fast lanes and play in the large pool. | 25 m pool | Public / members (pool only during staffed times — see below) | https://www.medley.se/goco/simning/ | 2026-12-11 |
| 10x6 m, 0-2.00 m deep — multi-purpose / warm recovery pool. | 10 m pool (multibassäng) | Public / members (pool only during staffed times) | https://www.medley.se/goco/simning/ and https://goco.se/sv/service/traeningscenter/ | 2026-12-11 |
| The pool hall is only open during staffed times; unstaffed times apply to gym/training only. | Pools — access restriction | Public / members | https://www.medley.se/goco/oppettider/ | 2026-12-11 |
| 3,000 m² training facility; gym on 2 floors, group training, PT, simskola from age 5 and adult swim courses, sauna, konditionspark (outdoor conditioning park), shop. Medley memberships cover training, bath and swimming. | Gym, classes, simskola | Public / members | https://www.medley.se/goco/, https://www.medley.se/goco/simskola-barn/ and https://goco.se/sv/service/traeningscenter/ | 2026-12-11 |

Unresolved gaps:

- Pool water temperatures (25 m and 10 m pools): not published on the pages checked.
- Per-basin lift/ramp and accessible changing-room detail: 'Tillgänglighet' is listed as a facility feature but no dedicated accessibility page/text was found — unknown.
- Hot tub / relax area / café / steam / spa / baby swimming: not stated on the official pages checked. (goco.se mentions a 'Warm Recovery' pool — not confirmed to be a bubbelpool.)
- 10 m pool floor type: depth range 0-2.00 m is stated; press coverage calls it a rehab pool with adjustable floor, but that is not an official source — unverified.
- Lane count for the 25 m pool is 3 in the catalogue (from bassangschema) — not re-verified here; pool width 8 m is consistent with it.

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Bålsta simhall, Håbo (`medley-balsta-simhall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Pool count 4 plus a bubbelpool: 25 m lap pool, multibassäng, småbarnsbassäng, rehabbassäng. (Catalogue poolCount was missing; catalogue lists the same 4 pools.) | Pools (all) | Public | https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html | 2026-12-11 |
| 8 lanes, 1.20-2.00 m deep, lift platform (hissplan) for accessibility, spectator terracing. | 25-metersbassängen | Public | https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html | 2026-12-11 |
| Divisible pool; depth adjustable 0-2 m (standard depth 85 cm); lift platform; toilet room by the pool. | Multibassängen | Public | https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html | 2026-12-11 |
| Children's pool for ages 0-7, with activities in the pool. | Småbarnsbassängen | Children 0-7 with accompanying adult | https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html | 2026-12-11 |
| Warm-water pool, 34°C, depth adjustable 0-2 m; bubbelpool; whole department accessibility-adapted (changing rooms and pool). Renovated and reopened 21 June 2026 with new disability lifts, ceiling lifts and combi changing rooms (news 2026-05-26). CURRENT CAVEAT: the rehab pool's mid-floor is technically faulty and cannot currently be adjusted — depth fixed at 138 cm until serviced. | Rehabbassängen / rehabavdelningen | Public; booked rehab groups use it at set times | https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html, https://www.habo.se/uppleva-och-gora/balsta-simhall/nyhetsarkiv-balsta-simhall/2026-05-26-rehabavdelningen-invigs-21-juni-----fram-tills-dess-ar-aven-relax-avdelningen-stangd-for-renovering.html and https://www.habo.se/uppleva-och-gora/balsta-simhall/oppettider-och-priser/oppettider.html | 2026-12-11 |
| Relax room with accessibility-adapted sauna for all, shower room with shower and cold shower (bucket from ceiling), relaxation chairs, toilet room by the pool. | Relaxrummet | Public | https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html | 2026-12-11 |
| Wheelchair changing room (rullstolsbytarrum: swap a dirty outdoor wheelchair for a clean indoor one). Kombiomklädningsrum for people with functional variation and companions, and for anyone wanting a gender-neutral changing room: single rooms with toilet, two single shower booths and two larger single shower booths with toilet, lockable doors, lockers; shower chair to borrow. Lifts between floors and into the pools; wheelchair-accessible sauna. | Accessibility — changing rooms | People with functional variation and companions; anyone wanting a gender-neutral changing room. (Families are referred to ordinary changing rooms — no family changing rooms exist.) | https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/tillganglighet.html | 2026-12-11 |
| Café with simple hot/cold food, fika, ice cream; shop with swimwear and equipment; art wall; 'Badbibblan' mini-library. | Café | Public | https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html | 2026-12-11 |
| Simhall is operated by Håbo municipality; Medley runs the gym and sells combined memberships for bath, swimming and training. Gym has its own entrance for members when the simhall is closed — showers and changing rooms are then unavailable and the door between simhall and gym is locked/alarmed. | Gym & operator | Medley members (gym); public (pools) | https://www.medley.se/balsta-simhall/bad/ and https://www.habo.se/uppleva-och-gora/balsta-simhall/trana/gym.html | 2026-12-11 |

Unresolved gaps:

- Water temperatures for the 25 m pool, multibassäng and småbarnsbassäng: not published on the pages checked (only rehab 34°C). During the 2025-26 renovation the multibassäng was temporarily heated to 34°C — historical, not current.
- Steam / spa / baby swimming / diving: not stated on the official pages checked.
- Multibassäng length: not stated (it is a teaching/multi pool, not a lap pool).

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Älvsbyns sportcenter, Älvsbyn (`alvsbyns-sportcenter`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Pool count 3 plus a bubbelpool: large stainless-steel simbassäng (25 m per catalogue), Barnlandet water playland, varmvattenbassäng with adjustable floor. (Catalogue poolCount was missing; catalogue lists the same 3 pools.) | Pools (all) | Public | https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/ | 2026-12-11 |
| Water playland for children 0-6 years with accompanying adult. | Barnlandet | Children 0-6 with accompanying adult | https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/simhallsregler/ | 2026-12-11 |
| Warm-water pool with adjustable floor; open to the public at all open times except reserved rehab times (Mondays and Thursdays) and association times. Rehab training needs no doctor's referral (exception: children need a programme from a physiotherapist or doctor). | Varmvattenbassängen | Public except at reserved rehab/association times | https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/simhallsregler/ | 2026-12-11 |
| Bubbelpool, max 8 people at a time. CURRENT CAVEAT: the bubbelpool is out of order ('Bubbelpoolen är fortfarande ur funktion', oppettider page). | Bubbelpool | Public (currently out of order) | https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/simhallsregler/ and https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/oppettider-simhall/ | 2026-12-11 |
| Ångbastu (steam sauna) confirmed, cleaned and disinfected daily; showers and sauna close 15 minutes after the pools. | Steam sauna | Public | https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/ | 2026-12-11 |
| Disability-adapted changing room (funktionshinderanpassat omklädningsrum) adjacent to the varmvattenbassäng (shown in the municipality's photo gallery). No pool lift/ramp is stated on the pages checked. | Accessibility — changing rooms | Public | https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/bilder-fran-simhallen/ | 2026-12-11 |
| Babysim run by Simsällskapet (swim club) in the varmvattenbassäng on Mondays and Wednesdays. | Baby swimming | Babies with parent, via the club | https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/foreningstider-simhall/ | 2026-12-11 |
| Diving club 'Dykarna' uses the pools on Wednesdays and Sundays. No diving tower or board is stated on the official pages checked. | Diving (club) | Club members | https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/foreningstider-simhall/ | 2026-12-11 |
| Medley runs the gym and group training on behalf of Älvsbyns kommun. Café with simple snacks; two full-size sports halls (Pärlanhallen, Aurorahallen) with climbing wall and children's ninja course; bookable conference room (Teorisalen). | Gym, café, sports halls | Public | https://www.medley.se/alvsbyns-sportcenter/ and https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/ | 2026-12-11 |
| The large pool's opening was delayed by technical problems and it 'remains closed until further notice awaiting delivery of necessary spare parts' (municipality news item, date not established from the snippet — other facilities incl. Barnlandet, varmvattenbassäng and sauna stated open). Date of the notice could not be established; treat as a caveat to re-check, not as current fact. | Current status caveat | Public | https://www.alvsbyn.se/nyheter/forsenad-oppning-av-stora-bassangen-i-alvsbyns-sportcenter/ | 2026-12-11 |

Unresolved gaps:

- Water temperatures for all pools: not published on the pages checked.
- Lane count for the 25 m pool: not stated (pool schedules mention 1 or 3 lanes in use at given times — that is allocation, not a lane count).
- Pool lift / ramp into a basin: not stated on the official pages checked.
- Dry sauna vs steam only: only ångbastu is named; whether a dry sauna also exists is unknown.
- Spa / relax area: not stated on the official pages checked.
- Diving tower/board and waterslide: mentioned by aggregators only (e.g. noje.se) — not a source of fact; unverified.
- Date of the big-pool delayed-opening notice: not established — needs a re-check of the news item.

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Örjanshallen, Skellefteå (Skelleftehamn) (`orjanshallen`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Pool count 3: 25x10 m pool (half of it height-adjustable floor), barnbassäng (children's pool), bubbelpool (whirlpool). The catalogue has poolCount missing and lists the same 3 pools (as 'Badbassäng med höj- och sänkbart golv', 'Barnbassäng', 'Bubbelpool'). Newly renovated pool hall completed autumn 2020, with renovated changing rooms. | Pools (all) | Public | https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/orjanshallen and https://skelleftea.se/skelleftea-vaxer/skelleftea-vaxer/arkiv/genomforda-projekt/2022-07-01-orjanshallen | 2026-12-11 |
| CURRENT CAVEAT: 'Lilla bassängen är stängd tillsvidare' (the small pool is closed until further notice) — notice on the main page. | Pools — current status | Public | https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/orjanshallen | 2026-12-11 |
| All pools open to everyone during allmänt bad. During vattenträning class times the whole large pool is reserved for the class (45 min). At motionssim times only lap swimming in the large pool — no play or toys. | Pools — access rules | Public; class participants at class times | https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/orjanshallen | 2026-12-11 |
| Gym and sauna via Medley; Medley app needed to enter the gym outside staffed times; combined Medley memberships for bath, swimming and training. The pool hall itself is operated by the municipality. | Gym & bastu | Public / Medley members | https://www.medley.se/orjanshallen/ and https://www.medley.se/orjanshallen/bad-simning-orjanshallen/ | 2026-12-11 |
| Café/kafeteria on site. | Café | Public | https://skelleftea.se/skelleftea-vaxer/skelleftea-vaxer/arkiv/genomforda-projekt/2022-07-01-orjanshallen | 2026-12-11 |
| Municipal accessibility inventory: staff/information desk visible from the entrance and able to advise on physical accessibility; easy-read information available; door openers on the entrance door; doorways min. 0.9 m; drop-off point for transport services within 10 m of the entrance; no disabled parking more than 25 m from the entrance. (Inventory page fetch returned no text content; facts are from the indexed inventory text.) | Accessibility — building (municipal inventory) | Public | https://skelleftea.se/invanare/startsida/kommun-och-politik/manskliga-rattigheter/tillganglighet-och-delaktighet/tillganglighet-i-kommunens-lokaler/skapade-inventeringar/orjanshallen | 2026-12-11 |
| Children may swim alone from age 10 if they can swim at least 25 m. | Age rule | Children 10+ | https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/badhusens-oppettider | 2026-12-11 |

Unresolved gaps:

- Water temperatures for all pools: not published on the pages checked.
- Lane count for the 25 m pool: not stated.
- Pool lift / ramp into a basin: not stated in the inventory text or pool pages — unknown.
- Accessible changing-room detail (which room, what it has): not stated on the pages checked.
- Baby swimming / diving / steam / spa / relax: not stated on the official pages checked.
- Medley page medley.se/orjanshallen exists and confirms gym + combined memberships; no Medley pool-detail page content was verified beyond that.

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

#### Vattenpalatset Kaskad, Tingsryd (`vattenpalatset-kaskad`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| CLOSED for renovation since 30 June 2026. Medley's agreement expired and Medley moved out of the facility. Renovation estimated 12-18 months; planned reopening early 2028. The municipality (via Tingsryd Utveckling och Fastighets AB) is investing in the building to secure continued operation. | Whole facility — CLOSED | Nobody — closed | https://www.medley.se/vattenpalatset-kaskad and https://tingsryd.se/nyheter/hur-vill-du-bada-och-trana-i-framtiden-besvara-var-enkat-om-vattenpalatset-kaskad/ | 2026-12-11 |
| The municipality is surveying residents about what the bath and training offering should look like after reopening; the future operator and offering are not decided in any published source checked. | Whole facility — future offering undecided | Nobody — closed; survey open to residents | https://tingsryd.se/nyheter/hur-vill-du-bada-och-trana-i-framtiden-besvara-var-enkat-om-vattenpalatset-kaskad/ | 2026-12-11 |
| Pre-closure catalogue entry (imported 2026-12-03, before the closure): 25 m lap pool (3 lanes), äventyrsbad, varmvattenbassäng; hotTub, gym and classes flagged available. These describe the facility as it was, NOT the post-renovation facility. | Pools (all) — PRE-CLOSURE, historical | Nobody — closed; historical record only | Checked-in catalogue public/data/catalog.v1.json (generated 2026-12-03); closure per https://www.medley.se/vattenpalatset-kaskad | 2026-12-11 |

Unresolved gaps:

- All post-renovation facts (pools, temperatures, lanes, accessibility, amenities, operator): unknown — nothing is published yet; the municipality survey closed 30 Nov 2026 and no outcome is published.
- Pre-closure pool water temperatures: not published in any source checked.
- Pre-closure accessibility detail (lift/ramp/changing rooms): not published in any source checked.
- Whether Medley will return as operator after reopening: not stated in any published source checked.

Image/logo reuse: reusable — no explicit prohibition found on the pages checked

### Actic — Group E — Actic, first half

#### actic-uppsala-centralbadet (`actic-uppsala-centralbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 2 pools: one 25 m lap pool for motion swimming and one warm pool (varmbassäng), about 80 cm deep | 25-metersbassängen + Varmbassängen | Actic members (pool included in gym membership) and single-entry guests; 16+ only, must be able to swim 200 m | https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/ | 2026-12-11 |
| Sauna for women and men, plus a steam sauna (ångbastu) | sauna / steam sauna | Actic members and single-entry guests 16+ | https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/ | 2026-12-11 |
| Pool and swimming are included in the Actic gym membership; single-entry guests are also admitted (rules refer to a paid entrance fee) | all pools | members and paying guests 16+ | https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/ | 2026-12-11 |
| 16-year age limit and swim-ability requirement (able to swim 200 m) to use the pool | all pools | 16+ who can swim 200 m | https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/ | 2026-12-11 |
| Crawl courses, group training and a full gym on site; pool has a view over central Uppsala | gym / classes / crawl courses | Actic members | https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/ | 2026-12-11 |
| Pool is partly unmonitored: a pool attendant circulates rather than watching continuously | all pools | all pool users | https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/ | 2026-12-11 |
| Indoor facility; no outdoor pool is mentioned on the Actic pages | all pools | public (members/guests 16+) | https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/ | 2026-12-11 |

Unresolved gaps:

- Lanes in the 25 m pool: not stated on Actic pages
- Water temperature of either pool: not stated on Actic pages
- Accessibility: no lift/ramp into either basin and no accessible changing-room detail on Actic pages
- Hot tub: not mentioned on Actic pages (unknown, not absent)
- Spa / relax area: not mentioned on Actic pages
- Café: not mentioned on Actic pages
- Baby swimming: no Actic babysim course found for Uppsala Centralbadet
- Children's swim school: no Actic simskola course found for Uppsala Centralbadet (only adult crawl courses are listed)
- Diving board/tower: not mentioned on Actic pages
- Pool vs gym operator split / building owner: no official source found stating who owns the building or whether the pool operation is separate from the gym
- Outdoor pools: unknown

#### actic-halmstad-simhallsbadet (`actic-halmstad-simhallsbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 1 pool only: a single 25 m lap pool with 6 lanes | 25-metersbassängen | Actic members (pool included in training membership) and paying guests | https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/bad/ | 2026-12-11 |
| Water temperature about 27-28 °C; depth 150-170 cm (children in swim school do not touch the bottom; float aids used) | 25-metersbassängen | all pool users; simskola children from 5 years | https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/simskola/ | 2026-12-11 |
| Dry sauna (torrbastu) and steam sauna (ångbastu) | sauna / steam sauna | Actic members and paying guests | https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/bad/ | 2026-12-11 |
| Swim school from 5 years in 5 levels (30 min/week, 8 weeks), plus adult swim and crawl courses | simskola / adult swim courses | children 5+ (booked course) and adults (booked course) | https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/simskola/ | 2026-12-11 |
| Family swimming on Saturdays and Sundays only, and only for children enrolled in the facility's swim school (aged 5+), swimming with an adult who is always in the water with the child | 25-metersbassängen (familjesim) | simskola children 5+ with a paying/member adult in the water | https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/bad/ | 2026-12-11 |
| Children from 10 years can hold a junior membership and swim with a swim-capable adult; from 13 years they may swim alone until 19:00; single entry from 16 years. Non-swimmers must always swim with a swim-capable adult (200 m) | 25-metersbassängen | juniors 10+ with adult; 13+ alone until 19:00; 16+ single entry | https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/bad/ | 2026-12-11 |
| Water classes (Vattenklasser) offered | water classes | Actic members | https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/bad/ | 2026-12-11 |
| Pool is unmonitored: no lifeguard / no pool attendant in the swim hall | 25-metersbassängen | all pool users | https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/bad/ | 2026-12-11 |
| Closed for renovation from 16 November 2026; Actic press release states reopening 19 December 2026, with a major rebuild of about 4,000 sqm (new HYROX, Biocircuit, cycling and Body & Mind concepts) | whole facility | closed to all visitors during the renovation | https://view.news.eu.nasdaq.com/view?id=1472600 | 2026-12-11 |
| Actic operates the gym, group training, swimming and water training at Simhallsbadet (Region Halland FaR activity catalogue lists 'Actic och Simhallsbadet' for gym, group training, swimming, water training) | whole facility | public (members/guests per age rules above) | https://vardgivare.regionhalland.se/programomraden/levnadsvanor/fysisk-aktivitet-pa-recept-far/aktivitetskataloger/aktivitetskatalog-halmstad/ | 2026-12-11 |

Unresolved gaps:

- Accessibility: no lift/ramp into the pool and no accessible changing-room detail on Actic pages (a 2012 Halmstad accessibility guide mentioning a ramp is stale and was not used)
- Hot tub: not mentioned on Actic pages (unknown, not absent)
- Spa / relax area: not mentioned on Actic pages
- Café: not mentioned on Actic pages
- Baby swimming: no Actic babysim course found for Halmstad Simhallsbadet
- Diving board/tower: not mentioned on Actic pages
- Outdoor pools: unknown
- Building owner: no official source found stating who owns the Simhallsbadet building

Conflicts between official sources (both recorded, neither silently resolved):

- Reopening date after renovation closure — Catalogue closure to 2026-12-18 vs Actic press release: Simhallsbadet 'stänger för renovering den 16 november och öppnar åter den 19 december' — https://view.news.eu.nasdaq.com/view?id=1472600

#### actic-vaxjo-simhall (`actic-vaxjo-simhall`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools: 25 m motionsbassäng, äventyrsbad (adventure pool), barnpool (children's pool) and multibassäng (teaching/multi pool) | all pools | public — single entry and swim membership sold; children under 12 must swim with a swim-capable adult | https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/bad/ | 2026-12-11 |
| Adventure pool with water slides, bubble pools (bubbelpooler) and water activities for families | Äventyrsbad | public (single entry / swim membership) | https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/ | 2026-12-11 |
| Relax department (relaxavdelning) on site | relaxavdelning | public (single entry / swim membership) | https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/bad/ | 2026-12-11 |
| Sauna (bastu) on site | sauna | public (single entry / swim membership) | https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/bad/ | 2026-12-11 |
| Aqua classes (water classes) offered | Aqua-klasser | Actic members | https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/bad/ | 2026-12-11 |
| Swim school at Växjö Simhall: 5 levels for children, youth beginners (from 8 years), FHM groups for children and adults, and adult swim school | simskola | booked course participants (children, youth 8+, adults) | https://www.actic.se/kurs/simskola-niva-1-isbjornen-vaxjo-simhall-2027-01-13/ | 2026-12-11 |
| Actic's baby swim courses in Växjö are held at Solvändan, a separate Actic site — no babysim course with Växjö Simhall as the location was found; all Växjö babysim/minisim course pages list Solvändan as the location | babysimskola | babies with a bathing adult in the water, at Solvändan (not Växjö Simhall) | https://www.actic.se/kurs/babysimskola-niva-1-solvandan-vaxjo-simhall-2027-01-14-2/ | 2026-12-11 |
| Children under 12 and all non-swimmers over 12 must always swim with a swim-capable adult (200 m); children 0-6 must stay within an arm's length of a responsible adult | all pools | children under 12 with adult; non-swimmers with adult | https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/bad/ | 2026-12-11 |
| Gym and group training on site, including yoga | gym / group training | Actic members | https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/ | 2026-12-11 |
| Växjö kommun lists operation of Växjö simhall as performed by a private provider (1 private utförare, Kultur och fritid); Actic presents and runs the facility's gym, pool and adventure pool | whole facility | public | https://www.vaxjokonsthall.se/download/18.5e81b7081a00e73ce35a654/1787054419440/%C3%85rsredovisning%202025%20V%C3%A4xj%C3%B6%20kommun.pdf | 2026-12-11 |

Unresolved gaps:

- Water temperature of the 25 m pool, adventure pool and children's pool: not stated on current Actic pages (catalogue multibassäng 29 °C not re-verified from a live Actic page)
- Lanes in the 25 m pool: not stated on current Actic pages
- Pool depths: not stated on current Actic pages
- Accessibility: no lift/ramp into any basin and no accessible changing-room detail on Actic pages
- Steam sauna: not mentioned on current Actic pages (unknown, not absent)
- Spa: not mentioned on current Actic pages
- Café / servering: a 2020 municipal assessment mentions a servering, but no café is mentioned on current Actic pages — unknown
- Diving tower/board: unresolved conflict — see conflicts (2020 assessment vs current Actic pages)
- Outdoor pools: unknown
- Relax department contents (what it contains, any age limit or supplement): not stated on Actic pages

Conflicts between official sources (both recorded, neither silently resolved):

- Main pool length (37 m vs 25 m) and diving tower — Växjö kommun status assessment 2020-05-15 describes a 37 m basin incl. diving tower and movable bridge; current Actic pages describe a 25 m motionsbassäng and do not mention a diving tower — https://www.vaxjo.se/download/18.4fbd6883173d474407389ce9/1597819331403/Norconsult%20Statusbed%C3%B6mning%20V%C3%A4xj%C3%B6%20Simhall%202020-05-15.pdf, https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/bad/

#### arena-grosvad (`arena-grosvad`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 4 pools: 25 m lap pool, teaching pool (undervisningsbassäng) with adjustable floor, adventure pool (äventyrsbad) and mini adventure pool (miniäventyret) for the youngest | all pools | public — single entry, clip card and annual card sold; children under 12 with a swim-capable paying adult | https://www.actic.se/hitta-gym/finspang/grosvad/bad/ | 2026-12-11 |
| Adventure pool with two water slides, a water land with cascades, cannons and channels, a bubble pool and a mini adventure area for the smallest children | Äventyrsbad | public (single entry / membership) | https://www.actic.se/hitta-gym/finspang/grosvad/bad/ | 2026-12-11 |
| Relax department with sauna and bubble pool; relax supplement 55 kr on top of entry | relaxavdelning | public (single entry + 55 kr relax supplement) | https://www.actic.se/hitta-gym/finspang/grosvad/bad/ | 2026-12-11 |
| Café on site | café | public | https://www.actic.se/hitta-gym/finspang/grosvad/bad/ | 2026-12-11 |
| Teaching pool has an adjustable floor with a lift (hiss) | Undervisningsbassängen | simskola participants and pool users | https://www.actic.se/actic-grosvad-viktig-information/ | 2026-12-11 |
| Two of the changing rooms have a handicap lift and shower chairs | changing rooms | visitors who need them | https://www.actic.se/actic-grosvad-viktig-information/ | 2026-12-11 |
| Baby swim (babysimskola levels 1-2 and 1-2 years), mini swim school (2-5 years), children's swim school in 5 levels and adult swim school | babysimskola / simskola / vuxensimskola | booked course participants; babies with a bathing adult in the water | https://www.actic.se/kurs/babysimskola-niva-2-grosvad-2027-01-19/ | 2026-12-11 |
| Actic operates both the pool and the gym: Actic won the procurement of Arena Grosvad in May 2023 and took over operation from Medley in Q3 2023 | whole facility | public | https://storage.mfn.se/9d0bab50-17f4-4d0f-974d-f98665161dcb/actic-vinner-upphandling-av-arena-grosvad-i-finspang.pdf | 2026-12-11 |
| WHOLE FACILITY CLOSED: simhall, relax, gym, bowling hall and Aluceum sports hall closed from 4 December 2026 after moisture damage was found in the structure; investigation runs through December 2026 and Q1 2027 and the premises stay closed during that period | whole facility | closed to all visitors | https://finspang.se/kulturochfritid/idrott-motion-och-friluftsliv/arena-grosvad---en-multisportarena/arena-grosvad-stangd | 2026-12-11 |
| Children under 12 must always be accompanied by a changed, swim-capable, paying adult; to swim alone you must be 12+ and swim-capable (200 m); children 0-6 never further than an arm's length from a responsible adult | all pools | children under 12 with adult; 12+ and swim-capable alone | https://www.actic.se/actic-grosvad-viktig-information/ | 2026-12-11 |

Unresolved gaps:

- Water temperature of any pool: not stated on Actic pages
- Lanes in the 25 m pool: not stated on Actic pages
- Pool depths: not stated on Actic pages
- Diving tower: unresolved conflict — see conflicts
- Steam sauna: not mentioned on Actic pages (unknown, not absent)
- Spa: not mentioned on Actic pages
- Sauna count / which saunas (men/women/shared): not stated on Actic pages
- Lift/ramp into the 25 m pool and adventure pool: only the teaching pool's lift is stated; access into the other basins is unknown
- Outdoor pools: unknown
- Reopening date: no confirmed reopening date — investigation runs through Q1 2027

Conflicts between official sources (both recorded, neither silently resolved):

- Whether the facility is open — Actic /bad/ page still shows normal pool/gym/adventure-pool hours; Finspångs kommun states the whole Arena Grosvad (pool, relax, gym, bowling, Aluceum) is closed from 4 Dec 2026 while moisture damage is investigated, through Dec 2026 and Q1 2027 (SR: closed until end of March 2027) — https://finspang.se/kulturochfritid/idrott-motion-och-friluftsliv/arena-grosvad---en-multisportarena/arena-grosvad-stangd, https://www.actic.se/hitta-gym/finspang/grosvad/bad/
- Diving tower — Catalogue lists divingTower available:true (sourced to the Actic /bad/ page); the current Actic /bad/ page does not mention a diving tower. An aggregator lead (besucherguide-schweden.de) mentions a diving tower at the 25 m pool, but aggregators are not a source of fact — https://www.actic.se/hitta-gym/finspang/grosvad/bad/

#### delphinenbadet (`delphinenbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 1 pool in the catalogue and on the Actic /bad/ page: a 25 m pool with 4 lanes | 25 m pool | Actic members (pool access with a gym card) and paying guests | https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ | 2026-12-11 |
| Water temperature about 27 °C | 25 m pool | all pool users | https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ | 2026-12-11 |
| Shallow end of the pool is 90 cm deep (children in the beginners group must be able to stand there) | 25 m pool (shallow end) | simskola children | https://www.actic.se/wp-content/uploads/2022/11/Swimming-lessons-at-Actic-Delphinenbadet.pdf | 2026-12-11 |
| Sauna on site | sauna | Actic members and paying guests | https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ | 2026-12-11 |
| Swim school for children 5+ in groups of 7-8, plus adult swim school (beginners and experienced) and adult crawl courses | simskola / adult swim courses | children 5+ (booked course); adults 18+ (booked course) | https://www.actic.se/wp-content/uploads/2022/11/Swimming-lessons-at-Actic-Delphinenbadet.pdf | 2026-12-11 |
| Pool access comes with an Actic gym card; gym and group training in the gym are part of the same membership | 25 m pool / gym | Actic members; paying guests also admitted (all visitors pay an entrance fee) | https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ | 2026-12-11 |
| Everyone under 16 must be accompanied by an adult who can swim (200 m); children 0-6 never further than an arm's length from an adult | 25 m pool | under-16s with a swim-capable adult | https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ | 2026-12-11 |
| Pool is unmonitored: no lifeguard / no pool attendant in the swim hall | 25 m pool | all pool users | https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ | 2026-12-11 |

Unresolved gaps:

- Pool count: unresolved — aggregator lead claims a small separate children's pool, Actic pages mention only the one 25 m pool
- Deep-end depth: not stated on Actic pages (only the 90 cm shallow end is stated)
- Accessibility: no lift/ramp into the pool and no accessible changing-room detail on Actic pages
- Hot tub: not mentioned on Actic pages (unknown, not absent)
- Steam sauna: not mentioned on Actic pages
- Spa / relax area: not mentioned on Actic pages
- Café: not mentioned on Actic pages
- Baby swimming: no Actic babysim course found for Delphinenbadet (simskola starts at 5 years)
- Water classes: no water classes mentioned on Actic pages (only gym group training)
- Diving board/tower: not mentioned on Actic pages
- Pool vs gym operator split / building owner: no official source found stating who owns the building
- Outdoor pools: unknown

Conflicts between official sources (both recorded, neither silently resolved):

- Pool count (1 vs 2) — Catalogue lists 1 pool (25 m, 4 lanes); aggregator GymNavigator/Google reviews claim a small separate children's pool. Aggregators are leads only, so this is unresolved, not a verified fact — https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/

#### kristiansborgsbadet (`kristiansborgsbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 1 pool only: a single 25 m lap pool | 25 m pool | Actic members (pool included in gym card) and paying guests 16+ | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/bad/ | 2026-12-11 |
| Water temperature about 27-28 °C | 25 m pool | all pool users | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/simskola/ | 2026-12-11 |
| Pool is uniformly 140 cm deep throughout (shallower than before the renovation, when the deepest part was 3.8 m); children in swim school do not touch the bottom | 25 m pool | all pool users | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/simskola/ | 2026-12-11 |
| Lane layout: 1 double lane for round swimming and 3 single lanes | 25 m pool | all pool users | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/bad/ | 2026-12-11 |
| Sauna on site | sauna | Actic members and paying guests 16+ | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/bad/ | 2026-12-11 |
| Water classes (Vattenklasser / 'Aqua' — instructor-led classes in the water) offered | water classes | Actic members | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/bad/ | 2026-12-11 |
| Swim school in 5 levels for children, plus adult crawl courses (3 steps) | simskola / crawl courses | children (booked course); adults (booked course) | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/simskola/ | 2026-12-11 |
| 16-year age limit and swim-ability requirement (able to swim 200 m) to use the pool | 25 m pool | 16+ who can swim 200 m | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/bad/ | 2026-12-11 |
| Accessibility: lifts, a ramp in the gym, stairs down into the pool, and a changing room with a shower close to the pool so stairs can be avoided; always staffed | 25 m pool / changing rooms | visitors with disabilities; FaR (physical activity on prescription) users | https://www.1177.se/Vastmanland/liv--halsa/fysisk-aktivitet-och-traning/far-aktiviteter-i-vastmanland/ | 2026-12-11 |
| Actic operates the gym and the pool (took over pool operation in January 2020, 15-year lease); Hemsö owns the building. The Roman bath in the entrance level is NOT operated by Actic | whole facility | public (members/guests 16+ for the Actic pool) | https://www.hemso.se/press/nyheter/hemso-raddade-vasterasarnas-favoritbad/ | 2026-12-11 |
| Diving tower is NOT usable: it remains in place but without the stairs up — it is decorative only. This confirms the catalogue's divingTower:false | 25 m pool (diving tower) | nobody — not usable | https://www.hemso.se/press/nyheter/hemso-raddade-vasterasarnas-favoritbad/ | 2026-12-11 |
| Roman bath (romerska badet) in the entrance level reopened after the renovation; two children's pools were removed in the rebuild | romerska badet | unknown — Actic does not operate it, and no separate operator/access terms were found | https://www.hemso.se/press/nyheter/hemso-raddade-vasterasarnas-favoritbad/ | 2026-12-11 |
| Pool is unmonitored: no lifeguard / no pool attendant in the swim hall | 25 m pool | all pool users | https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/bad/ | 2026-12-11 |

Unresolved gaps:

- Hot tub: not mentioned on Actic pages (unknown, not absent)
- Steam sauna: not mentioned on Actic pages
- Spa / relax area: not mentioned on Actic pages (the Roman bath is a separate, non-Actic facility — see facts)
- Café: not mentioned on Actic pages
- Baby swimming: no Actic babysim course found for Kristiansborgsbadet
- Pool lift into the basin: 1177 states stairs down into the pool; no pool lift is stated — unknown whether one exists
- Changing-room detail beyond the 1177 note (which room, shower chair, lift): not stated
- Roman bath operator and access terms: unknown
- Outdoor pools: unknown

Group image-reuse note: {"detail": "No explicit prohibition on reusing photos or logos was found on any checked actic.se facility page, simskola page or course page. No Actic terms/copyright page was located via search, so no Actic-wide image/copyright clause was verified. Per Joakim 2026-12-11 rule, Actic facility photos are noted reusable. Exception: the Kristiansborgsbadet exterior photo in the catalogue comes from Wikimedia Commons, CC BY-SA 4.0 (publisher Dependability) — reusable with attribution under that licence. The Arena Grosvad exterior photo in the catalogue is published by Medley / Finspångs kommun.", "rule": "Joakim 2026-12-11: if a source does NOT explicitly state images/logos can't be reused, note them as reusable with the source URL. Only hold back when reuse is explicitly prohibited.", "source": "https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/", "statusAllVenues": "reusable"}

### Actic — Group F — Actic, second half

#### morbybadet (`morbybadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 25 m lap pool, 6 lanes (confirms catalogue) | 25-metersbassäng | public | https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ | 2026-12-11 |
| Barnpool 28 °C (confirms catalogue temperature) | Barnpool | public | https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ | 2026-12-11 |
| Plaskbassäng for the youngest exists (Danderyd municipal needs analysis 2024-05-06); Actic main page separately names an undervisningsbassäng — see conflict on whether they are the same basin | Plaskbassäng / undervisningsbassäng | public | https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kommunstyrelsen/kommunstyrelsen-2024-05-27/agenda/behovsanalys-avseende-nytt-badhus-i-danderyds-kommunpdf?downloadMode=open | 2026-12-11 |
| Water slides exist; Actic /bad/ page says two (see conflict: Danderyd document says one) | Rutschbanor | public | https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ | 2026-12-11 |
| Bubbelpool exists (Danderyd municipal needs analysis 2024-05-06; Actic pages are silent on it) | Bubbelpool | public | https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kommunstyrelsen/kommunstyrelsen-2024-05-27/agenda/behovsanalys-avseende-nytt-badhus-i-danderyds-kommunpdf?downloadMode=open | 2026-12-11 |
| Lekland (play land) for the smallest children | Lekland | public | https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ | 2026-12-11 |
| Sauna (bastu) and Pigges café serving light meals, pizza, pancakes, fika and drinks; water training (vattenträning / vattengympa) offered | Bastu, café, vattenträning | public | https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ | 2026-12-11 |
| Simskola for children at several levels, minisimskola 3-4 and 4-5 years, crawl courses for adults, private lessons, school lane bookings (skolbokning simbana) and simprov (swim tests, incl. for police/firefighter) | Simskola / kurser | course participants (booked); school bookings by schools | https://www.actic.se/kurs/minisimskola-3-4-ar-morbybadet-2027-01-16/ | 2026-12-11 |
| No gym at the pool: Danderyd document explicitly states 'Badet saknar gym' (2024-05-06). Actic amenity lists for Mörbybadet name no gym either (motionssim, simskola, bastu, vattengympa, café, parking) | Gym (explicitly absent) | n/a — no gym on site | https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kommunstyrelsen/kommunstyrelsen-2024-05-27/agenda/behovsanalys-avseende-nytt-badhus-i-danderyds-kommunpdf?downloadMode=open | 2026-12-11 |
| Public pool, all visitors pay entry including accompanying adults; under-18s must be accompanied by a swim-capable adult (swim-capable = can swim 200 m); under-12s and all non-swimmers over 12 must always swim with a swim-capable adult; children 0-6 within arm's length. Age-15+ sessions apply at some times (Mon 18:30-21:30 whole pool, Mon-Fri 12-13 large pool). Pool is partly unsupervised — badvärd circulates | all pools | public, with age/supervision rules above | https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ | 2026-12-11 |
| Actic operates the pool (Actic Group AB annual report for Mörbybadet 2025, filed with Danderyd municipality). The building is a municipal pool (built 1986, technically worn out); Danderyd plans a replacement bathhouse, existing building's maximum technical life assessed to about 2032 | operator / building | public | https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kultur-och-fritidsnamnden/kultur-och-fritidsnamnden-2026-03-24/agenda/verksamhetsberattelse-morbybadet-2025pdf?downloadMode=open | 2026-12-11 |
| Actic describes the facility as 'lättillgänglig' (easily accessible). Changing rooms: two omklädningsrum, no separate or single/private changing rooms — visitors needing particular support or assistance when changing must take this into account before visiting | accessibility / changing rooms | public | https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ | 2026-12-11 |

Unresolved gaps:

- Pool count: at least 3 basins confirmed (25 m, barnpool, plask/undervisningsbassäng) plus a bubbelpool; whether plaskbassäng and undervisningsbassäng are one basin or two is unverified, so an exact pool count cannot be stated
- Water temperature of the 25 m pool: no official source found
- Lift/ramp into any basin: no official source found (only the general 'lättillgänglig' and the changing-room note above)
- Steam, spa, relaxation area, diving board/tower: no official source mentions them (silence, not absence)
- Baby swimming: conflicting official sources (see conflicts); no babysimskola course found on actic.se for Mörbybadet
- Depth of the 25 m pool and of the barnpool/plaskbassäng: no official source found

Conflicts between official sources (both recorded, neither silently resolved):

- Number of water slides — Actic /bad/ page says 'två rutschbanor' (two slides); Danderyd 2024 needs analysis says 'en vattenrutschbana' (one slide); Actic main page mentions only 'stora rutschkanan' (the big slide, singular) and says it is closed Mon-Fri 15:30 to closing — https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/, https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/, https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kommunstyrelsen/kommunstyrelsen-2024-05-27/agenda/behovsanalys-avseende-nytt-badhus-i-danderyds-kommunpdf?downloadMode=open
- Baby swimming offered or not — Danderyd 2024 needs analysis (2024-05-06): 'Badet saknar gym och erbjuder inte babysim.' Actic's own 2025 annual report for Mörbybadet says courses run 'från babysim till vuxensim'. No babysimskola course for Mörbybadet was found on actic.se — only minisimskola (ages 3-4, 4-5) and simskola levels 1-5 — https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kommunstyrelsen/kommunstyrelsen-2024-05-27/agenda/behovsanalys-avseende-nytt-badhus-i-danderyds-kommunpdf?downloadMode=open, https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kultur-och-fritidsnamnden/kultur-och-fritidsnamnden-2026-03-24/agenda/verksamhetsberattelse-morbybadet-2025pdf?downloadMode=open, https://www.actic.se/kurs/minisimskola-3-4-ar-morbybadet-2027-01-16/
- Plaskbassäng vs undervisningsbassäng — same basin or two? — Danderyd 2024 document lists a plaskbassäng for the youngest; Actic main page names an undervisningsbassäng ('Lek går bra i undervisningsbassängen och barnpoolen'). The /bad/ page names neither. Whether plaskbassäng and undervisningsbassäng are the same basin is not stated anywhere checked — https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/, https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kommunstyrelsen/kommunstyrelsen-2024-05-27/agenda/behovsanalys-avseende-nytt-badhus-i-danderyds-kommunpdf?downloadMode=open

#### helsingborg-simhallsbadet (`helsingborg-simhallsbadet`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| 25 m lap pool, 7 lanes, depth 1.3-4 m (lanes confirm catalogue; depth is new) | 25-metersbassäng | motionssim: 18+ only and must be able to swim 200 m | https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/ | 2026-12-11 |
| Barnpool, depth 0.7-0.8 m (new detail; catalogue had no depth) | Barnpool | public during allmänt bad (0-17 years) | https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/ | 2026-12-11 |
| Sauna (bastu), gym and water classes (vattenklasser / aquaklasser) in the 25 m pool; a gym card includes gym, motionssim, aqua classes and family swimming in the barnpool | Bastu, gym, vattenklasser | gym card holders for gym/classes; public entry for swimming | https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/ | 2026-12-11 |
| Motionssim in the 25 m pool requires age 18+ and ability to swim 200 m; children/young people 0-17 swim during allmänt bad times; max swim time for allmänt bad is 2 hours; all visitors pay entry including accompanying adults; under-18s must be accompanied by a swim-capable adult; children 0-6 within arm's length. Pool is partly unsupervised — badvärd circulates | all pools | public, with the age/ability rules above | https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/ | 2026-12-11 |
| All pools indoor; no outdoor pool mentioned on the Actic page | all pools | public | https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/ | 2026-12-11 |

Unresolved gaps:

- Pool count: 25 m pool + barnpool confirmed; undervisningsbassäng in the catalogue but not named on the current Actic page, so exact pool count (2 or 3) is unverified
- Water temperature of every pool: no official source found
- Undervisningsbassäng dimensions, lanes and temperature: no official source found
- Lift/ramp into any basin and accessible changing-room detail: no official source found; no Tillgänglighetsdatabasen entry found
- Café: not mentioned on the Actic page (silence, not absence)
- Steam, spa, hot tub, relaxation area, diving board/tower: no official source mentions them (silence, not absence)
- Baby swimming and simskola: no babysimskola or simskola course for Helsingborg Simhallsbadet found on actic.se (silence, not absence)
- Owner/operator split: no official source found stating who owns the building vs who operates the pool (a tourism site states the city owns it and Actic operates it, but that is a lead only, not a fact)
- Helsingborg municipal directory page returned no facility content when fetched, so no municipal facts could be taken from it

Conflicts between official sources (both recorded, neither silently resolved):

- Undervisningsbassäng — in catalogue, not named on current Actic page — Catalogue lists an Undervisningsbassäng (teaching pool) with no dimensions; the current Actic /bad/ page's 'Utbud' names only the 25 m pool, barnpool, sauna and water classes, and its text mentions only the 25 m pool and the barnpool. A teaching pool is therefore in the catalogue but not named on the current Actic page — https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/

#### sydpoolen (`sydpoolen`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Two 25 m pools: tävlingsbassäng 8 lanes with spectator stand, and motionsbassäng 6 lanes (confirms catalogue lanes). Södertälje Simsällskap confirms both are 25 m | Tävlingsbassängen / Motionsbassängen | public; SSS hires pool time and trains there (incl. water polo and artistic swimming) | https://www.sss.se/om-oss/om-sydpoolen/ | 2026-12-11 |
| Diving takes place in the 6-lane pool: SSS calls it the hoppbassäng, where the divers train and parts of the swim school operate; it is also used for warm-down at competitions. Tower/board heights not stated by any official source checked | Motionsbassängen (hoppbassäng) | divers (club); public motionssim at public times | https://www.sss.se/om-oss/om-sydpoolen/ | 2026-12-11 |
| Undervisningsbassäng for swim-school teaching exists | Undervisningsbassängen | simskola participants | https://www.sss.se/om-oss/om-sydpoolen/ | 2026-12-11 |
| Terapibassäng with warm water ('varmvatten') for the smallest children exists; exact temperature not stated by any official source checked | Terapibassängen | simskola (small children); public per Actic pool description | https://www.sss.se/om-oss/om-sydpoolen/ | 2026-12-11 |
| Adventure pool (Stockholm's largest äventyrsbad per Actic): vågbassäng (wave pool), water slides (rutschkanor, plural — count not stated), strömkanal (current channel), bubbelpool and bubbelbädd (bubble pool/bed), Pigges lagun for the smallest children | Äventyrsbadet | public | https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/ | 2026-12-11 |
| Babysimskola levels 1-3 offered at Sydpoolen (bookable courses, 8 sessions each) | Babysimskola | course participants (baby + bathing adult) | https://www.actic.se/kurs/babysimskola-niva-1-sodertalje-sydpoolen-2027-01-13/ | 2026-12-11 |
| Simskola for children (levels 1-5, incl. sessions in the terapibassäng) and adults (vuxensimskola), minisimskola 2-3, 3-4 and 4-5 years, simskola ungdom, intensive FHM courses | Simskola / kurser | course participants (booked) | https://www.actic.se/kurs/simskola-niva-2-valen-sodertalje-sydpoolen-2027-01-12/ | 2026-12-11 |
| Sauna (bastu), bubbelpool, Pigges café (light meals, pizza, pancakes, fika), gym with group training and aqua classes (aqua-klasser, vattengympa) | Bastu, bubbelpool, café, gym, gruppträning, aqua-klasser | public (pool/café/sauna); gym and classes via Actic membership | https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/ | 2026-12-11 |
| Public pool: all visitors pay entry (except an accompanying parent of a simskola child); under-18s must be accompanied by a swim-capable adult (200 m); under-12s and all non-swimmers over 12 must always swim with a swim-capable adult; children 0-6 within arm's length. Pool is partly unsupervised — badvärd circulates | all pools | public, with the age/supervision rules above | https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/ | 2026-12-11 |
| Actic owns Sydpoolen (SSS: 'SSS hyr bassängtid av Sydpoolen med Actic som ägare') and operates both the pool and the gym; SSS hires pool time from Actic | operator | public; SSS members via the club | https://www.sss.se/om-oss/om-sydpoolen/ | 2026-12-11 |

Unresolved gaps:

- Pool count: catalogue lists 7 named pools; SSS confirms 2x25 m + undervisningsbassäng + terapibassäng and Actic confirms the adventure-pool features (wave pool, Pigges lagun, bubble pool) — whether the adventure features are separate basins or parts of one adventure pool is unverified, so an exact basin count cannot be stated
- Water temperature of every pool, including the terapibassäng: no official source found (a 1990 Svenska Simförbundet magazine gives 35° for the therapy pool at the time of the rebuild — historical only, not a current fact)
- Diving tower/board heights (1 m and 3 m per Wikipedia, lead only): unverified from any official source
- Number of water slides: Actic says 'rutschkanor' (plural) without a count (lead-only sources say two)
- Depths of all pools: no official source found
- Lift/ramp into any basin and accessible changing-room detail: no official source found; no Tillgänglighetsdatabasen entry found
- Steam, spa, relaxation area: no official source mentions them (silence, not absence)
- Outdoor pools: none mentioned (all pools described as indoor); no outdoor pool confirmed or denied

#### actic-friskvagen-varberg (`actic-friskvagen-varberg`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| One pool only: varmbadhus with a single 12.5 m warm-water pool, 32 °C (confirms catalogue length and temperature; no other pool is named on any Actic page for this facility) | Varmvattenbassäng | public (familjebad and vuxenbad sessions) | https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/ | 2026-12-11 |
| Sauna (bastu), aqua classes (aqua-klasser) and simskola for children (levels 1-5, minisimskola 3-4 and 4-5 years, simskola ungdom) | Bastu, aqua-klasser, simskola | public (sauna); course participants for simskola | https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/ | 2026-12-11 |
| Gym (strength and cardio, group training, personal training) and pool are under one Actic membership: 'med gymkort hos oss har tillgång till både bad och gym' / 'Allt samlat under ett och samma medlemskap'. Actic operates both the gym and the pool here | Gym + bad (membership) | Actic members (gym + pool); public entry also exists — all visitors pay an entry fee | https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/ | 2026-12-11 |
| Public entry: all visitors pay an entry fee, including accompanying adults; everyone under 16 must be accompanied by an adult who is of age and swim-capable (200 m); children 0-6 within arm's length. Programming is age-split: familjebad sessions and vuxenbad (adult swim) sessions | all pools | public, with the age/supervision rules above | https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/ | 2026-12-11 |
| Pool supervision is stated as unstaffed in the safety rules ('Badet är obevakat och ingen badvärd finns i simhallen') — but the same page's FAQ contradicts this (see conflict) | all pools | public | https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/ | 2026-12-11 |

Unresolved gaps:

- Lanes and depth of the 12.5 m pool: no official source found
- Lift/ramp into the pool and accessible changing-room detail: no official source found; no Tillgänglighetsdatabasen entry found
- Café: no café is named in any Actic amenity list for Friskvågen (silence, not absence)
- Steam, spa, hot tub, relaxation area, diving board/tower: no official source mentions them (silence, not absence)
- Baby swimming: no babysimskola course found on actic.se for Friskvågen — only minisimskola (ages 3+) — so babysim is unverified, not absent
- Outdoor pools: none mentioned (silence, not absence)
- Whether the pool building/operation is municipal or Actic-owned: no official source found beyond Actic operating it under one membership

Conflicts between official sources (both recorded, neither silently resolved):

- Staffed/unstaffed pool supervision — Actic /bad/ page safety rules: 'Badet är obevakat och ingen badvärd finns i simhallen' (the pool is unstaffed, no attendant in the hall). The same page's FAQ section says 'Badvärden cirkulerar i anläggningen, vilket innebär att badet är delvis obevakat' (the attendant circulates, the pool is partly unsupervised) — https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/

#### vattenpalatset-lerum (`vattenpalatset-lerum`)

| Fact | Pool / programme | Who can use it | Source | Verified |
|---|---|---|---|---|
| Pool CLOSED for a long renovation: renovation started spring 2025, expected to run to summer 2027 (lerum.se renovation page; Actic headline agrees). No swimming is possible until reopening | all pools (closed) | nobody — pool closed | https://lerum.se/bygga-bo-och-miljo/samhallsutveckling/byggprojekt/pagaende-projekt/renovering-av-badet-i-vattenpalatset | 2026-12-11 |
| Gym is open as usual during the renovation; Actic group training runs in a room at Rydsbergsskolan, in Vattenpalatset's sports hall and in the gym. Actic offers a reduced local membership (359 kr/month incl. group training) while the pool is closed | Gym / gruppträning (open) | Actic members | https://www.actic.se/hitta-gym/gym-och-trana-i-lerum/gym-i-lerum-vattenpalatset/ | 2026-12-11 |
| Café Port Lemur is closed until the renovation is finished; the bowling hall stays open with a new entrance; Friskis och Svettis continues as before | Café Port Lemur / bowling | nobody (café closed); bowling open to the public | https://lerum.se/bygga-bo-och-miljo/samhallsutveckling/byggprojekt/pagaende-projekt/renovering-av-badet-i-vattenpalatset | 2026-12-11 |
| Lerum municipality owns the facility; private operators run the activities in it ('Kommunen äger anläggningen och privata aktörer driver verksamheterna'). Actic runs the gym | operator / owner | n/a — ownership fact | https://lerum.se/kultur-och-fritid/idrott-motion-och-friluftsliv/hallar-och-idrottsanlaggningar/simhallar | 2026-12-11 |
| The building contains a gym/training facility, a gymnastics hall, sauna (bastu), bubbelpool and steam bath (ångbad) — steam is confirmed for this facility, though listed as part of the building, not tied to a specific pool area | Bastu, bubbelpool, ångbad (steam) | unknown while the pool is closed — access after reopening unverified | https://lerum.se/kultur-och-fritid/idrott-motion-och-friluftsliv/hallar-och-idrottsanlaggningar/simhallar | 2026-12-11 |
| Pre-renovation pools (catalogue carryover, not re-verifiable while closed): 25 m motionsbassäng and äventyrsbad. No live official source currently describes the pools in use, so lengths, lanes and temperatures are unverified for the post-renovation facility | Motionsbassäng / Äventyrsbad (pre-renovation) | nobody — pool closed | https://www.actic.se/hitta-gym/gym-och-trana-i-lerum/gym-i-lerum-vattenpalatset/ | 2026-12-11 |

Unresolved gaps:

- Reopening date: early 2027 vs summer 2027 (see conflict)
- Post-renovation pool inventory: pool count, lengths, lanes, depths and temperatures are all unverified — the renovation may change the pools, and no official source describes the finished pools yet
- Lift/ramp into any basin and accessible changing-room detail: no official source found; no Tillgänglighetsdatabasen entry found
- Baby swimming, simskola, diving, relaxation area: no official source found (pool closed; silence, not absence)
- Outdoor pool: lerum.se renovation page mentions work on 'ytan mellan takfönster och utepool' (the area between skylight and outdoor pool), which suggests an outdoor pool is part of the site — whether a public outdoor pool exists, and its size/access, is unverified
- Whether the café, sauna, bubbelpool and ångbad will be part of public swim access after reopening, or tied to gym membership: unverified

Conflicts between official sources (both recorded, neither silently resolved):

- Reopening date after renovation: early 2027 vs summer 2027 — Lerum municipal renovation page (current, Oct 2025 updates): renovation runs to summer 2027. Lerum municipal simhallar page (last updated 2025-07-17): pool 'väntas öppna igen i början av 2027'. Actic's own facility page says both: headline 'beräknas öppna inför sommaren 2027' and body text 'badet är stängt för renovering fram till början av 2027'. Most recent/most specific sources point to summer 2027 — https://lerum.se/bygga-bo-och-miljo/samhallsutveckling/byggprojekt/pagaende-projekt/renovering-av-badet-i-vattenpalatset, https://lerum.se/kultur-och-fritid/idrott-motion-och-friluftsliv/hallar-och-idrottsanlaggningar/simhallar, https://www.actic.se/hitta-gym/gym-och-trana-i-lerum/gym-i-lerum-vattenpalatset/

Group image-reuse note: {"detail": "No explicit prohibition on reusing photos or logos was found on any checked actic.se facility page, on sydpoolen.se, or on the checked municipal pages (lerum.se, meetingsplus.danderyd.se). No Actic terms page stating an image/copyright restriction was located via search. The catalogue already carries Actic photos with publisher Actic. Per Joakim's 2026-12-11 rule the photos are noted as reusable with their source URLs; this is a 'no prohibition found' finding, not a licence grant. The one non-Actic photo in the catalogue for this group is the Moelven photo of Vattenpalatset Lerum (publisher Moelven, source moelven.com) — no explicit prohibition found on the pages checked either.", "rule": "Joakim 2026-12-11: if a source does NOT explicitly state images/logos can't be reused, note them as reusable with the source URL. Only hold back when reuse is explicitly prohibited.", "source": "https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ (and the other four Actic facility pages listed per venue below)", "statusAllVenues": "reusable"}

## Unresolved gaps — summary

274 gap items in total across 47 facilities. Recurring themes:

- Lane counts are unpublished almost everywhere (only a handful of pools verified).
- Per-pool water temperatures are mostly ranges only, or unpublished.
- Per-basin lift/ramp and accessible changing-room detail is still missing at several
  facilities (notably Lidingö Simhall, Norskogsbadet, Myrsjö Badhus, Simstadion,
  Svedenbadet/Huvudstabadet accessibility pages, and all 5 Actic group-F venues).
- Steam, spa and relaxation areas are silent (unknown, not absent) at most facilities;
  steam confirmed at Kungsbacka, Hjortenbergsbadet, Munktellbadet, Centralbadet,
  Tinnerbäcksbadet, Älvsbyn, Uppsala Centralbadet, Halmstad Simhallsbadet and Lerum.
- Baby swimming confirmed at most Medley venues but only at Grosvad (Actic group E) and
  Sydpoolen + Älvsbyn (group D/F); elsewhere unconfirmed or at a separate site.
- Diving: boards/towers confirmed at Järfälla, Täby, Sollentuna, Lidingö, Ljungsbro,
  Sydpoolen and several others; heights/depths still unverified in places.
- Vattenpalatset Kaskad: closed 30 Jun 2026, renovation 12–18 months, planned reopening
  early 2028; Medley has moved out; future offering/operator undecided.
- Vattenpalatset Lerum: pool closed for renovation since spring 2025; reopening date
  conflicted (summer 2027 vs early 2027).
- Arena Grosvad: closed from 4 Dec 2026 (moisture damage, investigation through Dec 2026
  + Q1 2027) — the Actic /bad/ page still shows normal hours and is stale.
- Myrsjö Badhus: not open yet; planned opening end of Feb 2027.
- Halmstad Simhallsbadet: closed for renovation 16 Nov–19 Dec 2026.

## Batch evidence

Per-group research files (not part of this commit; retained locally under
`~/workspace/voltura-swim-work/medley-visitor-facts-batches/`):
`group-a/facts.json`, `group-b/facts.json`, `group-c/facts.json`,
`group-d/facts.json`, `group-e/facts.json`, `group-f/facts.json`, each with
`report.md`.
Every fact in this file traces to an official URL checked 2026-12-11; no
aggregator-sourced facts.
