# Sweden opening hours — coverage work, 10 December 2026

Sweden opening-hours work toward the 85% confirmed target, checked
2026-12-10 against official municipality/operator pages only.
Aggregators were leads only, never a source of fact. Gym, member,
class, spa-treatment, hotel-guest-only and restricted-session hours
were never treated as public swim hours. Only seed entries and parser
code in `scripts/registered.mjs` change; no shared refresh logic, no
schema change.

> Review update, 11 December 2026: the counts and projection below describe
> the original draft audit, not the corrected release or live coverage.
> Independent replay changed several dispositions: Tofta has no verified
> current-season timetable, Näsåker's Monday swim is restricted to ages 15+
> and collector access still needs confirmation, and incomplete holiday
> coverage must not be inferred from ordinary hours. Recount against the
> public catalogue only after a successful publisher refresh.

## Baseline and result

- Baseline, live 2026-12-10 ~22:00 CET: **605 of 806** Swedish
  listings confirmed, 201 unconfirmed (153 noProgramme, 21
  datedOnly, 20 stale, 7 fresh).
- This work: **103 venues gained a working timetable**, 201 venues
  covered in 7 batches (A–F2). Projected confirmed after the next
  successful import: **635 of 806 (78.8%)** — not 685.
- Why the gap: 73 of the 103 gained timetables sit on sections that
  keep `reservationOnly`, and `availability()` excludes those sections
  from confirmation. Gaining a timetable is not the same as confirming.
  If Joakim decides bookable day spas drop the flag, most of those 73
  would flip to confirmed and the 85% target would clear — that is his
  call, not this PR's. Two more (Ramsele, Risöbadet) flip on the next
  import with no patch: their closures are wired but stale.
- Verdicts per venue: (a) no public timetable anywhere official,
  (b) timetable exists but does not reach the app, (c) booking-only
  access, (d) verified closure. Category (b) fixes are fail-closed: a
  parser throws rather than publishing hours it cannot prove.

## Per batch

- **A — stale/fresh municipal (27):** 23 fixed (Arvika, Eyrabadet,
  Gullmarsborg, Strömsund ×4, Högevall, Klarälvsbadet, Nora,
  Nossebro, Storfors, Pilängen, Pontusbadet, Spångbergshallen,
  Stora Blå, Strandbadet, Tranås, Vattufjäll, Vetlanda, Västervik,
  Näsåker, Aquarena). 4 still unknown: Boxholm, Hallstavik,
  Norrtälje badhus, Rimbo — fixtures parse fine, cause is a markup
  detail invisible in page text or a fetch failure; needs the actual
  import error from the Lenovo.
- **B — municipal north/central (11):** 3 gained (Pajala, Karesuando,
  Borgholm kallbadhus day-card window). 5 booking-only, 2 verified
  closures (Ramsele, Risöbadet — already in the catalogue), 1 unknown
  (Kälarne: days but no clock times anywhere official).
- **C — municipal south (11):** 5 gained as `spaDayHours` (Strömstad
  FLOW, Trosa Stadshotell, Asia Spa Varberg, Sinnenas Spa Ästad,
  Vimmerby Stadshotell). 5 booking-only. 1 diagnosed no-code
  (Skönviks varmbad: parser matches but the app shows no programme;
  suspect accordion DOM, needs a raw-HTML check on the Lenovo).
- **D — chains (30):** 9 gained (7 Vana Spa, Elements Spa Göteborg,
  Rooftop Spa Landskrona; Hagabadet ×3 held — see below). 14
  booking-only, 2 unknown (Vana Karlstad, Medley Myrsjö — not open
  until 2027), 2 verified no-change (Sense Spa Luleå, The Wellbox —
  both still carry `reservationOnly` alongside wired hours, the
  precedent for holding the flag).
- **E — big cities (22):** 8 gained (Grand Hôtel Nordic Spa, Upper
  House, Arken, Kalk Spa, Jacy'z Pachanga, Selma City Spa, Sankt
  Jörgen Park, Skönhetsfabriken) plus the Oasen link fix (one-line
  regex; Oasen stays members-only, no public hours). 11 booking-only,
  2 unknown (Norr/Söder Mälarstrand jetties — unstaffed, correctly
  factsOnly).
