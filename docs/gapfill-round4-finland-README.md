# Finnish round-4 gap-fill adapters — DRAFT, NOT wired, NOT Lenovo-validated

Research-only draft, 2026-12-08/09. Same strict fail-closed rules as round 3:
exact exit rule, exactly 7 weekdays covered, dated exceptions only from an
allow-list, edition window 2026-12-08 → 2027-01-31. A changed page throws,
never publishes wrong hours. Tests use only captured fixtures.

## What this round adds

| Venue | Id | Change | Status |
| --- | --- | --- | --- |
| Kylpylä SaniFani, Kalajoki | `fi-kylpyla-sanifani` | NEW parser | Week + full Christmas list + 18.1–1.2 closure. Demolition still unconfirmed officially — nothing about it is encoded. |
| Ikaalisten kylpylä (Vesitropiikki) | `fi-ikaalisten-kylpyla` | NEW parser (2 pages) | Week + 24/25/26.12 from the Christmas programme. 23.12, 31.12, 1.1, 6.1 unconfirmed. |
| Uimahalli Heikinhalli, Kinnula | `fi-uimahalli-heikinhalli` | SUPERSEDES round 3 | Even Saturdays re-opened: 12.12, 16.1, 30.1. Round-3 README wrongly named 9.1/23.1 — those are odd weeks (1, 3), correctly closed. 23/24/25/31.12, 1.1, 6.1 still unconfirmed. |
| Rautalammin uimahalli | `fi-rautalammin-uimahalli` | SUPERSEDES round 3 | 6.1 CLOSED by the season poster's "Juhlapyhinä uimahalli on suljettu." Poster text read visually 2026-12-08; transcription in `tests/fixtures/rautalampi-poster-2026-27.txt`. Parser guards on the poster image filename, so a replaced poster throws. |

On merge, replace the round-3 Kinnula and Rautalampi registry entries with
these; SaniFani and Ikaalinen are new. Do not merge both versions.

## Lenovo validation needed (before wiring)

- SaniFani: confirm the raw HTML layout (Christmas list lines, entry/swim
  cutoff sentence) — fixtures reproduce the rendered page text.
- Ikaalinen: confirm the two-table week (Vesitropiikki first, Saunamaailma
  Utu second) and the programme-page rows in raw HTML; confirm the programme
  times are hall hours (swim −30 / entry −60 applied). Wordings reproduce
  the 2026-12-08 research notes, not byte-exact page text.
- Kinnula: confirm whether the printed hours are hall or swim hours — no
  pool-early-close rule was found on the page. The parser now reads the
  LONG weekday names the live page carries ("Tiistai klo 18.00-20.00 ..."),
  unlike the short forms the round-3 fixture used.
- Rautalampi: the 6.1 closure rests on the poster IMAGE, not page text;
  confirm the poster is still current on the Lenovo run.

## Verified facts for the seed (not hours)

- Kuhmo: 1.1 and 6.1 CLOSED (kuhmo.fi: "Juhlapyhinä halli on suljettu"),
  31.12 closes by 16:00 at the latest (no exact time — do not encode).
  Small pool +31 °C (kuhmo.fi wins over Suomi.fi +30 °C). 28–30.12 blocks
  still unpublished.
- Virkku temps: big pool +27 °C, wading/teaching/therapy/hot tub +32 °C,
  cold pool +5 °C; big pool 5×25 m. Christmas hours still unknown.
- Uusikaupunki temps: lane ~27 °C, diving ~27, teaching ~30, wading ~30,
  multi-purpose ~30, cold 4–8 °C. 6.1 still unknown.
- Rautalampi address: Koulutie 14 wins (catalogue, municipal tourism PDF,
  Matti Lohen koulu); the poster alone says Koulutie 16. Pool length still
  disputed: municipal page/poster 8 m vs LIPAS 16.6 m — seed decision, needs
  a phone call / on-site check.
- Katariina: demolition confirmed as planned (Sep 2027). 1.1/6.1 still
  unknown.
- Kunnonpaikka: public-holiday rule re-confirmed (Sunday hours). 31.12
  still unknown (not a public holiday; normal Thu implied, not stated).

## Still unknown (phone-call-only unless a page appears)

Temps: Konnevesi therapy pool (4 rounds, no official source anywhere),
Rautalampi pool temp, Sysmä pool temps (the linked "test report" is beach
water, not the pool). Christmas: Kitee 23.12/31.12/6.1, Piispala all dates,
Virkku all dates, Kuhmo 28–30.12, Kinnula 23/24/25/31.12 + 1.1/6.1,
Ikaalinen 23.12/31.12/1.1/6.1, Kunnonpaikka 31.12, Uusikaupunki 6.1,
Katariina 1.1/6.1, Karhula 6.1, Luumäki all dates. SaniFani demolition
status. Tiera Resort operator outcome (page still operating as Tiera
Resort, no news on the 1.12.2026 council decision).

## Run

```sh
npm install
npm test
```

10 tests, all passing locally 2026-12-08/09. `finnish-pool-hours-shared.mjs`
and `nordic-source-resilience.mjs` are verbatim copies of the round-3 files
so this directory is self-contained; do not merge two copies into scripts/.
