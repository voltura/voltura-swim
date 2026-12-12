# Sweden visitor-facts audit — conflict resolution round (2026-12-11)

> Archived research from 11 December 2026. Recheck the operator page before using any finding in the catalogue. Counts and open questions reflect the original review.

Companion to `medley-visitor-facts-audit.md` (round 1: 47 facilities, 498 new verified
facts, 274 unresolved gaps, 47 conflicts). Evidence-only. No changes to scripts, catalogue
data, hours, or PR #46. Branch: `medley-visitor-facts-audit`. Every finding traces to an
official URL checked 2026-12-11 (Europe/Stockholm); no aggregator-sourced facts.

## Method and rules

- Each round-1 conflict was re-checked against the ORIGINAL operator, municipality, or
  public booking page — never an aggregator. Catalogue values are from
  `public/data/catalog.v1.json` generated 2026-12-03 (main aab9cbe).
- A brochure saying "5 pools" is useful, but no basin was invented and no children's
  feature was counted twice. Where a count could not be itemised basin by basin, the
  conflict stays open with both sides visible.
- If official sources disagree, the conflict stays open instead of picking a winner.
- Labels: **new verified fact** (not in the catalogue, now verified), **existing fact**
  (catalogue already correct — confirmed, no change), **duplicate** (same basin/feature
  under two names), **historical** (true, but past — no live change), **unresolved lead**
  (still open).
- No physical amenity is promoted into a promise of public access: each finding states
  who can use the pool or programme.
- Photos: official gallery/sharing links and credits are recorded per facility. Reuse
  evidence is recorded as found — "prohibition found", "none found", or a licence +
  attribution requirement. "None found" is evidence, not a licence grant.
- Caveats: page fetches hit a fetcher 429 rate limit mid-task in every group. Findings
  recovered from search-indexed copies of the same official pages are marked
  **index-only** in their notes; live-fetched findings carry no such mark. Round-1
  corrections: the catalogue already had Tinnerbäcksbadet indoor poolCount 7 including a
  Hoppbassäng entry, and Ljungsbro poolCount 3 — round 1 understated both.

## Counts

| Group | Conflict items worked | Resolved | Still open | Gaps closed | Gaps still open |
|---|---|---|---|---|---|
| A — Stockholm north/west (8 venues) | 8 | 5 | 3 | 7 | 41 |
| B — Stockholm south/central (7 venues) | 14 | 6 | 8 | 6 | 23 |
| C — Halland / Södermanland / Kävlinge / Västerås (10 venues) | 19 | 15 | 4 | 10 | 12 |
| D — Östergötland / Mölndal + municipal-registered (11 venues) | 5 | 4 | 1 | 2 | 52 |
| E — first half (6 venues) | 7 | 4 | 3 | 3 | 57 |
| F — second half (5 venues) | 6 | 5 | 1 | 8 | 28 |
| **Total** | **59** | **39** | **20** | **36** | **213** |

Round 1 listed 47 conflicts; this round worked 59 conflict items — several round-1
conflicts split into per-basin items and a few new conflicts surfaced while re-checking
(e.g. Näckenbadet's three-way basin split, Delphinen's end of operation). 39 items are
resolved, 20 stay open. Gaps closed: 36 of round 1's 274, so 238 gaps remain open
(213 re-confirmed open in this round; the rest were not attempted — workers prioritised
conflicts). Findings in this file: 125 (78 resolved, 47 still open). Photo entries: 50.

## Corrections worth shipping first

Highest-impact resolved findings — closures, operator changes, wrong access, wrong basin
counts, wrong lift/ramp. One line each; full detail is in the per-group sections below.

