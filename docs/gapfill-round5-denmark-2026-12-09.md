# Denmark — Voltura Swim gap-fill research, ROUND 5

**Checked: 2026-12-09. Repo: `voltura/voltura-swim`. NO GitHub writes, no PR changes.**
**Method:** round 4 (`../round4/denmark.md`) read first; this file covers ONLY
what round 4 left open as web-resolvable, plus confirmation that the
date/phone-gated items are still unpublished. Official sources only as fact;
aggregators only as leads. Cross-checked where possible; conflicts and stale
pages flagged. Unknown stays unknown, never guessed.

**Round-5 headline: ONE resolution — Lyngby now has an operator-published
expected reopening date (1 Sep 2027).** Everything else targeted in round 5
is unchanged from round 4.

---

## 1. Lyngby Svømmehal — RESOLVED (operator-published): reopening expected 1 Sep 2027

**NEW IN ROUND 5: the operator's own hours page now states the reopening
date. Round 4 reported "No '1. september 2027' appears anywhere in the
fetched page text" — that is no longer true.**

- Operator hours page
  https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal
  (raw HTML fetched via curl 2026-12-09), section "Lukkedage 2026/2027":
  **"svømmehallen lukker den 14. december 2026 grundet tagrenovering.
  Svømmehallen forventes at åbne 1. september 2027."**
  The closure sentence in the page body is unchanged ("Lyngby Svømmehal
  lukker den 14. december 2026 pga. tagrenovering", roof 50+ years old,
  work planned to begin Dec 2026). Extended hours 1–13 Dec 2026 unchanged
  (Mon/Wed/Fri 06:30–12:00; Tue/Thu 15:00–20:00; Sat/Sun 10:00–14:00).
