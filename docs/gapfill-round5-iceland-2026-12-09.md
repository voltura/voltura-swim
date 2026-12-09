# Iceland — gap-fill round 5 (2026-12-08)

Research + adapter code only. **No GitHub writes, no wiring into
`scripts/prepare-nordic-catalogue.mjs`, no merges.** Continuous goal:
keep going until every venue is filled or proven truly unknown.

Rules (Joakim): official sources only — widen beyond the catalogue URL
(parent page, subsites, booking pages, PDFs, images/posters, Facebook,
price lists). Aggregators are leads only, never a source of fact.
Cross-check multiple official sources, date-check, flag stale or
conflicting pages, unknown stays unknown, never guess.

Round 4: `../round4/iceland.md`. Round 3: `../round3/iceland.md`.
Round 2: `../round2/iceland.md`. Round 1: `../iceland.md`.
Adapters: `../../adapters-2026-12-09/round5/iceland/`.

Weekday checks used: 23 Dec 2026 Wed, 24 Thu, 25 Fri, 26 Sat,
27 Sun, 28 Mon, 29 Tue, 30 Wed, 31 Thu, 1 Jan 2027 Fri.

## Resolved in round 5

### Kirkjubæjarklaustur — round-4 adapter SUPERSEDED: pool now open EVERY day 10:00–19:00
- Newest dated operator source, news 30 Oct 2026, fetched direct
  2026-12-08 23:02 UTC:
  `https://www.klaustur.is/is/stjornsysla/utgafa-og-auglysingar/frettir/vetraropnunartimi-i-ithrottamidstodinni`
  — "Frá og með mánudeginum 2. nóvember verður opið í
  íþróttamiðstöðinni alla daga vikunnar frá kl. 10:00 - 19:00 í
  sundlaug en til kl. 20:00 í ræktarsalinn."
- Corroborated by the live facility page (same domain, fetched
  2026-12-08): "Opnunartími alla daga frá klukkan 10:00 til klukkan
  19:00" / "Opening hours every day 10:00 - 19:00".
- The round-4 decision (Mon–Sat 11:00–19:00, Sun closed, from the
  Dec 2023 price-list PDF) is dead: the operator's newest notice
  opens Sundays too and opens an hour earlier. The 2022 news
  (Mon–Fri 12:00–19:00, Sat 14:00–19:00, Sun closed) and the
  Jan-2023 live-page crawl (07:00–20:00/10:00–18:00) stay superseded.
  The sudurlif.is mirror still says winter daily 11:00–19:00 —
  stale, do not use.
- Phone conflict RESOLVED: **487 4840 is the main number** (30 Oct
  2026 notice footer + 30 Jan 2026 notice); **487 4656 is the
  sports-hall rental line** ("Hægt er að leigja tíma í íþróttasal
  ... s. 487 4656" on the facility page). sundlaugar.is lists
  487 4656 / itrottamidstod@klaustur.is; main email
  klaustur@klaustur.is.
- 2026 prices (sundlaugar.is, operator tariff): adult 16+ 2,000 kr,
  children 7–15 390 kr — the 2023 PDF prices (1,100/300 kr) are
  dead. Admission stops 30 min before close; out 30 min after.
  Under-10s only with a swimmer 15+.
- Christmas 2026 unpublished.
- **Adapter: REPLACEMENT Kirkjubæjarklaustur module (news-derived,
  daily 10:00–19:00)** — built in round 5. Do NOT wire the round-4
  PDF module.

### Jaðarsbakki — three-version conflict RESOLVED in favour of 06:30–22:00 / 09:00–19:00; Christmas 2026 PUBLISHED
- The 06:30–22:00 weekdays / 09:00–19:00 weekends version is on the
  operator's own current Icelandic page (akranes.is "Sundlaugar":
  "Sundlaugin er opin alla virka daga frá kl. 6:30-22 og um helgar
  frá kl. 9-19") and corroborated by sundlaugar.is, west.is,
  Ferdalag, leika.is (last confirmed 14 Nov), localiceland,
  acty.is and exa.ai — 8 sources. It wins.
- The other two versions are dated, not competing:
  - akranes.is English swimming-pools page: weekdays 06:15–21:00,
    weekends 09:00–18:00 — pre-2020 text (20 Dec 2019 news moved
    the open from 06:15 to 06:00 from 1 Jan 2020).
  - akranes.is "Stofnanir og opnunartímar" + ÍA (ia.is): weekdays
    06:00–21:00, weekends 09:00–18:00 — the 2020 version; the
    06:30/22:00/19:00 change came later.
  - 1819.is (weekdays 06:00–22:00, weekends 09:00–18:00) mixes the
    two — ignore.
- Christmas 2026, from sundlaugar.is "Opnunartímar frídaga 2026"
  (operator-supplied list, same list gives 1 Jan closed and the
  2026 Easter/other holidays): 23 Dec open to 18:00, 24 Dec open to
  12:00, 25 Dec closed, 26 Dec 09:00–19:00, 31 Dec open to 12:00,
  1 Jan closed. **Inference flagged:** the "opið til X" rows state
  only the closing time; the adapter takes the opening time as that
  weekday's regular open (06:30). If the operator's own Christmas
  notice states a different opening, revise the module.
- Facilities: 25 m outdoor pool (5 lanes), 2 hot tubs (operator's
  English page; west.is says 5 — operator wins), steam room, water
  slide, children's pool. Phone 433 1100,
  jadarsbakkar@akraneskaupstadur.is. School swimming on weekdays
  may close lanes temporarily. Bjarnalaug winter Saturdays
  10:00–13:00, water 33–34 °C.
- **Adapter candidate: NEW Jaðarsbakki module (first Akranes
  adapter, Christmas published)** — built in round 5 (see below).

### Reykjaböð winter end — RESOLVED in favour of 31 May
- The operator's own current hours page (reykjabod.is, IS + EN,
  fetched 2026-12-08): winter 1 Oct–31 May, Mon–Thu 10:00–21:00,
  Fri–Sun 10:00–22:00; summer 1 Jun–30 Sep daily 10:00–22:00.
