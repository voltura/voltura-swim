# Finland — gap-fill round 3 adapters (2026-12-08/09)

DRAFT. Not wired into `scripts/prepare-nordic-catalogue.mjs`, not verified
against live raw HTML on the Lenovo publisher. Research:
`../../gapfill-2026-12-09/round3/finland.md`.

- `scripts/finnish-pool-hours-r3.mjs` — 10 parsers, strict fail-closed
  (exact exit rule, exactly 7 weekdays, dated exceptions only from an
  allow-list, dated edition window). Shared helpers live in the same
  directory: `finnish-pool-hours-shared.mjs` and
  `nordic-source-resilience.mjs` are verbatim copies of the round-2 files
  (same content, 2026-12-08) so this directory is self-contained; on merge,
  copy only the r3 files into `scripts/` and do not merge two copies of the
  shared modules.
- `scripts/finnish-pool-hours-r3-registry.mjs` — `finnishRound3Pools`
  (10 ids) + refresh entry points, same shape as the round-2 registry.
- `tests/finnish-pool-hours-r3.test.mjs` — fixtures reproduce ONLY lines
  captured from the live pages 2026-12-08, or, where a parser comment says
  so, the 2026-12-08 research notes.
- `tests/fixtures/teuva-christmas-2026.txt` — transcription of the Teuva
  Christmas image (copied from round 2; the round-3 Teuva parser's dated
  records are verified against it).

Run: `npm install && npm test` (cheerio).

## Edition window

2026-12-08 → 2027-01-31, except Kuhmo (entry valid 2026-12-21 → 2026-12-27
only). Re-review before the window ends.

## Per-venue status

- **Rauma** (`fi-rauman-uimahalli`): week + 23.12/24–26.12/31.12/1.1/6.1/8.1.
  Week/exception wordings reproduce the 2026-12-08 research notes, not
  byte-exact page text — Lenovo must confirm the raw HTML.
- **Kuhmo** (`fi-kuhmon-uimahalli`): dated-only entry, valid 21–27.12.2026.
  The page publishes week-by-week blocks; the 28.12–6.1 blocks were not
  published as of 2026-12-08. Lenovo must re-check the page for later blocks.
- **Virkku** (`fi-virkistysuimala-virkku`): week + 17–18.12 closure
  (water-pipe renovation). Week/exception wordings reproduce the research
  notes — Lenovo must confirm the raw HTML and the exact hours-page URL
  (the site also serves http://www.virkku.fi/). No Christmas hours published.
- **Kinnula** (`fi-uimahalli-heikinhalli`): week + dated 21/22/26/28/29/30.12.
  Saturday is open on EVEN weeks only — a 7-day week cannot represent that,
  so Saturday is forced closed in the week and only the dated 26.12 record
  re-opens it. Even Saturdays 12.12, 9.1 and 23.1 are wrongly closed in this
  edition. No pool-early-close rule was found on the page; printed hours are
  encoded as-is. 31.12/1.1/6.1 are not on the Christmas list as crawled and
  are unconfirmed.
- **Teuva** (`fi-teuvan-uimahalli`): public swim week Tue–Fri 15–20
  (the 13–15 session is seniors/adults/contract only), Sat 11–17, Mon/Sun
  closed; closure 21.12–4.1, Tue 5.1 closes 18:00, Wed 6.1 closed. Dated
  records come from the Christmas image transcription. The Wednesday
  conflict is resolved: the 13–17:30 table is the gym table.
- **Raahe** (`fi-kuntokeidas-vesipekka`): week + dated exceptions; 5.1 uses
  the venue page's 7:45–16:00 (the central page says 7:45–18:00 — venue wins).
  Round 2 recorded the venue URL as the `liikkuvaraahe.jict.fi` mirror;
  Lenovo must confirm which host serves the live page.
- **Rautalampi** (`fi-rautalammin-uimahalli`): public sessions only — Tue
  17:30–19:30 fitness swim (the 16–17:30 pensioners session is not encoded),
  Thu closed (citizens' college water gym only); Christmas break
  23.12.2026–3.1.2027 closed. **6.1 is unconfirmed**: the break-ends-3.1
  reading (normal Tuesday) conflicts with the hall's "public holidays
  closed" rule. Pool-length conflict (municipal page 8 m vs LIPAS 16.6 m)
  is unsettled — seed decision, not hours.
- **Kunnonpaikka** (`fi-kylpylahotelli-kunnonpaikka`): spa week + 23–26.12;
  **1.1 and 6.1 are a derivation** from the stated rule "On public holidays,
  the spa follows Sunday opening hours" (Sunday hours 8–19:30), not dated
  listings. 31.12 is unconfirmed. No pool-early-close rule was found; spa
  hours encoded as printed.
- **VesiVelho** (`fi-aanekosken-uimahalli-vesivelho`): SUPERSEDES the round-2
  entry — venue-page week + the 2.12.2026 news page's dated 23.12–6.1
  schedule. Entry (kassa) hours for the special days were not published, so
  open special days are "unconfirmed" for entry. On merge, replace the
  round-2 VesiVelho entry.
- **Suolahti** (`fi-suolahden-uimahalli`): SUPERSEDES the round-2 entry —
  same news-page schedule. Note the 30.12 evening slot ends 21:00, one hour
  later than Suolahti's normal Wednesday 14–20. On merge, replace the
  round-2 Suolahti entry.

## Not in this round

Kitee / Piispala / Luumäki / Ikaalinen (nothing new to encode), Katariina /
Karhula (1.1/6.1 still unknown; round 2 stands), Sysmä / Konnevesi (temps
unknown), SaniFani (no change), Haikko (no catalogue id), Tiera (watch
only). Savonlinna: round-2 parser confirmed against the live page, no change.