- Caveat on the round-4 reading: the date sits in a "Lukkedage 2026/2027"
  accordion ("Åbn alle") on the page. It is possible round 4's rendered-text
  fetcher never expanded that section, so the date may have been on the page
  earlier than round 5. Either way it is now verified from the operator's
  own raw HTML, 2026-12-09, and is the first operator-published reopening
  date for this closure. The operator news page still says only "cirka
  9 måneder" / "i løbet af 2027" — the hours page is now the more precise
  source, and the two are consistent (≈9 months from 14 Dec 2026 is
  mid-Sep 2027; 1 Sep is the operator's stated expectation).
- **The +2.5 m DKK council decision is STILL NOT FOUND.** Searched again
  (ltk.dk, sagsvagt.dk, Dagblad, "2,5 mio"/"tillægsbevilling"/"42 millioner"):
  no decision document, no follow-up article, no Kommunalbestyrelsen minute
  on the extra 2.5 m DKK. What WAS found, and it predates the 5 Dec article:
  Kultur- og Fritidsudvalget, 5 Nov 2026, punkt 8 ("Genhusning af
  tennisklubberne", sagsvagt.dk mirror of the municipal minutes):
  "Der er givet en *anlægsbevilling* til at renovere tagene på Lyngby
  Svømmehal og Hal 3 i Lyngby Idrætsby. Renoveringen af taget på Lyngby
  Svømmehal forventes påbegyndt i december 2026, mens tagrenoveringen af
  Hal 3 forventes gennemført fra september 2027 til januar 2028."
  That is the ORIGINAL construction grant, already given before 5 Nov —
  it does NOT prove the extra 2.5 m DKK was granted. The 5 Dec Dagblad
  article said the contract cannot be signed without the council decision
  on the extra money. **Do not infer the funding is resolved from the
  reopening date alone** — the operator publishing an expected date is
  consistent with funding being resolved, but it is not a decision
  document. The decision remains unconfirmed; keep watching.
- **Adapter built in round 5:** a closure+reopening-date assertion on the
  operator hours page (requires the closure sentence AND "forventes at
  åbne 1. september 2027"; throws if either changes — a slip, an earlier
  opening, or a withdrawn date all surface as re-review). It SUPERSEDES
  the round-3 Lyngby closure adapter when wiring: the round-3 parser
  asserted the closure with no reopening date, and its "pga.
  tagrenovering" sentence still appears on the page, so it still passes —
  but the two must not both be wired as separate Lyngby entries. See
  `../../adapters-2026-12-09/round5/denmark/`.
- Catalogue id `dk-lyngby-svoemmehal` confirmed.
- Sources: https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal
  (raw HTML, curl 2026-12-09) ;
  https://sagsvagt.dk/sag/lyngby-taarbaek-2026-11-05-kultur-og-fritidsudvalget-8.html
  (Kultur- og Fritidsudvalget 5 Nov 2026, punkt 8 — original anlægsbevilling) ;
  https://www.lyngbyidraetsby.ltk.dk/nyheder/renovering-af-tag-i-lyngby-svoemmehal-2026-2027
  (still "cirka 9 måneder", no date). Checked 2026-12-09.

## 2. Erritsø Idrætscenter — NO CHANGE, no operator clarification

**Temp conflict unchanged: main page still 27.5 °C, "Generelt" page still
26.5 °C. No third operator source, no clarification found.**

- Live pages re-checked via search index 2026-12-09: `eic.dk/svoemmehal-2/`
  still "Vandtemperatur 27,5C. Lufttemperatur 29,5C."; `eic.dk/svoemmehal-generelt/`
  still "Vandtemperatur 26,5 C. Lufttemperatur 29C." Both pages otherwise
  identical to round 4 (25 m × 10 m, 5 lanes, depth 0.9–3.9 m, saunas,
  150 people). No new operator page, Facebook post or municipal page
  states a temp. places2swim still shows the stale 28 °C (reviewed
  29 Jun 2020 — the old "Generelt" value, per round 4).
- **Recommendation unchanged:** do NOT publish a single temp; publish the
  flagged conflict or leave temp null. Needs operator clarification
  (mail@eic.dk, tel. 24 96 55 89 / 75 94 22 20).
- Round-3 monitor stands (requires 27.5 on the main page AND 26.5 on the
  "Generelt" page, throws on change). No new adapter in round 5.
- Sources: https://eic.dk/svoemmehal-2/ ; https://eic.dk/svoemmehal-generelt/ .
  Checked 2026-12-09.

## 3. Helsingør Svømmearena — NO CHANGE, still closed, no reopening date

**Still closed, no reopening date. Operator booking site re-verified
verbatim. New press (4 Dec) confirms the closure and that ventilation
tests pass — but gives no date.**

- Operator site https://helsingor.halbooking.dk/newlook/default.asp?pid=02
  (fetched 2026-12-09, "DRIFTSINFORMATION"): unchanged — "Svømmearenaen
  har desværre lukket på grund af udfordringer med ventilationen. Vi melder
  ud, når der er klarhed om dato for genåbning." Period cards extended
  automatically by the number of closed days, at reopening.
- New in round 5: Helsingør Avis, 4 Dec 2026 ("Helsingør Svømmehal til
  198 millioner kr er lukket – uklart hvornår den åbner"): closed since
  the beginning of October due to poor indoor climate, "uklart, hvornår
  den kan åbne igen". Tests during the closure show the ventilation
  systems meet the tender requirements and the indoor-climate guidance
  for swimming halls; since 2 Oct the municipality's property staff and
  operating personnel have continuously adjusted the systems; the water
  treatment system has also been tested; the cold-water tub has had
  trouble getting cold enough. **No reopening date in the article.**
  (The earlier TV 2 Kosmopol hope of "end of week 46" is now stale —
  week 46 has passed and the arena is still closed.)
- Municipality page remains STALE (says the arena opened spring 2026, no
  closure mention) — do not cite as open. DM Kortbane move to Gladsaxe
  stands from round 4.
- Round-3 closure adapter re-verified (same sentences, same page,
  2026-12-09). No new adapter in round 5.
- Sources: https://helsingor.halbooking.dk/newlook/default.asp?pid=02 ;
  https://helsingoravis.dk/article/helsingor-svommehal-til-198-millioner-kr-er-lukket---uklart-hvornaar-den-aabner-69396
  (4 Dec 2026) ;
  https://www.helsingor.dk/borger/idraets-og-foreningsliv/helsingoer-svoemmearena
  (stale — do not cite as open). Checked 2026-12-09.

## 4. Sjørring Svømmehal — NO CHANGE, Thursday time still unknown (web sources only)

**Hours page unchanged; the 22 Oct 2026 notice still has no day/time
anywhere on the web. Round-4 watch stands.**

- Hours page https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal
  (search-index text, 2026-12-09) is UNCHANGED: only Mon 17:00–17:45
  public swim (20 kr), Tue 11:00–12:00 senior swimming (SGF), Sun
  10:00–12:00 football members / 12:00–14:00 handball members. Pool facts
  unchanged: "8x20 m. bassin med 28,5 grader varmt vand", sauna,
  handicap lift. No "Torsdag:" line anywhere.
- The globgov.com mirror still shows only the 22 Oct 2026 notice text
  ("Fri svømning starter igen torsdag i uge 43") with no time. No new
  centre Facebook/notice-board item surfaced in search. The
  sportogfitness.dk "Bemanding i uge 43" Thu 16:00–18:00 is STAFFING,
  not pool hours — do not use it as hours.
- Still needs a Facebook/notice-board check or a phone call
  (+45 97 97 12 17, sjoerring-hallen@mail.dk). No catalogue id.
- Round-4 Thursday-watch adapter re-verified (same Monday line, same
  page). No new adapter in round 5.
- Sources: https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal ;
  https://www.globgov.com/DK/Thisted/592344447290924/Sj%C3%B8rring-Idr%C3%A6ts--%26-Kulturcenter
  (mirror of the 22 Oct 2026 notice). Checked 2026-12-09.

## 5. Aarhus Svømmestadion — NO CHANGE, no next edition; window still ends 16 Jan 2027

**Operator page unchanged; the "Ændringer" list still ends 16 Jan 2027.
The window after 16 Jan is unpublished. Re-check after 16 Jan 2027.**

- Source: https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider
  (Aarhus Kommune, fetched 2026-12-09, crawled 2026-12-08 22:55 UTC).
  "Ændringer" list byte-identical to round 4: 7 Dec short course; 16, 17,
  18 and 21 Dec open from 15:00 only; 10 Jan closed (Midt Øst Cup);
  15–16 Jan short course (AGF club championships). Normal hours unchanged
  (Mon–Fri 07:00–14:00 + 15:00–21:00; Sat 08:00–17:00; Sun 09:00–17:00),
  Christmas hours unchanged, lane split unchanged.
- No new adapter — the "Ændringer" list sheds past dates, so a status
  assertion on it would throw spuriously (round-4 reasoning stands).
  Catalogue id `dk-aarhus-svoemmestadion` confirmed.
- Sources: https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider .
  Checked 2026-12-09.

## 6. Date/phone-gated items — confirmed still unpublished, not chased

*(Per task: confirm only, list as gated. No new research attempted.)*

- **Hvide Sande "Haw på land"** — opening still planned **27 Dec 2026**
  (date-gated). Project page https://hvidesandehallen.dk/haw-paa-land/
  re-fetched 2026-12-09: timeline unchanged ("27. december 2026 —
  Forventet åbning", build "maj–december 2026", first sod May 2026).
  No opening report, no slip, no outdoor hours published. Round-4
  pre-opening status adapter stands. **Re-check after 27 Dec 2026.**
- **Slagelse Svømmehal** — 25 m pool reopening **4 Jan 2027**
  (date-gated). Live day-by-day hours page still HTTP **403** (curl,
  browser UA, 2026-12-09). No new renovation notice found in round 5;
  no Christmas hours published. **Re-check after 4 Jan 2027** on Lenovo
  with a fresh capture, then build the parser from THAT capture.
  Catalogue id `dk-slagelse-svoemmehal` confirmed.
- **Skansen, Aalborg** — 50 m pool temp still unknown (phone-gated).
  Only the operator can answer it (info@oplevskansen.dk). Not re-searched
  in round 5 beyond the task scope; round-4 finding stands (four rounds,
  no source anywhere states the temp). Catalogue id
  `dk-skansen-svoemmehal` (50 m / 8 lanes).

## 7. Venues that remain truly unknown after round 5

*(venue, what was tried in round 5, what is still missing)*

- **Erritsø Idrætscenter** — temp conflict re-verified live, unchanged
  (27.5 vs 26.5 °C). No third operator source, no clarification. Needs
  operator clarification (mail@eic.dk). Round-3 monitor remains the live
  guard. Hours re-verified in round 3 — round-1 adapter timetable matches
  both live pages.
- **Slagelse Svømmehal** — live page still 403 (curl, 2026-12-09).
  Wayback Jan 2026 snapshot is a pre-August baseline; no parser.
  25 m pool closed until week 1 2027. Re-check after 4 Jan 2027.
- **Skansen, Aalborg** — 50 m pool water temp still unknown after FIVE
  rounds. Only the operator can answer (info@oplevskansen.dk).
- **Hvide Sande "Haw på land"** — opening still planned 27 Dec 2026;
  not yet open. No public hours for the new outdoor area published yet.
  Round-4 pre-opening status adapter watches the project page. Verify
  after 27 Dec.
- **Sjørring Svømmehal** — Thursday free-swim day/time still unknown;
  hours page unchanged since 22 Oct 2026 (re-verified 2026-12-09).
  Round-4 Thursday-watch adapter stands. Still needs Facebook/
  notice-board check or a phone call. No catalogue id.
- **Helsingør Svømmearena** — still closed, no reopening date (operator's
  own booking site re-verified verbatim 2026-12-09). NEW: 4 Dec 2026
  Helsingør Avis confirms closure, ventilation tests pass requirements —
  still no date. Municipality page is STALE — do not cite as open.
- **Lyngby Svømmehal** — **RESOLVED in round 5 (operator-published):**
  closure 14 Dec 2026, reopening expected **1 Sep 2027** (operator hours
  page, "Lukkedage 2026/2027", raw HTML 2026-12-09). NEW round-5
  adapter asserts the date. **NOT resolved: the +2.5 m DKK council
  decision** — no decision document found anywhere; the 5 Nov 2026
  committee case proves only the ORIGINAL anlægsbevilling, not the extra
  money. Do not infer funding is resolved from the reopening date.
- **Aarhus Svømmestadion** — next edition resolved through 16 Jan 2027
  (round 2); the window after 16 Jan is unpublished — re-check after
  16 Jan 2027.

### Carry-forward (unchanged from rounds 1–4 — not attempted in round 5)

- Lane/temp unknowns: Korsør, Vig, Nykøbing Sj, Sakskøbing, Stevnsbadet, Haslev,
  Faxe, Nordfalster, Gudhjem (temp tourism-only), Slangerup, Hillerød warm-water
  pool, Engholm 6-vs-5 lanes, Hvidovre Friluftsbad lanes, Brande hours/prices,
  Vildbjerg timetable, Egtved hours (Facebook), Solbjerg/Tilst/Spektrum Odder
  schedule conflicts, Lübker spa hours, Snejbjerg Christmas dates, Durup
  length/lanes/temp, KCS 50 m lanes/temp (directory-only), Fredericia depth
  conflicts + main-pool temp, Herlufmagle lanes/temp, Kurbad Limfjorden pool sizes.
- Løgstør Svømmehal — verify closure/replacement by Svømmecenter Vesthimmerland.
- Absence confirmations still open: Skælskør, Høng, Espergærde, Hornbæk,
  Gilleleje/Græsted, Nexø, Aakirkeby, Svaneke, Stubbekøbing, Marielyst, Dianalund,
  Fanø hotel/campsite pools.
- Nibe public hours (Facebook only), Østervrå, Hadsund sauna detail, Sæby slide
  length (50 m vs 60 m), DGI Aabybro temp (25.8 °C official vs ~27 °C tourism),
  Skagen prices (~2018), Jetsmark price differences, Terndrup warm-pool
  renovation, Vadum sauna (operator-adjacent sources only), Landal Rønbjerg
  hours (app-only), Børkop future (1977 hall, renovation vs new build).
- Klemensker Svømmebad (Bornholm), Rødby municipal pool / Holeby — still unknown.

---

## Notes on this file

- All facts checked 2026-12-09. "Checked" dates are per-section.
- Round-5 resolutions:
  - **Lyngby reopening date RESOLVED (operator-published)** — hours page
    "Lukkedage 2026/2027": "svømmehallen lukker den 14. december 2026
    grundet tagrenovering. Svømmehallen forventes at åbne 1. september
    2027." (raw HTML, curl 2026-12-09). Caveat: the date sits in an
    accordion the round-4 fetcher may never have expanded, so it may have
    been on the page earlier than round 5 — it is verified now, not
    necessarily new on the page.
  - **Lyngby +2.5 m DKK decision STILL NOT FOUND** — the 5 Nov 2026
    committee case proves only the original anlægsbevilling. Do not infer
    funding resolved from the reopening date.
  - **Helsingør 4 Dec press** — closure confirmed, ventilation tests pass
    requirements, cold-water tub trouble getting cold enough; still no
    reopening date. Earlier "end of week 46" hope is now stale.
  - **Erritsø / Sjørring / Aarhus unchanged** — re-verified live, no new
    facts. **Hvide Sande / Slagelse / Skansen confirmed gated** —
    still unpublished, not chased.
- Round-5 truth-checking catches (do not paper over these):
  - **Lyngby funding ≠ reopening date** — an operator-published expected
    date is not a council decision document. The 5 Dec article said the
    contract cannot be signed without the decision; no decision has been
    found. Keep the two facts separate.
  - **Helsingør "end of week 46" is dead** — week 46 has passed, arena
    still closed; do not cite the old TV 2 Kosmopol expectation as live.
  - **Lyngby round-4 "no date on the page" may have been a fetcher
    artefact** — the date lives in a collapsed accordion; round 4's
    rendered-text fetch may simply not have expanded it.
- Round-5 adapters built (see `../../adapters-2026-12-09/round5/denmark/`):
  Lyngby closure+reopening-date assertion (operator hours page; requires
  the closure sentence AND "forventes at åbne 1. september 2027"; throws
  on change). It SUPERSEDES the round-3 Lyngby closure adapter when
  wiring — do not wire both as separate Lyngby entries. Erritsø: no new
  adapter (round-3 monitor stands); Helsingør: round-3 adapter
  re-verified; Sjørring/Hvide Sande: round-4 adapters stand; Aarhus:
  deliberately NOT built (changes list sheds dates); Slagelse: deliberately
  NOT built (403 + stale snapshot + renovation closure); Skansen: NOT
  built (centre hours ≠ pool hours).
- No GitHub writes were made. No branches, pushes, PRs or catalogue edits.