- The 30 Apr version lives on the operator's own bathhouse page —
  pre-opening text ("Reykjaböð is currently under construction.
  We'll announce the opening date closer to summer") — and on
  third-party sites that copied it (goicetravel, FAR Travel,
  iceland-highlights, exqz). The live hours page wins; Reykjaböð
  opened 5 Sep 2026.
- Christmas (operator hours page): 24 Dec 10:00–16:00, 31 Dec
  10:00–18:00. Only those two dates are listed as special — the
  other dates follow the winter schedule (inference from the page
  listing only two exceptions, flagged). Out of water 30 min before
  close. Lagoon ~900 m², water ~38 °C (37–40 °C by area). No
  adapter (booking engine).

### Laugaskarð — round-3 adapter vindicated; municipal page is the conflicting version
- Operator site laugaskard.is (fetched 2026-12-08) matches the
  round-3 adapter exactly: summer 15 May–14 Sep Mon–Fri
  06:45–21:30, Sat–Sun 09:00–19:00; winter 15 Sep–14 May Mon–Fri
  06:45–20:30, Sat–Sun 10:00–17:30. Ferdalag, Visit Hveragerði,
  hotspringsguides and FAR Travel agree.
- The hveragerdi.is municipal page (winter weekdays 06:30–21:00,
  weekends 09:00–17:30) is the conflicting version — it disagrees
  with the operator's own pool site on weekday close (21:00 vs
  20:30) and weekend open (09:00 vs 10:00). Operator site wins;
  sundlaugar.is (06:30–20:30 / 10:00–17:30) and leika.is agree with
  the operator on close/open times. No rebuild. Christmas
  unpublished; phone 483 4113.

