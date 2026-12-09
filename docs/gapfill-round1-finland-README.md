# Finland adapters — Voltura Swim

Strict, fail-closed per-operator adapters for Finnish municipal pool hours,
in the same pattern as the PR #3 adapter (`finnish-municipal-pool-hours.mjs`,
Lahti / Kuopio / Pori / Tampere / Jyväskylä).

**Status: DRAFT 2026-12-08/09. Research + code only. NOT wired into
`scripts/prepare-nordic-catalogue.mjs`, NOT merged, NOT pushed.** Selectors
come from rendered page text captured 2026-12-08 and still need Lenovo
raw-HTML validation before wiring.

## Contract (all adapters)

- Verified selectors only, from text actually captured — never invented.
- Exactly one timetable block, exact exit rule, exactly 7 weekdays.
- Dated exceptions only from an allow-list; a holiday with no dated record
  is published as `unconfirmed`, never guessed.
- **Throw on incomplete / contradictory / missing-day data** rather than
  publishing a guess. A changed page shape must break the refresh loudly.
- Edition window **2026-12-08 – 2027-01-31** (Ylivieska ends 2027-01-10,
  see below). After the window the parser throws instead of serving stale hours.
- Guards are **case-insensitive** (PR #3 CI lesson: `finnish-municipal-pool-hours.mjs:58`
  threw "Missing public swim exit rule" on lowercase "uintiaika…" vs capitalised
  "Uintiaika…", failing `npm test` on PR #3 — see the fix note in the parent PR).

## Files

| File | Contents |
| --- | --- |
| `scripts/finnish-pool-hours-shared.mjs` | Strict-parsing helpers: clock/interval parsing (`.`/`:` separators, –/—/−/- dashes), `mainLines`, `findTable`, `tableAfterHeading`, case-insensitive `requireText`, `parseDayGroup`, `checkWeekday`, `exceptionListForKind`, `applyOffset` |
| `scripts/finnish-pool-hours-st.mjs` | Tuusula, Salo, Siuntio, Suonenjoki, Sysmä, Tornio |
| `scripts/finnish-pool-hours-uw.mjs` | Vaasa, Ylivieska, Ylöjärvi, Valkeakoski, Kouvola (3 halls) + Valkeala rantasauna |
| `scripts/finnish-pool-hours-2.mjs` | Registry `finnishBatch2Pools` (13 venue ids), `refreshFinnishBatch2Pool` / `refreshFinnishBatch2` — the shape the wiring step calls |
| `scripts/nordic-source-resilience.mjs` | Shared resilience helpers (see below) |
| `tests/finnish-pool-hours-st.test.mjs` | 14 tests |
| `tests/finnish-pool-hours-uw.test.mjs` | 12 tests |
| `tests/nordic-source-resilience.test.mjs` | 9 tests |

## Adapters

### Tuusula — `fi-tuusulan-uimahalli`
- Source: https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-yhteystiedot-ja-aukioloajat/
- Week from the "maanantai kello 6.00−21.00" list; Christmas exceptions 23.12–6.1
  captured verbatim. Swim ends 20 min before close, ticket sales 1 h before.
  Holidays follow Sunday hours.

### Salo — `fi-salon-uimahalli`
- Source: https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/
- "Ma, ti, to ja pe 6.00-21.00; Ke 12.00-20.00; La ja su 11.00-18.00".
  Exceptions 18.12–6.1.2027. Swim −30 min, kassa −60 min.
- **Flag:** the city published a legionella notice for the shower water
  (2.12.2026, not in the 2026-12-08 crawl). The parser throws if "legionella"
  appears anywhere in the raw HTML (not just `<main>` — notices can sit in
  site-wide banners).

### Siuntio — `fi-siuntion-uimahalli`
- Source: https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli/
- Uniform "Ma–su 7.00–21.00"; exceptions as dated sub-headings
  (24.12 10–16, 25.12 8–20, 26.12 7–21, 31.12 7–21, 1.1 closed).
  The page repeats the service-hours block twice — both copies must agree.
  23.12 and 6.1 are NOT listed, so they are `unconfirmed`, not derived.
  Swim −30 min, kassa −60 min.

### Suonenjoki — `fi-suonenjoen-uimahalli`
- Source: https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/
- Week scan is anchored to the "Uimahalli avoinna" section (the
  "Liikuntakeskus avoinna" block has the same shape with different hours).
  Ma–pe 11–20, la–su 12–19, Tue/Thu morning swim 6–8. Wristband sales end
  19.15 weekdays / 18.15 weekends; pool −30 min.
- Christmas exceptions come from the "Ajankohtaista" news list, allow-listed:
  any new line throws (high-churn source — needs frequent re-review).
  Candlelight swim 22.12 11–23, free swim 23.12 12–19, closed 24–27.12,
  no morning swim 29.12 & 5.1, 31.12 6–16, 1.1 12–19, 6.1 12–19.
  Entry cutoff is NOT printed for exception days, so entry exceptions are
  `unconfirmed`, never derived.

### Sysmä — `fi-sysman-uimahalli`
- Source: https://sysma.fi/uimahalli/
- Morning/evening door-hours table. Tue 7–9 + 16–20, Wed 7–9 + 13–20,
  Thu 7–9 + 16–20, Fri 7–9 + 15–17 and 18.30–20 (diving hour 17–18.30 is
  under-15s only, NOT public swim), Sat 10–15, Mon/Sun closed.
  Swim −30 min; entry ends 60 min before close for evening sessions only
  (morning entry unpublished). Public holidays closed (25.12, 26.12, 1.1, 6.1);
  23.12, 24.12, 31.12 are `unconfirmed` — no Christmas list published.

### Tornio — `fi-tornion-uimahalli-kylpyla`
- Source: https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/
- Table: Mon 10–21, Tue–Fri 7–21, Sat–Sun 10–17. Kassa −60 min, pool −30 min.
- Rotating dated one-off lines above the table (4.12, 5.12, 6.12 pre-window;
  9.12 "Ke 9.12.klo 10-21" in-window). Any other in-window dated line throws —
  needs frequent re-review. No Christmas list, so holidays are `unconfirmed`.

### Vaasa — `fi-vaasan-uimahalli`
- Source: https://www.vaasa.fi/liikunta/uimahalli/aukioloajat-ja-yhteystiedot/
- Week list with explicit per-day kassa hours (Mon 6.30–19.45, Tue 8–19.45,
  Wed 6.30–19.45, Thu 8–18.45, Fri 8–18.45, Sat/Sun 10–16.45); swim −30 min.
  Season 1.9.2026–31.5.2027. 21 dated exception blocks to May 2027
  (16.12 early close 16, 17–20.12 closed SM-kisat, 23.12 close 18, 24–26.12
  closed, 31.12 close 18, 1.1 closed, 5.1 close 18, 6.1 closed, then 13–14.2,
  1.3–5.3 Wibit, 12.3/14.3 Folkhälsan reservations, 25.3, 26.3, 29.3, 24–25.4,
  30.4, 1.5, 5.5, 6.5, 23.5 "Toukokuun uinnit"). Out-of-window blocks are
  parsed but not applied. The bottom contact-card summary must agree with
  the week list.

### Ylivieska — `fi-ylivieskan-liikuntakeskuksen-uimahalli`
- Source: https://www.ylivieska.fi/vapaa-ajan-palvelut/liikuntapalvelut/uimahalli/
- Regular week table valid "viikolle 51 saakka" (through 20.12.2026):
  Mon/Tue/Thu 14–21, Wed 6:30–8:30 + 14–21, Fri 6:30–8:30 + 14–20,
  Sat 12–18, Sun 12–16. Dated week tables for weeks 52/53/1
  (21.12.2026–10.1.2027) with exact dates; morning swim paused weeks 52–1.
  Pool −30 min; no kassa rule printed, so swim only.
  **Edition window ends 2027-01-10, not 2027-01-31** — the parser throws after
  that date until the next edition is captured. School-holiday table
  (weeks 10 & 43) is allow-listed, not applied.

### Ylöjärvi — `fi-ylojarven-urheilutalon-uimahalli`
- Source: https://www.ylojarvi.fi/urheilutalo-uimahalli/
- Week: Ma 14–21, Ti 8–21, Ke/To 6–21, Pe 6–20, La/Su 10–17.
  Entry ends 1 h 15 min before close, pools −30 min; ticket sales open
  Mon 14, other weekdays 8, weekends 10. Exceptions list with a "2027:"
  year switch, 16 lines total (9.10 pre-window, 6.–7.12 closed pre-window,
  23.12 6–16, 24.–26.12 closed, 31.12 6–16, 1.1 closed, 5.1 8–21,
  6.1 10–17, then 25.3–6.5 out-of-window).

### Valkeakoski — `fi-valkeakosken-uimahalli`
- Source: https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/
- Week of public sessions ("Yleisövuoro"): Mon/Wed/Fri 8–20.30,
  Tue/Thu 6–20.30, Sat 12–17, Sun 9–17. Kassa −60 min, pool exit **−15 min**
  (not 30). Holidays are a NAMED rule, not a dated list: closed on the named
  holidays; eves (Vappuaatto, jouluaatonaatto, uudenvuodenaatto) close 18.00
  on weekdays; 5.1 Epiphany eve is NOT in the eve list, so it is normal.
  In-window: closed 24/25/26.12, 1.1, 6.1; eve-18: 23.12, 31.12;
  first-Monday maintenance 4.1.2027 closed 8–12 (open from 12.00).
  Season 2nd Mon Aug – 15.6, June weekends closed.

### Kouvola — `fi-inkeroisten-uimahalli`, `fi-kuusankosken-uimahalli`, `fi-valkealatalon-uimahalli`
- Hall pages (week hours) + shared exceptions page, like the Bergen/Stavanger
  two-input pattern:
  - https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/inkeroisten-uimahalli/
  - https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/kuusankosken-uimahalli/
  - https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/valkealatalon-uimahalli/
  - Shared exceptions: https://www.kouvola.fi/liikuntatilojen-kayttoaikarajoitukset/
- Hall weeks: Inkeroinen ma 13–21, ti–to 6–21, pe 13–21, la/su 10–17;
  Kuusankoski ma 6–21, ti 13–21, ke/to 6–21, pe 14–21, la 10–18, su 11–18;
  Valkeala ma 6–21, ti 13–21, ke 6–21, to 13–21, pe 6–21, la 10–18, su 11–18.
  Kassa −60 min, swim −30 min. Dated per-hall tables (8 rows each):
  23.12 6–16, 24–25.12 closed, 26.12 10–17 (Inkeroinen) / 11–18 (others),
  31.12 6–16 (Valkeala 8–16), 1.1 closed, 6.1 10–17 / 11–18.
  The recurring rules on the shared page are cross-checked against the tables
  (Epiphany = Sunday hours; New Year eve closes by 16) — a mismatch throws.
- Kouvola's 4th hall `fi-urheilupuiston-uimahalli` is **CLOSED** for new-hall
  construction — no adapter.

### Valkeala rantasauna — no catalogue id
- Parser `parseValkealaRantasauna` (in `finnish-pool-hours-uw.mjs`), kind
  `"sauna"`, NOT in the registry: the rantasauna has no separate catalogue
  venue (it is part of the Valkealatalo facility). The wiring step must decide
  how to publish it — do NOT merge it into the pool section.
- Season 10.10.2026–30.4.2027: ma/ke/pe 13–20.30, ti/to 15–20.30,
  la/su 13–17.30 + 18–20.30 winter-swimmers session (public, non-members €6).
  Exceptions from the Rantasauna column of the shared Kouvola table.

## Resilience (verified against Sweden, main 41bc0b69)

Full detail: `../resilience-sweden-verified.md`. Applied in
`scripts/nordic-source-resilience.mjs`, used by `scripts/finnish-pool-hours-2.mjs`.

- **Freshness is 3 h** (`src/availability.ts:6`, `staleMs = 3*60*60*1000`).
  `isFreshNordicHours` trusts a source while age is >= −5 min (clock skew)
  and <= 3 h. Last-good hours stay in the catalogue but stop counting as
  fresh after 3 h. Consequence: **`checkedAt` is stamped on success only,
  never on failure.**
- **Per-venue isolation** (`tryNordicSource`, Sweden `trySource`): a venue's
  fetch+parse failure logs `Source refresh: <venue> · <url> · <error> · <ISO time>`,
  is recorded in `nordicSourceFailures`, returns undefined, and the batch
  continues. The caller keeps the prior section **verbatim, with its old
  `checkedAt`** — a failed fetch never wipes last-good hours to unknown.
  Only a venue with no prior section gets nothing (no empty section invented).
- **Fetch with Sweden's timeout/retry rules** (`fetchNordicSource`): 16 s per
  attempt, up to 3 attempts; retry on HTTP 408/429/500/502/503/504 honouring
  `Retry-After`, backoff `(500 or 2_000) * (attempt+1)` capped at 15_000 ms;
  transient network errors (EAI_AGAIN, ECONNRESET, ECONNREFUSED, ETIMEDOUT,
  UND_ERR_CONNECT_TIMEOUT, UND_ERR_SOCKET, TimeoutError) retried the same way.
  Default timeout is Sweden's 16_000 ms (prepare-nordic uses 15_000 ms for
  its single attempt — the difference is documented, not silently harmonised).
