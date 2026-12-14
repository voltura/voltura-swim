# Finland handover — 2026-12-14 (Leo)

One-off integration of the valuable local Finland work left after PR #148
merged (head `92d4549b`, merged as `fda2f83f`). Input was frozen when the
07:17 report-only run was stopped ~07:47 CET; Finland schedules are
disabled and Finland work is paused after this PR until Joakim returns.
This PR is the handover packet in PR form. No merge/deploy by Musse.

Baseline: main `7b705594` (#154 on top of #148), 539 facilities / 546
sections, admission 524, gallery 1,759 frames, operator blank 86,
exceptions 3,968.
After: 539 / 546 (no new venues), admission 527, gallery 1,761,
operator blank 69, exceptions 4,079. RelaxArea true 327→331,
gym 210→211, cafe 295→296; other amenity counts unchanged.

## Integrated (source-backed, deduped against merged main)

- Christmas/holiday: 121 dated exception rows / 22 venues (closed,
  dated-open and protective unconfirmed; swim vs entry separate, every
  date checked separately). Most municipal Christmas gains from the
  reports were already exact in #148 and were not re-applied.
  Kemi Saturday kassa entry corrected 12:00→9:00 (swim unchanged),
  Orivesi website LIPAS→city page, AaltoAlvari hours source URL fixed
  off the 404 path.
- Visitor: 36 operator/contact/address/website operations / 28 venues
  (17 operators, 9 phones, 6 emails, 3 addresses, 1 website; phones and
  emails also in `data/reviewed-phones.json` / `data/reviewed-emails.json`).
  Placeholder and named-person emails dropped at Ulvila, Kuortane and
  Lillonkari. Flamingo operator demoted: gift-card wording only.
- Prices/filters: Kouvola gym-only row ×3 halls (50 krt 201/131 €,
  corrected from report shorthand), Kuusankoski Edenred dedupe,
  new admission seeds Veikkola/Hollola/Vesaniemi, relaxArea ×4
  (Laitakari, Kaarna, Metsälehto, Kaupunkisilta) plus Kaupunkisilta
  gym/cafe from the official Hyvinkää beach page. Firm
  hotTub/gym/cafe/babysim gains beyond that: 0 — candidates stay HOLD.
- Photos: 2 gallery frames with exact provenance (Bodom Bar & Sauna,
  credit Antti Rastivo; Allas Pool Panorama sauna, credit Allas Pool).
  Covers unchanged. New venues integrated: 0.

## Held — documented, not asserted in data

- 31 seed-pack venues; SUMA / Aito Arctic Spa cover verification;
  Espoo trio (Hanikka/Kallvik/Westend) coords-gated; Lamminjärvi-Kurikka
  photo gate; conditional/held venue leads by gate: photo 23, terms 21,
  coords 8, hours 7 (4 already merged in #148: Haimio, Metsälehto,
  Rastila, Liminka Rantakylä — do not re-seed). Ojutjärvi still held on
  the credited-cover gate.
- Photo pending 7 + Lahdenperä/Lenkkisauna interiors were recovered by
  #154 gallery work on main before this integration was rebased onto
  it; this PR preserves those frames and adds its own 2.
- Katariina 1.1+6.1 and Karhula 6.1 unconfirmed (already UNC in seed;
  Karhula 1.1 closed proven). Contact conflicts (Imatra/Kuusamo/Eden/
  Ruissalo/Lauttasaari), strictest-HOLD reservationOnly ×37, candidate
  operators (Holiday Club/Scandic/Lapland Hotels groups etc.), Paljakka
  price, 15 candidate-false hotTub HOLDs, 37 price HOLDs.
- Turku Kupittaa/Samppalinna 8,60/4,30 € is decided but effective
  2027-01-01 only — not seeded in December; replay the FI hinnasto then.

## Persistence notes for integration

- Closed/unconfirmed seed exceptions are refresh-protected
  (`scripts/nordic-reviewed-sections.mjs`). Open-interval dated rows
  (Metsäkylpylä, Padasjoki 6.1, Porvoo, Ametisti, Base Eat Heat,
  Vierumäki, Saunatemppeli, Rantala) are not: wire/verify collectors
  or they may drop on refresh. Ametisti/Base need programme seeds,
  Orivesi/Padasjoki/Onni normal weeks are still owed.
  Saunatemppeli 26/31.12 rests on the December-exceptions image
  ("muuten normaalisti") — re-verify the image.
- Veikkola/Hollola/Vesaniemi admission and the 4 relaxArea gains are
  catalogue-seed only (NOT-WIRED in `scripts/fi-*.mjs`); proposed
  anchors are in the local packet. Kaupunkisilta source is the
  Hyvinkää beach page (https verified) and needs heading scope.
- Controller-based operators (Ikaalinen, Imatra, Järvisydän, SaniFani,
  Kunnonpaikka, Levi) rest on privacy/register controller at the venue
  address; demote if policy requires explicit operator wording.
- Defects flagged, not fixed here: Järvenpää overlapping UNC+dated
  31.12, Naantali dated swim provenance, Kallio 31.12 split,
  Pieksämäki swim-end convention, Kemi swim-closure provenance.
