# Iceland — gap-fill round 5 adapters (Voltura Swim)

Research: `../../../gapfill-2026-12-09/round5/iceland.md`
(checked 2026-12-08). Round 4: `../../round4/iceland/`.
Round 3: `../../round3/iceland/`. Round 2: `../../round2/iceland/`.
Round 1: `../../iceland/`.

**Status: research + adapter code only. No GitHub writes, no wiring into
`scripts/prepare-nordic-catalogue.mjs`, no merges.** Selectors and label
text come from rendered page text captured 2026-12-08; heading levels /
exact table markup are NOT verified — validate against raw HTML on the
Lenovo publisher before any wiring. Edition window for every adapter:
**2026-12-08 → 2027-01-31**, timezone Atlantic/Reykjavik. Re-review
before 2027-01-31.

## Pattern

Round-2/round-3/round-4 strict fail-closed helpers are copied verbatim
into `scripts/` (`iceland-pool-hours-shared.mjs`): asserted-lines
parsing — each module lists the exact schedule lines captured from the
live source, requires every one of them to be present verbatim in the
fetched text (`assertCapturedLines` / fragment assertion), and builds
the week from those lines. Any changed line throws instead of
publishing stale hours. Christmas is emitted as `{ unconfirmed: true }`
for all six dates unless a module publishes a table-based exception
(Jaðarsbakki does, from sundlaugar.is's 2026 holiday list).

Run: `node --test tests/*.test.mjs` (Node 24, cheerio ^1.2.0).
Tests use only captured fixtures — no live fetches.
**17 tests, 17 pass (2026-12-08).**

## Adapters (2 modules, 2 venues)

| Module | Venue | Christmas 2026 | Notes |
|---|---|---|---|
| `kirkjubaejarklaustur-pool-hours.mjs` | Kirkjubæjarklaustur | unconfirmed | REPLACES the round-4 module (do not wire round 4). Operator news 30 Oct 2026: pool EVERY day 10:00–19:00 from 2 Nov (gym to 20:00). Round-4's Mon–Sat 11:00–19:00 / Sun closed (Dec 2023 PDF) is superseded. Phone conflict resolved: 487 4840 main, 487 4656 hall rental. |
| `jadarsbakki-pool-hours.mjs` | Jaðarsbakki (Akranes) | PUBLISHED (see below) | NEW — first Akranes adapter. Weekdays 06:30–22:00, weekends 09:00–19:00 (resolves the round-4 three-version conflict; operator's own Icelandic page + 7 listings agree). Christmas: 23 Dec 06:30–18:00, 24 Dec 06:30–12:00, 25 Dec closed, 26 Dec 09:00–19:00, 31 Dec 06:30–12:00, 1 Jan closed. Opening time on the three "opið til" days is inferred as the regular weekday open — flagged in the module header. |

## Resolved in round 5 (see research file for sources)

- Kirkjubæjarklaustur daily 10:00–19:00 (30 Oct 2026 operator
  notice) — round-4 PDF adapter superseded; phone 487 4840 vs
  487 4656 resolved (main vs hall rental).
- Jaðarsbakki 06:30–22:00 / 09:00–19:00 (operator Icelandic page +
  7 listings) — English operator page (06:15–21:00) is pre-2020
  stale; 06:00–21:00 is the 2020 version. Christmas 2026 published
  from sundlaugar.is's 2026 holiday list.
- Reykjaböð winter end 31 May (operator's current hours page) —
  the 30 Apr version is the pre-opening bathhouse page; third-party
  sites copied it. Christmas Eve 10:00–16:00, New Year's Eve
  10:00–18:00 (operator page).
- Laugaskarð round-3 adapter vindicated: laugaskard.is (operator)
  matches it exactly (winter weekdays 06:45–20:30, weekends
  10:00–17:30); the hveragerdi.is municipal page (06:30–21:00 /
  09:00–17:30) is the conflicting version — operator site wins.
- Mosfellsbær round-2 adapter stands (weekend 21:00 already in it);
  Hvolsvöllur round-2 adapter stands (winter weekends 10:00–17:00;
  weebly 15:00 already resolved as stale in round 2).
- Christmas 2026 still unpublished for: Húsavík, Guðlaug, Vík,
  Hvolsvöllur, Borg, Borgarnes, Mosfellsbær, Vogar, Vesturbyggð,
  Grindavík, Laugarvatn, Blönduós, Bolungarvík, Laugaskarð,
  Kirkjubæjarklaustur. (sundlaugar.is has no "Jólin 2026" item yet;
  its 2025 PDF is still the latest; Húsavík's 2025 notice is dated
  19 Dec, Bolungarvík's 22 Dec — 2026 editions likely land ~19–22 Dec.)
- Vök Christmas still split two ways — needs a live-browser
  booking-engine check; this subagent cannot do it.
- Forest Lagoon temps: now THREE operator versions (home 37/37/11;
  FAQ 37–39/39–41/~12; terms 37–40) — still no single publishable
  per-pool value. No adapter (booking engine).
- Guðlaug: phone/Facebook-only confirmed (town page gives no hours,
  points to Facebook). Winter weekday open unresolved: sundlaugar.is
  16:00–20:00 vs Guide to Iceland (27 Nov 2026) 12:00–20:00.
- Vík: phone-only confirmed (operator page still posts no
  timetable). New minor conflicts noted: phone 487 1147 (Sport
  page) vs 487 1174; email sundlaug@vik.is vs
  ithrottamidstod@vik.is.

## Not built in round 5

- No rebuilds of round-1/round-2/round-3 modules (Blönduós, Borg,
  Bolungarvík, Laugarvatn, Laugaskarð, Mosfellsbær, Hvolsvöllur,
  Vesturbyggð, Vogar, Grindavík, Norðurþing adapters all stand as-is).
- No adapter for Vík, Guðlaug (no official hours / phone-only),
  Njarðvíkur (weekends unstated), Sælingsdalslaug, Hjalteyri (no
  official source), or any lagoon / booking-engine spa (Vök, Forest
  Lagoon, Reykjaböð, GeoSea, Blue Lagoon).
- The round-4 Kirkjubæjarklaustur module is superseded — wire the
  round-5 module instead, and only after Lenovo validation.
- Not touched: the catalogue, `scripts/prepare-nordic-catalogue.mjs`,
  any GitHub branch/PR. No merges.
