# Göteborg accessibility audit (10 December 2026)

Municipal pools in Göteborg, checked against goteborg.se and
Tillgänglighetsdatabasen (t-d.se). Each fact carries its official source;
missing information stays unknown. Only
`data/accessibility-sources.json` changed (five new rules); no hours, no
shared refresh logic, no schema change.

## Added (rules in `data/accessibility-sources.json`)

- **Lundbybadet** — mobile lift by the warm pool (varmbassängen),
  companion-operated with staff available; gender-neutral kombi changing
  room with wheelchair space and shower bench. City omklädning page.
  Replaces the previous toilets-only note: the lift and kombi-room facts
  are more specific, but the "adapted toilets in every changing room"
  line from the old note is no longer published. Its page state was
  unclear in this round (see below).
- **Angered Arena** — staff-operated lift in the simhall, height-adjustable
  lift to the basin, height-adjustable bottom in the teaching/rehab pool,
  flex changing rooms. City "Så funkar det hos oss" page. No basin is
  named for the lifts — the source does not tie them to one.
- **Askims simhall** — no ramp or lift into the water, no own accessible
  changing room, adapted toilets and shower chairs. Marked
  `available: false`: the previous note said the same facts but the flag
  was `true`. City page, cross-checked against TD record 1003/6812.
- **Kärra simhall** — ramp down into the 25 m pool and the teaching pool,
  lift missing, no own changing room, adapted toilets. City page.
  TD has no pool inventory for Kärra (only the sports hall).
- **Valhallabadet (main hall)** — entrance has two ramps with a landing
  (200 cm, 7%), large toilet and single changing exist. TD record
  1003/10276, already in the TD facilities map. The inventory has no
  pool-hall panel, so lift/ramp into the 25 m and 50 m pools stays
  unknown and the summary says so. Needs a live-render check on the
  Lenovo before production use: the evidence was verified against the
  TD inventory API data (the same data the site renders), not through
  the repo's Playwright reader, which cannot run from this VM.

No change: **Styrsö simhall** and **Valhallabadet Varmbadet** — their
rules already in the file were re-verified against live TD data.
**Frölundabadet** — closed for renovation, TD entry describes the
pre-renovation building; re-audit after the 2028 reopening. Operator
verified everywhere: Göteborgs Stad for the city pools, Got Event for
Valhallabadet (city-owned company, not Göteborgs Stad itself).

## Verified facts that did not fit (documented, not added)

The published page carries a single "Tillgänglighet – …" note per
section, so a new rule replaces the existing note. These facts were
verified but would have deleted an already-published fact, so they
were held back:

- **Hammarbadet** — dedicated changing room for people with
  disabilities and companions, with shower area (city omklädning
  page). The published note already states the lift ("Det finns en
  lift på anläggningen", no ramp into the water); a changing-room-only
  rule would delete it. The lift page (sa-funkar) returned an empty
  body to this VM on 2026-12-10, so the lift claim could not be
  re-verified in this round either — it needs a live browser/Lenovo
  fetch before anyone relies on it.
- **Lilla Amundöns bad** — portable electric lift into the outdoor
  25 m pool, movable shower chair in the skötrum changing room, no
  single changing room (TD record 1003/6633, October 2020). The
  published note already states the ceiling lifts and the
  bring-your-own-sling requirement from the Hjälpmedel page; a TD
  rule would delete those. The Hjälpmedel page also returned an empty
  body to this VM, so its pattern could not be re-verified live.
  TD also needs a facilities-map entry (1003/6633) before any TD rule
  for this venue can run.
- **Hamnbadet i Jubileumsparken** — single changing available, RWC
  toilet by the bath with 90 cm door width and armrests both sides
  (TD record 1003/16181, published 10 Sep 2026). The published note
  already states both changing buildings have a wheelchair toilet
  with shower; a TD rule would delete that. TD also needs a
  facilities-map entry (1003/16181) before any TD rule can run.
- **Valhallabadet Varmbadet** — movable shower chairs in all four
  changing rooms (TD 1003/10280). Fits the existing rule format as an
  extra inventory check, but was left out pending a decision; the
  published lift/trailer facts are unchanged.

## Still unknown

- Hammarbadet lift/ramp into the basin (page fetch failed; see above).
- Angered Arena: which basin the lifts serve; whether any ramp exists.
- Lundbybadet: lift/ramp for the 25 m and teaching pools; TD pool-panel
  contents (TD is a JavaScript app, unreadable via fetch).
- Lilla Amundön: ramp into either basin; whether the October 2020 TD
  measurements still reflect the site.
- Hamnbadet: lift/ramp into any of the three basins; TD has no pool
  level for the park.
- Valhallabadet main hall: lift/ramp into the 25 m and 50 m pools;
  whether the Varmbadet lift is in working order.
- Frölundabadet: everything current until reopening.

## Conflicts and staleness

- Angered Arena flex-room count: sa-funkar page says two, the
  omklädning page says three (2 on plan 2 + 1 on plan 3). Summaries
  avoid the count.
- Lilla Amundön: TD (2020) lists a fixed sea-bath lift, but city news
  of 30 Aug 2026 says the sea lift is locked for safety reasons. No
  sea-lift availability is claimed.
- Frölundabadet reopening: venue page says summer 2028, directory
  page says spring 2028 (registered closure text says spring 2028).
  Not changed here.
- TD entries for Styrsö, Lilla Amundön, Lundbybadet and Valhallabadet
  are from 2020–2022. Valhallabadet's changing rooms were rebuilt
  in 2024 (new stretch rooms, privacy cubicles) — after the inventory.

## Follow-ups

- Lenovo live-render validation for the Valhallabadet main-hall TD
  rule; live-browser re-fetch of the Hammarbadet sa-funkar page and
  the Lilla Amundön Hjälpmedel page.
- TD facilities-map entries (1003/6633, 1003/16181) if the held-back
  Lilla Amundön / Hamnbadet rules are ever pasted — only after
  deciding how to keep the facts they would replace.
- The single-note overwrite: the registered accessibility guide and
  the live Göteborg parser both write the same "Tillgänglighet – …"
  note, so the richer seed facts (e.g. Lilla Amundön's portable lift)
  can be dropped at publish time. That needs a shared-logic decision,
  not a data patch.