- **F1 — long tail, first half (50):** 21 gained (12 via `spaDayHours`,
  8 via new dedicated parsers, and initially Arena Grosvad via the shared
  clock-range fix; the municipal safety closure now overrides those
  ordinary times. Himmelsby held and Camp Ripan unwired - see
  below). 6 verified already correct, 18 booking-only,
  3 missing (Toftagården, Strannegården, Färjestaden Hotel Skansen).
- **F2 — long tail, second half (50):** 27 gained (mostly
  `spaDayHours`, plus a dedicated Marholmen parser) and 7 parser
  fixes (Johannesberg, Corallen, Högbo, Kivik, Brösarp, Viitalize,
  Smögen). Winery has no verified public timetable: ordinary pool use is for
  hotel guests; the hotel also mentions selected-date day packages
  without confirming availability. 11 booking-only, 1 missing (Junosuando — official
  site unreachable), 2 seasonal closures (Skara Sommarland,
  Gästhamnspoolen), 1 verified, 1 blocked (Copperhill — JS-rendered
  hours page, no patch written).

## Shared-logic touches (beyond per-venue wiring)

- `clockRanges`: a closed day with no whitespace (`MåndagStängt`)
  now matches the closed test (F1, Arena Grosvad).
- `readRanges` in `parseSpaDayHours`: a trailing `00:00` end now
  converts to `24:00`; midnight closes otherwise throw (F2, Cloud
  Spa and Havsbaden).
- `parseOasenKungsholmen`: schedule-page link match loosened from
  anchored `Bassängschema…` to any link containing `bassängschema`;
  the same-origin PDF guard is unchanged (E).
- `parsePoolScheduleTable` (A) is shared by Eyrabadet, Valbobadet,
  Hagabadet-Örebro and Brickebackens bad; the Kiruna season-cap fix
  (B) is shared by 4 Luleå/Kiruna venues.

## Held back — needs Joakim or the Lenovo

- `reservationOnly`: kept on every newly wired day spa (73 venues).
  Dropping it is a product decision for Joakim; flip by removing
  the flag from the seed entries and returning
  `reservationOnly: false` from the new Vana/Elements parsers.
- Hagabadet (3 clubs): not wired. Hours live in JS tabs; parser
  DOM unverified. Needs one live render on the Lenovo.
- Himmelsby: patch not applied. Site blocks this VM; selector and
  patterns unverified. Needs a browser/Lenovo check.
- Camp Ripan: not wired. Hours live in a PDF expiring 13 Dec 2026;
  next season's sheet is not yet published.
- Copperhill: no patch. Hours page is JS-rendered; needs a live
  Lenovo fetch of the winter section.
- Boxholm, Hallstavik, Norrtälje badhus, Rimbo: no patch. Needs the
  actual import error from the Lenovo.
- Live-render checks still open: Skönviks accordion DOM, Oasen
  "Se vårt bassängschema" link text, Grand Hôtel canonical URL,
  Hagabadet tabs, Carlia lagoon hours block, Strana conflicting
  official texts, Brösarp Wix component ids.
- Bäckefors and Streteredsbadet: parsers verified, but every
  interval is booking-restricted, so they stay datedOnly in the
  live catalogue — a product-rule decision, not a parser fix.

## Verification

- `npm run lint`: 0 warnings, 0 errors.
- `npm test`: 1095/1095 pass (8 new test files, 102 new tests;
  one pre-existing Nossebro test updated for the outdoor seasonal
  closure — the indoor holiday closures still do not leak outdoors).
- `npm run build`: succeeds.
- Verified on Node 24.22.1 in this VM; the repo prefers Node 26
  LTS — CI and the Lenovo are the arbiters.
- No `npm run import` was run here: it fetches live data and
  rewrites the checked-in catalogue. The catalogue regenerates on
  the Lenovo after merge, per the normal deploy flow.