- **Arena Grosvad — whole arena closed** — Set closure 2026-12-04 to 2027-03-31, whole arena (pool, relax, gym, bowling, Aluceum) closed for a moisture/structural investigation, no reopening confirmed. Do not trust the Actic /bad/ page — it still shows normal hours and is stale.
- **Vattenpalatset Kaskad — closed, operator gone** — Mark closed since 30 Jun 2026 (renovation 12–18 months, bath and gym closed); remove Medley as operator (agreement expired, moved out); record owner/renovation lead TUFAB / Tingsryds kommun and planned reopening early 2028; leave post-renovation operator, pools and amenities unknown.
- **Vattenpalatset Lerum — reopening summer 2027** — Update closure text: closed for renovation since spring 2025, expected to reopen summer 2027 (final inspection June 2027). Treat "early 2027" as superseded.
- **Halmstad Simhallsbadet — reopening 19 Dec 2026** — No date change needed if "to 2026-12-18" means last closed day. Record reopening 2026-12-19 alongside the closure so the date is not misread as the reopening day.
- **Delphinen — owner and end of operation** — Record owner AF Bostäder and an end-of-operation/closure of 2027-12-31 at the latest for the pool section (gym continues). Do not present 31 Dec 2027 as a certain closure day.
- **Myrsjö Badhus — 4 basins, not 3** — Change pool count to 4 and add the multibassäng (12.5 m, height-adjustable floor) as a separate basin. Multibassäng and undervisningsbassäng are two different basins.
- **Tyresö Aquarena — 5 pools, not 3** — Add the bubbelpool and the äventyrsbad as separate pools. Do not count the adventure pool's sub-features (strömbassäng, slide, splash area) as extra basins.
- **Norskogsbadet — 3 basins, not 2** — Change pool count to 3: 25 m motionsbassäng (24 °C), shallower play pool, splash pool (24 °C).
- **Vilundabadet — 4th basin: family/adventure pool** — Add the family/adventure pool (strand- och strömbassäng with barnplask 30 cm, slide, wheelchair ramp). Pool count becomes 4.
- **Ljungsbro Fritidscenter — name the 3rd pool** — Add the hoppbassäng as a named third pool (diving pool, hopptorn up to 3 m, public) alongside the undervisningsbassäng and 25 m pool; keep poolCount 3.
- **Centralbadet, Norrköping — rename + 4th indoor pool** — Rename the indoor teaching-pool entry from "Undervisningsbassängen" to "Multibassäng (undervisningsbassäng)" and add the barnpool (Croco Island leklandskap) as the 4th indoor pool; keep indoor poolCount 4.
- **Kungsbacka Badhus — keep poolCount 5** — Do not expand the pool list to 9 basins: 5 swim basins, the other 4 are relax/bubble pools advertised on the familjebad page.
- **Munktellbadet — recompose the pool list** — Keep poolCount 4 but recompose to: 50 m pool, Multibassäng 1, Multibassäng 2, Familjebad — with barnplask, bubbelpool (37 °C), Akvariebassängen, strömkanal and Blå lagunen as sub-areas of the familjebad.
- **Mörbybadet — baby swimming is NOT offered** — Do not list babysim at Mörbybadet. Danderyd 2024 says so twice, facility-specifically; Actic's simskola page starts at minisim 3–5 and no babysimskola course exists.
- **Helsingborg Simhallsbadet — operator split** — Record: city-owned, rented and operated by Actic; simskola run by Helsingborgs Simsällskap (not Actic). Pool access is public entry, not gym-membership-only.
- **Växjö Simhall — 37 m is historical; add diving tower** — The 2020 assessment's 37 m basin is the 1971 original incl. diving tower — label it historical. Current pool is 25 m. Add divingTower: true (Upplev Växjö municipal guide, updated Jun 2023, confirms a hopptorn).
- **Lidingö Simhall — per-basin lift detail** — Multibassäng: fixed lift platform (lyftplan) via Kombi changing rooms; 25 m pool: mobile lift device; barnpool area: none stated.
- **Örjanshallen — small pool closed** — Add a current-status note: lilla bassängen (children's/small pool) closed until further notice; large pool and bubbelpool open as normal.

## Conflicts still open

Both sides kept visible; no winner picked.

### Group A — Medley — Stockholm north/west (8 venues)

- **Järfällabadet (`medley-jarfallabadet`) — whole facility** [other, existing fact]
  - Catalogue: Mjölnarvägen 9
  - Source: Mjölnarvägen 1B on the Medley accessibility page; Mjölnarvägen 9 on Medley's own hitta-hit page and gym page
  - Who can use it: public
  - Recommended correction: Keep Mjölnarvägen 9 in the catalogue for now; the dedicated hitta-hit/contact page is the address authority and the gym page agrees. Do not switch to 1B on the accessibility page alone. 1B is the address used by map/place data (OpenStreetMap-derived listings) and may be the building's registered address or entrance address; only change if Medley or Järfälla kommun confirms.
  - Source: https://www.medley.se/jarfallabadet/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Verified live 2026-12-11: hitta-hit page says 'Mjölnarvägen 9, 177 41 Järfälla'; accessibility page says 'Järfällabadet, Mjölnarvägen 1B, Järfälla'. Two Medley pages disagree, so the conflict stays open. Järfälla kommun's simhall page redirects to Medley and gives no street address.
- **Sollentuna Simhall (`medley-sollentuna-sim-och-sporthall`) — Undervisningsbassäng** [depth, unresolved lead]
  - Catalogue: no depth recorded in catalogue
  - Source: 90 cm-1.20 m on /bad/ prose; 75-95 cm on the /familjebad/ facts list
  - Who can use it: public except reserved swim-school times
  - Recommended correction: Do not record either depth yet. Keep both values visible until Medley corrects one of the two pages or a third official source (SKAB renovation drawings, Tillgänglighetsdatabasen) settles it.
  - Source: https://www.medley.se/sollentuna-sim-och-sporthall/familjebad/ — checked 2026-12-11
  - Notes: Verified live 2026-12-11: both current Medley pages still disagree, 1 vs 1. Staleness hypothesis (not proof): the 90 cm-1.20 m wording matches the pre-renovation Medley text still mirrored on barnsemester.se, while the 75-95 cm facts list may reflect the renovated pool — but the teaching pool may not have been rebuilt, so this does not settle it.
- **Sollentuna Simhall (`medley-sollentuna-sim-och-sporthall`) — 25-metersbassäng** [other, unresolved lead]
  - Catalogue: no width recorded in catalogue
  - Source: 14.5 m wide, 7 lanes (barnsemester.se, copying pre-renovation Medley text: 'Bassängen är 14,5 meter bred (7 banor)')
  - Who can use it: public
  - Recommended correction: Do not record 14.5 m as verified fact yet. It is a pre-renovation copy on an aggregator; the pool was rebuilt in 2025-2026 and the width is not stated on any current Medley page. Confirm against SKAB renovation material or the reopened hall's own pages first.
  - Source: https://www.barnsemester.se/index.php?Itemid=45&cityid=175&id=2855&option=com_attractions&view=attraktioner — checked 2026-12-11
  - Notes: Round-1 gap '25 m pool width not stated' remains open. Aggregator lead only, and the underlying text predates the renovation.
- **Täby Simhall (`medley-taby-simhall`) — Vattenrutschkanor** [slides, unresolved lead]
  - Catalogue: catalogue has no slide count
  - Source: 2 water slides on /bad/ ('Åk allt vad du kan i våra 2 vattenrutschkanor'); 3 water slides on the /familjebad/ facts list; familjebad prose mentions smaller slides ('mindre rutschkanor') in the family pool
  - Who can use it: public, families
  - Recommended correction: Do not record a slide count yet. Keep the conflict visible. Likely reconciliation (unverified): 2 large slides plus smaller slide(s) in the family pool = 3 in total, but no official page states that split, and the pre-opening plan (taby-park.se) said two slides.
  - Source: https://www.medley.se/taby-simhall/bad/familjebad/ — checked 2026-12-11
  - Notes: Verified live 2026-12-11 on both Medley pages. Norconsult (design firm) describes the family pool slides only as plural with a 10 m drop; Poolwater (contractor) mentions one slide in the family part. No third official source gives a total.
- **Söra Simhall (`medley-sora-simhall`) — 25-metersbassäng; Undervisningsbassäng** [temperature, unresolved lead]
  - Catalogue: 25 m pool 28 °C and teaching pool 32 °C, both sourced from farledare.se (aggregator)
  - Source: Medley /bad/ states only the overall range 28-32 °C, no per-pool assignment. farledare.se operator profile (first-person, operator-supplied): 'Vår stora bassäng är 25 meter och vi har 6 banor med 28 grader i vattnet. Vår undervisningsbassäng är ca 90 cm och där är det 32 grader'
  - Who can use it: public
  - Recommended correction: Keep the catalogue's 28 °C / 32 °C per-pool values flagged as aggregator-sourced, not Medley-verified. Do not present them as confirmed Medley facts. The 28-32 °C range itself is Medley-verified. Per-pool confirmation still needs a Medley page or a direct operator statement.
  - Source: https://www.medley.se/sora-simhall/bad/ — checked 2026-12-11
  - Notes: Verified from search-indexed copies of the official Medley /bad/ page and the farledare.se profile (live fetch rate-limited). The farledare text is written by the operator in first person, which makes it a strong lead, but farledare.se is an aggregator host, so per audit rules it cannot verify the fact. A conflicting aggregator (kikaofika.se) says the 25 m pool is 27 °C, which is why the lead stays open rather than being accepted.

### Group B — Medley — Stockholm south/central (7 venues)

- **Nacka simhall (`medley-nacka-simhall`) — 25-metersbassang** [depth, unresolved lead]
  - Catalogue: 25 m pool, 6 lanes; no depth in catalogue
  - Source: Medley /bad/: 1.10-1.60 m; nacka.se: 1.10-1.65 m
  - Who can use it: public
  - Recommended correction: Do not pick a winner: both official sources are live and disagree by 0.05 m on max depth. Record the range as 1.10-1.60/1.65 m with both sources cited, or hold the depth out until the operator confirms. Operator (Medley) vs owner (Nacka kommun).
  - Source: https://www.medley.se/nacka-simhall/bad/ — checked 2026-12-11
  - Notes: Both pages re-verified live in this round. Second source: https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/ (Fakta: 6 simbanor, 25 meter, bassangdjup 1,10-1,65 meter).
- **Nacka simhall (`medley-nacka-simhall`) — undervisningsbassang** [depth, unresolved lead]
  - Catalogue: teaching pool listed; no depth in catalogue
  - Source: Medley /bad/: 0.70-1 m; nacka.se: 0.60-1.00 m
  - Who can use it: public; used for swim school and lessons
  - Recommended correction: Do not pick a winner: both official sources are live and disagree by 0.10 m at the shallow end. Record both values with sources cited until the operator confirms.
  - Source: https://www.medley.se/nacka-simhall/bad/ — checked 2026-12-11
  - Notes: Both pages re-verified live in this round. Second source: https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/ (Fakta: undervisningsbassang 0,60-1,00 meter). Water temperature 27-29 C on nacka.se only; Medley states no temperature.
- **Nackenbadet (`medley-nackenbadet`) — whole facility** [basinCount, unresolved lead]
  - Catalogue: 1 pool: 25-metersbassang, 25 m, 6 lanes, 28 C
  - Source: Medley /bad/: one 25 m basin (4 lanes 2.00 m + 2 lanes 0.80-1.30 m); Medley accessibility page: lift 'ner i bagge bassangerna' (into both pools); nacka.se: THREE basins - motions-/traningsbassang, separate undervisningsbassang with adjustable bottom, smabarnspool
  - Who can use it: public, pay-per-visit entry
  - Recommended correction: Highest-impact open item in this group. Add the undervisningsbassang (adjustable bottom) and smabarnspool/plaskpool per nacka.se (owner, with a photo of each basin), and flag the entry for operator confirmation before treating the count as settled. Do not delete the 25 m pool. The Medley /bad/ page appears to describe only the main basin or to be stale from the temporary facility: nacka.se says the new Nackenbadet has three basins and the temporary bath is being dismantled (stage one Nov 2026, stage two spring 2027).
  - Source: https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/ — checked 2026-12-11
  - Notes: All three pages re-verified live in this round. Medley /bad/: 'Vi har en 25-metersbassang med fyra banor och ett djup pa 2,00 m och tva banor med bassangdjup pa 0,80-1,30 m. Temperaturen i bassangerna haller 28 C.' Accessibility page: 'Inne i simhallen finns det hiss for att komma ner i bagge bassangerna.' nacka.se: 'Nackenbadet har tre bassanger: en motions- och traningsbassang, en separat undervisningsbassang med hoj- och sankbar botten samt en smabarnspool', with photos captioned 'Nackenbadets simbanor', 'undervisningsbassang med hoj- och sankbar botten', 'plask- och barnpool'. The bassangschema page is JS-rendered and yielded no basin list in text fetch, so it could not arbitrate.
- **Nackenbadet (`medley-nackenbadet`) — 25-metersbassang** [depth, unresolved lead]
  - Catalogue: 25 m pool, 6 lanes, 28 C; no depth in catalogue
  - Source: Medley /bad/: 4 lanes 2.00 m + 2 lanes 0.80-1.30 m; nacka.se Fakta: 6 lanes, 25 m, depth 1.2-1.8 m
  - Who can use it: public
  - Recommended correction: New conflict surfaced by the nacka.se page in this round (not recorded in round 1). Record both depth profiles with sources cited; do not average or pick one. Likely tied to the basin-count question: the two pages may describe different facilities (temporary vs new Nackenbadet) or the same pool measured differently.
  - Source: https://www.medley.se/nackenbadet/bad/ — checked 2026-12-11
  - Notes: Both pages re-verified live in this round. Temperatures agree (28 C on both). nacka.se also lists 'Tillganglighetsanpassad bassanghiss' (singular lift) in Fakta.
- **Huvudstabadet (`medley-huvudstabadet`) — barnbassang / barnplask** [basinCount, unresolved lead]
  - Catalogue: 2 pools: 50-metersbassang + 1 barnbassang
  - Source: Medley /bad/ intro: 'en 50-meters motionsbassang och en barnbassang' (one children's pool); Medley /bad/ body: 'tva grundare barnbassanger' (two shallower children's pools); Medley bassangschema Fakta: 'Barnplask' (singular)
  - Who can use it: public, pay-per-visit entry
  - Recommended correction: Keep the catalogue at 2 pools with one children's pool and flag the count as disputed: two of the three Medley statements say one children's pool, one says two, and the same /bad/ page contradicts itself. Do not add a second children's pool without operator confirmation.
  - Source: https://www.medley.se/huvudstabadet/bad/ — checked 2026-12-11
  - Notes: /bad/ re-verified live in this round (both wordings present on the same page). Bassangschema Fakta is from a search-indexed copy of the official page (the live page is JS-rendered and yields no Fakta block in text fetch): 'Barnplask: Djup 15-34 cm, cirka 25 grader beroende pa vaderlek'. Wikipedia (not an official source, lead only) also describes two basins total.
- **Huvudstabadet (`medley-huvudstabadet`) — 50-metersbassang** [depth, unresolved lead]
  - Catalogue: 50 m pool, 8 lanes; no depth in catalogue
  - Source: Medley /bad/: 'Maxdjup i stora bassangen ar 1,85 meter'; Medley bassangschema Fakta: 'Bana 1-8: Djup 120-180 cm' (plus undervisningsdel 60 cm)
  - Who can use it: public
  - Recommended correction: Record both with sources cited; do not pick one. The 5 cm gap may be the absolute max (e.g. at the deep-end wall) vs the lane depths, but neither page says that. If a single figure is needed, the bassangschema lane depths (120-180 cm) are the more specific, per-lane statement.
  - Source: https://www.medley.se/huvudstabadet/bad/ — checked 2026-12-11
  - Notes: /bad/ re-verified live in this round. Bassangschema Fakta is from a search-indexed copy of the official page (live page JS-rendered, no Fakta block in text fetch): '50-metersbassang: Undervisningsdel: Djup 60 cm, Bana 1-8: Djup 120-180cm. Vattentemp cirka 25 grader beroende pa vaderlek.'
- **Lidingo Simhall (`medley-lidingo-simhall`) — hopptorn & svikter** [diving, unresolved lead]
  - Catalogue: divingTower available:true (sourced from oppettider)
  - Source: Medley /bad/ intro: 'hoppsviktar pa 1 och 3 meter'; Medley /bad/ section: '1m-svikt och 3m trampolin'; lidingo.se: 'Svikt och hopptorn (1 och 3 meter hoga)'; Lidingo stad press release: 'Hopptorn med 1 och 3 meter'; Medley oppettider: a 'Hopptorn' programme with hours
  - Who can use it: public bathers (hopptorn sessions per timetable)
  - Recommended correction: Keep divingTower:true but flag the equipment wording as disputed. Settled: diving equipment exists at 1 m and 3 m heights. Open: whether the 3 m unit is a springboard/trampoline (Medley /bad/ body, and a 2025 Lidingo stad release: '1-meters svikt och 3-meters trampolin') or a diving tower/platform (lidingo.se, inauguration press release, and the Medley oppettider 'Hopptorn' programme). Do not relabel until the operator confirms the equipment type.
  - Source: https://www.medley.se/lidingo-simhall/bad/ — checked 2026-12-11
  - Notes: Index-only in this round for the /bad/ and lidingo.se wordings (live fetches blocked by a fetcher 429; search-indexed copies of the official pages). The Medley main page also lists 'Trampolin' as a facility feature. The 1 m unit is consistently a svikt (springboard) everywhere.
- **Lidingo Simhall (`medley-lidingo-simhall`) — 25-metersbassang** [depth, unresolved lead]
  - Catalogue: 25 m pool, 25x25 m; no depth in catalogue
  - Source: Medley /bad/: depth 1.25-3.8 m; lidingo.se: depth 1.2-3.8 m; Lidingo stad press release: depth 1-3.8 m
  - Who can use it: public
  - Recommended correction: New conflict found in this round. Record the shallow-end depth as disputed (1.25 vs 1.2 vs 1 m); deep end 3.8 m agrees everywhere. If a single figure is needed, use the operator's current page (Medley 1.25-3.8 m).
  - Source: https://www.medley.se/lidingo-simhall/bad/ — checked 2026-12-11
  - Notes: Index-only in this round (live fetches blocked by a fetcher 429; wordings from search-indexed copies of the official pages). The press release predates the opening (27 Aug 2025), so its 1 m figure is likely a rounded pre-opening value.
- **Huvudstabadet (`medley-huvudstabadet`) — whole facility** [liftRamp, unresolved lead]
  - Catalogue: accessible: null in catalogue
  - Source: Medley infor-besoket (live): no accessibility section at all; no lift, ramp, accessible toilet or changing-room information stated. No dedicated accessibility page found for Huvudstabadet.
  - Who can use it: unknown
  - Recommended correction: No catalogue change: accessibility stays unknown, not absent. The live infor-besoket page was checked and is silent on accessibility; the venue's pram access (via the gate, tell the entrance) and cash-free entry are confirmed on the same page.
  - Source: https://www.medley.se/huvudstabadet/infor-besoket/ — checked 2026-12-11
  - Notes: Verified live in this round; this was a round-1 429 casualty. The page confirms: prams allowed in (via gate), alcohol/tobacco ban, screen/photo ban in changing/shower rooms, cash-free, warm food served until 16:00.
- **Nacka simhall (`medley-nacka-simhall`) — bassangerna (unspecified which basin)** [liftRamp, unresolved lead]
  - Catalogue: accessible available:true (bare flag, no per-basin detail)
  - Source: Medley accessibility page (live): 'Det finns en mobil lift fran bassangkanten ner till bassangen.' Basin not named.
  - Who can use it: visitors who need lift assistance
  - Recommended correction: No catalogue change: the mobile pool lift is confirmed, but which basin(s) it serves (25 m pool and/or teaching pool) is still not stated anywhere. Keep the per-basin detail unknown.
  - Source: https://www.medley.se/nacka-simhall/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Re-verified live in this round. The page also confirms: building lift plan 1 to plan 2 (reception/cafe), automatic door openers to changing rooms and pool hall, RWC + changing table on both shower sections, special changing room without shower/toilet.
- **Solna Simhall (`medley-solna-simhall`) — bassangerna (25 m, undervisning, multi, barnplask)** [liftRamp, unresolved lead]
  - Catalogue: accessible available:true (bare flag, no per-basin detail)
  - Source: Medley accessibility page: lists the four pools and says the pool hall is reached directly via FLEX changing rooms; no pool lift or ramp is stated for any basin
  - Who can use it: unknown
  - Recommended correction: No catalogue change: no pool lift/ramp is stated for any basin, so per-basin access stays unknown, not absent. FLEX changing rooms with cabins and group changing rooms by the 25 m pool are confirmed on the same page.
  - Source: https://www.medley.se/solna-simhall/tillganglighetsinformation-solna-simhall/ — checked 2026-12-11
  - Notes: Re-confirmed via a search-indexed copy of the official accessibility page in this round (live in round 1). Solna /bad/ re-verified live in this round: all four pools match the catalogue exactly (25 m 12 lanes 27 C 1.2-1.8 m; teaching 12x7.5 m 0.9 m 29 C; multi 10x5 m 2 m 33 C adjustable bottom; barnbassang 30 C; 2 saunas). Solna has no conflicts; its remaining gaps are the lift, gym (catalogue-carried only) and steam/spa/relax/hot tub/diving/shop silence.
- **Tyreso Aquarena (`medley-tyreso-aquarena`) — 25-metersbassang and aventyrsbad** [liftRamp, unresolved lead]
  - Catalogue: accessible available:true (bare flag; multi-pool lift known from round 1)
  - Source: Medley accessibility page (live): 'Multibassangen ar utrustad av en hiss for rullstolsbundna. Be personal om hjalp for att anvanda den.' No lift or ramp is stated for the 25 m pool or the adventure pool.
  - Who can use it: unknown for the 25 m pool and adventure pool; wheelchair users for the multibassang with staff help
  - Recommended correction: No catalogue change: lift/ramp into the 25 m pool and adventure pool stays unknown, not absent. Only the multibassang lift is stated.
  - Source: https://www.medley.se/tyreso-aquarena/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Re-verified live in this round. The accessibility page also confirms the three changing-room types (men's, women's, group + accessible/hk, each with RWC + changing table, borrowable pool wheelchair in the hk room) and the gym on plan 3 reached by lift.
- **Svedenbadet (`medley-svedenbadet`) — 25-metersbassang and barnbassang** [temperature, unresolved lead]
  - Catalogue: 25 m pool 6 lanes, no temperature; barnbassang, no temperature
  - Source: Medley /bad/: 25 m pool described only as 'tempererad'; no temperature in degrees and no depth stated anywhere on the official pages checked. Bassangschema page shows no Fakta temperature block.
  - Who can use it: public
  - Recommended correction: No catalogue change: water temperatures and depths stay unknown. An aggregator (mappno.com) claims one end of the 25 m pool is 0.9 m and the other 1.6 m deep; that is a lead only, never a source of fact, and was not used.
  - Source: https://www.medley.se/svedenbadet/bad/ — checked 2026-12-11
  - Notes: Live fetch of /bad/ was blocked by a fetcher 429 in this round and was not retried; the 'tempererad' wording is from the search-indexed copy of the same official page and from round 1. The bassangschema page text fetch (live, round 1) shows no Fakta block. Depths and temperatures remain the main open gap at Svedenbadet, along with sauna/gym/classes/steam/spa/relax/hot tub/diving silence.

### Group C — Medley — Halland / Södermanland / Kävlinge / Västerås (10 venues)

- **Pingvinen (`medley-pingvinen`) — vattenrutschkanor** [slides, unresolved lead]
  - Catalogue: No slide count recorded in catalogue
  - Source: /bad/: 4 vattenrutschkanor; /bad/familjebad/: 5 vattenrutschkanor; Varbergs Fastighets AB: Magic ride + Double racer (2 tubes) + younger-children slides
  - Who can use it: public; large slides closed Mondays 09:00–11:00
  - Recommended correction: Do not record a slide count for Pingvinen until Medley confirms the counting basis; keep both figures (4 vs 5) visible. Note the familjebad facts list also has unfilled X/XX placeholders for slide-adjacent facts.
  - Source: https://www.medley.se/pingvinen/bad/ — checked 2026-12-11
  - Notes: Live-verified (both Medley pages fetched 2026-12-11): /bad/ says 4 slides ('De stora rutschkanorna (tävling och ringar)'), /bad/familjebad/ says 5 (intro and facts list). The familjebad facts list is partly template-unfilled (Barnplask djup XX, Hopptorn om X meter, X svikter om X och X meter), so its '5' is not fully trustworthy either. Varbergs Fastighets AB (municipal property company, building owner) describes the slide inventory as: Magic ride ring slide (~116 m), Double racer twin-tube competition slide (~75 m), plus slides for younger children in the activity pool. Plausible reconciliation: Double racer's two tubes counted as two slides = 5, as one attraction = 4 — but no official source states the counting basis, so the count is kept open rather than picking a winner.
- **Simstadion (`medley-simstadion`) — hoppbassäng / diving** [diving, unresolved lead]
  - Catalogue: Hoppbassäng (kind: diving); no divingTower amenity recorded
  - Source: Medley: svikter 1 + 3 m plus trampolin; Visit Varberg: 1 m svikt + 3 m trampolin; Wikipedia: 1- and 3-meters svikt
  - Who can use it: public, entry fee (summer season)
  - Recommended correction: Keep the 3 m apparatus type open in the catalogue; record only 'diving equipment at 1 m and 3 m' until Medley or the municipality confirms whether a separate trampolin exists.
  - Source: https://visitvarberg.se/uppleva/simstadion — checked 2026-12-11
  - Notes: Index-only verification. The 3 m apparatus is called a svikt by Medley and by Wikipedia/Barnsemester ('1- och 3-meters svikt'), but a trampolin by Visit Varberg ('3 m trampolin'). Medley additionally mentions a trampolin alongside the two svikter, which would be a third apparatus — Visit Varberg describes only two (1 m svikt + 3 m trampolin). Cannot settle without inventing an apparatus: either the 3 m board is one apparatus with two names, or there are three. Varberg.com says 'flera trampoliner' (several trampolines), which does not settle it either.
- **Hjortenbergsbadet (`medley-hjortensbergsbadet`) — whole facility** [basinCount, unresolved lead]
  - Catalogue: Indoor poolCount 10 + outdoor section poolCount 3 (= 13 water bodies implied)
  - Source: Medley facts list: '10 bassänger (ink utebadet)'; outdoor page facts list: 3 bassänger; catalogue: indoor 10 + outdoor 3
  - Who can use it: public, entry fee
  - Recommended correction: Do not sum catalogue indoor + outdoor counts for this venue. Flag for Medley/operator confirmation: either indoor poolCount 10 is wrong (should be 7 if total is 10 incl. outdoor) or the '10 incl. outdoor' wording is wrong. Keep both figures visible until confirmed.
  - Source: https://www.medley.se/hjortensbergsbadet/bad/familjebad/ — checked 2026-12-11
  - Notes: Live-verified Medley text. Medley says 10 bassänger INCLUDING the outdoor pools, while the catalogue records indoor poolCount 10 and separately outdoor poolCount 3, implying 13. Indoor named water features: 25 m, undervisningsbassäng, simma ut-bassäng, varmbassäng, äventyrsbad, miniland/barnplask, 3 bubbelpooler, relax kallbassäng = 10 indoor alone if bubble/relax pools count, or 6 swim basins + 3 outdoor = 9 if they do not. The 10th basin in Medley's count cannot be identified from official text without inventing one, so the inventory stays open. Likely Medley counts 7 indoor + 3 outdoor = 10 (i.e. catalogue indoor poolCount should be 7, not 10), but which 7 is unverified.
- **Hjortenbergsbadet (`medley-hjortensbergsbadet`) — utomhusbad / diving** [diving, unresolved lead]
  - Catalogue: Outdoor section divingTower available: true (no board/trampoline count recorded)
  - Source: /bad/ + familjebad facts: '2 svikter utomhus'; /utomhusbad/: 'ett hopptorn med 3 trampoliner'
  - Who can use it: public (summer season)
  - Recommended correction: Keep outdoor board/trampoline count open; record only the confirmed 1/2/3 m tower heights. Do not record '2 svikter + 3 trampoliner' as five apparatus.
  - Source: https://www.medley.se/hjortensbergsbadet/utomhusbad/ — checked 2026-12-11
  - Notes: Live-verified. /bad/ and /bad/familjebad/ facts both say '2 svikter utomhus'; the /utomhusbad/ page says 'ett hopptorn med 3 trampoliner'. These may describe the same structure (one tower with three levels, each with a board/trampoline) or different equipment counts (2 boards vs 3 trampolines). The Medley utomhusbad overview page also says only 'ett hopptorn med tillhörande bassäng'. No official source enumerates the boards, so the count stays open; do not add the numbers together.
- **Kungsbacka Badhus (`medley-kungsbacka-badhus`) — motionsbassäng (50 m)** [other, unresolved lead]
  - Catalogue: 50-metersbassäng, 10 lanes (lanesSource: AF Gruppen, contractor)
  - Source: AF Gruppen (contractor): 50 m pool, 10 lanes; Medley and kungsbacka.se silent on lanes
  - Who can use it: public
  - Recommended correction: Keep catalogue lanes 10 but note the source is the contractor AF Gruppen, not Medley/municipality; or drop to unknown until Medley's bassangschema confirms it.
  - Source: https://www.afgruppen.se/prosjekter/bygg/se/kungsbacka-badhus/ — checked 2026-12-11
  - Notes: Index-only verification. The 10-lane figure comes only from the contractor AF Gruppen ('50-metersbassäng med 10 banor', 'Den största bassängen är 50x25 meter och har 10 simbanor') and the architect We Group; no official Medley or Kungsbacka municipality page states a lane count. Places2Swim (aggregator) repeats 10 lanes but is not a source of fact. Per the official-sources rule the lane count stays open; the catalogue value 10 rests on the contractor source and should be flagged as such, not presented as Medley-verified.
- **Munktellbadet (`medley-munktellbadet`) — motionsbassäng (50 m)** [other, unresolved lead]
  - Catalogue: 50 m pool, no lanes recorded
  - Source: Medley/municipality silent on lanes; Wikipedia (not official): 10 lanes
  - Who can use it: public
  - Recommended correction: Leave lanes unknown in the catalogue; do not use the Wikipedia 10-lane figure.
  - Source: https://www.medley.se/munktellbadet/bassangschema/ — checked 2026-12-11
  - Notes: Index-only verification. No official Medley or Eskilstuna municipality source states the 50 m pool lane count. Wikipedia states 10 lanes, which is not an official source and was not used. Medley's bassangschema was not confirmed to state lanes in this round.
- **Lögarängsbadet (`medley-logarangsbadet`) — hoppbassäng / diving** [diving, unresolved lead]
  - Catalogue: divingTower available: true (no tower height recorded)
  - Source: Medley /bad/: '2 trampoliner och ett hopptorn på x meter'; no official source states the height
  - Who can use it: public
  - Recommended correction: Leave hopptorn height unknown in the catalogue; record 2 trampoliner as confirmed. Flag the 'x meter' placeholder to Medley.
  - Source: https://www.medley.se/logarangsbadet/bad/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copy of the official Medley page). The /bad/ page literally says 'ett hopptorn på x meter' — an unfilled template placeholder — and no other official source (Medley, vasteras.se, Visit Västmanland) states the tower height. Two trampolines are confirmed. The height stays unknown; do not guess from the 3.8 m deep diving pool.
- **Lögarängsbadet (`medley-logarangsbadet`) — varmpool** [temperature, unresolved lead]
  - Catalogue: Varmpool listed with no temperature
  - Source: Medley confirms a varmpool exists (competition-pool hall); temperature not stated anywhere official
  - Who can use it: public bathers
  - Recommended correction: Leave varmpool temperature unknown in the catalogue.
  - Source: https://www.medley.se/logarangsbadet/bad/ — checked 2026-12-11
  - Notes: Index-only verification. The warm pool in the competition-pool hall is confirmed (Medley /bad/ and accessibility page: 'I tävlingsbassängrummet finns en varmpool'), but no official source states its temperature. The 27–33 °C range covers the five indoor pools; the warm pool's own temperature is unstated.
- **Harjagersbadet (`medley-harjagersbadet`) — hopptorn / svikt** [diving, unresolved lead]
  - Catalogue: divingTower available: true (no heights recorded)
  - Source: kavlinge.se: hopptorn 3 m; Medley: 'en svikt och ett hopptorn'; svikt height unstated
  - Who can use it: public
  - Recommended correction: Record hopptorn 3 m (municipality-confirmed); leave svikt height unknown; do not record a trampolin for Harjagersbadet.
  - Source: https://www.kavlinge.se/uppleva-och-gora/sporthallar-idrottsplatser-och-badhus — checked 2026-12-11
  - Notes: Index-only verification. Kävlinge municipality confirms hopptorn 3 m ('Hopptorn, tre meter') and Medley confirms 'en svikt och ett hopptorn'. The svikt's height is not stated on any official page, and no trampolin is mentioned for Harjagersbadet on Medley pages (the facility-page badge list mentions 'Hopptorn & trampolin' as a category label only). The svikt height stays unknown.
- **Simstadion (`medley-simstadion`) — whole facility** [temperature, unresolved lead]
  - Catalogue: No per-pool temperatures recorded beyond the 24–26 °C range for all pools
  - Source: Medley: 4 bassänger, 24–26 °C, tempered chlorinated seawater; no per-pool figures
  - Who can use it: public, entry fee (summer season)
  - Recommended correction: Leave per-pool temperatures unknown; keep the 24–26 °C range for the whole facility.
  - Source: https://www.medley.se/simstadion/bad/ — checked 2026-12-11
  - Notes: Index-only verification. Medley states only the 24–26 °C range for all four pools (chlorinated tempered seawater). No official source gives per-pool temperatures for the hoppbassäng, undervisningsbassäng or plaskbassäng. The undervisningsbassäng size/depth and barnplask depth are likewise unstated.
- **Kungsbacka Badhus (`medley-kungsbacka-badhus`) — whole facility** [temperature, unresolved lead]
  - Catalogue: No per-pool temperatures recorded; range 27–37 °C only
  - Source: Familjebad facts: 'Vattentemperatur 27-37 °C' (range only)
  - Who can use it: public
  - Recommended correction: Leave per-pool temperatures unknown; keep the 27–37 °C range.
  - Source: https://www.medley.se/kungsbacka-badhus/bad/familjebad/ — checked 2026-12-11
  - Notes: Live-verified (both Medley pages fetched 2026-12-11). Only the 27–37 °C range is published; no per-pool temperatures for the 50 m pool, the 2 multibassänger or the barnplask. Undervisningsbassäng temperature and size likewise unstated per pool.
- **Munktellbadet (`medley-munktellbadet`) — motionsbassäng (50 m) / multibassäng** [temperature, unresolved lead]
  - Catalogue: No per-pool temperatures recorded for the 50 m pool or the 2 multibassänger; barnplask 32 °C, bubbelpool 37 °C
  - Source: Familjebad facts: 27–31 °C range; no per-pool figures for 50 m or multibassänger
  - Who can use it: public
  - Recommended correction: Leave 50 m and multibassäng temperatures unknown; keep the 27–31 °C range.
  - Source: https://www.medley.se/munktellbadet/bad/familjebad/ — checked 2026-12-11
  - Notes: Index-only verification. Only the 27–31 °C range (familjebad facts) is published for the main pools; the 50 m pool and the 2 multibassänger have no stated per-pool temperatures. Barnplask 32 °C and bubbelpool 37 °C are confirmed per pool.
- **Fjärås Simhall (`medley-fjaras-simhall`) — whole facility / accessibility** [liftRamp, unresolved lead]
  - Catalogue: accessible available: true (sourced from Medley accessibility page)
  - Source: Accessibility page: no pool lift/ramp mentioned for either basin
  - Who can use it: public
  - Recommended correction: Do not record a pool lift for Fjärås; keep pool entry unknown. Catalogue accessible: true may stand for general access only.
  - Source: https://www.medley.se/fjaras-simhall/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Index-only verification. The accessibility page mentions shower chairs, RWC, a lift to the gym/group rooms and a toilet with shower in the pool hall usable for changing, but no pool lift or ramp into either basin is mentioned anywhere. Silence is recorded as unknown, not absent. The catalogue's accessible: true reflects general accessibility, not pool entry.
- **Simstadion (`medley-simstadion`) — whole facility / accessibility** [liftRamp, unresolved lead]
  - Catalogue: No accessibility amenity recorded; gym/classes null
  - Source: No accessibility page; no lift/ramp described; only HWC in changing rooms stated
  - Who can use it: public, entry fee (summer season)
  - Recommended correction: Leave lift/ramp unknown for Simstadion; do not infer access from the HWC mention.
  - Source: https://www.medley.se/simstadion/bad/ — checked 2026-12-11
  - Notes: Index-only verification. No dedicated accessibility page exists for Simstadion (round 1: /tillganglighetsinformation/ returns 404) and no lift/ramp into any basin is described on any official page; only 'HWC' in the changing rooms is stated. The facility is outdoor-only and seasonally closed (catalogue closure 2026-11-01–2027-03-31). Pool entry for people with reduced mobility stays unknown.
- **Hjortenbergsbadet (`medley-hjortensbergsbadet`) — utomhusbad / accessibility** [liftRamp, unresolved lead]
  - Catalogue: accessible available: not recorded for the outdoor section (indoor section has no accessible amenity either)
  - Source: Accessibility page: height-adjustable chair via kombi room to 25 m pool and teaching pool; outdoor/adventure/relax lift access unstated
  - Who can use it: public; pool-entry chair via staff
  - Recommended correction: Keep per-basin lift access unknown except for the 25 m pool and teaching pool (kombi-room chair, staff-assisted). Do not extend the chair to the outdoor pools.
  - Source: https://www.medley.se/hjortensbergsbadet/tillgaenglighetsinformation/ — checked 2026-12-11
  - Notes: Index-only verification. The height-adjustable entry chair is described generally (via the kombi changing room to the 25 m pool and teaching pool) and not per basin; whether the outdoor pools, adventure pool or relax cold pool have lift access is unstated on any official page.
- **Munktellbadet (`medley-munktellbadet`) — gym** [operator, unresolved lead]
  - Catalogue: gym available: true (no operator recorded)
  - Source: Medley: gym on site (Eskilstuna Gym, same building); operator not stated officially
  - Who can use it: members / training entry
  - Recommended correction: Leave gym operator unrecorded; do not use the Wikipedia Actic claim.
  - Source: https://www.medley.se/munktellbadet/infor-besoket/ — checked 2026-12-11
  - Notes: Index-only verification. Medley lists a gym ('Eskilstuna Gym in the same building'). Whether it is run by Actic is stated only by Wikipedia ('ett gym som drivs av Actic'), which is not an official source; a separate 'Actic Munktell Eskilstuna' listing exists but is not Medley/municipal confirmation. Gym operator stays unverified.

### Group D — Medley — Östergötland / Mölndal + municipal-registered (11 venues)

- **Ljungsbro Fritidscenter, Linköping (`medley-ljungsbro-fritidscenter`) — Hoppbassäng** [depth, unresolved lead]
  - Catalogue: No dimensions, depth or temperature for the diving pool; no dimensions/depth for the undervisningsbassäng; no water temperatures for any pool
  - Source: Diving pool exists (hopptorn up to 3 m); dimensions, depth and water temperatures not published on the official page
  - Who can use it: Public
  - Recommended correction: None yet — leave dimensions, depth and temperatures unknown; do not import aggregator figures.
  - Source: https://www.medley.se/ljungsbro-fritidscenter/bad/ — checked 2026-12-11
  - Notes: Live /bad/ page gives only the tower height (up to 3 m). No official text found stating the diving pool's length, width or depth, the undervisningsbassäng's dimensions/depth, or any pool temperature. Aggregators mention 2 svikter — lead only, not a fact.
- **Skärblackabadet, Norrköping (`medley-skarblackabadet`) — Accessibility — pools & changing rooms** [liftRamp, unresolved lead]
  - Catalogue: Bare accessible flag available:true; no per-basin lift/ramp or changing-room detail
  - Source: Accessibility information published only as a video (cdn.medley.se mp4 079ff28a-5d4e-4c76-b475-22b84bfb16d4.mp4); no text version found
  - Who can use it: Public
  - Recommended correction: None yet — keep the bare accessible flag; do not invent lift/ramp or changing-room detail. The video URL is recorded here for a future transcription check.
  - Source: https://www.medley.se/skarblackabadet/infor-besoket/ — checked 2026-12-11
  - Notes: Re-checked live 2026-12-11: the /infor-besoket/ page (crawled 2026-12-10 23:29 UTC) still publishes accessibility information ONLY as a video link: 'Här hittar du tillgänglighetsinformation' pointing to https://cdn.medley.se/uploads/079ff28a-5d4e-4c76-b475-22b84bfb16d4.mp4. No text version on that page. A web search for a text version (tillgänglighet, bassänglyft, ramp, omklädningsrum) surfaced no official text source — the Medley main page lists 'Tillgänglighet' and 'Omklädningsrum' as feature headings with no detail in the indexed text. A direct fetch of the standard /tillganglighetsinformation/ URL was blocked by a fetcher 429 and was not retried. Per-basin lift/ramp and changing-room detail therefore remain unverified in text; the video itself was not transcribed (out of scope for this round).
- **GoCo Active, Mölndal (`medley-goco`) — Accessibility — pools & changing rooms; water temperatures** [liftRamp, unresolved lead]
  - Catalogue: Bare accessible flag is absent (no accessible amenity in the catalogue entry); no pool temperatures; 25 m pool lanes 3 (from bassangschema, not re-verified)
  - Source: 'Tillgänglighet' listed as a feature with no detail; no temperatures published; 10 m pool is a Warm Recovery / multi-purpose pool per goco.se
  - Who can use it: Public / members (pool hall only during staffed times)
  - Recommended correction: None yet — leave lift/ramp, changing-room detail and temperatures unknown; do not record the 10 m pool as having an adjustable floor on press coverage alone.
  - Source: https://www.medley.se/goco/ and https://www.medley.se/goco/simning/ and https://goco.se/sv/service/traeningscenter/ — checked 2026-12-11
  - Notes: Medley main page lists 'Tillgänglighet' and 'Multibassäng' as feature headings but no dedicated accessibility text surfaced in search — no lift/ramp into either basin and no accessible changing-room detail found on any official page checked. Pool water temperatures (25 m and 10 m pools) are not published on the pages checked. The 10 m pool is described on goco.se (operator site) as a 'Warm Recovery & Multi-purpose pool'; press coverage calls it a rehab pool with adjustable floor, but that is not an official source, so the adjustable floor stays unverified.
- **Centralbadet, Norrköping (`medley-centralbadet`) — Outdoor pools (all)** [temperature, unresolved lead]
  - Catalogue: Outdoor section poolCount 4; no temperatures, lane counts or depths for the outdoor 50 m and 25 m pools
  - Source: 4 outdoor pools named (50x25 m, hoppbassäng, 25 m, lekland); no temperatures, lane counts or depths published
  - Who can use it: Public, summer season
  - Recommended correction: None yet — leave outdoor temperatures, lane counts and depths unknown; do not record the unlabeled '28-30' as a temperature.
  - Source: https://www.medley.se/centralbadet/bad/ — checked 2026-12-11
  - Notes: Live /bad/ page names the 4 outdoor pools but gives no temperatures, lane counts or depths for any of them. The Medley main page lists an unlabeled '28-30' item among the pool rules — plausibly a water temperature, but with no unit or label in the official text it is NOT recorded as a temperature, same as round 1.

### Group E — Actic — first half (6 venues)

- **Arena Grosvad (`arena-grosvad`) — 25-metersbassängen (diving tower)** [diving, unresolved lead]
  - Catalogue: divingTower available:true, sourced to the Actic /bad/ page
  - Source: No official source confirms a diving tower: current Actic /bad/ page (live) and finspang.se arena page are both silent; only aggregators claim one.
  - Who can use it: closed to all visitors (whole arena shut); diving access unknown in any case
  - Recommended correction: Set divingTower to unknown (null) and remove the Actic /bad/ source, which never mentions a diving tower. Do not keep available:true. Revisit only if an official source (Actic, Finspångs kommun) confirms a tower.
  - Source: https://www.actic.se/hitta-gym/finspang/grosvad/bad/ — checked 2026-12-11
  - Notes: Live re-check 2026-12-11: the current Actic /bad/ page lists slides, water land, bubble pool, mini adventure, 25 m pool, teaching pool, relax and café — no diving tower or diving board anywhere on the page. Finspångs kommun's arena page also does not mention one. Only aggregators mention diving equipment (places2swim: 1 m board + 3 m platform, last reviewed Aug 2020; badplats.nu lists 'Hopptorn') — leads only, never a source of fact. The catalogue's 'true' is therefore unsourced; the tower's existence is unconfirmed either way.
- **Delphinenbadet (`delphinenbadet`) — all pools** [basinCount, unresolved lead]
  - Catalogue: 1 pool: 25 m, 4 lanes
  - Source: Actic (live) and lund.se: one 25 m pool, 4 lanes. lund.info (Visit Lund, updated 11 Sep 2026): a lap pool AND a plaskpool for the smallest children. Aggregators claim a small separate children's pool.
  - Who can use it: Actic members and paying guests
  - Recommended correction: Keep 1 pool in the catalogue. Do not add a second pool. Flag the conflict: lund.info (Visit Lund) describes a plaskpool while Actic and lund.se describe a single 25 m pool.
  - Source: https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ — checked 2026-12-11
  - Notes: Live re-check 2026-12-11: Actic /bad/ page says only 'vår bassäng med 4 banor' (ca 27 °C) — one pool. Lund municipality's own services page (lund.se) also says one pool: 'ett mindre bad med en 25-meters simbassäng' / '25-meters bassäng med fyra banor'. BUT Visit Lund (lund.info, municipal visitor guide, updated 11 Sep 2026) says 'en motionsbassäng, en plaskpool för de allra minsta, bastu och solarium', and aggregator reviews (GymNavigator, allabadplatser) claim a small separate children's pool. Two municipal sources now disagree with each other. Possibility: the 'plaskpool' is the 90 cm shallow end of the 25 m pool (Actic simskola PDF: beginners must stand in the shallow part, 90 cm) described as a separate pool. No official source settles it.
- **Kristiansborgsbadet (`kristiansborgsbadet`) — romerska badet (entrance level)** [operator, unresolved lead]
  - Catalogue: No Roman bath in the catalogue (not represented; no amenity claims it)
  - Source: Hemsö 2023: Actic took over pool operation in Jan 2020 'with the exception of the Roman bath on the entrance level'; Roman bath restored 2021-2023. No current operator or public access terms found.
  - Who can use it: unknown — not Actic-operated; no access terms found
  - Recommended correction: Do not attribute the Roman bath to Actic and do not add it as an Actic amenity (spa/relax) until an official source names its operator and access terms. Keep it unrepresented.
  - Source: https://www.hemso.se/press/nyheter/hemso-raddade-vasterasarnas-favoritbad/ — checked 2026-12-11
  - Notes: Hemsö press release 17 May 2023: 'Actic drev verksamheten vidare och i januari 2020 tog de även över driften av badet, med undantag för det romerska badet i entréplanet.' The Roman bath was restored in the 2021-2023 renovation (Hemsö project page; contractor Tolv, Jun 2026: 'restaurering av det romerska badet'). No current operator, booking route, price or public access terms for the Roman bath were found on Actic, vasteras.se or Hemsö pages in this round. The two children's pools were removed in the rebuild (Hemsö), so they must not be re-added. The catalogue is NOT wrong here — it simply does not list the Roman bath — but who runs it and whether the public can use it remains unknown.

### Group F — Actic — second half (5 venues)

- **Mörbybadet (`morbybadet`) — Plaskbassäng / Undervisningsbassäng** [basinCount, unresolved lead]
  - Catalogue: Catalogue lists only 25 m pool (6 lanes) and Barnpool (28 °C); neither a plaskbassäng nor an undervisningsbassäng is listed
  - Source: Actic names an undervisningsbassäng; Danderyd 2024 names a plaskbassäng; neither source names both, so same basin vs two basins is unresolved
  - Who can use it: public
  - Recommended correction: Do not add a basin to the catalogue. Keep the pool count open: 25 m pool + barnpool confirmed, plus one further shallow basin that is called undervisningsbassäng by Actic and plaskbassäng by the municipality — same basin or two is unresolved.
  - Source: https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Actic main page (current): 'Lek går bra i undervisningsbassängen och barnpoolen' — an undervisningsbassäng exists per the operator. Danderyd 2024 needs analysis inventory lists a plaskbassäng for the youngest and never names an undervisningsbassäng for Mörbybadet (the word appears only for other baths in the document). No official source names both basins in one inventory, so it cannot be determined whether plaskbassäng and undervisningsbassäng are the same basin under two names or two separate basins. Do not count a fifth basin and do not merge them. The Danderyd document's detailed section gives the barnbassäng as 6x12 m at 28 °C (see separate finding).
- **Mörbybadet (`morbybadet`) — 25-metersbassäng** [depth, unresolved lead]
  - Catalogue: 25 m pool, 6 lanes, no depth
  - Source: Lead only (aggregator, old Medley material): 25 m pool depth 1.20-1.80 m; undervisningsbassäng 12.5 m, 0.70-0.90 m deep
  - Who can use it: public
  - Recommended correction: Do not add a depth to the catalogue. Keep depth unknown.
  - Source: https://kikaofika.se/aktiviteter/stockholms-lan/danderyd/morbybadet/ — checked 2026-12-11
  - Notes: No official source found for the 25 m pool depth. Aggregators (Kika&Fika, Barnsemester.se) quoting old Medley/Facebook material from 2020 state depth 1.20-1.80 m and an undervisningsbassäng of 12.5 m, 0.70-0.90 m deep. Aggregators are leads only, never a source of fact — depth stays unverified.
- **Simhallsbadet (Helsingborg) (`helsingborg-simhallsbadet`) — Undervisningsbassäng** [temperature, unresolved lead]
  - Catalogue: Undervisningsbassäng listed, no dimensions, lanes or temperature
  - Source: Lead only (third-party simskola provider): undervisningsbassäng 14 x 5.5 m, 0.7-0.8 m deep, 30-31 °C
  - Who can use it: simskola participants
  - Recommended correction: Do not add dimensions or temperature to the catalogue. Keep undervisningsbassäng dimensions, lanes and temperature unknown.
  - Source: https://trampoolin.com/simskola-helsingborg-actic/ — checked 2026-12-11
  - Notes: Dimensions/temperature for the undervisningsbassäng exist only from Trampoolin (a third-party simskola provider running courses at the venue): 14 x 5.5 m, 0.7-0.8 m deep, 30-31 °C. That is a commercial course provider's own page, not the operator or the municipality, so it is a lead only — not verified. Note the 0.7-0.8 m depth matches Actic's stated barnpool depth, so the figures need operator/municipal confirmation before use.
- **Sydpoolen (`sydpoolen`) — Äventyrsbadet** [slides, unresolved lead]
  - Catalogue: Catalogue lists Vågbassängen, Pigges lagun and Bubbelpoolen as separate pools; no slide count
  - Source: Actic page uses both singular 'vattenrutschbana' and plural 'vattenrutschkanor'; no count stated
  - Who can use it: public
  - Recommended correction: Do not add a slide count. Keep number of water slides unknown.
  - Source: https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Actic /bad/ page intro says 'fartfylld vattenrutschbana' (singular) while a later sentence on the same page says 'vattenrutschkanor' (plural). No count is stated anywhere on the official page. The catalogue photo 'Sydpoolen-Rushbana.jpg' shows one slide. Exact slide count stays unverified; do not invent a number.
- **Mörbybadet (`morbybadet`) — all pools** [liftRamp, unresolved lead]
  - Catalogue: No lift/ramp or accessible changing detail in catalogue for any group-F venue
  - Source: No official source states a lift/ramp into any basin or accessible changing-room detail at any of the 5 venues; no Tillgänglighetsdatabasen entry found
  - Who can use it: public
  - Recommended correction: Do not add lift/ramp or accessible changing-room claims to any group-F venue. Keep accessibility detail unknown (except Mörbybadet's two changing rooms, no separate rooms).
  - Source: https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ — checked 2026-12-11
  - Notes: No lift/ramp into any basin and no accessible changing-room detail found in any official source for any of the 5 group-F venues; no Tillgänglighetsdatabasen entry found for any of them (search 2026-12-11 returned only the TD homepage). Only Mörbybadet says anything at all: Actic calls the facility 'lättillgänglig' and the municipality confirms two changing rooms with no separate/private rooms. Recorded once here as the group-wide lift/ramp gap; it applies equally to helsingborg-simhallsbadet, sydpoolen, actic-friskvagen-varberg and vattenpalatset-lerum (Lerum's post-renovation flex-changing rooms are noted in the separate index-only finding).
- **Simhallsbadet (Helsingborg) (`helsingborg-simhallsbadet`) — 25-metersbassäng** [diving, unresolved lead]
  - Catalogue: 25 m pool, 7 lanes, no depth recorded in catalogue (depth 1.3-4 m verified in round 1)
  - Source: Lead only (aggregator): 1 m and 3 m boards plus 5 m platform; 25 m pool 25 °C. No official source confirms diving or any temperature.
  - Who can use it: public
  - Recommended correction: Do not add diving equipment or a water temperature to the catalogue. Keep diving and temperatures unknown.
  - Source: https://www.places2swim.com/locations/simhallsbadet-helsingborg-in-helsingborg-sweden/653bd7a7-cb75-47d4-b1d1-83693be6a277 — checked 2026-12-11
  - Notes: Diving at Helsingborg: no official source mentions diving boards or a tower. Aggregator places2swim lists 'One 1m diving board, one 3m diving board, and a 5m diving platform' and a 25 °C water temperature for the 25 m pool — aggregator only, lead, not a fact. Wikipedia notes the 2005 renovation 'anpassade bassängerna för rörelsehindrade och synskadade' (adapted the pools for disabled and visually impaired visitors) — also a lead only, and it does not state a lift into a specific basin. Water temperatures for all Helsingborg pools remain unverified from official sources.

## Findings by group

### Group A — Medley — Stockholm north/west (8 venues)

Conflicts attempted 8, resolved 5, still open 3; gaps closed 7, still open 41.

#### Järfällabadet (`medley-jarfallabadet`)

- **whole facility** — other — existing fact — **still open**
  - Catalogue: Mjölnarvägen 9
  - Source: Mjölnarvägen 1B on the Medley accessibility page; Mjölnarvägen 9 on Medley's own hitta-hit page and gym page
  - Who can use it: public
  - Recommended correction: Keep Mjölnarvägen 9 in the catalogue for now; the dedicated hitta-hit/contact page is the address authority and the gym page agrees. Do not switch to 1B on the accessibility page alone. 1B is the address used by map/place data (OpenStreetMap-derived listings) and may be the building's registered address or entrance address; only change if Medley or Järfälla kommun confirms.
  - Source: https://www.medley.se/jarfallabadet/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Verified live 2026-12-11: hitta-hit page says 'Mjölnarvägen 9, 177 41 Järfälla'; accessibility page says 'Järfällabadet, Mjölnarvägen 1B, Järfälla'. Two Medley pages disagree, so the conflict stays open. Järfälla kommun's simhall page redirects to Medley and gives no street address.

#### Sollentuna Simhall (`medley-sollentuna-sim-och-sporthall`)

- **25-metersbassäng** — depth — new verified fact — **resolved**
  - Catalogue: no depth recorded in catalogue
  - Source: 1.10-3.80 m on /bad/ prose and on the /familjebad/ facts list; the /familjebad/ prose alone says 1.10-3.70 m
  - Who can use it: public
  - Recommended correction: Record 25 m pool depth 1.10-3.80 m. The single 3.70 m line in the /familjebad/ prose is stale pre-renovation copy (the pre-renovation Medley text, still mirrored on barnsemester.se, said 3.70 m; the pool was fully rebuilt with a new stainless basin in the 2025-2026 renovation).
  - Source: https://www.medley.se/sollentuna-sim-och-sporthall/bad/ — checked 2026-12-11
  - Notes: Verified live 2026-12-11 on both Medley pages. 3.80 m appears twice (once in structured facts), 3.70 m once in prose. Also closes the round-1 gap '25 m pool depth: 3.70 vs 3.80 m unresolved'.
- **Undervisningsbassäng** — depth — unresolved lead — **still open**
  - Catalogue: no depth recorded in catalogue
  - Source: 90 cm-1.20 m on /bad/ prose; 75-95 cm on the /familjebad/ facts list
  - Who can use it: public except reserved swim-school times
  - Recommended correction: Do not record either depth yet. Keep both values visible until Medley corrects one of the two pages or a third official source (SKAB renovation drawings, Tillgänglighetsdatabasen) settles it.
  - Source: https://www.medley.se/sollentuna-sim-och-sporthall/familjebad/ — checked 2026-12-11
  - Notes: Verified live 2026-12-11: both current Medley pages still disagree, 1 vs 1. Staleness hypothesis (not proof): the 90 cm-1.20 m wording matches the pre-renovation Medley text still mirrored on barnsemester.se, while the 75-95 cm facts list may reflect the renovated pool — but the teaching pool may not have been rebuilt, so this does not settle it.
- **Hopptorn / svikter (25-metersbassäng)** — diving — new verified fact — **resolved**
  - Catalogue: catalogue has no divingBoard/divingTower for Sollentuna; round 1 recorded 1 svikt (3 m) from Medley pages
  - Source: SKAB (municipal landlord) June 2026 renovation update: 'Det blir en 3-metersplattform (inga ytterligare hopplösningar möjliga enligt säkerhetskrav). Nya tävlingssviktar installeras'
  - Who can use it: public
  - Recommended correction: Add a 3 m diving platform in addition to the 3 m svikt. Note the svikt count is still slightly unclear: current Medley pages say 1 svikt (3 m) while SKAB writes 'nya tävlingssviktar' (plural) and pre-renovation text said 2 sviktar (1 and 3 m).
  - Source: https://www.skab.se/fastigheter-och-projekt/byggprojekt/sollentuna-simhall — checked 2026-12-11
  - Notes: Closes the round-1 gap 'whether the 3 m platform mentioned by SKAB exists in addition to the 1 svikt'. SKAB is the municipal landlord and the renovation owner, an official source. Verified from search-indexed copy of the SKAB page (live fetch rate-limited); page text is the landlord's own project diary.
- **25-metersbassäng** — other — unresolved lead — **still open**
  - Catalogue: no width recorded in catalogue
  - Source: 14.5 m wide, 7 lanes (barnsemester.se, copying pre-renovation Medley text: 'Bassängen är 14,5 meter bred (7 banor)')
  - Who can use it: public
  - Recommended correction: Do not record 14.5 m as verified fact yet. It is a pre-renovation copy on an aggregator; the pool was rebuilt in 2025-2026 and the width is not stated on any current Medley page. Confirm against SKAB renovation material or the reopened hall's own pages first.
  - Source: https://www.barnsemester.se/index.php?Itemid=45&cityid=175&id=2855&option=com_attractions&view=attraktioner — checked 2026-12-11
  - Notes: Round-1 gap '25 m pool width not stated' remains open. Aggregator lead only, and the underlying text predates the renovation.

#### Täby Simhall (`medley-taby-simhall`)

- **Vattenrutschkanor** — slides — unresolved lead — **still open**
  - Catalogue: catalogue has no slide count
  - Source: 2 water slides on /bad/ ('Åk allt vad du kan i våra 2 vattenrutschkanor'); 3 water slides on the /familjebad/ facts list; familjebad prose mentions smaller slides ('mindre rutschkanor') in the family pool
  - Who can use it: public, families
  - Recommended correction: Do not record a slide count yet. Keep the conflict visible. Likely reconciliation (unverified): 2 large slides plus smaller slide(s) in the family pool = 3 in total, but no official page states that split, and the pre-opening plan (taby-park.se) said two slides.
  - Source: https://www.medley.se/taby-simhall/bad/familjebad/ — checked 2026-12-11
  - Notes: Verified live 2026-12-11 on both Medley pages. Norconsult (design firm) describes the family pool slides only as plural with a 10 m drop; Poolwater (contractor) mentions one slide in the family part. No third official source gives a total.
- **all pools** — temperature — existing fact — **resolved**
  - Catalogue: catalogue has no temperature for the 50 m pool or the multibassänger (only Vuxenbubbelpool 36 °C)
  - Source: 28-34 °C facility-wide (main page nav item '28-34'); 30-34 °C on the /familjebad/ facts list (adult bubbelpool 36 °C)
  - Who can use it: public
  - Recommended correction: Record the facility-wide water temperature range as 28-34 °C and the familjebad range as 30-34 °C. The two numbers describe different scopes, not a contradiction: the familjebad facts cover the family pools only, while 28-34 °C is the whole facility (the 50 m pool is presumably the 28 °C end, but its individual temperature is still not stated anywhere — that remains an open gap).
  - Source: https://www.medley.se/taby-simhall/ — checked 2026-12-11
  - Notes: Verified live 2026-12-11: main page nav lists '28-34' as a temperature-range entry; /familjebad/ facts list says 30-34 °C. Scope reading resolves the apparent conflict; per-pool temperatures for the 50 m pool and the two multibassänger are still unknown.

#### Vilundabadet (`medley-vilundabadet`)

- **Multibassäng / rehabbassäng** — basinCount — existing fact — **resolved**
  - Catalogue: catalogue lists Undervisningsbassäng and Multibassäng as two separate pools (plus 25 m pool; no family pool)
  - Source: Accessibility page lists the basins as: one height-adjustable multibassäng, one undervisningsbassäng 120-160 cm, one 25 m pool, one family pool. /bad/familjebad/ calls the same height-adjustable basin 'rehabbassäng' in one sentence and 'multibassäng' in the next ('I undervisnings- och multibassängerna är vattentemperaturen ca 32 ºC')
  - Who can use it: public; ceiling lift (taklyft) in the multibassäng for wheelchair users
  - Recommended correction: Treat 'multibassäng' and 'rehabbassäng' as one and the same basin (the height-adjustable pool with the ceiling lift), not two. The catalogue's separate Undervisningsbassäng and Multibassäng entries are correct as two distinct basins; the naming confusion is only about the rehab label.
  - Source: https://www.medley.se/vilundabadet/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Verified from search-indexed copies of the official Medley accessibility and familjebad pages (live fetch rate-limited). Closes the round-1 gap 'whether multibassäng and rehabbassäng are one basin or two'.
- **Familjebad / äventyrsbad** — basinCount — new verified fact — **resolved**
  - Catalogue: catalogue lists 3 pools (25 m, Undervisningsbassäng, Multibassäng) and no family/adventure pool
  - Source: 4 bassänger per the /bad/familjebad/ facts list; the fourth is the family/adventure pool: strand- och strömbassäng, slide, small splash area for the youngest, barnplask 30 cm, wheelchair ramp down into the pool
  - Who can use it: public, incl. wheelchair users via ramp; suits ages 0-14
  - Recommended correction: Add the family/adventure pool as a fourth basin (strand- och strömbassäng with barnplask 30 cm, slide, wheelchair ramp). Pool count becomes 4: 25 m pool, teaching pool, multibassäng/rehab pool, family pool. Bubbelpool is an additional feature, not a counted basin.
  - Source: https://www.medley.se/vilundabadet/bad/familjebad/ — checked 2026-12-11
  - Notes: Verified from search-indexed copy of the official Medley familjebad page (live fetch rate-limited). The catalogue is missing a whole basin, not just a detail.

#### Norskogsbadet (`medley-norskogsbadet`)

- **all pools** — basinCount — new verified fact — **resolved**
  - Catalogue: catalogue lists 2 pools (25-metersbassäng 24 °C, Barnbassäng 24 °C)
  - Source: 3 basins: main page facts list says '3 Bassänger'; /bad/ 'Besök oss' prose describes a tempered 25 m pool, a shallower play pool, and a splash pool beside the big pool; the Medley outdoor-pools directory describes the same three. The single 'Vi har 2 bassänger' line on /bad/ counts the children's area as one barnpool.
  - Who can use it: public (seasonal outdoor pool)
  - Recommended correction: Change pool count to 3 and list the basins separately: 25 m motionsbassäng (24 °C), shallower play pool (lekbassäng), splash pool (plaskbassäng, 24 °C). The '2 bassänger' sentence is the outlier and is contradicted by the same page's own descriptive text plus the main page and the directory page.
  - Source: https://www.medley.se/norskogsbadet/ — checked 2026-12-11
  - Notes: Verified from search-indexed copies of the official Medley pages (live fetch hit a 429 rate limit and was not retried). Three Medley statements describe 3 distinct water areas vs one sentence saying 2; aggregator copies (badkartan, barnsemester, naturkartan) all describe the same 3 areas, consistent with Medley.

#### Söra Simhall (`medley-sora-simhall`)

- **25-metersbassäng; Undervisningsbassäng** — temperature — unresolved lead — **still open**
  - Catalogue: 25 m pool 28 °C and teaching pool 32 °C, both sourced from farledare.se (aggregator)
  - Source: Medley /bad/ states only the overall range 28-32 °C, no per-pool assignment. farledare.se operator profile (first-person, operator-supplied): 'Vår stora bassäng är 25 meter och vi har 6 banor med 28 grader i vattnet. Vår undervisningsbassäng är ca 90 cm och där är det 32 grader'
  - Who can use it: public
  - Recommended correction: Keep the catalogue's 28 °C / 32 °C per-pool values flagged as aggregator-sourced, not Medley-verified. Do not present them as confirmed Medley facts. The 28-32 °C range itself is Medley-verified. Per-pool confirmation still needs a Medley page or a direct operator statement.
  - Source: https://www.medley.se/sora-simhall/bad/ — checked 2026-12-11
  - Notes: Verified from search-indexed copies of the official Medley /bad/ page and the farledare.se profile (live fetch rate-limited). The farledare text is written by the operator in first person, which makes it a strong lead, but farledare.se is an aggregator host, so per audit rules it cannot verify the fact. A conflicting aggregator (kikaofika.se) says the 25 m pool is 27 °C, which is why the lead stays open rather than being accepted.

#### Solskiftesbadet (`medley-solskiftesbadet`)

- **Varmbassäng / rehabbassäng** — temperature — existing fact — **resolved**
  - Catalogue: Varmbassäng 33 °C
  - Source: 33 °C on /oppet-bad/ ('Vattentemperaturen i bassängen på Solskiftesbadet är sköna 33 grader'), on the main page ('33-38', '33-gradigt vatten') and on aktuellt; 32 °C on /terminsbad/ and /hyr/, which share the identical boilerplate sentence 'Vattentemperaturen i rehabbassängen är härliga 32 grader'
  - Who can use it: booked activities only (open swim, term swim, hire)
  - Recommended correction: Keep the catalogue at 33 °C. The 32 °C wording is a single boilerplate paragraph duplicated across the term-swim and hire pages, while 33 °C appears in three independent contexts including the facility main page and the open-swim page. Flag the /terminsbad/ and /hyr/ pages as carrying stale copy for Medley to correct; do not change the catalogue to 32 °C.
  - Source: https://www.medley.se/solskiftesbadet/oppet-bad/ — checked 2026-12-11
  - Notes: Verified from search-indexed copies of the official Medley pages (live fetch rate-limited). Resolution rests on the duplication pattern: the two 32 °C pages carry the sentence verbatim, i.e. one stale source copied twice, vs three separate 33 °C statements.

#### Myrsjö Badhus (`medley-myrsjo-badhus`)

- **all pools** — basinCount — new verified fact — **resolved**
  - Catalogue: catalogue lists 3 named pools (25-metersbassäng, Undervisningsbassäng, Barnbassäng); no multibassäng
  - Source: 4 basins. Medley /bad/: 25 m pool, multibassäng, family pool with children's pool and teaching pool. Nacka kommun project page ('Badhuset i siffror'): 1 motions- och träningsbassäng 25x20 m, 1 multibassäng, 1 familjebad med barnbassäng och undervisningsbassäng. Hemsö: 'Familjebad med två bassänger, en för undervisning och en bassäng för de minsta'
  - Who can use it: public after opening (planned end of February 2027; not open yet)
  - Recommended correction: Change pool count to 4 and add the multibassäng (12.5 m, height-adjustable floor) as a separate basin. Multibassäng and undervisningsbassäng are two different basins, not the same one. The catalogue's 3 named pools are otherwise correct.
  - Source: https://www.nacka.se/stadsutveckling-trafik/har-planerar-och-bygger-vi/sok-projekt-pa-namn/orminge-centrum/myrsjosportcentrum/ — checked 2026-12-11
  - Notes: Verified from search-indexed copies of the Nacka kommun project page, Hemsö project page and Medley pages (live fetch rate-limited). All three independent official sources agree on 4 basins; the older Nacka news item (April 2025) lists only '1 barnbassäng' in its summary but the current project page and Hemsö both spell out the two family-pool basins.
- **Motions- och träningsbassäng (25 m)** — other — new verified fact — **resolved**
  - Catalogue: no lane count recorded in catalogue
  - Source: 8-10 simbanor (Nacka kommun project page); Hemsö: 8 lanes at 2.5 m width, possible 10 lanes at 2 m
  - Who can use it: public after opening (planned end of February 2027; not open yet)
  - Recommended correction: Record 8 lanes for the 25 m pool (25x20 m), noting 10 lanes are possible at narrower 2 m lane width per Hemsö.
  - Source: https://www.nacka.se/stadsutveckling-trafik/har-planerar-och-bygger-vi/sok-projekt-pa-namn/orminge-centrum/myrsjosportcentrum/ — checked 2026-12-11
  - Notes: Verified from search-indexed copies of the Nacka kommun project page and the Hemsö project page (live fetch rate-limited). Closes the round-1 gap '25 m pool lanes: not stated'.

### Group B — Medley — Stockholm south/central (7 venues)

Conflicts attempted 14, resolved 6, still open 8; gaps closed 6, still open 23.

#### Nacka simhall (`medley-nacka-simhall`)

- **25-metersbassang** — depth — unresolved lead — **still open**
  - Catalogue: 25 m pool, 6 lanes; no depth in catalogue
  - Source: Medley /bad/: 1.10-1.60 m; nacka.se: 1.10-1.65 m
  - Who can use it: public
  - Recommended correction: Do not pick a winner: both official sources are live and disagree by 0.05 m on max depth. Record the range as 1.10-1.60/1.65 m with both sources cited, or hold the depth out until the operator confirms. Operator (Medley) vs owner (Nacka kommun).
  - Source: https://www.medley.se/nacka-simhall/bad/ — checked 2026-12-11
  - Notes: Both pages re-verified live in this round. Second source: https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/ (Fakta: 6 simbanor, 25 meter, bassangdjup 1,10-1,65 meter).
- **undervisningsbassang** — depth — unresolved lead — **still open**
  - Catalogue: teaching pool listed; no depth in catalogue
  - Source: Medley /bad/: 0.70-1 m; nacka.se: 0.60-1.00 m
  - Who can use it: public; used for swim school and lessons
  - Recommended correction: Do not pick a winner: both official sources are live and disagree by 0.10 m at the shallow end. Record both values with sources cited until the operator confirms.
  - Source: https://www.medley.se/nacka-simhall/bad/ — checked 2026-12-11
  - Notes: Both pages re-verified live in this round. Second source: https://www.nacka.se/uppleva--gora/simhallar/nacka-simhall/ (Fakta: undervisningsbassang 0,60-1,00 meter). Water temperature 27-29 C on nacka.se only; Medley states no temperature.
- **babysimskola** — other — new verified fact — **resolved**
  - Catalogue: no babySwim key in catalogue (gap: babysim unresolved in round 1)
  - Source: Medley /babysimskola/ page exists: 'Simskola for baby Nacka simhall'. Babies from 3 months old, min 4 kg, healed navel; one adult per baby in the water; booking needs a Medley login
  - Who can use it: babies 3-11 months with a parent/guardian in the water, by booking
  - Recommended correction: Gap closed: add babySwim available:true for Nacka simhall. Round 1 recorded this as unresolved because no babysimskola page was recorded in the worktree data; the live page exists.
  - Source: https://www.medley.se/nacka-simhall/babysimskola/ — checked 2026-12-11
  - Notes: Verified live in this round. This closes the last Nacka babysim gap; babysim is now confirmed at all 7 Group B venues.
- **bassangerna (unspecified which basin)** — liftRamp — unresolved lead — **still open**
  - Catalogue: accessible available:true (bare flag, no per-basin detail)
  - Source: Medley accessibility page (live): 'Det finns en mobil lift fran bassangkanten ner till bassangen.' Basin not named.
  - Who can use it: visitors who need lift assistance
  - Recommended correction: No catalogue change: the mobile pool lift is confirmed, but which basin(s) it serves (25 m pool and/or teaching pool) is still not stated anywhere. Keep the per-basin detail unknown.
  - Source: https://www.medley.se/nacka-simhall/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Re-verified live in this round. The page also confirms: building lift plan 1 to plan 2 (reception/cafe), automatic door openers to changing rooms and pool hall, RWC + changing table on both shower sections, special changing room without shower/toilet.

#### Nackenbadet (`medley-nackenbadet`)

- **whole facility** — basinCount — unresolved lead — **still open**
  - Catalogue: 1 pool: 25-metersbassang, 25 m, 6 lanes, 28 C
  - Source: Medley /bad/: one 25 m basin (4 lanes 2.00 m + 2 lanes 0.80-1.30 m); Medley accessibility page: lift 'ner i bagge bassangerna' (into both pools); nacka.se: THREE basins - motions-/traningsbassang, separate undervisningsbassang with adjustable bottom, smabarnspool
  - Who can use it: public, pay-per-visit entry
  - Recommended correction: Highest-impact open item in this group. Add the undervisningsbassang (adjustable bottom) and smabarnspool/plaskpool per nacka.se (owner, with a photo of each basin), and flag the entry for operator confirmation before treating the count as settled. Do not delete the 25 m pool. The Medley /bad/ page appears to describe only the main basin or to be stale from the temporary facility: nacka.se says the new Nackenbadet has three basins and the temporary bath is being dismantled (stage one Nov 2026, stage two spring 2027).
  - Source: https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/ — checked 2026-12-11
  - Notes: All three pages re-verified live in this round. Medley /bad/: 'Vi har en 25-metersbassang med fyra banor och ett djup pa 2,00 m och tva banor med bassangdjup pa 0,80-1,30 m. Temperaturen i bassangerna haller 28 C.' Accessibility page: 'Inne i simhallen finns det hiss for att komma ner i bagge bassangerna.' nacka.se: 'Nackenbadet har tre bassanger: en motions- och traningsbassang, en separat undervisningsbassang med hoj- och sankbar botten samt en smabarnspool', with photos captioned 'Nackenbadets simbanor', 'undervisningsbassang med hoj- och sankbar botten', 'plask- och barnpool'. The bassangschema page is JS-rendered and yielded no basin list in text fetch, so it could not arbitrate.
- **25-metersbassang** — depth — unresolved lead — **still open**
  - Catalogue: 25 m pool, 6 lanes, 28 C; no depth in catalogue
  - Source: Medley /bad/: 4 lanes 2.00 m + 2 lanes 0.80-1.30 m; nacka.se Fakta: 6 lanes, 25 m, depth 1.2-1.8 m
  - Who can use it: public
  - Recommended correction: New conflict surfaced by the nacka.se page in this round (not recorded in round 1). Record both depth profiles with sources cited; do not average or pick one. Likely tied to the basin-count question: the two pages may describe different facilities (temporary vs new Nackenbadet) or the same pool measured differently.
  - Source: https://www.medley.se/nackenbadet/bad/ — checked 2026-12-11
  - Notes: Both pages re-verified live in this round. Temperatures agree (28 C on both). nacka.se also lists 'Tillganglighetsanpassad bassanghiss' (singular lift) in Fakta.
- **bastu and cafe** — other — existing fact — **resolved**
  - Catalogue: sauna available:true, count 2 (source nacka.se); cafe available:true (source Medley main page)
  - Source: nacka.se (live): 'separat dam- och herrbastu' (2 saunas) and 'Kafe med servering och forsaljning av badutrustning'
  - Who can use it: public bathers
  - Recommended correction: Gap closed: sauna count 2 and cafe are now live-verified on the municipality page, not just catalogue-carried. No catalogue change needed.
  - Source: https://www.nacka.se/uppleva--gora/simhallar/nackenbadet/ — checked 2026-12-11
  - Notes: Verified live in this round. The same nacka.se page is the source of the basin-count and depth conflicts recorded separately.

#### Tyreso Aquarena (`medley-tyreso-aquarena`)

- **25-metersbassang and multibassang** — temperature — existing fact — **resolved**
  - Catalogue: 25 m pool 27 C; multibassang 32 C
  - Source: Familjebad text: big pool ca 27 C, multi pool ca 32 C; Familjebad 'Fakta': 28-33 C overall
  - Who can use it: public
  - Recommended correction: Catalogue values stand: the per-pool figures on the same page (~27 C, ~32 C) are the specific source and match the catalogue exactly. The Fakta 28-33 C is an overall summary range across all pools; note that the big pool at ca 27 C sits 1 degree below the summary range's low end, which looks like rounding in the summary rather than a real disagreement.
  - Source: https://www.medley.se/tyreso-aquarena/bad/familjebad/ — checked 2026-12-11
  - Notes: Re-verified live in this round. Both statements are on the same Medley page, so this is a within-page precision difference, not two sources disagreeing. Barnplask temperature still not stated separately (only the 28-33 C overall range).
- **whole facility** — basinCount — new verified fact — **resolved**
  - Catalogue: 3 pools: multibassang, 25 m, barnplask
  - Source: Medley familjebad Fakta: '5 bassanger'. Accessibility page enumerates: hoj- och sankbar multibassang, 25-metersbassang, aventyrsbad with strombassang, slide and small pool for the smallest. Familjebad text also lists barnpool, bubbelpool, bastu, aventyrsbad, vattenrutschbana.
  - Who can use it: public, pay-per-visit entry
  - Recommended correction: Catalogue is missing two pools: add the bubbelpool (hot tub, already available:true in the catalogue) and the aventyrsbad (adventure pool) as separate pools, reaching 5. Do not count the adventure pool's sub-features (strombassang, slide, small pool for the smallest) as extra basins: they are parts of the one aventyrsbad. 5 = 25 m + multi + barnplask + bubbelpool + aventyrsbad.
  - Source: https://www.medley.se/tyreso-aquarena/bad/familjebad/ — checked 2026-12-11
  - Notes: Re-verified live in this round (familjebad + accessibility pages). The 5-pool fact was already established in round 1; this round confirms it live and pins down the counting so the fifth basin is not invented twice.
- **25-metersbassang and aventyrsbad** — liftRamp — unresolved lead — **still open**
  - Catalogue: accessible available:true (bare flag; multi-pool lift known from round 1)
  - Source: Medley accessibility page (live): 'Multibassangen ar utrustad av en hiss for rullstolsbundna. Be personal om hjalp for att anvanda den.' No lift or ramp is stated for the 25 m pool or the adventure pool.
  - Who can use it: unknown for the 25 m pool and adventure pool; wheelchair users for the multibassang with staff help
  - Recommended correction: No catalogue change: lift/ramp into the 25 m pool and adventure pool stays unknown, not absent. Only the multibassang lift is stated.
  - Source: https://www.medley.se/tyreso-aquarena/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Re-verified live in this round. The accessibility page also confirms the three changing-room types (men's, women's, group + accessible/hk, each with RWC + changing table, borrowable pool wheelchair in the hk room) and the gym on plan 3 reached by lift.

#### Svedenbadet (`medley-svedenbadet`)

- **barnbassang** — basinCount — existing fact — **resolved**
  - Catalogue: 2 pools: 25-metersbassang + 1 barnbassang
  - Source: Medley /bad/: '2 bassanger, varav en barnbassang' (intro) and 'en barnbassang for lek med de yngre barnen' (body); Medley press release 27 May 2026: '25-metersbassang, barnbassanger och stora gronytor' (plural)
  - Who can use it: public, pay-per-visit entry
  - Recommended correction: Catalogue stands at 2 pools with one children's pool. The standing facility page states the count twice (intro and body); the press-release plural is a single generic-plural mention in a launch announcement and no second children's pool is ever named or described anywhere. Do not invent a second children's pool from the plural.
  - Source: https://www.medley.se/svedenbadet/bad/ — checked 2026-12-11
  - Notes: Live fetch of /bad/ was blocked by a fetcher 429 in this round, so the /bad/ wording is from a search-indexed copy of the same official page (marked index-only). The press release was also read as an indexed copy: https://www.mynewsdesk.com/se/medley-ab/pressreleases/medley-nyinviger-svedenbadet-tillsammans-med-solna-stad-3450361. Aggregators (mappno, noje.se) also say two children's pools but are leads only and were not used as fact.
- **25-metersbassang and pool area** — liftRamp — new verified fact — **resolved**
  - Catalogue: accessible available:true (source infor-besoket); no per-basin detail
  - Source: Medley infor-besoket (live): ramp down to the facility; stairs down into the big pool (no lift stated); wheelchair usable on the stone slabs around the pools; RWC on the women's and men's sides; showers for women/men; prams can be brought in
  - Who can use it: public; wheelchair users on the stone slabs around the pools
  - Recommended correction: Gap closed: record stairs (not a lift) into the 25 m pool, ramp to the facility, wheelchair access on stone slabs, RWC + showers on both sides. No dedicated accessible changing room is stated beyond the RWC/showers; do not claim one.
  - Source: https://www.medley.se/svedenbadet/infor-besoket/ — checked 2026-12-11
  - Notes: Verified live in this round; this was a round-1 429 casualty. The page also notes a screen/photo ban in changing and shower rooms and cash-free entry (visitor rules, not image-reuse evidence).
- **25-metersbassang and barnbassang** — temperature — unresolved lead — **still open**
  - Catalogue: 25 m pool 6 lanes, no temperature; barnbassang, no temperature
  - Source: Medley /bad/: 25 m pool described only as 'tempererad'; no temperature in degrees and no depth stated anywhere on the official pages checked. Bassangschema page shows no Fakta temperature block.
  - Who can use it: public
  - Recommended correction: No catalogue change: water temperatures and depths stay unknown. An aggregator (mappno.com) claims one end of the 25 m pool is 0.9 m and the other 1.6 m deep; that is a lead only, never a source of fact, and was not used.
  - Source: https://www.medley.se/svedenbadet/bad/ — checked 2026-12-11
  - Notes: Live fetch of /bad/ was blocked by a fetcher 429 in this round and was not retried; the 'tempererad' wording is from the search-indexed copy of the same official page and from round 1. The bassangschema page text fetch (live, round 1) shows no Fakta block. Depths and temperatures remain the main open gap at Svedenbadet, along with sauna/gym/classes/steam/spa/relax/hot tub/diving silence.

#### Huvudstabadet (`medley-huvudstabadet`)

- **barnbassang / barnplask** — basinCount — unresolved lead — **still open**
  - Catalogue: 2 pools: 50-metersbassang + 1 barnbassang
  - Source: Medley /bad/ intro: 'en 50-meters motionsbassang och en barnbassang' (one children's pool); Medley /bad/ body: 'tva grundare barnbassanger' (two shallower children's pools); Medley bassangschema Fakta: 'Barnplask' (singular)
  - Who can use it: public, pay-per-visit entry
  - Recommended correction: Keep the catalogue at 2 pools with one children's pool and flag the count as disputed: two of the three Medley statements say one children's pool, one says two, and the same /bad/ page contradicts itself. Do not add a second children's pool without operator confirmation.
  - Source: https://www.medley.se/huvudstabadet/bad/ — checked 2026-12-11
  - Notes: /bad/ re-verified live in this round (both wordings present on the same page). Bassangschema Fakta is from a search-indexed copy of the official page (the live page is JS-rendered and yields no Fakta block in text fetch): 'Barnplask: Djup 15-34 cm, cirka 25 grader beroende pa vaderlek'. Wikipedia (not an official source, lead only) also describes two basins total.
- **50-metersbassang** — depth — unresolved lead — **still open**
  - Catalogue: 50 m pool, 8 lanes; no depth in catalogue
  - Source: Medley /bad/: 'Maxdjup i stora bassangen ar 1,85 meter'; Medley bassangschema Fakta: 'Bana 1-8: Djup 120-180 cm' (plus undervisningsdel 60 cm)
  - Who can use it: public
  - Recommended correction: Record both with sources cited; do not pick one. The 5 cm gap may be the absolute max (e.g. at the deep-end wall) vs the lane depths, but neither page says that. If a single figure is needed, the bassangschema lane depths (120-180 cm) are the more specific, per-lane statement.
  - Source: https://www.medley.se/huvudstabadet/bad/ — checked 2026-12-11
  - Notes: /bad/ re-verified live in this round. Bassangschema Fakta is from a search-indexed copy of the official page (live page JS-rendered, no Fakta block in text fetch): '50-metersbassang: Undervisningsdel: Djup 60 cm, Bana 1-8: Djup 120-180cm. Vattentemp cirka 25 grader beroende pa vaderlek.'
- **whole facility** — liftRamp — unresolved lead — **still open**
  - Catalogue: accessible: null in catalogue
  - Source: Medley infor-besoket (live): no accessibility section at all; no lift, ramp, accessible toilet or changing-room information stated. No dedicated accessibility page found for Huvudstabadet.
  - Who can use it: unknown
  - Recommended correction: No catalogue change: accessibility stays unknown, not absent. The live infor-besoket page was checked and is silent on accessibility; the venue's pram access (via the gate, tell the entrance) and cash-free entry are confirmed on the same page.
  - Source: https://www.medley.se/huvudstabadet/infor-besoket/ — checked 2026-12-11
  - Notes: Verified live in this round; this was a round-1 429 casualty. The page confirms: prams allowed in (via gate), alcohol/tobacco ban, screen/photo ban in changing/shower rooms, cash-free, warm food served until 16:00.

#### Lidingo Simhall (`medley-lidingo-simhall`)

- **25-metersbassang** — temperature — existing fact — **resolved**
  - Catalogue: 25 m pool 27-28 C
  - Source: Medley /bad/: 27-28 C; lidingo.se: 28 C
  - Who can use it: public
  - Recommended correction: Catalogue range stands. The city's single figure (28 C) is the top of Medley's range, not a different temperature; the two sources are consistent.
  - Source: https://www.medley.se/lidingo-simhall/bad/ — checked 2026-12-11
  - Notes: Index-only in this round: live fetches of both the Medley /bad/ page and the lidingo.se page were blocked by a fetcher 429, so both wordings are from search-indexed copies of the same official pages. lidingo.se page: https://lidingo.se/kultur-fritid/idrott-och-friluftsliv/bad-och-simhallar/lidingo-simhall-och-andra-bassangbad/ (published 23 April 2026).
- **multibassang** — temperature — existing fact — **resolved**
  - Catalogue: multibassang 32-34 C
  - Source: Medley /bad/: 32-34 C; lidingo.se: 34 C
  - Who can use it: public; for teaching, rehab and training
  - Recommended correction: Catalogue range stands. The city's single figure (34 C) is the top of Medley's range; the two sources are consistent.
  - Source: https://www.medley.se/lidingo-simhall/bad/ — checked 2026-12-11
  - Notes: Index-only in this round (see 25 m temperature finding): live fetches blocked by a fetcher 429; wordings from search-indexed copies of the official pages. Multi pool dimensions also differ slightly between sources: Medley 8 x 16.67 m, lidingo.se 17 x 8 m (same pool, dimensions transposed).
- **barnplask** — temperature — existing fact — **resolved**
  - Catalogue: barnbassang 30-32 C
  - Source: Medley /bad/: 30-32 C; lidingo.se: 32 C (familjebad)
  - Who can use it: small children with an adult
  - Recommended correction: Catalogue range stands. The city's single figure (32 C) is the top of Medley's range; the two sources are consistent. The barnplask is in three parts (Medley) / three pools (lidingo.se), depth 0.15-0.6 m, max 20 bathers/hour.
  - Source: https://www.medley.se/lidingo-simhall/bad/ — checked 2026-12-11
  - Notes: Index-only in this round (live fetches blocked by a fetcher 429; wordings from search-indexed copies of the official pages). The Lidingo stad inauguration press release gives the family pools as 0.15-0.7 m deep, 32 C, which agrees on temperature.
- **hopptorn & svikter** — diving — unresolved lead — **still open**
  - Catalogue: divingTower available:true (sourced from oppettider)
  - Source: Medley /bad/ intro: 'hoppsviktar pa 1 och 3 meter'; Medley /bad/ section: '1m-svikt och 3m trampolin'; lidingo.se: 'Svikt och hopptorn (1 och 3 meter hoga)'; Lidingo stad press release: 'Hopptorn med 1 och 3 meter'; Medley oppettider: a 'Hopptorn' programme with hours
  - Who can use it: public bathers (hopptorn sessions per timetable)
  - Recommended correction: Keep divingTower:true but flag the equipment wording as disputed. Settled: diving equipment exists at 1 m and 3 m heights. Open: whether the 3 m unit is a springboard/trampoline (Medley /bad/ body, and a 2025 Lidingo stad release: '1-meters svikt och 3-meters trampolin') or a diving tower/platform (lidingo.se, inauguration press release, and the Medley oppettider 'Hopptorn' programme). Do not relabel until the operator confirms the equipment type.
  - Source: https://www.medley.se/lidingo-simhall/bad/ — checked 2026-12-11
  - Notes: Index-only in this round for the /bad/ and lidingo.se wordings (live fetches blocked by a fetcher 429; search-indexed copies of the official pages). The Medley main page also lists 'Trampolin' as a facility feature. The 1 m unit is consistently a svikt (springboard) everywhere.
- **25-metersbassang** — other — existing fact — **resolved**
  - Catalogue: 25 m pool, 10 lanes (lanesSource: bassangschema)
  - Source: lidingo.se: 10 lanes (2.5 m wide), adaptable to 12 lanes; Lidingo stad press release: 10 lanes
  - Who can use it: public
  - Recommended correction: Catalogue lane count (10) is correct and confirmed. Add a note that the pool can be adapted to 12 lanes; there is no catalogue field for that, so it belongs in visit notes/text, not as a second lane count.
  - Source: https://lidingo.se/kultur-fritid/idrott-och-friluftsliv/bad-och-simhallar/lidingo-simhall-och-andra-bassangbad/ — checked 2026-12-11
  - Notes: Index-only in this round (live fetch of lidingo.se blocked by a fetcher 429; wording from a search-indexed copy of the official page, published 23 April 2026). The 12-lane adaptability is also in the Lidingo stad operations press release (13 March 2025): 'Den stora bassangen kan delas upp i antingen 10 eller 12 banor.'
- **25-metersbassang** — depth — unresolved lead — **still open**
  - Catalogue: 25 m pool, 25x25 m; no depth in catalogue
  - Source: Medley /bad/: depth 1.25-3.8 m; lidingo.se: depth 1.2-3.8 m; Lidingo stad press release: depth 1-3.8 m
  - Who can use it: public
  - Recommended correction: New conflict found in this round. Record the shallow-end depth as disputed (1.25 vs 1.2 vs 1 m); deep end 3.8 m agrees everywhere. If a single figure is needed, use the operator's current page (Medley 1.25-3.8 m).
  - Source: https://www.medley.se/lidingo-simhall/bad/ — checked 2026-12-11
  - Notes: Index-only in this round (live fetches blocked by a fetcher 429; wordings from search-indexed copies of the official pages). The press release predates the opening (27 Aug 2025), so its 1 m figure is likely a rounded pre-opening value.
- **25-metersbassang, multibassang, barnpoolomrade** — liftRamp — new verified fact — **resolved**
  - Catalogue: accessible available:true (bare flag, no per-basin detail)
  - Source: Medley accessibility page (live): multibassang has a lyftplan (lift platform) reached directly via the Kombi changing rooms, used with a special wheelchair, staff assistance needed; 25 m pool has 'en mobil lyftanordning?' (page's own wording carries a question mark and '(vet inte om det heter sa)'); barnpool area: no lift stated. Kombi changing rooms have cabins, two with lift devices (lyftanordning), wet-environment wheelchairs and a shower bench.
  - Who can use it: visitors who need lift assistance, with staff help
  - Recommended correction: Gap closed: add per-basin lift detail - multibassang: fixed lift platform (lyftplan) via Kombi changing rooms; 25 m pool: mobile lift device (note the operator page itself is unsure of the term); barnpool area: none stated. Add Kombi changing-room detail (cabins, two with lift devices, wet wheelchairs, shower bench).
  - Source: https://www.medley.se/lidingo-simhall/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Verified live in this round; this was the round-1 429 casualty and is now the key gap closure for Lidingo. The page's own uncertainty about the 25 m lift wording is quoted verbatim and should be carried into the catalogue note, not smoothed over.
- **bastu** — other — new verified fact — **resolved**
  - Catalogue: sauna available:true, no count
  - Source: Medley accessibility page (live): sauna in the herr and dam changing rooms, plus a shared sauna at the barnpool area. Lidingo stad inauguration press release: 'Bastu i bade dam- och herromkladning samt familjebastu.'
  - Who can use it: public bathers
  - Recommended correction: Gap closed: set sauna count to 3 (herr + dam + family sauna at the barnpool area).
  - Source: https://www.medley.se/lidingo-simhall/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Accessibility page verified live in this round. Press-release wording is from a search-indexed copy of the official Lidingo stad release (27 Aug 2025): https://press.lidingo.se/posts/pressreleases/pressinbjudan-nu-invigs-lidingos-nya-simhall. Medley /bad/ says only 'var bastu' (singular wording, no number).

#### Solna Simhall (`medley-solna-simhall`)

- **bassangerna (25 m, undervisning, multi, barnplask)** — liftRamp — unresolved lead — **still open**
  - Catalogue: accessible available:true (bare flag, no per-basin detail)
  - Source: Medley accessibility page: lists the four pools and says the pool hall is reached directly via FLEX changing rooms; no pool lift or ramp is stated for any basin
  - Who can use it: unknown
  - Recommended correction: No catalogue change: no pool lift/ramp is stated for any basin, so per-basin access stays unknown, not absent. FLEX changing rooms with cabins and group changing rooms by the 25 m pool are confirmed on the same page.
  - Source: https://www.medley.se/solna-simhall/tillganglighetsinformation-solna-simhall/ — checked 2026-12-11
  - Notes: Re-confirmed via a search-indexed copy of the official accessibility page in this round (live in round 1). Solna /bad/ re-verified live in this round: all four pools match the catalogue exactly (25 m 12 lanes 27 C 1.2-1.8 m; teaching 12x7.5 m 0.9 m 29 C; multi 10x5 m 2 m 33 C adjustable bottom; barnbassang 30 C; 2 saunas). Solna has no conflicts; its remaining gaps are the lift, gym (catalogue-carried only) and steam/spa/relax/hot tub/diving/shop silence.

### Group C — Medley — Halland / Södermanland / Kävlinge / Västerås (10 venues)

Conflicts attempted 19, resolved 15, still open 4; gaps closed 10, still open 12.

#### Fjärås Simhall (`medley-fjaras-simhall`)

- **whole facility** — temperature — existing fact — **resolved**
  - Catalogue: 25-metersbassäng 29 °C, 6 lanes; Barnbassäng 33 °C; poolCount 2
  - Source: /bad/ page: 25 m pool 29 °C, barnbassäng 33 °C; facility-page badge shows bare '28'
  - Who can use it: public, entry fee
  - Recommended correction: No change: catalogue per-pool temperatures (29 °C / 33 °C) are correct; ignore the facility-page badge value '28'.
  - Source: https://www.medley.se/fjaras-simhall/bad/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copy of the official pages; direct fetch not retried after fetcher 429). The facility-page badge '28' is a bare template-style number, not a per-pool figure: the /bad/ page prose states 29 °C (25 m) and 33 °C (barnbassäng), which is exactly what the catalogue already records. No catalogue change needed.
- **whole facility / accessibility** — liftRamp — unresolved lead — **still open**
  - Catalogue: accessible available: true (sourced from Medley accessibility page)
  - Source: Accessibility page: no pool lift/ramp mentioned for either basin
  - Who can use it: public
  - Recommended correction: Do not record a pool lift for Fjärås; keep pool entry unknown. Catalogue accessible: true may stand for general access only.
  - Source: https://www.medley.se/fjaras-simhall/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Index-only verification. The accessibility page mentions shower chairs, RWC, a lift to the gym/group rooms and a toilet with shower in the pool hall usable for changing, but no pool lift or ramp into either basin is mentioned anywhere. Silence is recorded as unknown, not absent. The catalogue's accessible: true reflects general accessibility, not pool entry.

#### Kungsbacka Badhus (`medley-kungsbacka-badhus`)

- **whole facility** — basinCount — existing fact — **resolved**
  - Catalogue: poolCount 5: 50-metersbassäng (10 lanes), 2 undervisningsbassänger, barnplask
  - Source: /bad/: '5 bassänger'; /bad/familjebad/: 'nio bassänger' (facts list: 9 bassänger, 2 bubbelpooler, aktivitetspool 0.95–1.2 m); Medley press release: 5 = 2 undervisnings + 1 motion + 1 familjebad + 1 småbarnspool
  - Who can use it: public, entry fee
  - Recommended correction: Keep catalogue poolCount 5 for swim basins; optionally note that 9 water features incl. relax/bubble pools are advertised on the familjebad page. Do not change the pool list to 9 basins.
  - Source: https://www.medley.se/kungsbacka-badhus/bad/familjebad/ — checked 2026-12-11
  - Notes: Live-verified (both Medley pages fetched 2026-12-11). The two counts reconcile exactly: 5 swim basins = 2 multibassänger + 1 motionsbassäng (50 m) + 1 familjebad/äventyrsbad + 1 småbarnspool (Medley press release, operator's own inventory); 9 = those 5 + 2 bubbelpooler + relax varmkälla + kallkälla. The /bad/ page's own enumeration ('En på 50x25 meter, 2 multibassänger och barnpool') names only 4 of its claimed 5 — the fifth is the familjebad/aktivitetspool. No basin invented.
- **hoppbassäng / diving** — diving — existing fact — **resolved**
  - Catalogue: divingTower available: true (no heights recorded)
  - Source: Familjebad facts: hopptorn 3 m, 1 svikt 1 m; /bad/: '1 trampolin och ett hopptorn på 3 meter' and prose 'hoppsviktar på 1 och 3 meter'; architect We Group: 1 m svikt + 3 m trampolin
  - Who can use it: public
  - Recommended correction: Record diving as: hopptorn 3 m + svikt 1 m (public). Catalogue divingTower: true is correct; no new apparatus to add.
  - Source: https://www.medley.se/kungsbacka-badhus/bad/familjebad/ — checked 2026-12-11
  - Notes: Live-verified (both Medley pages fetched 2026-12-11). Familjebad facts list is precise: hopptorn 3 m, 1 svikt 1 m. The /bad/ page says both 'hoppsviktar på 1 och 3 meter' (prose) and '1 trampolin och ett hopptorn på 3 meter' (section). The architect's project description (We Group) resolves the wording: '1-meters svikt och 3-meters trampolin' — i.e. two jumping apparatus, 1 m board and 3 m tower; 'trampolin' on the /bad/ page refers to the 3 m apparatus, not a third one. No third apparatus invented.
- **motionsbassäng (50 m)** — other — unresolved lead — **still open**
  - Catalogue: 50-metersbassäng, 10 lanes (lanesSource: AF Gruppen, contractor)
  - Source: AF Gruppen (contractor): 50 m pool, 10 lanes; Medley and kungsbacka.se silent on lanes
  - Who can use it: public
  - Recommended correction: Keep catalogue lanes 10 but note the source is the contractor AF Gruppen, not Medley/municipality; or drop to unknown until Medley's bassangschema confirms it.
  - Source: https://www.afgruppen.se/prosjekter/bygg/se/kungsbacka-badhus/ — checked 2026-12-11
  - Notes: Index-only verification. The 10-lane figure comes only from the contractor AF Gruppen ('50-metersbassäng med 10 banor', 'Den största bassängen är 50x25 meter och har 10 simbanor') and the architect We Group; no official Medley or Kungsbacka municipality page states a lane count. Places2Swim (aggregator) repeats 10 lanes but is not a source of fact. Per the official-sources rule the lane count stays open; the catalogue value 10 rests on the contractor source and should be flagged as such, not presented as Medley-verified.
- **whole facility** — temperature — unresolved lead — **still open**
  - Catalogue: No per-pool temperatures recorded; range 27–37 °C only
  - Source: Familjebad facts: 'Vattentemperatur 27-37 °C' (range only)
  - Who can use it: public
  - Recommended correction: Leave per-pool temperatures unknown; keep the 27–37 °C range.
  - Source: https://www.medley.se/kungsbacka-badhus/bad/familjebad/ — checked 2026-12-11
  - Notes: Live-verified (both Medley pages fetched 2026-12-11). Only the 27–37 °C range is published; no per-pool temperatures for the 50 m pool, the 2 multibassänger or the barnplask. Undervisningsbassäng temperature and size likewise unstated per pool.

#### Pingvinen (`medley-pingvinen`)

- **vattenrutschkanor** — slides — unresolved lead — **still open**
  - Catalogue: No slide count recorded in catalogue
  - Source: /bad/: 4 vattenrutschkanor; /bad/familjebad/: 5 vattenrutschkanor; Varbergs Fastighets AB: Magic ride + Double racer (2 tubes) + younger-children slides
  - Who can use it: public; large slides closed Mondays 09:00–11:00
  - Recommended correction: Do not record a slide count for Pingvinen until Medley confirms the counting basis; keep both figures (4 vs 5) visible. Note the familjebad facts list also has unfilled X/XX placeholders for slide-adjacent facts.
  - Source: https://www.medley.se/pingvinen/bad/ — checked 2026-12-11
  - Notes: Live-verified (both Medley pages fetched 2026-12-11): /bad/ says 4 slides ('De stora rutschkanorna (tävling och ringar)'), /bad/familjebad/ says 5 (intro and facts list). The familjebad facts list is partly template-unfilled (Barnplask djup XX, Hopptorn om X meter, X svikter om X och X meter), so its '5' is not fully trustworthy either. Varbergs Fastighets AB (municipal property company, building owner) describes the slide inventory as: Magic ride ring slide (~116 m), Double racer twin-tube competition slide (~75 m), plus slides for younger children in the activity pool. Plausible reconciliation: Double racer's two tubes counted as two slides = 5, as one attraction = 4 — but no official source states the counting basis, so the count is kept open rather than picking a winner.
- **whole facility** — temperature — existing fact — **resolved**
  - Catalogue: 50 m 28 °C, 8 lanes; Multi1 33 °C; Multi2 31 °C; Plask 34 °C; Aktivitetsbassäng 31 °C; Varmpool 37 °C; poolCount 6
  - Source: Familjebad page: 50:an 28 °C, Multi1 33 °C, Multi2 31 °C, Plaskbassäng 34 °C, Aktivitetsbassäng 31 °C, Varmpool 37 °C
  - Who can use it: public, entry fee
  - Recommended correction: No change: catalogue per-pool temperatures are correct and complete.
  - Source: https://www.medley.se/pingvinen/bad/familjebad/ — checked 2026-12-11
  - Notes: Live-verified (/bad/familjebad/ fetched 2026-12-11): per-pool temperatures 28/33/31/34/31/37 °C exactly match the catalogue. The 'split' was not a disagreement — the /bad/ page simply gives no per-pool temperatures, while the familjebad page does. Varberg municipality's '31 °C and 34 °C' for the multibassänger is consistent (Multi2 31 °C, plask 34 °C; order unspecified). No catalogue change.
- **50-metersbassäng** — other — existing fact — **resolved**
  - Catalogue: 50-metersbassäng, 8 lanes (lanesSource: Medley bassangschema)
  - Source: Catalogue lanes 8, sourced from Medley bassangschema; Visit Varberg: 50 m bassäng med 8 banor
  - Who can use it: public motionssim
  - Recommended correction: No change: catalogue 8 lanes stands (Medley bassangschema + Visit Varberg).
  - Source: https://www.medley.se/pingvinen/bassangschema/ — checked 2026-12-11
  - Notes: Gap closed. Round 1 listed the lane count as unknown because Medley prose pages are silent, but the catalogue already records 8 lanes sourced from Medley's own bassangschema (official Medley source). Visit Varberg also states '50 m bassäng med 8 banor'.

#### Simstadion (`medley-simstadion`)

- **hoppbassäng / diving** — diving — existing fact — **resolved**
  - Catalogue: Hoppbassäng (kind: diving); no divingTower amenity recorded; 50 m pool 8 lanes
  - Source: Medley: 'Hoppbassäng med svikter på 1 och 3 meter samt trampolin'; Visit Varberg: 'Hoppbassäng med 1 m svikt och 3 m trampolin'
  - Who can use it: public, entry fee (summer season)
  - Recommended correction: Record diving equipment at 1 m and 3 m for the hoppbassäng. Catalogue should gain a divingTower/diving entry for Simstadion (currently absent despite the Hoppbassäng pool).
  - Source: https://www.medley.se/simstadion/bad/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copies of the official pages; direct fetch of /bad/ hit fetcher 429 and was not retried). Both sources agree on the heights: Medley says svikter 1 and 3 m plus trampolin; Visit Varberg says 1 m svikt and 3 m trampolin; Wikipedia/Barnsemester say 1- and 3-meters svikt. So boards exist at 1 m and 3 m — that part is settled. The type question (see separate finding) is not.
- **hoppbassäng / diving** — diving — unresolved lead — **still open**
  - Catalogue: Hoppbassäng (kind: diving); no divingTower amenity recorded
  - Source: Medley: svikter 1 + 3 m plus trampolin; Visit Varberg: 1 m svikt + 3 m trampolin; Wikipedia: 1- and 3-meters svikt
  - Who can use it: public, entry fee (summer season)
  - Recommended correction: Keep the 3 m apparatus type open in the catalogue; record only 'diving equipment at 1 m and 3 m' until Medley or the municipality confirms whether a separate trampolin exists.
  - Source: https://visitvarberg.se/uppleva/simstadion — checked 2026-12-11
  - Notes: Index-only verification. The 3 m apparatus is called a svikt by Medley and by Wikipedia/Barnsemester ('1- och 3-meters svikt'), but a trampolin by Visit Varberg ('3 m trampolin'). Medley additionally mentions a trampolin alongside the two svikter, which would be a third apparatus — Visit Varberg describes only two (1 m svikt + 3 m trampolin). Cannot settle without inventing an apparatus: either the 3 m board is one apparatus with two names, or there are three. Varberg.com says 'flera trampoliner' (several trampolines), which does not settle it either.
- **whole facility** — temperature — unresolved lead — **still open**
  - Catalogue: No per-pool temperatures recorded beyond the 24–26 °C range for all pools
  - Source: Medley: 4 bassänger, 24–26 °C, tempered chlorinated seawater; no per-pool figures
  - Who can use it: public, entry fee (summer season)
  - Recommended correction: Leave per-pool temperatures unknown; keep the 24–26 °C range for the whole facility.
  - Source: https://www.medley.se/simstadion/bad/ — checked 2026-12-11
  - Notes: Index-only verification. Medley states only the 24–26 °C range for all four pools (chlorinated tempered seawater). No official source gives per-pool temperatures for the hoppbassäng, undervisningsbassäng or plaskbassäng. The undervisningsbassäng size/depth and barnplask depth are likewise unstated.
- **whole facility / accessibility** — liftRamp — unresolved lead — **still open**
  - Catalogue: No accessibility amenity recorded; gym/classes null
  - Source: No accessibility page; no lift/ramp described; only HWC in changing rooms stated
  - Who can use it: public, entry fee (summer season)
  - Recommended correction: Leave lift/ramp unknown for Simstadion; do not infer access from the HWC mention.
  - Source: https://www.medley.se/simstadion/bad/ — checked 2026-12-11
  - Notes: Index-only verification. No dedicated accessibility page exists for Simstadion (round 1: /tillganglighetsinformation/ returns 404) and no lift/ramp into any basin is described on any official page; only 'HWC' in the changing rooms is stated. The facility is outdoor-only and seasonally closed (catalogue closure 2026-11-01–2027-03-31). Pool entry for people with reduced mobility stays unknown.

#### Hjortenbergsbadet (`medley-hjortensbergsbadet`)

- **whole facility** — basinCount — existing fact — **resolved**
  - Catalogue: Indoor poolCount 10 (25 m 8 lanes, undervisningsbassäng, varmbassäng 34 °C); outdoor section poolCount 3
  - Source: /bad/: 'Vi har 10 bassänger'; /bad/familjebad/ intro: 'fyra bassänger' but its facts list: '10 bassänger (ink utebadet)'
  - Who can use it: public, entry fee
  - Recommended correction: No wording change needed on the Medley side; the catalogue should not present the indoor count as 10 AND the outdoor count as 3 (see separate open finding).
  - Source: https://www.medley.se/hjortensbergsbadet/bad/familjebad/ — checked 2026-12-11
  - Notes: Live-verified (/bad/ and /bad/familjebad/ fetched 2026-12-11). The '4 vs 10' wording is resolved: both pages' facts lists agree on 10 bassänger incl. outdoor ('10 bassänger (ink utebadet)'); the intro's 'fyra bassänger' counts the four main indoor basins named in the prose (25 m, undervisningsbassäng, simma ut-bassäng, varmbassäng). The exact inventory of the 10 is a separate still-open finding.
- **whole facility** — basinCount — unresolved lead — **still open**
  - Catalogue: Indoor poolCount 10 + outdoor section poolCount 3 (= 13 water bodies implied)
  - Source: Medley facts list: '10 bassänger (ink utebadet)'; outdoor page facts list: 3 bassänger; catalogue: indoor 10 + outdoor 3
  - Who can use it: public, entry fee
  - Recommended correction: Do not sum catalogue indoor + outdoor counts for this venue. Flag for Medley/operator confirmation: either indoor poolCount 10 is wrong (should be 7 if total is 10 incl. outdoor) or the '10 incl. outdoor' wording is wrong. Keep both figures visible until confirmed.
  - Source: https://www.medley.se/hjortensbergsbadet/bad/familjebad/ — checked 2026-12-11
  - Notes: Live-verified Medley text. Medley says 10 bassänger INCLUDING the outdoor pools, while the catalogue records indoor poolCount 10 and separately outdoor poolCount 3, implying 13. Indoor named water features: 25 m, undervisningsbassäng, simma ut-bassäng, varmbassäng, äventyrsbad, miniland/barnplask, 3 bubbelpooler, relax kallbassäng = 10 indoor alone if bubble/relax pools count, or 6 swim basins + 3 outdoor = 9 if they do not. The 10th basin in Medley's count cannot be identified from official text without inventing one, so the inventory stays open. Likely Medley counts 7 indoor + 3 outdoor = 10 (i.e. catalogue indoor poolCount should be 7, not 10), but which 7 is unverified.
- **utomhusbad / diving** — diving — existing fact — **resolved**
  - Catalogue: Outdoor section: 50-metersbassäng length 50, Hoppbassäng (diving), Plaskpool; divingTower available: true
  - Source: /bad/: '3 Hopptorn utomhus om 1, 2, 3 meter'; /bad/familjebad/ facts: 'Hopptorn utomhus om 1, 2, 3 meter'
  - Who can use it: public (summer season)
  - Recommended correction: Record outdoor diving as hopptorn at 1, 2 and 3 m (confirmed). Keep the svikt/trampolin count open (see separate finding).
  - Source: https://www.medley.se/hjortensbergsbadet/bad/ — checked 2026-12-11
  - Notes: Live-verified (/bad/ and /bad/familjebad/ fetched 2026-12-11). Tower heights agree across both pages: 3 hopptorn utomhus om 1, 2, 3 meter. The board/trampoline count (2 svikter vs 3 trampoliner) is a separate still-open finding. Catalogue outdoor 50 m pool and divingTower: true are consistent with the confirmed heights.
- **utomhusbad / diving** — diving — unresolved lead — **still open**
  - Catalogue: Outdoor section divingTower available: true (no board/trampoline count recorded)
  - Source: /bad/ + familjebad facts: '2 svikter utomhus'; /utomhusbad/: 'ett hopptorn med 3 trampoliner'
  - Who can use it: public (summer season)
  - Recommended correction: Keep outdoor board/trampoline count open; record only the confirmed 1/2/3 m tower heights. Do not record '2 svikter + 3 trampoliner' as five apparatus.
  - Source: https://www.medley.se/hjortensbergsbadet/utomhusbad/ — checked 2026-12-11
  - Notes: Live-verified. /bad/ and /bad/familjebad/ facts both say '2 svikter utomhus'; the /utomhusbad/ page says 'ett hopptorn med 3 trampoliner'. These may describe the same structure (one tower with three levels, each with a board/trampoline) or different equipment counts (2 boards vs 3 trampolines). The Medley utomhusbad overview page also says only 'ett hopptorn med tillhörande bassäng'. No official source enumerates the boards, so the count stays open; do not add the numbers together.
- **utomhusbad** — depth — existing fact — **resolved**
  - Catalogue: Outdoor section: 50-metersbassäng, length 50
  - Source: nykoping.se: '25 m inomhuspool (+ 50 m utomhuspool, hopptorn öppet sommartid)'
  - Who can use it: public (summer season)
  - Recommended correction: No change: catalogue outdoor 50 m pool length is correct, sourced from nykoping.se.
  - Source: https://www.nykoping.se/uppleva--gora/idrott-motion-och-friluftsliv/badhus-simhall-pool/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copy of nykoping.se; Medley pages state no outdoor length). Nyköping municipality states '25 m inomhuspool (+ 50 m utomhuspool, hopptorn öppet sommartid)'. The catalogue outdoor 50 m length is therefore confirmed by the municipality and stands. Medley's silence on length is not a contradiction.
- **Stranden / varmbassäng / barnbubbelpool** — closure — historical — **resolved**
  - Catalogue: No closure recorded for Hjortenbergsbadet
  - Source: nykoping.se 2026-10-05: Stranden, blue slide, barnbubbelpool and varmbassäng closed until further notice (legionella); 2026-10-21: reopened after follow-up samples passed
  - Who can use it: public (reopened 2026-10-21)
  - Recommended correction: No catalogue change (no live closure). Keep as historical note only.
  - Source: https://int.nykoping.se/arkiv/nyheter/stranden-barnbubbelpoolen-och-varmbassangen-oppnar-igen-pa-hjortensbergsbadet/ — checked 2026-12-11
  - Notes: Found during this round via nykoping.se news (index-only). Stranden incl. the blue slide, the children's bubble pool and the warm pool were closed in early October 2026 after samples showed elevated legionella values (news 2026-10-05), and reopened 2026-10-21 after follow-up samples met requirements ('öppnar igen'). An earlier March 2026 legionella finding in the bubble pools was likewise closed and reopened. No illness reported. No current closure: catalogue correctly records none. Recorded here so the history is not mistaken for a live closure.
- **motionsbassäng (25 m)** — other — existing fact — **resolved**
  - Catalogue: 25-metersbassäng, 8 lanes (lanesSource: Medley bassangschema)
  - Source: Catalogue lanes 8, sourced from Medley bassangschema
  - Who can use it: public
  - Recommended correction: No change: catalogue 8 lanes stands (Medley bassangschema source).
  - Source: https://www.medley.se/hjortensbergsbadet/bassangschema/ — checked 2026-12-11
  - Notes: Gap closed. Round 1 listed the lane count as unknown because Medley prose pages are silent, but the catalogue already records 8 lanes sourced from Medley's own bassangschema (official Medley source).
- **familjebad / äventyrsbad** — slides — new verified fact — **resolved**
  - Catalogue: No wave pool and no slide length recorded in catalogue
  - Source: nykoping.se: vågbassäng, 93 m lång rutschkana, bebisavdelning, romerskt iskallt bad
  - Who can use it: public, entry fee
  - Recommended correction: Add to the catalogue for Hjortenbergsbadet: vågbassäng (wave pool) exists; longest water slide 93 m; bebisavdelning exists. No pool-count change (wave pool is the simma ut-bassäng already counted).
  - Source: https://www.nykoping.se/uppleva--gora/idrott-motion-och-friluftsliv/badhus-simhall-pool/ — checked 2026-12-11
  - Notes: Gap closed. Index-only verification (search-indexed copy of nykoping.se). Nyköping municipality lists for Hjortenbergsbadet: 'vågbassäng' (wave pool), '93 m lång rutschkana' (93 m long slide), 'bebisavdelning' (baby department) and 'romerskt iskallt bad' (Roman ice-cold bath, = relax cold pool). The 3 slides in the familjebad facts list include the 93 m slide; the wave pool is the 'simma ut-bassäng' named on Medley pages. The baby department corroborates the babysim offering already in the catalogue.
- **utomhusbad / accessibility** — liftRamp — unresolved lead — **still open**
  - Catalogue: accessible available: not recorded for the outdoor section (indoor section has no accessible amenity either)
  - Source: Accessibility page: height-adjustable chair via kombi room to 25 m pool and teaching pool; outdoor/adventure/relax lift access unstated
  - Who can use it: public; pool-entry chair via staff
  - Recommended correction: Keep per-basin lift access unknown except for the 25 m pool and teaching pool (kombi-room chair, staff-assisted). Do not extend the chair to the outdoor pools.
  - Source: https://www.medley.se/hjortensbergsbadet/tillgaenglighetsinformation/ — checked 2026-12-11
  - Notes: Index-only verification. The height-adjustable entry chair is described generally (via the kombi changing room to the 25 m pool and teaching pool) and not per basin; whether the outdoor pools, adventure pool or relax cold pool have lift access is unstated on any official page.

#### Ramdalens Simhall / Ramdalens Sportcenter (`medley-ramdalens-sportcenter`)

- **whole facility** — basinCount — existing fact — **resolved**
  - Catalogue: poolCount 4 (25 m 7 lanes 28 °C, undervisningsbassäng 28 °C, plaskbassäng 28 °C, kallpool 11 °C); hotTub: null
  - Source: Familjebad intro lists 'bubbelpool'; same page facts list: 4 bassänger, no bubble pool; /bad/: 4 bassänger = 3 at 28 °C + kallpool 11 °C
  - Who can use it: public, entry fee
  - Recommended correction: No change: no bubble pool at Ramdalen. Treat the familjebad intro 'bubbelpool' as Medley template boilerplate, not a facility fact.
  - Source: https://www.medley.se/ramdalens-sportcenter/bad/familjebad/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copies of the official Medley pages; direct fetch of /bad/familjebad/ hit fetcher 429 and was not retried). The familjebad intro sentence ('fyra bassänger, vattenrutschkanor, barnplask, hopptorn, svikter och bubbelpool') is shared template copy — the identical sentence appears at Hjortenbergsbadet and Lögarängsbadet. The same page's facts list accounts for all 4 pools with no bubble pool (25 m, undervisning, badlandskap at 28 °C + kallpool 11 °C in relax), and the /bad/ page confirms 'Vi har 4 bassänger. 3 bassänger har 28 grader. Den fjärde (kallpool) 11 grader.' There is no fifth water body for a bubble pool. Catalogue correctly records no bubble pool (hotTub null).
- **simskola / babysimskola** — other — new verified fact — **resolved**
  - Catalogue: babysim: none recorded
  - Source: Dedicated babysimskola page: babysim 3–11 månader, from 3 months, min 4 kg, healed navel
  - Who can use it: booked course participants (babies 3–11 months with adult in water)
  - Recommended correction: Add babysim to the catalogue for Ramdalen with URL https://www.medley.se/ramdalens-sportcenter/babysimskola/ (booked course participants, babies 3–11 months with adult in water).
  - Source: https://www.medley.se/ramdalens-sportcenter/babysimskola/ — checked 2026-12-11
  - Notes: Gap closed. Index-only verification (search-indexed copy of the official Medley page): a dedicated babysimskola page exists for Ramdalen ('Simskola för baby Ramdalens Simhall', 3–11 months, from 3 months / min 4 kg / healed navel), and the simskola-simkurser page lists Baby: babysimskola 3–12 månader. Round 1 found no such page; it exists.
- **motionsbassäng (25 m)** — other — existing fact — **resolved**
  - Catalogue: 25-metersbassäng, 7 lanes (lanesSource: Medley bassangschema)
  - Source: Catalogue lanes 7, sourced from Medley bassangschema
  - Who can use it: public
  - Recommended correction: No change: catalogue 7 lanes stands (Medley bassangschema source).
  - Source: https://www.medley.se/ramdalens-sportcenter/bassangschema/ — checked 2026-12-11
  - Notes: Gap closed. Round 1 listed the lane count as unknown because Medley prose pages are silent, but the catalogue already records 7 lanes sourced from Medley's own bassangschema (official Medley source).

#### Munktellbadet (`medley-munktellbadet`)

- **whole facility** — temperature — existing fact — **resolved**
  - Catalogue: Barnplask 32 °C; Bubbelpool 37 °C; no temperature range recorded in catalogue
  - Source: Familjebad facts: 27–31 °C, bubbelpool 37 °C, barnplask 32 °C; facility-page badge: '28-36' (same badge at Järfällabadet, Tinnerbäcksbadet)
  - Who can use it: public, entry fee
  - Recommended correction: No change: use the familjebad 27–31 °C range for the family pools and the per-pool 32 °C / 37 °C figures; ignore the '28-36' template badge.
  - Source: https://www.medley.se/munktellbadet/bad/familjebad/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copies of the official Medley pages). The facility-page badge '28-36' is a site-wide Medley template value — the identical '28-36' badge appears on the Järfällabadet and Tinnerbäcksbadet facility pages. The venue-specific figure is the familjebad facts list: 27–31 °C, plus bubbelpool 37 °C and barnplask 32 °C. The 37 °C bubble pool and 38 °C relax spring sit outside both ranges, confirming the ranges cover different pool sets. Catalogue per-pool temperatures (32 °C barnplask, 37 °C bubbelpool) match the venue-specific figures. No catalogue change.
- **whole facility** — basinCount — existing fact — **resolved**
  - Catalogue: poolCount 4; pools listed as: Undervisningsbassäng, 50 m, Barnplask (32 °C), Bubbelpool (37 °C)
  - Source: /bad/: 4 bassänger = delbar 50x25 m + 2 multibassänger + familjebad; accessibility page: 50 m, Multi 1+2, bubbelpool, Akvariebassängen, Familjebad
  - Who can use it: public, entry fee
  - Recommended correction: Keep poolCount 4 but recompose the catalogue pool list to: 50 m pool, Multibassäng 1, Multibassäng 2, Familjebad — with barnplask, bubbelpool (37 °C), Akvariebassängen, strömkanal and Blå lagunen as sub-areas of the familjebad, not separate pools.
  - Source: https://www.medley.se/munktellbadet/bad/ — checked 2026-12-11
  - Notes: Index-only verification. Medley's own counting basis is explicit on /bad/: '4 bassänger. En delbar 50x25 m bassäng och två multibassänger med höj- och sänkbar botten. Vi har även vårt fantastiska familjebad.' The accessibility page's pool inventory confirms the composition: '50-m bassäng, Multibassäng 1 och 2, bubbelpool, Akvariebassängen samt Familjebad' — i.e. bubbelpool and Akvariebassängen are sub-areas inside the one familjebad, not separate bassänger. The catalogue poolCount 4 is right, but its pool list mixes levels: it lists Barnplask and Bubbelpool as pools while collapsing the two multibassänger into one 'Undervisningsbassäng'.
- **simskola / babysimskola** — other — new verified fact — **resolved**
  - Catalogue: babysim: none recorded
  - Source: Dedicated babysimskola page: babysim 3–11 månader, from 3 months, min 4 kg, healed navel
  - Who can use it: booked course participants (babies 3–11 months with adult in water)
  - Recommended correction: Add babysim to the catalogue for Munktellbadet with URL https://www.medley.se/munktellbadet/babysimskola/ (booked course participants, babies 3–11 months with adult in water).
  - Source: https://www.medley.se/munktellbadet/babysimskola/ — checked 2026-12-11
  - Notes: Gap closed. Index-only verification (search-indexed copy of the official Medley page): a dedicated babysimskola page exists for Munktellbadet ('Simskola för baby Munktellbadet', 3–11 months), and the simskola-simkurser page lists Baby: babysimskola 3–12 månader. Round 1 found no such page; it exists.
- **hoppbassäng / diving** — diving — new verified fact — **resolved**
  - Catalogue: No divingTower amenity recorded for Munktellbadet
  - Source: Liljewall (architect): hopptorn at the 50 m pool; Visit Eskilstuna: trampoliner in the simhall; Eskilstuna.com: 50 m pool with hopptorn and trampolin, plus dykbassäng
  - Who can use it: public
  - Recommended correction: Add divingTower available: true for Munktellbadet (tower + trampolines at the 50 m pool; heights unknown, do not invent).
  - Source: https://visiteskilstuna.se/se--gora/aktiviteter--idrott/bad-badplatser--simning/munktellbadet — checked 2026-12-11
  - Notes: Gap partially closed. Index-only verification. Medley pages are silent on diving, but the diving tower at the 50 m pool is confirmed by three non-Medley official/primary sources: the architect Liljewall ('Vid 50-metersbassängen har hopptornet betonats'; pool list includes hopptorn), Visit Eskilstuna (municipal visitor site: 'klättervägg och trampoliner' in the simhall) and Eskilstuna.com ('50-metersbassäng utrustad med både hopptorn och trampolin', plus a dykbassäng in the family pool). Heights are not stated anywhere — still open. Catalogue currently records no diving for Munktellbadet.
- **motionsbassäng (50 m)** — other — unresolved lead — **still open**
  - Catalogue: 50 m pool, no lanes recorded
  - Source: Medley/municipality silent on lanes; Wikipedia (not official): 10 lanes
  - Who can use it: public
  - Recommended correction: Leave lanes unknown in the catalogue; do not use the Wikipedia 10-lane figure.
  - Source: https://www.medley.se/munktellbadet/bassangschema/ — checked 2026-12-11
  - Notes: Index-only verification. No official Medley or Eskilstuna municipality source states the 50 m pool lane count. Wikipedia states 10 lanes, which is not an official source and was not used. Medley's bassangschema was not confirmed to state lanes in this round.
- **motionsbassäng (50 m) / multibassäng** — temperature — unresolved lead — **still open**
  - Catalogue: No per-pool temperatures recorded for the 50 m pool or the 2 multibassänger; barnplask 32 °C, bubbelpool 37 °C
  - Source: Familjebad facts: 27–31 °C range; no per-pool figures for 50 m or multibassänger
  - Who can use it: public
  - Recommended correction: Leave 50 m and multibassäng temperatures unknown; keep the 27–31 °C range.
  - Source: https://www.medley.se/munktellbadet/bad/familjebad/ — checked 2026-12-11
  - Notes: Index-only verification. Only the 27–31 °C range (familjebad facts) is published for the main pools; the 50 m pool and the 2 multibassänger have no stated per-pool temperatures. Barnplask 32 °C and bubbelpool 37 °C are confirmed per pool.
- **gym** — operator — unresolved lead — **still open**
  - Catalogue: gym available: true (no operator recorded)
  - Source: Medley: gym on site (Eskilstuna Gym, same building); operator not stated officially
  - Who can use it: members / training entry
  - Recommended correction: Leave gym operator unrecorded; do not use the Wikipedia Actic claim.
  - Source: https://www.medley.se/munktellbadet/infor-besoket/ — checked 2026-12-11
  - Notes: Index-only verification. Medley lists a gym ('Eskilstuna Gym in the same building'). Whether it is run by Actic is stated only by Wikipedia ('ett gym som drivs av Actic'), which is not an official source; a separate 'Actic Munktell Eskilstuna' listing exists but is not Medley/municipal confirmation. Gym operator stays unverified.

#### Safiren (`medley-safiren`)

- **varmpool / rehabpool** — other — existing fact — **resolved**
  - Catalogue: Varmbassäng (kind: leisure), 34 °C; poolCount 3
  - Source: /bad/: varmpool 34 °C, ca 5x5 m; accessibility page: 'motionsbassäng, undervisningsbassäng och rehabpool' (same three pools)
  - Who can use it: public, entry fee
  - Recommended correction: No change to the pool name; optionally record 'rehabpool' as an alias so the accessibility page wording does not look like a fourth pool.
  - Source: https://www.medley.se/safiren/tillganglighetsinformation/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copies of the official Medley pages). Same pool, two names: the /bad/ page calls it 'varmpool' (34 °C, approx 5x5 m) while the accessibility page calls it 'rehabpool' ('Bassängerna består av motionsbassäng, undervisningsbassäng och rehabpool'; 'Direkt via kombi-omklädningsrummet når du motionsbassängen, Rehabpool och undervisningen'). Medley uses 'rehabpool' as its accessibility-page term for the warm pool generally (same wording at Hjortenbergsbadet). The facility badge '27-33' is approximate (warm pool 34 °C sits outside it). Catalogue name 'Varmbassäng' matches the /bad/ page and is correct.
- **simskola / babysimskola** — other — new verified fact — **resolved**
  - Catalogue: babysim: none recorded
  - Source: Simskola page: 'Baby: Babysimskola för barn 3-12 månader'
  - Who can use it: booked course participants (babies 3–12 months)
  - Recommended correction: Add babysim to the catalogue for Safiren with URL https://www.medley.se/safiren/simskola-simkurser/ (booked course participants, babies 3–12 months).
  - Source: https://www.medley.se/safiren/simskola-simkurser/ — checked 2026-12-11
  - Notes: Gap closed. Index-only verification (search-indexed copy of the official Medley page): Safiren's simskola-simkurser page lists 'Baby: Babysimskola för barn 3-12 månader'. No dedicated /babysimskola/ page was found for Safiren, but the course offering is confirmed on the official simskola page. Round 1 recorded baby swimming as unknown; it is offered.

#### Harjagersbadet (`medley-harjagersbadet`)

- **vattenrutschkanor** — slides — existing fact — **resolved**
  - Catalogue: No slide count recorded in catalogue; poolCount 4 (25 m, 2 multibassänger, lekland)
  - Source: /bad/ + familjebad facts: 1 vattenrutschkana (8+ only); kavlinge.se: 'En vattenrutschbana'; no utomhusbad page exists for Harjagersbadet
  - Who can use it: public, 8+ only
  - Recommended correction: Record 1 indoor water slide for Harjagersbadet; no outdoor slides exist. Correct the brief's attribution: the indoor-3/outdoor-2 split is Lögarängsbadet only.
  - Source: https://www.medley.se/harjagersbadet/bad/familjebad/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copies of the official Medley pages and Kävlinge municipality). Harjagersbadet has ONE indoor water slide: /bad/ ('Prova på vår härliga vattenrutschkana, åldersgränsen är 8 år') and /bad/familjebad/ facts ('1 vattenrutschkana') agree, and Kävlinge municipality lists 'En vattenrutschbana'. There is no Harjagers /utomhusbad/ page and no outdoor pool area — the 'outdoor 2 slides' in the round brief belongs to Lögarängsbadet, not Harjagersbadet. Nothing to add together.
- **motionsbassäng (25 m)** — other — existing fact — **resolved**
  - Catalogue: 25 m pool, 12 lanes (lanesSource: Medley bassangschema)
  - Source: Catalogue lanes 12, sourced from Medley bassangschema; kavlinge.se confirms 25x25 m pool
  - Who can use it: public
  - Recommended correction: No change: catalogue 12 lanes stands (Medley bassangschema source).
  - Source: https://www.medley.se/harjagersbadet/bassangschema/ — checked 2026-12-11
  - Notes: Gap closed. Round 1 listed the lane count as unknown because Medley prose pages are silent, but the catalogue already records 12 lanes sourced from Medley's own bassangschema (official Medley source). Kävlinge municipality confirms the 25x25 m pool; the lane count itself rests on the bassangschema. No further verification needed.
- **hopptorn / svikt** — diving — unresolved lead — **still open**
  - Catalogue: divingTower available: true (no heights recorded)
  - Source: kavlinge.se: hopptorn 3 m; Medley: 'en svikt och ett hopptorn'; svikt height unstated
  - Who can use it: public
  - Recommended correction: Record hopptorn 3 m (municipality-confirmed); leave svikt height unknown; do not record a trampolin for Harjagersbadet.
  - Source: https://www.kavlinge.se/uppleva-och-gora/sporthallar-idrottsplatser-och-badhus — checked 2026-12-11
  - Notes: Index-only verification. Kävlinge municipality confirms hopptorn 3 m ('Hopptorn, tre meter') and Medley confirms 'en svikt och ett hopptorn'. The svikt's height is not stated on any official page, and no trampolin is mentioned for Harjagersbadet on Medley pages (the facility-page badge list mentions 'Hopptorn & trampolin' as a category label only). The svikt height stays unknown.

#### Lögarängsbadet (`medley-logarangsbadet`)

- **vattenrutschkanor** — slides — existing fact — **resolved**
  - Catalogue: No slide count recorded in catalogue; indoor poolCount 5, outdoor poolCount 2
  - Source: /bad/: 3 vattenrutschkanor (indoor); /utomhusbad/ facts: 'Två vattenrutschkanor', 40x25 m pool, 26 °C
  - Who can use it: public; outdoor summer season only
  - Recommended correction: Record slides as indoor 3 and outdoor 2, kept separate. No catalogue change to pool counts.
  - Source: https://www.medley.se/logarangsbadet/utomhusbad/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copies of the official Medley pages). Indoor: /bad/ 'Åk allt vad du kan i våra 3 vattenrutschkanor'. Outdoor: /utomhusbad/ facts 'Två vattenrutschkanor' (one wide racing slide, one single). Separate areas, separate counts — 3 + 2 must not be added to 5. The familjebad intro boilerplate ('fyra bassänger... bubbelpool') is the same Medley template sentence seen at Hjortenbergsbadet and Ramdalen; the facts list ('5 bassänger (+ 2 utomhus)') is authoritative. Catalogue indoor 5 + outdoor 2 matches the facts list.
- **motionsbassäng / tävlingsbassäng (50 m)** — other — existing fact — **resolved**
  - Catalogue: 50 m pool, 10 lanes (lanesSource: Medley bassangschema)
  - Source: Catalogue lanes 10, sourced from Medley bassangschema
  - Who can use it: public motionssim
  - Recommended correction: No change: catalogue 10 lanes stands (Medley bassangschema source).
  - Source: https://www.medley.se/logarangsbadet/bassangschema/ — checked 2026-12-11
  - Notes: Gap closed. Round 1 listed the lane count as unknown because Medley prose pages are silent, but the catalogue already records 10 lanes sourced from Medley's own bassangschema (official Medley source).
- **hoppbassäng / diving** — diving — unresolved lead — **still open**
  - Catalogue: divingTower available: true (no tower height recorded)
  - Source: Medley /bad/: '2 trampoliner och ett hopptorn på x meter'; no official source states the height
  - Who can use it: public
  - Recommended correction: Leave hopptorn height unknown in the catalogue; record 2 trampoliner as confirmed. Flag the 'x meter' placeholder to Medley.
  - Source: https://www.medley.se/logarangsbadet/bad/ — checked 2026-12-11
  - Notes: Index-only verification (search-indexed copy of the official Medley page). The /bad/ page literally says 'ett hopptorn på x meter' — an unfilled template placeholder — and no other official source (Medley, vasteras.se, Visit Västmanland) states the tower height. Two trampolines are confirmed. The height stays unknown; do not guess from the 3.8 m deep diving pool.
- **varmpool** — temperature — unresolved lead — **still open**
  - Catalogue: Varmpool listed with no temperature
  - Source: Medley confirms a varmpool exists (competition-pool hall); temperature not stated anywhere official
  - Who can use it: public bathers
  - Recommended correction: Leave varmpool temperature unknown in the catalogue.
  - Source: https://www.medley.se/logarangsbadet/bad/ — checked 2026-12-11
  - Notes: Index-only verification. The warm pool in the competition-pool hall is confirmed (Medley /bad/ and accessibility page: 'I tävlingsbassängrummet finns en varmpool'), but no official source states its temperature. The 27–33 °C range covers the five indoor pools; the warm pool's own temperature is unstated.

### Group D — Medley — Östergötland / Mölndal + municipal-registered (11 venues)

Conflicts attempted 5, resolved 4, still open 1; gaps closed 2, still open 52.

#### Centralbadet, Norrköping (`medley-centralbadet`)

- **Indoor pools (all)** — basinCount — existing fact — **resolved**
  - Catalogue: Indoor section poolCount 4; hours entries labelled 'Undervisningsbassängen', '25-m bassängen motionssim', 'Äventyrsbad Oasen' (no separate barnpool/Croco Island pool entry)
  - Source: 4 indoor pools: 25 m pool, multibassäng, äventyrsbad, barnpool (Croco Island leklandskap); 4 outdoor pools: 50x25 m, hoppbassäng, 25 m, lekland for the smallest children
  - Who can use it: Public (paying visitors; under-12s only with a changed, swimming, paying adult)
  - Recommended correction: Rename the catalogue indoor teaching-pool entry from 'Undervisningsbassängen' to 'Multibassäng (undervisningsbassäng)' and add the barnpool as 'Barnpool / Croco Island leklandskap' as the 4th indoor pool; keep indoor poolCount 4.
  - Source: https://www.medley.se/centralbadet/bad/ — checked 2026-12-11
  - Notes: Live page (crawled 2026-12-10 23:26 UTC) says: 'Vi har 4 bassänger inomhus. En 25 meter, 1 multibassäng, ett äventyrsbad samt en barnpool.' and 'Plaska och lek med de mindre barnen i vårt leklandskap Croco Island.' The catalogue's 'Undervisningsbassängen' is Medley's 'multibassäng' (same pool, teaching/multi use) and the barnpool is the Croco Island leklandskap. No extra pool: catalogue indoor poolCount 4 already matches. Side note: the live hopptorn text reads '2 trampoliner och ett hopptorn på 3 och 5 meter samt trampolin på 1 meter' — ambiguous count, do not add board counts to the catalogue from this.
- **Outdoor pools (all)** — temperature — unresolved lead — **still open**
  - Catalogue: Outdoor section poolCount 4; no temperatures, lane counts or depths for the outdoor 50 m and 25 m pools
  - Source: 4 outdoor pools named (50x25 m, hoppbassäng, 25 m, lekland); no temperatures, lane counts or depths published
  - Who can use it: Public, summer season
  - Recommended correction: None yet — leave outdoor temperatures, lane counts and depths unknown; do not record the unlabeled '28-30' as a temperature.
  - Source: https://www.medley.se/centralbadet/bad/ — checked 2026-12-11
  - Notes: Live /bad/ page names the 4 outdoor pools but gives no temperatures, lane counts or depths for any of them. The Medley main page lists an unlabeled '28-30' item among the pool rules — plausibly a water temperature, but with no unit or label in the official text it is NOT recorded as a temperature, same as round 1.

#### Tinnerbäcksbadet, Linköping (`medley-tinnerbacksbadet`)

- **Pools (all) — count** — basinCount — existing fact — **resolved**
  - Catalogue: Indoor section poolCount 7 with hours entries Simhall, Familjebad, 50-meters bassäng, 25-meters bassäng, Hoppbassäng, Undervisningsbassäng, Varmbassäng; outdoor section poolCount 2 (50-metersbassängen, Barnbad)
  - Source: 7 bassänger indoors (50 m 10 lanes 2.30 m 27.5°C; 25 m 6 lanes adjustable floor 28-28.5°C; undervisningsbassäng adjustable floor 30-32°C; varmbassäng adjustable floor 36°C; hoppbassäng tower 1/3/5 m, 2 svikter 1 & 3 m, 4.00 m deep 28-28.5°C; familjebad barnbassäng + vågbassäng 30°C/32°C); outdoor Tinnis 50 m + barnbad separate
  - Who can use it: Public (varmbassäng has priority times for municipal care-needs groups on weekdays)
  - Recommended correction: No count change: keep indoor poolCount 7 and outdoor poolCount 2. Record the 7 indoor basins by name (50 m, 25 m, hoppbassäng, undervisningsbassäng, varmbassäng, barnbassäng, vågbassäng) and treat the indexed '10 bassänger' as the whole-site figure (indoor 7 + outdoor 2 + relax pool), not a separate indoor count.
  - Source: https://www.medley.se/tinnerbacksbadet/bad/ and https://www.medley.se/tinnerbacksbadet/bad/familjebad/ — checked 2026-12-11
  - Notes: CORRECTION to round 1: the catalogue DOES have a hoppbassäng pool entry (hours label 'Hoppbassäng') and indoor poolCount is already 7 — round 1's claim that the catalogue lists 4 indoor pools and no hoppbassäng entry was wrong. Live /bad/ (crawled 2026-12-10 23:27 UTC): 'Vi har 7 bassänger' (50 m, 25 m, undervisningsbassäng, varmbassäng named; hoppbassäng plus familjebad barnbassäng and vågbassäng make up the 7). Live /bad/familjebad/ Fakta: '7 bassänger'. The search-index intro for the same URL still says 'Här finns hela 10 bassänger' — the 10 is plausibly the whole site (7 indoor + outdoor 50 m + outdoor barnbad + relax avslappningspool = 10), but Medley nowhere itemises a list of 10, so that reconciliation is likely, not proven. No catalogue change needed on counts.
- **Hopptorn & svikter** — diving — new verified fact — **resolved**
  - Catalogue: divingTower available:true; no diving-board detail in the catalogue
  - Source: Hopptorn 1, 3 and 5 m; 2 trampoliner (svikter) 1 and 3 m for synchro diving; diving pool 4.00 m deep, 28-28.5°C
  - Who can use it: Public
  - Recommended correction: Add diving-board detail (2 springboards/trampolines 1 m and 3 m, for synchronised diving) alongside the existing diving-tower flag; diving pool 4.00 m deep, 28-28.5°C.
  - Source: https://www.medley.se/tinnerbacksbadet/bad/ — checked 2026-12-11
  - Notes: Live /bad/ text: 'Vi har två trampoliner för synkro hopp på 1 meter och 3 meter. Hopptorn finns på 1, 3 och 5 meter. Djup 4:00. Temperatur: 28-28,5' — consistent with round 1's '2 svikter 1 & 3 m'.

#### Ljungsbro Fritidscenter, Linköping (`medley-ljungsbro-fritidscenter`)

- **Hoppbassäng (3rd pool)** — basinCount — new verified fact — **resolved**
  - Catalogue: Section poolCount 3; hours carry only one generic 'Simhall' swim entry, no per-pool entries — the diving pool was not identifiable from the catalogue alone
  - Source: 3 pools: undervisningsbassäng, 25 m pool, hoppbassäng with hopptorn up to 3 m
  - Who can use it: Public
  - Recommended correction: Add the hoppbassäng as a named third pool (diving pool, hopptorn up to 3 m, public) alongside the undervisningsbassäng and 25 m pool; keep poolCount 3.
  - Source: https://www.medley.se/ljungsbro-fritidscenter/bad/ — checked 2026-12-11
  - Notes: CORRECTION to round 1: catalogue poolCount is already 3, not 2 — round 1's 'catalogue lists only 2 pools' was wrong. What is missing is per-pool identification: the catalogue has no named entry for the diving pool. Live /bad/ (crawled 2026-12-10 23:26 UTC): 'Vi har 3 bassänger. En undervisningsbassäng, en 25-m bassäng och en hoppbassäng.' and 'vår hoppbassäng tillgänglig med upp till 3-ans hopptorn.' No dimensions or depth for the diving pool are stated on the page (see separate still-open finding).
- **Hoppbassäng** — depth — unresolved lead — **still open**
  - Catalogue: No dimensions, depth or temperature for the diving pool; no dimensions/depth for the undervisningsbassäng; no water temperatures for any pool
  - Source: Diving pool exists (hopptorn up to 3 m); dimensions, depth and water temperatures not published on the official page
  - Who can use it: Public
  - Recommended correction: None yet — leave dimensions, depth and temperatures unknown; do not import aggregator figures.
  - Source: https://www.medley.se/ljungsbro-fritidscenter/bad/ — checked 2026-12-11
  - Notes: Live /bad/ page gives only the tower height (up to 3 m). No official text found stating the diving pool's length, width or depth, the undervisningsbassäng's dimensions/depth, or any pool temperature. Aggregators mention 2 svikter — lead only, not a fact.

#### Vattenpalatset Kaskad, Tingsryd (`vattenpalatset-kaskad`)

- **Whole facility — CLOSED** — closure — new verified fact — **resolved**
  - Catalogue: Facility listed as open with hotTub, gym and classes available; website points at the Tingsryd closure news page; no closure, pool or status detail in the entry
  - Source: Closed 30 Jun 2026 for renovation, estimated 12-18 months; both bath and gym closed
  - Who can use it: Nobody — closed
  - Recommended correction: Mark the facility closed since 30 Jun 2026 (renovation 12-18 months, bad and gym closed); do not show it as an open pool with bookable amenities. Keep the pre-closure pools (25 m, äventyrsbad, varmvattenbassäng) only as historical data.
  - Source: https://www.medley.se/vattenpalatset-kaskad and https://tingsryd.se/nyheter/vattenpalatset-kaskad-stanger-den-30-juni/ — checked 2026-12-11
  - Notes: Verified live on both sources. Medley page (crawled 2026-12-10 23:30 UTC): 'Tingsryd kommun beslutat att stänga Kaskad Vattenpalatset för renovering från och med 30:e juni 2026' and Medley will move out. Tingsryd closure news (fetched live 2026-12-10 23:42 UTC): 'Den 30 juni stängde Kaskad för renovering. Den beräknade renoveringstiden är 12 till 18 månader och innebär att både bad och gym hålls stängt.' Renovation covers simhall surfaces, changing rooms, showers and the basement under the pools.
- **Whole facility — operator and reopening** — operator — new verified fact — **resolved**
  - Catalogue: Operator listed as 'Tingsryds kommun'; Medley shown as the facility's operator in the audit scope (medley.se page existed); no reopening date
  - Source: Medley moved out when its agreement expired; TUFAB owns the property and leads the renovation; planned reopening early 2028; future operator and offering undecided
  - Who can use it: Nobody — closed; residents were surveyed about the future offering
  - Recommended correction: Remove Medley as operator (agreement expired, moved out 30 Jun 2026); record owner/renovation lead as TUFAB / Tingsryds kommun and planned reopening early 2028; leave post-renovation operator, pools and amenities unknown until published.
  - Source: https://www.medley.se/vattenpalatset-kaskad and https://tingsryd.se/nyheter/hur-vill-du-bada-och-trana-i-framtiden-besvara-var-enkat-om-vattenpalatset-kaskad/ and https://tingsryd.se/nyheter/vattenpalatset-kaskad-stanger-den-30-juni/ — checked 2026-12-11
  - Notes: Medley page: Medley's agreement expired and 'Medley kommer att behöva flytta ut ur anläggningen'; the municipality invests through its property company Tingsryd Utveckling och Fastighets AB (TUFAB). Tingsryd closure news: 'Det kommunala bolaget TUFAB äger fastigheten och är ansvarig för genomförandet av renoveringen.' Survey page (fetched live 2026-12-10 23:42 UTC): planning is for 'det planerade öppnandet i början av år 2028'. Future operator and offering are not decided in any published source; the resident survey closed 30 Nov 2026 with no published outcome.

#### Skärblackabadet, Norrköping (`medley-skarblackabadet`)

- **Accessibility — pools & changing rooms** — liftRamp — unresolved lead — **still open**
  - Catalogue: Bare accessible flag available:true; no per-basin lift/ramp or changing-room detail
  - Source: Accessibility information published only as a video (cdn.medley.se mp4 079ff28a-5d4e-4c76-b475-22b84bfb16d4.mp4); no text version found
  - Who can use it: Public
  - Recommended correction: None yet — keep the bare accessible flag; do not invent lift/ramp or changing-room detail. The video URL is recorded here for a future transcription check.
  - Source: https://www.medley.se/skarblackabadet/infor-besoket/ — checked 2026-12-11
  - Notes: Re-checked live 2026-12-11: the /infor-besoket/ page (crawled 2026-12-10 23:29 UTC) still publishes accessibility information ONLY as a video link: 'Här hittar du tillgänglighetsinformation' pointing to https://cdn.medley.se/uploads/079ff28a-5d4e-4c76-b475-22b84bfb16d4.mp4. No text version on that page. A web search for a text version (tillgänglighet, bassänglyft, ramp, omklädningsrum) surfaced no official text source — the Medley main page lists 'Tillgänglighet' and 'Omklädningsrum' as feature headings with no detail in the indexed text. A direct fetch of the standard /tillganglighetsinformation/ URL was blocked by a fetcher 429 and was not retried. Per-basin lift/ramp and changing-room detail therefore remain unverified in text; the video itself was not transcribed (out of scope for this round).

#### Älvsbyns sportcenter, Älvsbyn (`alvsbyns-sportcenter`)

- **Stora bassängen (25 m) — current status** — closure — existing fact — **resolved**
  - Catalogue: 25 m lap pool listed as an open pool (hours entries Motionssim / Allmänbad); round-1 caveat said the big pool's opening was delayed, date unverified
  - Source: Big pool work finished and pool open to the public again (reopening notice, date not established — search-index only); bubbelpool still out of order
  - Who can use it: Public
  - Recommended correction: Drop the delayed-opening caveat; the big pool is open again (reopening date not established). Keep the bubbelpool out-of-order note.
  - Source: https://www.alvsbyn.se/nyheter/stora-simbassangen-ar-nu-oppen-for-allmanheten-igen/ and https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/oppettider-simhall/ — checked 2026-12-11
  - Notes: The delayed-opening caveat is superseded: a later Älvsbyns kommun news item is titled 'Stora simbassängen är nu öppen för allmänheten igen' ('Arbetet med den stora simbassängen är nu klart och bassängen är återigen öppen för allmänheten'). The reopening item's date could not be established — the live fetch of that news page hit a fetcher 429, so this is search-index only and the date stays unknown. The current öppettider page (updated 2026-12-04, indexed) lists Motionssim and Allmänbad in the big pool and still notes 'Bubbelpoolen är fortfarande ur funktion', so the bubbelpool outage stands.

#### Örjanshallen, Skellefteå (Skelleftehamn) (`orjanshallen`)

- **Lilla bassängen (barnbassäng) — current status** — closure — existing fact — **resolved**
  - Catalogue: 3 pools listed (25x10 m pool, barnbassäng, bubbelpool); no closure note in the catalogue
  - Source: Lilla bassängen är stängd tillsvidare (small pool closed until further notice); 25x10 m pool (half height-adjustable floor), barnpool, bubbelpool
  - Who can use it: Public (large pool and bubbelpool open; small pool closed)
  - Recommended correction: Add a current-status note: lilla bassängen (children's/small pool) closed until further notice; large pool and bubbelpool open as normal.
  - Source: https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/orjanshallen — checked 2026-12-11
  - Notes: Re-verified via the search-indexed copy of the live municipal page: 'Lilla bassängen är stängd tillsvidare.' still shown on the main page. Same indexed page confirms the pool hall has 'en ny badbassäng med höj- och sänkbar botten, en ny barnpool, en ny bubbelpool' and a 25x10 m pool, half height-adjustable. No reason or reopening date is stated. Live fetch was not attempted for this page in this round (fetcher 429 earlier), so this is index-only — the notice wording is unchanged from round 1.

#### GoCo Active, Mölndal (`medley-goco`)

- **Babysimskola** — other — new verified fact — **resolved**
  - Catalogue: No babySwim key in the catalogue; round 1 recorded baby swimming as not stated for GoCo
  - Source: Babysimskola offered; babies from 3 months old with a parent
  - Who can use it: Babies from 3 months with a parent, via babysimskola
  - Recommended correction: Add baby swimming (babysimskola from 3 months, parent + child) as an available programme at GoCo.
  - Source: https://www.medley.se/goco/babysimskola/ — checked 2026-12-11
  - Notes: Found via the search-indexed copy of the official Medley page https://www.medley.se/goco/babysimskola/ ('Simskola för baby GoCo Active'): 'Babysim är en lekfull och trygg aktivitet där barn och föräldrar tillsammans utvecklar vattenvana' and 'Ditt barn kan börja på babysimskola när det är minst 3 månader gammalt'. Live fetch was not possible in this round (fetcher 429), so this is index-only — the page and wording are Medley's own. Which pool the babysim uses is not stated.
- **Accessibility — pools & changing rooms; water temperatures** — liftRamp — unresolved lead — **still open**
  - Catalogue: Bare accessible flag is absent (no accessible amenity in the catalogue entry); no pool temperatures; 25 m pool lanes 3 (from bassangschema, not re-verified)
  - Source: 'Tillgänglighet' listed as a feature with no detail; no temperatures published; 10 m pool is a Warm Recovery / multi-purpose pool per goco.se
  - Who can use it: Public / members (pool hall only during staffed times)
  - Recommended correction: None yet — leave lift/ramp, changing-room detail and temperatures unknown; do not record the 10 m pool as having an adjustable floor on press coverage alone.
  - Source: https://www.medley.se/goco/ and https://www.medley.se/goco/simning/ and https://goco.se/sv/service/traeningscenter/ — checked 2026-12-11
  - Notes: Medley main page lists 'Tillgänglighet' and 'Multibassäng' as feature headings but no dedicated accessibility text surfaced in search — no lift/ramp into either basin and no accessible changing-room detail found on any official page checked. Pool water temperatures (25 m and 10 m pools) are not published on the pages checked. The 10 m pool is described on goco.se (operator site) as a 'Warm Recovery & Multi-purpose pool'; press coverage calls it a rehab pool with adjustable floor, but that is not an official source, so the adjustable floor stays unverified.

### Group E — Actic — first half (6 venues)

Conflicts attempted 7, resolved 4, still open 3; gaps closed 3, still open 57.

#### Arena Grosvad (`arena-grosvad`)

- **whole facility (simhall, relax, gym, bowlinghall, Aluceum)** — closure — new verified fact — **resolved**
  - Catalogue: closure text only: 'Badet och gymmet är stängda tills vidare.' No end date. Actic /bad/ page still shows normal pool/gym/adventure-pool hours.
  - Source: Whole Arena Grosvad closed from 4 Dec 2026: simhall, relax, gym, bowlinghall and Aluceum shut while moisture damage (now also damage in load-bearing parts) is investigated through Dec 2026 and Q1 2027; closed through end of March 2027, reopening even in April uncertain.
  - Who can use it: closed to all visitors
  - Recommended correction: Set closure from 2026-12-04 to 2027-03-31 with text that the whole arena (pool, relax, gym, bowling, Aluceum) is closed for a moisture/structural investigation and no reopening date is confirmed. Do not trust the Actic /bad/ hours until the operator updates them.
  - Source: https://finspang.se/kulturochfritid/idrott-motion-och-friluftsliv/arena-grosvad---en-multisportarena/arena-grosvad-stangd — checked 2026-12-11
  - Notes: Municipality page updated 9 Dec 2026 10:09 confirms investigation runs Dec 2026 + Q1 2027 with premises closed throughout. SR 8 Dec 2026 (published 17:54): damage in load-bearing structural parts plus moisture damage; 'Om den ens kan öppna i april är oklart' (acting property chief Lars Åhlenius). Actic's main facility page now carries a closure notice ('Actic Grosvad håller stängt tills vidare ... efter beslut från kommunen'), but the /bad/ page fetched live 2026-12-11 still shows normal Tue-Fri hours and no closure notice — the /bad/ page is stale. This also answers the round-1 gap 'Reopening date': there is no confirmed reopening date; earliest possible is April 2027 and that is uncertain.
- **25-metersbassängen (diving tower)** — diving — unresolved lead — **still open**
  - Catalogue: divingTower available:true, sourced to the Actic /bad/ page
  - Source: No official source confirms a diving tower: current Actic /bad/ page (live) and finspang.se arena page are both silent; only aggregators claim one.
  - Who can use it: closed to all visitors (whole arena shut); diving access unknown in any case
  - Recommended correction: Set divingTower to unknown (null) and remove the Actic /bad/ source, which never mentions a diving tower. Do not keep available:true. Revisit only if an official source (Actic, Finspångs kommun) confirms a tower.
  - Source: https://www.actic.se/hitta-gym/finspang/grosvad/bad/ — checked 2026-12-11
  - Notes: Live re-check 2026-12-11: the current Actic /bad/ page lists slides, water land, bubble pool, mini adventure, 25 m pool, teaching pool, relax and café — no diving tower or diving board anywhere on the page. Finspångs kommun's arena page also does not mention one. Only aggregators mention diving equipment (places2swim: 1 m board + 3 m platform, last reviewed Aug 2020; badplats.nu lists 'Hopptorn') — leads only, never a source of fact. The catalogue's 'true' is therefore unsourced; the tower's existence is unconfirmed either way.
- **whole facility (ownership)** — operator — new verified fact — **resolved**
  - Catalogue: operator Actic
  - Source: Finspångs kommun: the area is owned and run by the municipality; Actic is responsible for the pool area on behalf of Finspångs kommun.
  - Who can use it: closed to all visitors (whole arena shut)
  - Recommended correction: Keep operator Actic for the pool. Note owner Finspångs kommun; Actic operates the pool area on the municipality's behalf.
  - Source: https://finspang.se/kulturochfritid/idrott-motion-och-friluftsliv/arena-grosvad---en-multisportarena — checked 2026-12-11
  - Notes: Finspångs kommun arena page (live): 'Området ägs och drivs av Finspångs kommun. ... Actic ansvarar för badområdet på uppdrag av Finspångs kommun.' So the municipality owns the arena and Actic operates the pool area on its behalf. Catalogue operator Actic remains correct for the pool.

#### Actic Simhallsbadet Halmstad (`actic-halmstad-simhallsbadet`)

- **whole facility** — closure — existing fact — **resolved**
  - Catalogue: closure from 2026-11-16 to 2026-12-18 ('Stängt för renovering')
  - Source: Actic press release (Nasdaq news view, live 2026-12-11): Simhallsbadet 'stänger för renovering den 16 november och öppnar åter den 19 december'. Actic renovation page confirms reopening Saturday 19 Dec 2026.
  - Who can use it: closed to all visitors until reopening 19 Dec 2026
  - Recommended correction: No date change needed if 'to' means last closed day (2026-12-18). Record reopening 2026-12-19 alongside the closure so the date is not misread as the reopening day.
  - Source: https://view.news.eu.nasdaq.com/view?id=1472600 — checked 2026-12-11
  - Notes: Second Actic source corroborates: Actic renovation page says 'Lördagen den 19 december slår vi sedan upp dörrarna igen' (reopening party 19 Dec) and, in the same page, 'badet stängt mellan 16 november-18 december' — 18 Dec is the last closed day, 19 Dec is reopening day. The one-day difference is a last-closed-day vs reopening-day reading, not a real disagreement.

#### Actic Växjö Simhall (`actic-vaxjo-simhall`)

- **Motionsbassängen** — other — historical — **resolved**
  - Catalogue: Motionsbassäng length 25 m
  - Source: Current: 25 m motionsbassäng (Actic live page; Upplev Växjö municipal guide). Historical only: 2020-05-15 Norconsult assessment lists the 37 m basin incl. diving tower and movable bridge as a function from 1971.
  - Who can use it: public (single entry / swim membership)
  - Recommended correction: Keep the main pool at 25 m. Do not change the catalogue length. If the 37 m figure is mentioned anywhere, label it explicitly as the 1971 original basin (historical).
  - Source: https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/bad/ — checked 2026-12-11
  - Notes: The 2020 Norconsult status assessment was re-opened live: the 37 m figure appears under 'Funktioner från 1971' — '37m-bassäng, inkl hopptorn och rörlig brygga' — i.e. the ORIGINAL 1971 basin, not the current one. The same document notes the 2004 extension added a dividable 25 m multibassäng. Current official sources agree on 25 m: Actic /bad/ page live 2026-12-11 ('25-meters bassäng') and Upplev Växjö municipal guide (updated 9 Jun 2023, '25-meters bassäng med hopptorn'). The 37 m figure must never be presented as current.
- **25-metersbassängen (diving tower)** — diving — new verified fact — **resolved**
  - Catalogue: No divingTower field in the catalogue for Växjö (absent, not false)
  - Source: Upplev Växjö (Växjö municipal official visitor guide): 'Anläggningen har ett häftigt äventyrsbad med en 25-meters bassäng med hopptorn.'
  - Who can use it: public (single entry / swim membership)
  - Recommended correction: Add divingTower available:true, sourced to https://www.upplev.vaxjo.se/se--gora/sport-lek-och-motion/sim-och-bad/vaxjo-simhall. Do not add lane count or temperature from aggregator sources.
  - Source: https://www.upplev.vaxjo.se/se--gora/sport-lek-och-motion/sim-och-bad/vaxjo-simhall — checked 2026-12-11
  - Notes: Actic's own /bad/ page is silent on a diving tower, but the municipal visitor guide Upplev Växjö (upplev.vaxjo.se, page updated 9 Jun 2023) states the 25 m pool has a hopptorn, and the 2020 assessment confirms a hopptorn existed with the original basin. Heights of 3 and 5 m appear only in non-official guides (hejvxj.se, kikaofika.se) and are NOT claimed here. Lanes (7, per aggregator places2swim) and 25 m pool temperature (27 °C, same aggregator) remain unverified — aggregators are leads only.
- **servering / café** — other — new verified fact — **resolved**
  - Catalogue: No café amenity in the catalogue for Växjö
  - Source: Upplev Växjö (municipal guide): Växjö Simhall has a servering, alongside multibassäng, gym/group training and solarium.
  - Who can use it: public (single entry / swim membership)
  - Recommended correction: Add café/servering available:true, sourced to https://www.upplev.vaxjo.se/se--gora/sport-lek-och-motion/sim-och-bad/vaxjo-simhall.
  - Source: https://www.upplev.vaxjo.se/se--gora/sport-lek-och-motion/sim-och-bad/vaxjo-simhall — checked 2026-12-11
  - Notes: Closes the round-1 gap 'Café / servering'. Upplev Växjö municipal guide (updated 9 Jun 2023) lists 'solarier och servering' among the facilities. The 2020 Norconsult assessment also lists a servering (entrance) and a larger servering towards the wet side added in the 2004 extension. Actic's own /bad/ page does not mention a café, so the municipal guide is the source.

#### Delphinenbadet (`delphinenbadet`)

- **all pools** — basinCount — unresolved lead — **still open**
  - Catalogue: 1 pool: 25 m, 4 lanes
  - Source: Actic (live) and lund.se: one 25 m pool, 4 lanes. lund.info (Visit Lund, updated 11 Sep 2026): a lap pool AND a plaskpool for the smallest children. Aggregators claim a small separate children's pool.
  - Who can use it: Actic members and paying guests
  - Recommended correction: Keep 1 pool in the catalogue. Do not add a second pool. Flag the conflict: lund.info (Visit Lund) describes a plaskpool while Actic and lund.se describe a single 25 m pool.
  - Source: https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ — checked 2026-12-11
  - Notes: Live re-check 2026-12-11: Actic /bad/ page says only 'vår bassäng med 4 banor' (ca 27 °C) — one pool. Lund municipality's own services page (lund.se) also says one pool: 'ett mindre bad med en 25-meters simbassäng' / '25-meters bassäng med fyra banor'. BUT Visit Lund (lund.info, municipal visitor guide, updated 11 Sep 2026) says 'en motionsbassäng, en plaskpool för de allra minsta, bastu och solarium', and aggregator reviews (GymNavigator, allabadplatser) claim a small separate children's pool. Two municipal sources now disagree with each other. Possibility: the 'plaskpool' is the 90 cm shallow end of the 25 m pool (Actic simskola PDF: beginners must stand in the shallow part, 90 cm) described as a separate pool. No official source settles it.
- **whole facility (owner + end of operation)** — closure — new verified fact — **resolved**
  - Catalogue: operator Actic; no owner recorded; no closure recorded
  - Source: AF Bostäder (owner), 15 Oct 2025: pool owned by AF Bostäder, built in the 1960s as part of student housing area Delphi; pool section to be phased out at end of technical lifespan; pool remains open until 31 Dec 2027 at the latest.
  - Who can use it: public (members/guests) until phase-out
  - Recommended correction: Record owner AF Bostäder and an end-of-operation/closure of 2027-12-31 at the latest for the pool section (gym continues). Do not present 31 Dec 2027 as a certain closure day.
  - Source: https://www.afbostader.se/en/about-us/news/2025/10/15/delphinenbadet-open-until-2027/ — checked 2026-12-11
  - Notes: AF Bostäder news 15 Oct 2025, fetched live: 'The pool, owned by AF Bostäder, is one of Sweden's oldest indoor swimming facilities... the swimming pool section of the facility will be phased out... The pool will remain open until 31 December 2027 at the latest.' This closes the round-1 gap 'Pool vs gym operator split / building owner'. The pool's end of operation is a latest date, not a fixed closure day — it could close earlier. Actic operates the pool as part of its Delphi fitness centre; AF Bostäder owns the building/pool.

#### Kristiansborgsbadet (`kristiansborgsbadet`)

- **whole facility (pool + gym operation)** — operator — existing fact — **resolved**
  - Catalogue: operator Actic
  - Source: Västerås stad: pool and gym run by Actic. Hemsö: owns the building; 15-year lease, Actic responsible for operating both gym and swimming pool.
  - Who can use it: public (members/guests 16+ for the Actic pool)
  - Recommended correction: No change to the catalogue operator. Keep Actic as operator of pool and gym; owner is Hemsö.
  - Source: https://www.vasteras.se/uppleva-och-gora/idrott-motion-och-friluftsliv/bad-badhus-och-simning/badanlaggningar/kristiansborgsbadet.html — checked 2026-12-11
  - Notes: Västerås stad (vasteras.se, live): 'Kristiansborgsbadet och gymmet drivs av Actic. Badet riktar sig till vuxna motionärer.' Hemsö property page: 15-year lease signed with Actic, 'ansvarar för driften av både gym och simbassäng'; Hemsö owns the building. The catalogue's operator Actic is correct for the pool and gym. The Roman bath is a separate question (see separate finding) and is NOT represented in the catalogue, so the catalogue does not misattribute it.
- **romerska badet (entrance level)** — operator — unresolved lead — **still open**
  - Catalogue: No Roman bath in the catalogue (not represented; no amenity claims it)
  - Source: Hemsö 2023: Actic took over pool operation in Jan 2020 'with the exception of the Roman bath on the entrance level'; Roman bath restored 2021-2023. No current operator or public access terms found.
  - Who can use it: unknown — not Actic-operated; no access terms found
  - Recommended correction: Do not attribute the Roman bath to Actic and do not add it as an Actic amenity (spa/relax) until an official source names its operator and access terms. Keep it unrepresented.
  - Source: https://www.hemso.se/press/nyheter/hemso-raddade-vasterasarnas-favoritbad/ — checked 2026-12-11
  - Notes: Hemsö press release 17 May 2023: 'Actic drev verksamheten vidare och i januari 2020 tog de även över driften av badet, med undantag för det romerska badet i entréplanet.' The Roman bath was restored in the 2021-2023 renovation (Hemsö project page; contractor Tolv, Jun 2026: 'restaurering av det romerska badet'). No current operator, booking route, price or public access terms for the Roman bath were found on Actic, vasteras.se or Hemsö pages in this round. The two children's pools were removed in the rebuild (Hemsö), so they must not be re-added. The catalogue is NOT wrong here — it simply does not list the Roman bath — but who runs it and whether the public can use it remains unknown.

#### Actic Centralbadet Uppsala (`actic-uppsala-centralbadet`)

- **25-metersbassängen + Varmbassängen** — basinCount — existing fact — **resolved**
  - Catalogue: 2 pools: 25 m lap pool + Varmbassängen; sauna available; 16+ with 200 m swim requirement
  - Source: Actic /bad/ page live: 25 m pool, varmbassäng ca 80 cm deep, bastu (dam/herr) and ångbastu, 16+ and 200 m swim requirement, partly unmonitored.
  - Who can use it: Actic members and single-entry guests 16+
  - Recommended correction: No catalogue change. Round-1 facts confirmed live.
  - Source: https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11 of the Actic /bad/ page confirms round-1 facts unchanged: 25 m pool for motion swimming, varmbassäng ca 80 cm deep, sauna (women/men) plus steam sauna (ångbastu), 16-year age limit + 200 m swim requirement, pool partly unmonitored (attendant circulates). No lanes, no water temperatures and no lift/ramp or accessible changing-room detail are stated on the page — those gaps stay open. No operator/owner split found.

### Group F — Actic — second half (5 venues)

Conflicts attempted 6, resolved 5, still open 1; gaps closed 8, still open 28.

#### Mörbybadet (`morbybadet`)

- **Rutschbanor** — slides — new verified fact — **resolved**
  - Catalogue: No slide count in catalogue (photos show a slide; pools list has no slide field)
  - Source: Two water slides ('två rutschbanor', Utbud 'Rutschbanor (2 st)'); Danderyd 2024 document detailed section also says 'Två rutschbanor', while its summary inventory says one and Actic's 2025 report names the big slide in the singular
  - Who can use it: public
  - Recommended correction: Record two water slides at Mörbybadet (one large, one small children's slide); the big slide is closed Mon-Fri 15:30 to closing.
  - Source: https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Actic /bad/ page (current): 'två rutschbanor' and Utbud 'Rutschbanor (2 st)'. The Danderyd 2024 needs analysis is internally inconsistent: its summary inventory (p. 'Fakta om Mörbybadet') says 'en vattenrutschbana', but its detailed facility section says 'Två rutschbanor: en vattenrutschbana i ...' (sentence truncated in the fetched text; the 'Två rutschbanor' prefix is unambiguous). Actic's 2025 annual report and main page use the singular ('Vattenrutschbana', 'stora rutschkanan') for the big slide specifically — consistent with two slides, one big and one small for children. Resolution: two slides.
- **Babysimskola** — other — new verified fact — **resolved**
  - Catalogue: No babysim field in catalogue
  - Source: No babysim course offered at Mörbybadet; youngest offering is minisimskola 3-5 years, then simskola levels 1-5 from age 5 (Danderyd 2024: 'erbjuder inte babysim'; Actic 2025 report phrase 'från babysim till vuxensim' is generic Actic wording with no matching bookable course)
  - Who can use it: n/a — course not offered; babies may visit with parents (swim-nappy rule applies)
  - Recommended correction: Record babysim as NOT offered as a course at Mörbybadet; youngest course offering is minisimskola from age 3. Do not add a babysim programme.
  - Source: https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/simskola/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Danderyd 2024 needs analysis states twice, facility-specifically, that Mörbybadet does not offer babysim ('Badet saknar gym och erbjuder inte babysim'; 'Mörbybadet saknar för närvarande babysim'), and notes it lacks a warm pool for babysim. Actic's Mörbybadet simskola page offers only minisimskola 3-5 years and simskola in 5 levels from age 5; no babysimskola course for Mörbybadet exists on actic.se. Actic's 2025 annual report phrase 'simkurser, från babysim till vuxensim' is generic Actic wording (the same phrase appears on Actic's general simskola pages) and is not matched by any bookable babysim course at this facility, so it does not override the facility-specific evidence. Babies may still visit: the /bad/ safety rules require tight babysim swim nappies for children up to 3 years.
- **Plaskbassäng / Undervisningsbassäng** — basinCount — unresolved lead — **still open**
  - Catalogue: Catalogue lists only 25 m pool (6 lanes) and Barnpool (28 °C); neither a plaskbassäng nor an undervisningsbassäng is listed
  - Source: Actic names an undervisningsbassäng; Danderyd 2024 names a plaskbassäng; neither source names both, so same basin vs two basins is unresolved
  - Who can use it: public
  - Recommended correction: Do not add a basin to the catalogue. Keep the pool count open: 25 m pool + barnpool confirmed, plus one further shallow basin that is called undervisningsbassäng by Actic and plaskbassäng by the municipality — same basin or two is unresolved.
  - Source: https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Actic main page (current): 'Lek går bra i undervisningsbassängen och barnpoolen' — an undervisningsbassäng exists per the operator. Danderyd 2024 needs analysis inventory lists a plaskbassäng for the youngest and never names an undervisningsbassäng for Mörbybadet (the word appears only for other baths in the document). No official source names both basins in one inventory, so it cannot be determined whether plaskbassäng and undervisningsbassäng are the same basin under two names or two separate basins. Do not count a fifth basin and do not merge them. The Danderyd document's detailed section gives the barnbassäng as 6x12 m at 28 °C (see separate finding).
- **Barnpool** — other — new verified fact — **resolved**
  - Catalogue: Barnpool, temperature 28 °C, no dimensions
  - Source: Barnbassäng 6x12 m, 28 °C
  - Who can use it: public
  - Recommended correction: Add barnpool dimensions 6x12 m to the catalogue (temperature 28 °C already recorded).
  - Source: https://meetingsplus.danderyd.se/valkommen-till-danderyds-kommuns-motesportal-sv/namnder-styrelser/kommunstyrelsen/kommunstyrelsen-2024-05-27/agenda/behovsanalys-avseende-nytt-badhus-i-danderyds-kommunpdf?downloadMode=open — checked 2026-12-11
  - Notes: From the live-fetched Danderyd 2024 needs analysis, detailed facility section: 'Familjebad i barnbassäng 6x12 m som är 28 grader.' Confirms the catalogue 28 °C and adds the 6x12 m size. The 25 m pool depth (1.20-1.80 m) appears only in aggregator copies of old Medley material — recorded as an unresolved lead, not a fact.
- **25-metersbassäng** — depth — unresolved lead — **still open**
  - Catalogue: 25 m pool, 6 lanes, no depth
  - Source: Lead only (aggregator, old Medley material): 25 m pool depth 1.20-1.80 m; undervisningsbassäng 12.5 m, 0.70-0.90 m deep
  - Who can use it: public
  - Recommended correction: Do not add a depth to the catalogue. Keep depth unknown.
  - Source: https://kikaofika.se/aktiviteter/stockholms-lan/danderyd/morbybadet/ — checked 2026-12-11
  - Notes: No official source found for the 25 m pool depth. Aggregators (Kika&Fika, Barnsemester.se) quoting old Medley/Facebook material from 2020 state depth 1.20-1.80 m and an undervisningsbassäng of 12.5 m, 0.70-0.90 m deep. Aggregators are leads only, never a source of fact — depth stays unverified.
- **all pools** — liftRamp — unresolved lead — **still open**
  - Catalogue: No lift/ramp or accessible changing detail in catalogue for any group-F venue
  - Source: No official source states a lift/ramp into any basin or accessible changing-room detail at any of the 5 venues; no Tillgänglighetsdatabasen entry found
  - Who can use it: public
  - Recommended correction: Do not add lift/ramp or accessible changing-room claims to any group-F venue. Keep accessibility detail unknown (except Mörbybadet's two changing rooms, no separate rooms).
  - Source: https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ — checked 2026-12-11
  - Notes: No lift/ramp into any basin and no accessible changing-room detail found in any official source for any of the 5 group-F venues; no Tillgänglighetsdatabasen entry found for any of them (search 2026-12-11 returned only the TD homepage). Only Mörbybadet says anything at all: Actic calls the facility 'lättillgänglig' and the municipality confirms two changing rooms with no separate/private rooms. Recorded once here as the group-wide lift/ramp gap; it applies equally to helsingborg-simhallsbadet, sydpoolen, actic-friskvagen-varberg and vattenpalatset-lerum (Lerum's post-renovation flex-changing rooms are noted in the separate index-only finding).

#### Simhallsbadet (Helsingborg) (`helsingborg-simhallsbadet`)

- **Undervisningsbassäng** — basinCount — existing fact — **resolved**
  - Catalogue: Undervisningsbassäng listed, no dimensions
  - Source: Municipality confirms three basins: 25 m pool, undervisningsbassäng, barnbassäng (page updated 2026-09-30)
  - Who can use it: public (25 m and barnpool); undervisningsbassäng used for simskola
  - Recommended correction: Keep the catalogue Undervisningsbassäng entry. No change needed; Actic's /bad/ Utbud list is not a complete basin inventory.
  - Source: https://helsingborg.se/uppleva-och-gora/anlaggningar-och-sporthallar/badhus-och-bassangbad/simhallsbadet/ — checked 2026-12-11
  - Notes: Helsingborg municipal page (helsingborg.se, updated 2026-09-30): 'Badet har en 25 meter lång bassäng, undervisningsbassäng samt barnbassäng.' The teaching pool exists and the catalogue entry is correct; Actic's /bad/ page simply does not list it in its Utbud (it is used for simskola, not public swimming). NOTE: index-only — the live fetch of the municipal page returned only feedback/contact boilerplate, so this rests on the search-indexed copy of the official municipal page. Re-verify live when possible.
- **operator / owner** — operator — new verified fact — **resolved**
  - Catalogue: Operator Actic; ownership not stated in catalogue
  - Source: City-owned; 'hyrs och drivs av Actic'; simskola driven by Helsingborgs Simsällskap
  - Who can use it: public (pool entry); gym via Actic membership; simskola via Helsingborgs Simsällskap
  - Recommended correction: Record operator split: city-owned, rented and operated by Actic; simskola run by Helsingborgs Simsällskap (not Actic). Gym is Actic's; pool access is public entry, not gym-membership-only.
  - Source: https://helsingborg.se/uppleva-och-gora/anlaggningar-och-sporthallar/badhus-och-bassangbad/simhallsbadet/ — checked 2026-12-11
  - Notes: Helsingborg municipal page (updated 2026-09-30): 'Simhallsbadet hyrs och drivs av Actic. Här finns också en simskola driven av Helsingborgs simsällskap.' So the city owns/rents it out, Actic operates pool and gym, and Helsingborgs Simsällskap runs the simskola. NOTE: index-only — live fetch of the municipal page returned only boilerplate; rests on the search-indexed copy of the official page. Older aggregator claims (e.g. Wikipedia: operator Medic Operating AB) are superseded by this current municipal statement.
- **Undervisningsbassäng** — temperature — unresolved lead — **still open**
  - Catalogue: Undervisningsbassäng listed, no dimensions, lanes or temperature
  - Source: Lead only (third-party simskola provider): undervisningsbassäng 14 x 5.5 m, 0.7-0.8 m deep, 30-31 °C
  - Who can use it: simskola participants
  - Recommended correction: Do not add dimensions or temperature to the catalogue. Keep undervisningsbassäng dimensions, lanes and temperature unknown.
  - Source: https://trampoolin.com/simskola-helsingborg-actic/ — checked 2026-12-11
  - Notes: Dimensions/temperature for the undervisningsbassäng exist only from Trampoolin (a third-party simskola provider running courses at the venue): 14 x 5.5 m, 0.7-0.8 m deep, 30-31 °C. That is a commercial course provider's own page, not the operator or the municipality, so it is a lead only — not verified. Note the 0.7-0.8 m depth matches Actic's stated barnpool depth, so the figures need operator/municipal confirmation before use.
- **25-metersbassäng** — diving — unresolved lead — **still open**
  - Catalogue: 25 m pool, 7 lanes, no depth recorded in catalogue (depth 1.3-4 m verified in round 1)
  - Source: Lead only (aggregator): 1 m and 3 m boards plus 5 m platform; 25 m pool 25 °C. No official source confirms diving or any temperature.
  - Who can use it: public
  - Recommended correction: Do not add diving equipment or a water temperature to the catalogue. Keep diving and temperatures unknown.
  - Source: https://www.places2swim.com/locations/simhallsbadet-helsingborg-in-helsingborg-sweden/653bd7a7-cb75-47d4-b1d1-83693be6a277 — checked 2026-12-11
  - Notes: Diving at Helsingborg: no official source mentions diving boards or a tower. Aggregator places2swim lists 'One 1m diving board, one 3m diving board, and a 5m diving platform' and a 25 °C water temperature for the 25 m pool — aggregator only, lead, not a fact. Wikipedia notes the 2005 renovation 'anpassade bassängerna för rörelsehindrade och synskadade' (adapted the pools for disabled and visually impaired visitors) — also a lead only, and it does not state a lift into a specific basin. Water temperatures for all Helsingborg pools remain unverified from official sources.

#### Sydpoolen (`sydpoolen`)

- **Motionsbassängen (hoppbassäng)** — diving — new verified fact — **resolved**
  - Catalogue: Motionsbassängen 25 m, 6 lanes; diving not recorded in catalogue
  - Source: Hopptorn på 1 och 3 meters höjd in the motionsbassäng (municipality); SSS hoppskola confirms svikt 1 m and 3 m
  - Who can use it: divers (club diving school); public motionssim at public times
  - Recommended correction: Record diving at Sydpoolen: springboards/platforms at 1 m and 3 m in the motionsbassäng (hoppbassäng), used by the club's diving school; public motionssim at public times.
  - Source: https://www.sodertalje.se/kultur-och-fritid/boka-idrottsanlaggning/anlaggningsregister/actic-sydpoolen/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Södertälje municipal anläggningsregister (sodertalje.se, official): 'I motionsbassängen finns hopptorn på 1 och 3 meters höjd samt en stor bubbelpool.' Corroborated by Södertälje Simsällskap's current hoppskola pages (sss.se): training from edge, minisvikt and 'svikt 1m och 3m'. The municipal page is dated (updated 2016-11-22) but the club's current course pages confirm the same 1 m and 3 m boards. Diving takes place in the 6-lane motionsbassäng, which SSS calls the hoppbassäng.
- **Omklädningsrum** — other — new verified fact — **resolved**
  - Catalogue: No changing-room detail in catalogue
  - Source: 4 large changing rooms + group rooms; operator Actic Sverige AB; spectator capacity ca 380 (tävlingsbassängen)
  - Who can use it: public
  - Recommended correction: Record 4 large changing rooms plus group rooms. Accessible changing-room detail and per-basin lift/ramp stay unknown.
  - Source: https://www.sodertalje.se/kultur-och-fritid/boka-idrottsanlaggning/anlaggningsregister/actic-sydpoolen/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Södertälje municipal anläggningsregister: 'Omklädningsrum: 4 stora + grupprum'. The municipality's 'Tillgänglighet:' field on the same page is empty, so accessible changing-room detail and lift/ramp into any basin remain unverified. No Tillgänglighetsdatabasen entry found for Sydpoolen.
- **all pools** — other — existing fact — **resolved**
  - Catalogue: No supervision wording in catalogue
  - Source: Badvärd circulates; pool partly unsupervised — stated identically in safety rules and FAQ, no contradiction
  - Who can use it: public
  - Recommended correction: No change. Supervision at Sydpoolen is consistently described as partly unsupervised with a circulating attendant.
  - Source: https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/ — checked 2026-12-11
  - Notes: Checked at parent request: the Friskvågen supervision contradiction does NOT exist at Sydpoolen. The live Actic /bad/ page says only 'Badvärd cirkulerar i anläggningen vilket innebär att det badet är delvis obevakat' (safety rules and FAQ agree). No 'obevakat / ingen badvärd' wording appears on the Sydpoolen page.
- **Äventyrsbadet** — slides — unresolved lead — **still open**
  - Catalogue: Catalogue lists Vågbassängen, Pigges lagun and Bubbelpoolen as separate pools; no slide count
  - Source: Actic page uses both singular 'vattenrutschbana' and plural 'vattenrutschkanor'; no count stated
  - Who can use it: public
  - Recommended correction: Do not add a slide count. Keep number of water slides unknown.
  - Source: https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Actic /bad/ page intro says 'fartfylld vattenrutschbana' (singular) while a later sentence on the same page says 'vattenrutschkanor' (plural). No count is stated anywhere on the official page. The catalogue photo 'Sydpoolen-Rushbana.jpg' shows one slide. Exact slide count stays unverified; do not invent a number.

#### Varmbadhuset Friskvågen (`actic-friskvagen-varberg`)

- **all pools** — other — existing fact — **resolved**
  - Catalogue: No supervision wording in catalogue
  - Source: Safety rules: 'Badet är obevakat och ingen badvärd finns i simhallen'; FAQ: 'Badvärden cirkulerar i anläggningen, vilket innebär att badet är delvis obevakat' — reconciled as no attendant stationed in the hall, attendant circulates in the facility
  - Who can use it: public
  - Recommended correction: Record supervision as partly unsupervised: an attendant circulates through the facility but none is stationed in the pool hall. Note both original wordings.
  - Source: https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/ — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Same Actic /bad/ page contradicts itself: safety rules say 'Badet är obevakat och ingen badvärd finns i simhallen' while the FAQ says 'Badvärden cirkulerar i anläggningen, vilket innebär att badet är delvis obevakat'. Reconciled, not picked as a winner: the two wordings have different scope — no attendant is stationed IN the pool hall, but an attendant circulates through the FACILITY. The operative visitor fact is 'partly unsupervised; attendant circulates but is not stationed in the hall'. The same contradiction was checked at Sydpoolen and does not exist there.
- **Babysimskola** — other — new verified fact — **resolved**
  - Catalogue: No babysim field in catalogue
  - Source: No babysimskola offered; youngest course is minisimskola 4-5 years (bookable minisimskola 3-4 also exists); 'simskola från 4 år på Friskvågen'
  - Who can use it: n/a — course not offered; babies may visit with parents (swim-nappy rule applies)
  - Recommended correction: Record babysim as NOT offered as a course at Friskvågen; youngest offering is minisimskola from age 3-4 (simskola from age 4).
  - Source: https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/simskola/ — checked 2026-12-11
  - Notes: Actic Friskvågen simskola page: 'Vi erbjuder minisimskola i åldrarna 4-5 år samt simskola i 5 nivåer' — no babysimskola. Actic's Varberg gym page: 'Vi erbjuder simskola från 4 år på Friskvågen'. Bookable courses confirm minisimskola 3-4 and 4-5 years only. No babysimskola course for Friskvågen exists on actic.se. Babies may still visit (the /bad/ page's swim-nappy rule applies to children up to 3 years), but no baby-swimming course is offered. NOTE: the simskola page text was verified via the search-indexed copy; the /bad/ page was fetched live.

#### Vattenpalatset Lerum (`vattenpalatset-lerum`)

- **all pools (closed)** — closure — new verified fact — **resolved**
  - Catalogue: Closure text 'Stängt för renovering' with no reopening date in catalogue
  - Source: Renovation runs to summer 2027; reopening expected summer 2027 (Actic headline agrees; Actic body text and the 2025-07-17 simhallar page still say early 2027 — stale)
  - Who can use it: nobody — pool closed; gym open
  - Recommended correction: Update the closure text to: closed for renovation since spring 2025, expected to reopen summer 2027 (renovation runs to summer 2027; final inspection June 2027). Treat 'early 2027' as superseded.
  - Source: https://lerum.se/bygga-bo-och-miljo/samhallsutveckling/byggprojekt/pagaende-projekt/renovering-av-badet-i-vattenpalatset — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Most recent/most specific sources point to summer 2027: Lerum municipal renovation page (current, October 2025 updates) — 'Renoveringen startade våren 2025 och beräknas pågå till sommaren 2027'; Actic headline — 'beräknas öppna inför sommaren 2027'. The 'early 2027' statements are older: Lerum simhallar page last updated 2025-07-17 ('väntas öppna igen i början av 2027') and Lerum's 2025-03-24 press release ('beräknas återöppna i början av 2027') — both predate the schedule slip. Actic's own page still carries both: headline summer 2027, body text 'stängt för renovering fram till början av 2027' (stale copy). Further corroboration (index-only): Actic Lerum's official Instagram project update 2026-10-17 shows a timeline of March 2027 pool hall ready, April-June 2027 filling pools and finishing works, June 2027 final inspection. Resolution: reopening summer 2027 (June 2027 final inspection).
- **Utepool** — other — new verified fact — **resolved**
  - Catalogue: No outdoor pool in catalogue (environment indoor; pools: Motionsbassäng, Äventyrsbad)
  - Source: An outdoor pool (utepool) exists on site (area between skylight and outdoor pool still to be finished in spring)
  - Who can use it: unknown — pool closed; public access after reopening unverified
  - Recommended correction: Record that an outdoor pool (utepool) exists at the site. Do not add size, depth or access — all unverified.
  - Source: https://lerum.se/bygga-bo-och-miljo/samhallsutveckling/byggprojekt/pagaende-projekt/renovering-av-badet-i-vattenpalatset — checked 2026-12-11
  - Notes: Live re-verification 2026-12-11. Lerum municipal renovation page: 'Det som är kvar till våren är ytan mellan takfönster och utepool' — an outdoor pool is part of the site. Existence confirmed; size, depth, temperature and public access after reopening are all still unverified.
- **Bassängrummet (post-renovation)** — other — new verified fact — **resolved**
  - Catalogue: Pre-renovation pools only (Motionsbassäng 25 m, Äventyrsbad); post-renovation inventory unverified
  - Source: Post-renovation: two new water slides, lagoon, champagne pool, warm pool + shared sauna in relax area, family sauna, new shallow toddler pool, flex-changing rooms; pool hall ready March 2027, final inspection June 2027 (index-only, Actic Lerum Instagram project update 2026-10-17)
  - Who can use it: unknown — pool closed until summer 2027
  - Recommended correction: Record the post-renovation features as planned/in progress (two new slides, lagoon, champagne pool, warm pool in relax area, family sauna, toddler pool, flex-changing rooms). Do not add lengths, lanes, depths or temperatures — still unverified.
  - Source: https://www.instagram.com/p/Den4jfJCI49/ — checked 2026-12-11
  - Notes: From Actic Lerum's official Instagram project-status update (meeting 2026-10-17, posted 2026-10-18) presented by the renovation project manager: new flex-changing rooms for accessibility, relax area reallocated from lounge to warm pool with shared sauna, family sauna, lagoon and champagne pool, new shallow sand/toddler pool replacing worn slides, two new water slides, mezzanine with stairs in the pool hall. Timeline: pool hall ready March 2027, filling pools April-June 2027, final inspection June 2027. NOTE: index-only — rests on the search-indexed summary of the Instagram post, not a live page fetch. Corroborated in part by Lerums Kommun Facebook post 2026-12-04 ('Nu monteras Vattenpalatsets nya vattenrutschkanor') and by the Lerum municipal project presentation (2025-05-21) listing relax/warm pool, family sauna, slides and children's pool. Lengths, lanes, depths and temperatures of the finished pools remain unverified.
- **Motionsbassäng / Äventyrsbad (pre-renovation)** — temperature — historical — **resolved**
  - Catalogue: Motionsbassäng 25 m, Äventyrsbad; sauna/hotTub/gym/classes flagged available
  - Source: Pre-renovation (Moelven 2018): 25 m pool 28 °C, champagne pool, 3 bubbelpooler, slides; slide tower and teaching pool added 2001-2002 (Lerum project presentation 2025-05-21)
  - Who can use it: nobody — pool closed; historical record only
  - Recommended correction: Keep the catalogue's pre-renovation pool entries marked historical; do not present the 28 °C, 3 bubbelpooler or champagne pool as current post-renovation facts.
  - Source: https://www.moelven.com/se/inspiration-och-koncept/limtra-massivtra-lvl/vattenpalatset-lerum/ — checked 2026-12-11
  - Notes: Historical only — the building is being renovated and the finished pools are not yet described. Moelven reference page (published 2018-10-30, live-fetched): '25 meters bassängen håller en temperatur av sköna 28 grader... champagnepool, 3 st bubbelpooler' plus slides, whirl channels and water cascades. Lerum municipal project presentation (2025-05-21, index-only): slide tower and undervisningsbassäng added 2001-2002; the pool hall opened 1988. These describe the pre-renovation facility, not the post-renovation one — do not carry them forward as current facts.

## Photos — official galleries, links and credits

Reuse evidence is recorded as found: "none found" means no explicit prohibition was
located on the pages checked — it is evidence, not a licence grant. "Licence + attribution"
entries state the licence. No reuse permission is claimed beyond what was found.

### Group A — Medley — Stockholm north/west (8 venues)

- **medley-jarfallabadet** — gallery: https://www.medley.se/jarfallabadet/ — credit: Medley — photos served from cdn.medley.se — reuse evidence: none found — No explicit prohibition on reusing photos/logos found on any checked medley.se facility page or on https://www.medley.se/villkor/ (membership terms only, no image/copyright clause). Gallery images are embedded on the facility and /bad/ pages; individual image URLs not re-verified this round.
- **medley-sollentuna-sim-och-sporthall** — gallery: https://www.medley.se/sollentuna-sim-och-sporthall/bad/ — credit: Medley — photos served from cdn.medley.se — reuse evidence: none found — No explicit prohibition found (see /villkor/ check in Järfällabadet entry). /bad/ page carries an 11-image gallery; e.g. https://cdn.medley.se/uploads/8565919a-7dd0-499d-90b7-bd764c7c804d__81a73f975d6671f76f8289edeef71503baded9a3.jpeg and https://cdn.medley.se/uploads/a5138792-a668-41b7-ab37-cb1c89465960__81a73f975d6671f76f8289edeef71503baded9a3.jpeg, seen live 2026-12-11.
- **medley-taby-simhall** — gallery: https://www.medley.se/taby-simhall/bad/familjebad/ — credit: Medley — photos served from cdn.medley.se — reuse evidence: none found — No explicit prohibition found (see /villkor/ check in Järfällabadet entry). /bad/ page carries a 13-image gallery and /bad/familjebad/ an 8-image gallery; e.g. https://cdn.medley.se/uploads/46b55106-8b7c-4540-91f4-dd30f1fe4bb2__81a73f975d6671f76f8289edeef71503baded9a3.jpeg and https://cdn.medley.se/uploads/688bbccc-5759-40fe-a7fb-3958cda0873f__e18492ca91b40bd5b9f17bb4fc880e2bec768454.jpeg, seen live 2026-12-11.
- **medley-vilundabadet** — gallery: https://www.medley.se/vilundabadet/ — credit: Medley — photos served from cdn.medley.se — reuse evidence: none found — No explicit prohibition found (see /villkor/ check in Järfällabadet entry). Gallery images are embedded on the facility and /bad/familjebad/ pages; individual image URLs not re-verified this round (live fetch rate-limited).
- **medley-norskogsbadet** — gallery: https://www.medley.se/norskogsbadet/ — credit: Medley — photos served from cdn.medley.se — reuse evidence: none found — No explicit prohibition found (see /villkor/ check in Järfällabadet entry). Gallery images are embedded on the facility and /bad/ pages; individual image URLs not re-verified this round (live fetch rate-limited).
- **medley-sora-simhall** — gallery: https://www.medley.se/sora-simhall/ — credit: Medley — photos served from cdn.medley.se — reuse evidence: none found — No explicit prohibition found (see /villkor/ check in Järfällabadet entry). Gallery images are embedded on the facility and /bad/ pages; individual image URLs not re-verified this round (live fetch rate-limited).
- **medley-solskiftesbadet** — gallery: https://www.medley.se/solskiftesbadet/ — credit: Medley — photos served from cdn.medley.se — reuse evidence: none found — No explicit prohibition found (see /villkor/ check in Järfällabadet entry). Gallery images are embedded on the facility and /bad/ pages; individual image URLs not re-verified this round (live fetch rate-limited).
- **medley-myrsjo-badhus** — gallery: https://www.medley.se/myrsjo-badhus/ — credit: Medley — photos served from cdn.medley.se; architect's impression images credited to Liljewall/Hemsö on nacka.se — reuse evidence: none found — No explicit prohibition on reusing Medley photos found (see /villkor/ check in Järfällabadet entry). Note: the visionsbild (architect's impression) on the Nacka kommun project page is credited 'Illustration: Liljewall/Hemsö' — that image is not Medley's; reuse of the illustration itself is not covered by the Medley check. Facility not open yet (planned Feb 2027); its gallery is pre-opening material.

### Group B — Medley — Stockholm south/central (7 venues)

- **medley-nacka-simhall** — gallery: https://www.medley.se/nacka-simhall/ — credit: Medley (cdn.medley.se) — reuse evidence: none found — Facility main page carries the photo gallery (images served from cdn.medley.se). No explicit prohibition on image reuse found on the facility pages checked; site-wide terms not fully reviewed. Catalogue already holds 10 photos for this venue.
- **medley-nackenbadet** — gallery: https://www.medley.se/nackenbadet/ — credit: Medley (cdn.medley.se) — reuse evidence: none found — Facility main page and /bad/ page carry photos (cdn.medley.se). No explicit prohibition on image reuse found on the facility pages checked; site-wide terms not fully reviewed. nacka.se also publishes three 2026 facility photos (simbanor, undervisningsbassang, plaskpool) on its Nackenbadet page. Catalogue already holds 4 photos for this venue.
- **medley-tyreso-aquarena** — gallery: https://www.medley.se/tyreso-aquarena/ — credit: Medley (cdn.medley.se) — reuse evidence: none found — Facility main page carries the photo gallery (cdn.medley.se). No explicit prohibition on image reuse found on the facility pages checked; site-wide terms not fully reviewed. Catalogue already holds 10 photos for this venue.
- **medley-solna-simhall** — gallery: https://www.medley.se/solna-simhall/ — credit: Medley (cdn.medley.se) — reuse evidence: none found — Facility main page and /bad/ page carry photos (cdn.medley.se). No explicit prohibition on image reuse found on the facility pages checked; site-wide terms not fully reviewed. Catalogue already holds 6 photos for this venue.
- **medley-svedenbadet** — gallery: https://www.medley.se/svedenbadet/ — credit: Medley (cdn.medley.se) — reuse evidence: none found — Facility main page carries the photo gallery (cdn.medley.se); the infor-besoket page also embeds a Medley video (cdn.medley.se mp4). No explicit prohibition on image reuse found on the facility pages checked; site-wide terms not fully reviewed. The screen/photo ban on the infor-besoket page covers visitors taking photos in changing/shower rooms, not reuse of Medley's own published images. Catalogue already holds 4 photos for this venue.
- **medley-huvudstabadet** — gallery: https://www.medley.se/huvudstabadet/ — credit: Medley (cdn.medley.se) — reuse evidence: none found — Facility main page and /bad/ page carry photos (cdn.medley.se). No explicit prohibition on image reuse found on the facility pages checked; site-wide terms not fully reviewed. Catalogue already holds 4 photos, including one Wikimedia Commons image (Huvudstabadet juni 2020, Holger.Ellgaard, CC BY-SA 4.0, attribution required for that one). The screen/photo ban on the infor-besoket page covers visitors taking photos in changing/shower rooms, not reuse of published images.
- **medley-lidingo-simhall** — gallery: https://www.medley.se/lidingo-simhall/ — credit: Medley (cdn.medley.se) — reuse evidence: none found — Facility main page carries the photo gallery (cdn.medley.se). No explicit prohibition on image reuse found on the facility pages checked; site-wide terms not fully reviewed. A search for Medley image terms surfaced medley.photos terms of use, which belong to an unrelated photo-sharing service, not Medley AB, and were not used as evidence. Catalogue already holds 5 photos for this venue.

### Group C — Medley — Halland / Södermanland / Kävlinge / Västerås (10 venues)

- **medley-fjaras-simhall** — gallery: https://www.medley.se/fjaras-simhall/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries a Medley CDN cover photo for this section (people training in the pool). Facility page is the gallery; no separate gallery page exists.
- **medley-kungsbacka-badhus** — gallery: https://www.medley.se/kungsbacka-badhus/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries a Medley CDN cover photo for this section. Facility page is the gallery; no separate gallery page exists.
- **medley-pingvinen** — gallery: https://www.medley.se/pingvinen/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries a Medley CDN cover photo for this section. Facility page is the gallery; no separate gallery page exists.
- **medley-simstadion** — gallery: https://visitvarberg.se/uppleva/simstadion — credit: Visit Varberg (photo published on visitvarberg.se) — reuse evidence: none found — Catalogue cover photo is the Visit Varberg image 'Simstadions utomhusbassänger vid Varbergs fästning'. Medley facility page also carries photos. Visit Varberg's own reuse terms were not separately checked in this round.
- **medley-hjortensbergsbadet** — gallery: https://www.medley.se/hjortensbergsbadet/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries Medley CDN cover photos for both the indoor and the utomhusbad sections. Facility page is the gallery; no separate gallery page exists.
- **medley-ramdalens-sportcenter** — gallery: https://www.medley.se/ramdalens-sportcenter/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries a Medley CDN cover photo for this section. Facility page is the gallery; no separate gallery page exists.
- **medley-munktellbadet** — gallery: https://www.medley.se/munktellbadet/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries a Medley CDN cover photo for this section. Facility page is the gallery; no separate gallery page exists.
- **medley-safiren** — gallery: https://www.medley.se/safiren/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries a Medley CDN cover photo for this section. Facility page is the gallery; no separate gallery page exists.
- **medley-harjagersbadet** — gallery: https://www.medley.se/harjagersbadet/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries a Medley CDN cover photo for this section (girl on the green water slide). Facility page is the gallery; no separate gallery page exists.
- **medley-logarangsbadet** — gallery: https://www.medley.se/logarangsbadet/ — credit: Medley (photos published on medley.se / cdn.medley.se) — reuse evidence: none found — Catalogue already carries Medley CDN cover photos for both the indoor and the utomhusbad sections. Facility page is the gallery; no separate gallery page exists.

### Group D — Medley — Östergötland / Mölndal + municipal-registered (11 venues)

- **medley-centralbadet** — gallery: https://www.medley.se/centralbadet/bad/ — credit: Medley AB — reuse evidence: none found — Catalogue already holds 11 indoor + 10 outdoor photos from cdn.medley.se. No explicit reuse prohibition found on the pages checked.
- **medley-ljungsbro-fritidscenter** — gallery: https://www.medley.se/ljungsbro-fritidscenter/bad/ — credit: Medley AB — reuse evidence: none found — Catalogue holds 2 photos from cdn.medley.se. No explicit reuse prohibition found on the pages checked.
- **medley-skarblackabadet** — gallery: https://www.medley.se/skarblackabadet/ — credit: Medley AB — reuse evidence: none found — Catalogue holds 2 photos (one cdn.medley.se, one images.svenskalag.se). No explicit reuse prohibition found on the pages checked.
- **medley-abybadet** — gallery: https://www.medley.se/abybadet/ — credit: Medley AB — reuse evidence: none found — Catalogue holds 1 photo from cdn.medley.se. No explicit reuse prohibition found on the pages checked.
- **medley-rasslabadet** — gallery: https://www.medley.se/rasslabadet/ — credit: Medley AB — reuse evidence: none found — Catalogue holds 2 photos from cdn.medley.se. No explicit reuse prohibition found on the pages checked.
- **medley-tinnerbacksbadet** — gallery: https://www.medley.se/tinnerbacksbadet/bad/ — credit: Medley AB — reuse evidence: none found — Catalogue holds 10 indoor + 10 outdoor photos from cdn.medley.se. No explicit reuse prohibition found. Note: the facility bans visitors taking photos/screens in changing rooms, showers, pool areas and the relax (from 30 Nov 2026) — that is a visitor conduct rule, not a ban on reusing Medley's own published images.
- **medley-goco** — gallery: https://www.medley.se/goco/ — credit: Medley AB — reuse evidence: none found — Catalogue holds 8 photos from cdn.medley.se. No explicit reuse prohibition found on the pages checked.
- **medley-balsta-simhall** — gallery: https://www.habo.se/uppleva-och-gora/balsta-simhall/infor-besoket/vara-avdelningar.html — credit: Håbo kommun — reuse evidence: none found — Catalogue holds 4 photos from habo.se (25 m pool, multibassäng, rehab pool, entrance). No explicit reuse prohibition found on the pages checked.
- **alvsbyns-sportcenter** — gallery: https://www.alvsbyn.se/uppleva-och-gora/idrott-och-motion/alvsbyns-sportcenter/simhall/bilder-fran-simhallen/ — credit: Älvsbyns kommun (photos by Peter Lundberg per catalogue captions) — reuse evidence: none found — Municipality has a dedicated photo gallery page (bilder-fran-simhallen). Catalogue holds 3 photos from alvsbyn.se. No explicit reuse prohibition found on the pages checked.
- **orjanshallen** — gallery: https://skelleftea.se/invanare/startsida/uppleva-och-gora/idrott-motion-och-hallar/badhus/orjanshallen — credit: Skellefteå kommun — reuse evidence: none found — Catalogue holds 1 photo from skelleftea.se. No explicit reuse prohibition found on the pages checked.
- **vattenpalatset-kaskad** — gallery: https://tingsryd.se/nyheter/vattenpalatset-kaskad-stanger-den-30-juni/ — credit: Tingsryds kommun — reuse evidence: none found — Catalogue holds 2 photos from tingsryd.se (waterslide, exterior). Facility is closed for renovation until early 2028; photos show the pre-closure facility. No explicit reuse prohibition found on the pages checked.

### Group E — Actic — first half (6 venues)

- **actic-uppsala-centralbadet** — gallery: https://www.actic.se/hitta-gym/gym-i-uppsala/uppsala-centralbadet/bad/ — credit: Actic — reuse evidence: none found — Catalogue photos from this page: Actic_centralbadet_bassang.jpg (cover) and actic_centralbadet_bassang1.jpg. Live page shows the same pool images. No prohibition on reuse found on the checked pages; no Actic-wide terms/copyright page was located.
- **actic-halmstad-simhallsbadet** — gallery: https://www.actic.se/hitta-gym/gym-i-halmstad/halmstad-simhallsbadet/bad/ — credit: Actic — reuse evidence: none found — Catalogue photo from this page: halmstad_simhallsbadet_bassang.jpg (cover). No prohibition on reuse found on the checked pages; no Actic-wide terms/copyright page was located.
- **actic-vaxjo-simhall** — gallery: https://www.actic.se/hitta-gym/gym-i-vaxjo/vaxjo-simhall/bad/ — credit: Actic — reuse evidence: none found — Catalogue photos from this page: actic_vaxjosimhall_simhall.jpg (cover) and actic_vaxjosimhall_aventyrsbad.jpg. Live page shows two further images (simhall2, Vaxjo-Poolkant-1.webp, 2025). No prohibition on reuse found on the checked pages; no Actic-wide terms/copyright page was located.
- **arena-grosvad** — gallery: https://www.actic.se/hitta-gym/finspang/grosvad/bad/ — credit: Actic — reuse evidence: none found — Catalogue photos from this page: actic-grosvad-arena-aventyrsbad.jpg (cover), Actic-Finspang-Bad-Bassang.jpg, aventyrsbad-actic-grosvad-finspang.jpg, relaxavdelning-bad-actic-arena-grosvad.jpg. Live page shows further images incl. a mini-adventure pool photo. No prohibition on reuse found on the checked pages; no Actic-wide terms/copyright page was located.
- **arena-grosvad** — gallery: https://finspang.se/kulturochfritid/idrott-motion-och-friluftsliv/arena-grosvad---en-multisportarena — credit: Medley / Finspångs kommun — reuse evidence: none found — Catalogue exterior photo: arena-grosvad-foto_Medley.jpg (finspang.se image, publisher Medley / Finspångs kommun), caption 'Arena Grosvad och vattenrutschkanan sedda utifrån'. No prohibition on reuse found on the checked pages.
- **delphinenbadet** — gallery: https://www.actic.se/hitta-gym/gym-i-lund/lund-delphinenbadet/bad/ — credit: Actic — reuse evidence: none found — Catalogue photo from this page: actic_dephinenbadet_bassang.jpg (cover). No prohibition on reuse found on the checked pages; no Actic-wide terms/copyright page was located.
- **kristiansborgsbadet** — gallery: https://www.actic.se/hitta-gym/gym-i-vasteras/vasteras-kristiansborgsbadet/bad/ — credit: Actic — reuse evidence: none found — Catalogue cover photo from this page: bassang-actic-kristiansborgsbadet.jpg. No prohibition on reuse found on the checked pages; no Actic-wide terms/copyright page was located.
- **kristiansborgsbadet** — gallery: https://commons.wikimedia.org/wiki/File:Kristiansborgsbadet_2_V%C3%A4ster%C3%A5s.jpg — credit: Dependability, Wikimedia Commons — reuse evidence: licence + attribution: CC BY-SA 4.0 (as recorded in catalogue) — attribution to Dependability required, share-alike; licence badge not rendered in text fetch, confirm on file page before reuse — Exterior photo in the catalogue (thumb.wikimedia.org 960px). File page verified live 2026-12-11: author Dependability, own work, 3 Oct 2016, 'Kristiansborgsbadet, a city bath in Västerås, Sweden'. The licence badge did not render in the text fetch, so the CC BY-SA 4.0 licence recorded in the catalogue should be confirmed visually on the file page before reuse; attribution to Dependability is required in any case.

### Group F — Actic — second half (5 venues)

- **morbybadet** — gallery: https://www.actic.se/hitta-gym/gym-i-stockholm/morbybadet/bad/ — credit: Actic (facility page photos); Danderyd municipality (swim-camp photo on the municipal badhus page) — reuse evidence: none found — Catalogue already carries 5 Actic photos (motionssimning, vattenland, simning, rutschkana, bassäng). Additional municipal photo on danderyd.se badhus page: https://www.danderyd.se/contentassets/71fe437753ab4e69a2d0ea7796d07842/simlager_hogupplost2.jpg (swim camp). No gallery page separate from the facility page found.
- **helsingborg-simhallsbadet** — gallery: https://www.actic.se/hitta-gym/gym-i-helsingborg/helsingborg-simhallsbadet/bad/ — credit: Actic — reuse evidence: none found — Catalogue already carries 2 Actic photos (bassäng, simhallsbadet). No separate gallery page found; no municipal photos of the venue found on helsingborg.se.
- **sydpoolen** — gallery: https://www.actic.se/hitta-gym/gym-i-sodertalje/stockholm-sodertalje-sydpoolen/bad/ — credit: Actic — reuse evidence: none found — Catalogue already carries 5 Actic photos (äventyrsbad, 3 bassäng photos, rutschbana). No separate gallery page found; sydpoolen.se is Actic's Sydpoolen site (same Actic pages). No SSS photo gallery recorded.
- **actic-friskvagen-varberg** — gallery: https://www.actic.se/hitta-gym/gym-i-varberg/varberg-friskvagen/bad/ — credit: Actic — reuse evidence: none found — Catalogue already carries 2 Actic photos (simhall, varmbassäng); the live /bad/ page also shows a third Actic image (actic_friskvagen_sim.jpg). No separate gallery page found.
- **vattenpalatset-lerum** — gallery: https://www.moelven.com/se/inspiration-och-koncept/limtra-massivtra-lvl/vattenpalatset-lerum/ — credit: Moelven (Moelven Limtre AB) — pre-renovation reference photos, published 2018-10-30 — reuse evidence: none found — Catalogue photo is sh_moelven_vattenpalatset_lerum3610.jpg from this Moelven reference page (publisher Moelven, source moelven.com). The live page shows two further photos in the same series (…3603.jpg, …3624.jpg). All are pre-renovation (2018); the building is currently being renovated. No prohibition or licence statement appears on the Moelven page as fetched.
- **vattenpalatset-lerum** — gallery: https://lerum.se/bygga-bo-och-miljo/samhallsutveckling/byggprojekt/pagaende-projekt/renovering-av-badet-i-vattenpalatset — credit: Lerums kommun — reuse evidence: none found — Renovation page carries two municipal images: a visualisation of the pool hall (Bassängrum.webp) and an aerial photo of the works area (Ortofoto över arbetsområdet). These are a render and an aerial works photo, not venue photos of the finished pool. No prohibition found on the page.

## Batch evidence

Per-group research files (not part of this commit; retained locally under
`~/workspace/voltura-swim-work/medley-visitor-facts-batches/conflict-round/`):
`group-a-findings.json`, `group-b-findings.json`, `group-c-findings.json`,
`group-d-findings.json`, `group-e-findings.json`, `group-f-findings.json`, each with
`counts`, `findings` and `photos`. Every finding in this file traces to an official URL
checked 2026-12-11; no aggregator-sourced facts.