- **75% coverage guard** (Nordic version removed 2026-12-09; Sweden's
  `assertOpeningHoursCoverage` is untouched): if ANY source failed and
  freshly-checked venues were < 75% of the previous best baseline, the
  run threw and the new snapshot was NOT written — the last deployed
  catalogue stayed live. That rule no longer applies to Nordic data:
  no percentage threshold may block publication.
- **Gaps in `scripts/prepare-nordic-catalogue.mjs` (NOT edited here):**
  it already has per-venue try/catch + last-good retention, but NO retries
  (single attempt, 15 s timeout), NO coverage guard, NO failure count/summary.
  Proposed patch for the wiring step: call `fetchNordicSource` instead of its
  single-attempt download, publish whatever refreshed (no coverage check —
  the guard was removed 2026-12-09), and log the
  failure summary. The shared-page single point of failure also stands:
  a shared page (e.g. Kouvola's exceptions page, Reykjavík's shared page)
  failing takes out every venue that depends on it — the wiring step should
  fetch it once and reuse the result, not re-fetch per venue.

## Deliberately NO parser

These sources were checked and do NOT get a parser in this round — the
format cannot be parsed strictly from what was captured, or the hours
were not in the captured page at all. Needs Lenovo Playwright / raw-HTML
capture first, or a second research pass:

- **Kotka** — per-hall pages show a dated group/reservation timetable
  7.9.–11.12.2026, no public-swim week hours in the crawl.
- **Savonlinna** — batch URL failed to resolve.
- **Seinäjoki** — batch URL 404.
- **Somero** — fetched page had staff contacts only, no hours in the crawl.
- **Savitaipale** — exceptions list only, no regular week hours in the crawl.
- **Uusikaupunki** — pools exist but no hours in the crawl; hours live on a
  week-based calendar page.
- **Äänekoski** — landing page has no hours; per-hall VesiVelho/Suolahti
  pages were not fetched (URLs not shown in the crawl).
- **Not fetched, still candidates:** Alajärvi, Alavus, Eura, Askola, Heinola,
  Hyvinkää, Hämeenlinna, Iisalmi, Ilmajoki, Imatra, Janakkala, Joensuu, Jämsä,
  Helsinki (liikunta.hel.fi, likely JS-rendered), Lappeenranta, Mikkeli,
  Riihimäki, Kurikka (dated xlsx — weak), Kempele Zimmari, and other
  S–T / U–Ö candidates. Salo Kuusjoen sauna and Helsinki Sotainvalidien sauna
  have no online source found. Luumäki allasosasto has no catalogue id —
  do not invent one.

## Tests

Fixtures reproduce ONLY the lines captured from the live pages 2026-12-08.
Run locally (Node v24.22.1, cheerio needed for the parsers — see below):

```
node --check scripts/*.mjs tests/*.mjs
node --test tests/finnish-pool-hours-st.test.mjs tests/finnish-pool-hours-uw.test.mjs tests/nordic-source-resilience.test.mjs
```

Result 2026-12-08: **35/35 pass** (14 S–T, 12 U–Ö/Kouvola, 9 resilience).
Local logic only — full lint and the repo's `npm test` still need Lenovo,
and the PR #3 CI failure (case-sensitivity bug in the existing Finnish
adapter) is being fixed separately; these tests do not cover it.

Note: the parsers import `cheerio`. For a local run, link a cheerio install
into this directory as a temporary `node_modules` symlink and remove it
afterwards — it is a test aid, not part of the deliverable.