### Mosfellsbær — round-2 adapter stands (weekend extension already in it)
- Operator mos.is page now shows Lágafellslaug weekends
  08:00–21:00 (the 16 Oct 2026 extension, "Lengri helgaropnun í
  Lágafellslaug komin til að vera" — permanent); leika.is agrees.
  The round-2 adapter already publishes 08:00–21:00 weekends, so
  no rebuild. sundlaugar.is still says weekends 08:00–19:00 —
  stale. Weekdays 06:30–22:00 (desk to 22:30). Varmárlaug winter:
  Mon–Fri 06:30–08:00 & 15:00–21:30, Sat 08:00–17:00, Sun
  08:00–16:00 (round-2 adapter covers it). Christmas unpublished
  for both. Lágafellslaug reopened 1 Jul 2026 after maintenance
  (new three-part green slide replacing the red one).

### Hvolsvöllur — round-2 adapter stands (weebly 15:00 already resolved as stale)
- Winter weekends 10:00–17:00 (Suðurlíf mirror of the official
  site + sundlaugar.is + leika.is + FAR Travel + Google Maps
  updated 12/6/2026) — the round-2 adapter already resolves the
  operator's old weebly site (winter Sat–Sun 10:00–15:00) as stale.
  Hours.is "Sunday closed" is wrong. Summer weekends 10:00–19:00.
  Prices 2026: adult 16+ 1,500 kr, 12–16 600 kr, under-12 free,
  seniors/disabled 600 kr. Phone 488 4295, sundlaug@hvolsvollur.is.
  Christmas unpublished; Búkolla 2026 edition not found (re-check
  after ~17 Dec).

### Borg (gogg.is) — winter hours re-confirmed, Christmas still unpublished
- Operator gogg.is (last updated 18 May 2026): winter 18 Aug–1 Jun
  weekdays 09:30–21:30, weekends 10:00–18:00; summer 1 Jun–18 Aug
  weekdays 10:00–21:30. Page states "Hátíðaropnanir auglýstar
  nánar á gogg.is" (holiday openings announced on gogg.is) — but
  no 2026 Christmas notice is posted yet. Round-2 adapter stands.

### Borgarnes — regular hours re-confirmed, Christmas unpublished
- Operator borgarbyggd.is: Borgarnes indoor + outdoor pools
  Mon–Fri 06:30–22:00, Sat–Sun 09:00–18:00 (also on west.is).
  Phone 433-7140, sundlaug@borgarbyggd.is, Þorsteinsgata 1.
  Christmas 2025 pattern (sundlaugar.is PDF): 23 Dec 06–18, 24 &
  31 Dec 09–12, 25/26 Dec closed, 1 Jan closed — 2026 unpublished,
  do not carry forward.

### Vogar — regular hours re-confirmed (operator), Christmas unpublished
- Operator vogar.is: pool Mon–Fri 06:15–21:00, Sat–Sun
  10:00–16:00 (building 06:00–21:30; gym 06:00–21:00); out of pool
  15 min before close. Phone 440 6220, Hafnargata 17. Note:
  fristundir.is / localiceland say weekdays 06:30–21:00, Fri
  20:00 — operator wins. Facilities: 16.66×8 m pool, hot tub
  41 °C, cold tub, wading pool, sauna, gym. Christmas unpublished.

### Bolungarvík — regular hours re-confirmed, Christmas 2026 not yet posted
- Operator bolungarvik.is: weekdays 06:00–21:00, weekends
  10:00–18:00 (agrees with sundlaugar.is, leika.is, Google Maps).
  The Christmas notice on the site is still the 22 Dec 2025 one
  (23 Dec 06:00–21:00, 24 & 31 Dec 10:00–12:00, 25 Dec closed,
  26 Dec 10:00–18:00, 1 Jan closed) — 2026 edition not yet posted,
  do not carry forward. Pool temps: hot tubs 41 °C / 39 °C
  (massage), wading 37 °C, cold 10 °C. Sauna steam from 15:00,
  gender-split Saturdays. Phone 456 7381,
  sundlaug@bolungarvik.is, Höfðastígur 1.

### Laugarvatn — winter hours re-confirmed, Christmas 2026 unpublished
- Winter PDF (blaskogabyggd.is, Sep 2026) + sundlaugar.is agree:
  Mon–Thu 13:00–21:00, Fri 13:00–18:00, Sat 10:00–18:00, Sun
  13:00–18:00 (gym Mon–Thu 10:00–22:00). south.is still lists the
  old winter pattern (14:00–21:00 / Sat 13:00–18:00) — stale.
  Christmas 2025 pattern (sundlaugar.is PDF): 23 Dec 10–21, 24 &
  31 Dec 08–11:30, 25 Dec closed, 26 Dec 10–18, 1 Jan closed —
  2026 unpublished, do not carry forward. Phone 480 3041.

### Blönduós — winter 2026–27 labelled, hours re-confirmed, Christmas unpublished
- imb.is now heads the page "Vetraropnun 2026 - 2027": Mon–Thu
  06:30–22:00, Fri 06:30–20:00, Sat–Sun 10:00–17:00 (agrees with
  hunabyggd.is + sundlaugar.is). Christmas 2025 pattern: 23 Dec
  06:30–21:30, 24/25 Dec closed, 26 Dec 07:45–18, 31 Dec/1 Jan
  closed — 2026 unpublished. Round-2 adapter stands.

### Vesturbyggð — Tálknafjörður winter hours re-confirmed, Christmas unpublished
- Operator vesturbyggd.is + sundlaugar.is agree (winter from
  19 Aug): Mon–Thu 08:00–20:00, Fri 08:00–19:00, Sat 10:00–15:00,
  Sun 10:00–14:00. Phone 450 2356,
  sundlaugtalknafjardar@vesturbyggd.is, Sveinseyri. Brattahlíð
  summer (12 Jun 2026 notice): Mon–Thu 08:00–21:30, Fri
  08:00–20:30, Sat–Sun 10:00–18:00; winter hours not in that
  notice. Tálknafjörður Christmas 2025: 23 Dec 10–18, 24 & 31 Dec
  09–12, 25/26 Dec closed, 1 Jan closed — 2026 unpublished.
  Round-2 adapter stands.

### Húsavík — no 2026 Christmas notice yet; regular hours re-confirmed
- Operator nordurthing.is: year-round Mon–Thu 07:15–20:15, Fri
  07:15–17:45, Sat–Sun 10:00–16:15 (Feb 2026 change). The latest
  holiday notice on the site is still 19 Dec 2025 (identical
  pattern in 2024 and 2025: 23 Dec 06:45–19:00, 24 & 31 Dec
  10:00–14:00, 25 Dec & 1 Jan closed, 26 Dec 10:00–14:00) — the
  2026 edition will likely land ~19 Dec; do not carry the 2025
  pattern forward. northiceland.is / Ferdalag / visiticeland still
  carry the pre-Feb-2026 hours — stale. Note: leika.is gives
  weekends 10:00–17:15 (vs operator 10:00–16:15) — operator wins.
  Phone 464 6190, sundlaug@nordurthing.is, Laugarbrekka 2.

### Grindavík — municipal page still gives no hours; Christmas unpublished
- grindavik.is pool page links out to the sports-facilities site
  for hours (no hours on the page itself). Phone 426 8244,
  ithrottahus@grindavik.is, Austurvegur 1. Christmas 2025 pattern
  (sundlaugar.is PDF): 23 Dec closed, 24 & 31 Dec 09–12, 25/26 Dec
  closed, 1 Jan closed — 2026 unpublished. Round-2 adapter stands.

### Guðlaug — phone/Facebook-only confirmed; winter weekday open unresolved
- Town page (akranes.is) gives NO hours and points visitors to
  the Guðlaug Facebook page for changes. sundlaugar.is gives
  winter (15 Oct–30 Apr) weekdays 16:00–20:00, weekends 10:00–
  18:00; summer weekdays 12:00–20:00. But Guide to Iceland
  (updated 27 Nov 2026) says Mon–Fri 12:00–20:00 year-round, and
  the pool's own Facebook posts (2 Aug 2026: "Opið í dag 10-18 og
  á morgun 12-20") match the summer pattern — so the winter
  weekday open (16:00 vs 12:00) is unresolved. Christmas 2025
  (sundlaugar.is PDF): 23 Dec 16–20, 24/25/26 Dec 10–14, 31 Dec
  10–14, 1 Jan closed — 2026 unpublished, Facebook-only. Pool
  39 °C, three levels (hot set pool, wading pool, viewing deck).
  Prices: adult 18+ 2,800 kr, 10–17 1,400 kr (free with adult),
  under-10 free, seniors/disabled 1,400 kr, 10-visit 18,630 kr,
  free with Jaðarsbakki annual card. Phone 833 7736,
  gudlaug@akranes.is. No adapter. (Side note: Jaðarsbakkalaug and
  Guðlaug were both closed temporarily 20–25 Feb 2026 for water
  saving during the capelin season + drought; reopened 25 Feb.)

### Vík — phone-only confirmed; new minor phone/email conflicts noted
- Operator vik.is pool page still posts NO timetable; the linked
  opening-times page is still the reference, and Katla Youth Club
  makes the winter/summer schedules (Facebook). No Christmas 2026
  notice. Phone 487 1174, ithrottamidstod@vik.is, Mánabraut 3,
  manager Sunna Wiium. New minor conflicts: the vik.is "Sport"
  page lists phone **487 1147** and email **sundlaug@vik.is**
  (vs 487 1174 / ithrottamidstod@vik.is on the pool page) — flag,
  do not resolve without a call. Pool temps (operator): main
  16.7 m 28–29 °C, children's 37–38 °C, hot tub 40–42 °C, cold
  tub, sauna. Google Maps hours (updated 12/7/2026, Mon–Fri
  08:30–20:00, Sat–Sun 09:30–18:00) still conflict with Ferdalag's
  winter table and with mapoficeland (weekends 12:00–18:00) — do
  not publish any of them. No adapter.

## Still unresolved / unknown after round 5

- **Vök Baths Christmas — FOURTH version stands; genuinely
  unresolved, operator contradicts itself internally.** No fresh
  booking-engine check was possible in this round (no live browser
  in this subagent — needs the parent/browser agent close to the
  date). State of play unchanged from round 4: version A
  (10:00–15:00 on 24/31 Dec, 17:00–22:00 on 25 Dec/1 Jan, bistro
  closed all four dates) vs version B (11:00–15:00 on 24/25/31 Dec,
  16:00–22:00 on 1 Jan). Do NOT publish a single value. Regular
  hours undisputed: 16 Sep–14 Jun daily 12:00–22:00; 15 Jun–15 Sep
  10:00–23:00; last entry 45 min before close; bistro Fri–Sun only
  in winter. No adapter (booking engine).
- **Forest Lagoon temps — contradiction WIDENED to three operator
  versions, still unresolved.**
  - Home page (read 6 Dec 2026, re-confirmed in this round's
    search): both pools ~37 °C (larger 530 m², smaller 330 m²),
    cold pool 11 °C.
  - FAQ / Guide to Iceland (named staff interview, Íris Ósk
    Gísladóttir): larger pool 37–39 °C, smaller warmer pool
    39–40 °C (FAQ: 39–41 °C), cold pool ~12 °C.
  - Terms (new in this round, via icelandtravelinformation, read
    13 Nov 2026): water 37–40 °C, may vary with the weather.
  - Also unresolved: opening time 09:00 vs 10:00 (site navigation
    says 09:00–midnight, footer says 10:00–midnight, out of water
    23:30, last reservation 22:30). Do not publish per-pool temps
    or a single opening time until the operator's pages agree.
    Prices: Warm 7,490, Calm 10,150, Delight 11,210; ages 6–15
    3,790; under-6 free. Sauna ~80 °C dry Finnish, swimsuits on;
    both pools 125 cm deep; opened 23 May 2022. No holiday
    exception listed — open Christmas/New Year per operator info.
    No adapter (booking engine). Phone +354 585 0090,
    info@forestlagoon.is.
- **Sælingsdalslaug — still no official source; Facebook/social
  only.** No change from round 4. Phone (do not call): 434 1465.
  No adapter.
- **Hjalteyri — no official source; volunteer-run natural tub.**
  No change from round 4. Google-only daily 08:00–23:00; do not
  publish as a timetable. No adapter.
- **Christmas 2026 still unpublished for:** Húsavík, Guðlaug,
  Vík, Hvolsvöllur, Borg (gogg.is), Borgarnes, Mosfellsbær,
  Vogar, Vesturbyggð (Brattahlíð, Tálknafjörður), Grindavík,
  Laugarvatn, Blönduós, Bolungarvík, Laugaskarð,
  Kirkjubæjarklaustur. (Targeted search 2026-12-08 found no 2026
  Christmas notice for any of them; sundlaugar.is frettir archive
  still has no "Jólin 2026" item — its 2025 PDF, published
  20 Dec 2025, is still the latest. Húsavík's 2025 notice is dated
  19 Dec, Bolungarvík's 22 Dec — 2026 editions likely land
  ~19–22 Dec. Jaðarsbakki is now PUBLISHED, see above.)
- **Njarðvíkur weekends — still unknown; phone numbers recorded.**
  No change from round 4. Phone (do not call): 420-1515 / 420-1516
  (visitreykjanes.is) vs 421 2744 / 421 4567 (Icelandic Times,
  probably old). No adapter.
- **Fjallabyggð Christmas-hours image** on the official facility
  page still unread in text — needs visual read (Lenovo). No
  2026–27 PDF found.
- **Vík phone/email conflicts (new):** 487 1174 vs 487 1147;
  ithrottamidstod@vik.is vs sundlaug@vik.is. Needs a call.
- **Guðlaug winter weekday open:** 16:00 (sundlaugar.is) vs
  12:00 (Guide to Iceland, 27 Nov 2026). Needs Facebook/phone
  check.

## Decisions made in round 5

- Kirkjubæjarklaustur daily 10:00–19:00 (30 Oct 2026 operator
  notice) — round-4 PDF adapter SUPERSEDED, do not wire it; wire
  the round-5 news-derived module instead (after Lenovo validation).
  Phone 487 4840 main / 487 4656 hall rental resolved.
- Jaðarsbakki weekdays 06:30–22:00, weekends 09:00–19:00
  (operator Icelandic page + 7 listings) — English operator page
  (06:15–21:00) is pre-2020 stale; 06:00–21:00 is the 2020 version.
  Christmas 2026 published from sundlaugar.is's 2026 holiday list,
  with the "opið til" opening-time inference flagged.
- Reykjaböð winter ends 31 May (operator's current hours page) —
  the 30 Apr version is the pre-opening bathhouse page.
- Laugaskarð round-3 adapter vindicated (laugaskard.is matches it
  exactly); hveragerdi.is municipal page is the conflicting version.
- Mosfellsbær + Hvolsvöllur round-2 adapters stand (both
  "conflicts" I re-found were already resolved in round 2 — do not
  re-chase them).
- Vök and Forest Lagoon: no single publishable value (internal
  operator contradictions documented instead; Vök needs a fresh
  booking-engine check the subagent cannot do).
- Adapter plan: build TWO round-5 modules only — Kirkjubæjarklaustur
  replacement (news-derived) and Jaðarsbakki (new, first Akranes
  adapter). Do not rebuild round-1/round-2/round-3/round-4 modules;
  do not touch the catalogue or `prepare-nordic-catalogue.mjs`.

## Adapters built in round 5

`../../adapters-2026-12-09/round5/iceland/` — strict fail-closed,
edition window 2026-12-08 → 2027-01-31, tests only on captured
fixtures, run locally (`node --test tests/*.test.mjs`, 17/17 pass).

| Module | Venues | Christmas 2026 |
|---|---|---|
| `kirkjubaejarklaustur-pool-hours.mjs` | Kirkjubæjarklaustur | unconfirmed (REPLACES round-4 module) |
| `jadarsbakki-pool-hours.mjs` | Jaðarsbakki | PUBLISHED: 25 Dec closed, 26 Dec 09:00–19:00, 1 Jan closed; 23/24/31 Dec close-only ("opið til 18:00/12:00/12:00") — opening time unpublished, emitted as unconfirmed, never the 06:30 regular open inferred as fact |

## Re-check list (dated)

- Christmas 2026 sweep, ~19–22 Dec (2025 editions landed 19 Dec
  Húsavík, 20 Dec sundlaugar.is PDF, 22 Dec Bolungarvík): Húsavík,
  Guðlaug, Vík, Hvolsvöllur (Búkolla after ~17 Dec), Borg, Borgarnes,
  Mosfellsbær, Vogar, Vesturbyggð, Grindavík, Laugarvatn, Blönduós,
  Bolungarvík, Laugaskarð, Kirkjubæjarklaustur. Check sundlaugar.is
  frettir for a "Jólin 2026" item first — it aggregates most venues.
- Hrísey Christmas: re-check akureyri.is after ~19 Dec (2025 notice
  date); standing pattern already recorded as the 2026 basis.
- Vök Christmas: fresh booking-engine check close to Christmas —
  needs a live-browser agent; this subagent cannot do it.
- Phone calls (do not call from this subagent — no phone):
  Vík 487 1174 (hours + Christmas; also resolve 487 1147 /
  sundlaug@vik.is vs ithrottamidstod@vik.is); Guðlaug 833 7736 /
  433-1130 (winter weekday open 16:00 vs 12:00 + Christmas);
  Laugaskarð 483 4113 (Christmas); Jaðarsbakki 433 1100 (confirm
  Christmas opening times — the "opið til" inference);
  Njarðvíkur 420-1515 (weekends); Sælingsdalslaug 434 1465 (winter
  hours); Laugarvatn 480 3041 (Christmas).
- Fjallabyggð Christmas image: visual read on Lenovo.
- Kirkjubæjarklaustur round-5 adapter: validate against raw HTML
  of the 30 Oct 2026 news page on the Lenovo before wiring; the
  wiring step must fetch the NEWS page, not the Dec 2023 PDF.
- Jaðarsbakki adapter: validate against raw sundlaugar.is HTML on
  the Lenovo (holiday list markup unverified).
- Blönduós round-2 adapter lines: validate against raw imb.is
  HTML on Lenovo (page layout jumbles day labels and times in
  text extraction).
