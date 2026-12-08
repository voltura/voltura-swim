# Denmark — Voltura Swim gap-fill research, ROUND 4

**Checked: 2026-12-08/09. Repo: `voltura/voltura-swim`. NO GitHub writes, no PR changes.**
**Method:** widened web search per facility beyond the catalogue source URL — parent pages,
operator/municipality leisure pages, booking/timetable pages, PDFs, images/posters, Facebook
(via mirrors), price lists, **and the Wayback Machine (web.archive.org) via curl, which
works from this machine where the browser fetcher was blocked in round 3**.
Official sources only as fact; aggregators only as leads. Cross-checked where possible;
conflicts and stale pages flagged. Unknown stays unknown, never guessed. Round 3
(`../round3/denmark.md`) and rounds 1–2 read first; this file covers ONLY what round 3
left open, plus re-verification of the round-1/2/3 adapters it touches.

**New method note (round 4):** `curl` to `web.archive.org/cdx/search/cdx` and to
`https://web.archive.org/web/<timestamp>id_/<url>` returns 200 from this machine.
Round 3's "Wayback 403" was a fetcher limitation, not an archive limitation.
Snapshots used below are cited with timestamp + the page's own `dateModified`
from its JSON-LD, so an edit date and a capture date are never conflated.

---

## 1. Erritsø Idrætscenter — temp conflict DATED via Wayback (was: 27.5 vs 26.5 °C)

**STILL UNRESOLVED as a value — but the conflict is now fully dated, and a third
historical value surfaced. The "one page is just older" theory is dead.**

- Wayback snapshots fetched via curl 2026-12-09 (raw HTML saved as evidence in
  `erritsoe-wayback-temps.txt` in this directory):
  - **Main page `eic.dk/svoemmehal-2/` — 27.5 °C in every snapshot:** Sep 2020,
    Jan 2023, Oct 2025, Jul 2026. Its `dateModified` was already 2020-06-29 in
    the Sep 2020 snapshot, so 27.5 °C predates Sep 2020.
  - **"Generelt" page `eic.dk/svoemmehal-generelt/` — 28 °C, then 26.5 °C:**
    Sep 2020, Mar 2021 and Jan 2022 snapshots all say **28 °C**; May 2023,
    Apr 2024, Jan 2025 and Jun 2026 snapshots all say **26.5 °C**. The change
    happened in an edit dated **2023-01-19T10:51:47** (the page's own
    `dateModified` in the May 2023 snapshot).
  - **Both pages were edited on the same day, minutes apart:** the main page's
    `dateModified` in the Jan 2023 snapshot is **2023-01-19T10:46:20**, the
    "Generelt" page's is 2023-01-19T10:51:47. The operator touched both pages
    in one session and left the main page at 27.5 °C while changing the
    "Generelt" page 28 → 26.5 °C. Neither page is "the stale one" — the
    conflict was created (or at least preserved) deliberately, or at least
    knowingly, on 19 Jan 2023. Both pages were edited again in Aug 2025
    (main `dateModified` 2025-08-05, Generelt 2025-08-29) and kept their
    respective temps.
- So the operator's site has stated **three** water temps over time: 28 °C
  (Generelt, ≤2021–2022), 26.5 °C (Generelt, since Jan 2023), 27.5 °C (main
  page, since at least Jun 2020). The live conflict (27.5 vs 26.5) has
  coexisted since **19 Jan 2023** — it is not a recent typo and neither
  value can be called "the new one".
- No third operator source found in round 4 either (Fredericia Kommune pages,
  EIC Facebook, directories — nothing states a temp; places2swim still 28 °C,
  reviewed 29 Jun 2020, stale — that 28 matches the OLD Generelt value, which
  at least explains where it came from).
- **Recommendation for seed (unchanged):** do NOT publish a single temp.
  Publish the flagged conflict or leave temp null. Needs operator
  clarification (mail@eic.dk, tel. 24 96 55 89 / 75 94 22 20).
- **Round-3 monitor stands:** it requires 27.5 °C on the main page AND
  26.5 °C on the "Generelt" page and throws if either changes. No new
  Erritsø adapter in round 4 — the Wayback timeline is research, not a
  live-fetchable check, and the monitor already guards the live values.
- Sources: https://eic.dk/svoemmehal-2/ ; https://eic.dk/svoemmehal-generelt/ ;
  Wayback snapshots 20200918140455 / 20230131204409 / 20251016101300 /
  20260720131937 (main) and 20200918132130 / 20210302194328 / 20220128190718 /
  20230528155843 / 20240415120323 / 20250119124954 / 20260606012546 (Generelt).
  Checked 2026-12-09.

## 2. Slagelse Svømmehal — Wayback snapshot of the 403'd hours page (was: 403, Tuesday conflict)

**BLOCKED live, but a dated operator source now exists. The Tuesday conflict is
narrowed: the places listing's 07:30 matches NO operator source; the Jan 2026
operator page says 07:40. Still no parser — the snapshot predates the August
2026 hours change, and the live page still 403s.**

- Live page still HTTP 403: curl 2026-12-09 (root and hours page, with a
  browser user-agent). No change.
- **Wayback has exactly ONE snapshot of the live day-by-day hours page:
  20 Jan 2026** (`20260120111245`, fetched via curl 2026-12-09; extracted
  plain text saved as `slagelse-wayback-20260120-hours.txt` in this
  directory). Its full public-swim timetable:
  - Mon 05:30–09:45 + 14:00–17:30; **Tue 05:30–07:40 + 14:00–17:30**;
    Wed 05:30–09:45 + 14:00–17:30; Thu 05:30–07:40 + 13:30–17:30;
    Fri 05:30–07:40 (hall closes for the rest of the day);
    Sat–Sun 07:00–15:30.
  - Basin-level detail in the snapshot: lane closures per basin, Friday
    morning saunagus 06:40/07:20 in the ladies' sauna, Sunday HOT'N COLD
    saunagus 18:00–20:00 on selected Sundays (outside opening hours).
  - Dated notices inside the snapshot: 19 Jan 2026 closed 05:30–14:00
    (emergency technical maintenance); diving pool + boards closed
    16 Feb–1 Mar 2026; 23 Apr 2026 pensioner-swim change (Skole OL).
- **What this settles:** round 2's search-index text (Tue 05:30–**07:40** +
  14:00–17:30) matches the operator's own day-by-day page. The places
  listing's Tue 05:30–**07:30** matches neither the Jan 2026 operator page
  nor the August 2026 summary (08:00) — it is most likely a stale/mistyped
  directory value. Do NOT publish 07:30.
- **What it does NOT settle:** the August 2026 operator summary
  ("ændringer i åbningstider fra august 2026") says Mon/Wed 05:30–08:00 +
  13:30–17:30, Tue 05:30–08:00 + 13:30–17:30, Thu 05:30–08:00 +
  09:30–17:30, Fri 05:30–14:00 — i.e. the summary changed the mornings
  (09:45 → 08:00, 07:40 → 08:00) and Friday (closes 07:40 → open to
  14:00) relative to the Jan 2026 page. The August summary page has NO
  Wayback snapshots at all (CDX empty). So the Jan 2026 snapshot is a
  pre-change baseline, not the current timetable, and the current
  day-by-day page is still unreadable (403). **No parser can be built
  from a stale snapshot.**
- Renovation dates stand from round 2 (operator Facebook, 27 Sep 2026):
  diving pool closed weeks 45–48, reopened week 49; **25 m pool closed
  weeks 48–53, reopens week 1 (4 Jan 2027)**; practice pool closed weeks
  1–4, reopens week 5. No newer renovation notice found in round 4; no
  Christmas hours published anywhere found.
- **Re-check after 4 Jan 2027** (25 m reopening) on Lenovo: fresh capture
  of the day-by-day hours page, then build the parser from THAT capture.
  Catalogue id `dk-slagelse-svoemmehal` confirmed.
- Sources: https://svoemmehal.slagelse.dk/breaking/abningstider/slagelse-svoemmehal-aabningstider/
  (403 live; Wayback snapshot 20260120111245 used instead) ;
  https://svoemmehal.slagelse.dk/breaking/abningstider/aendringer-i-aabningstider-fra-august-2026-slagelse-svoemmehal/
  (August summary — no Wayback snapshots) ;
  https://saunologist.com/establishments/slagelse-svommehal/ (prices, Nov 2026).
  Checked 2026-12-09.

## 3. Hvide Sande "Haw på land" — opening still 27 Dec 2026; pre-opening watch built

**NO CHANGE — still planned 27 Dec 2026; no hours for the new outdoor area published.**
- Operator project page (hvidesandehallen.dk/haw-paa-land/, fetched 2026-12-09)
  still lists the timeline unchanged: first sod May 2026, build May–Dec 2026,
  "**27. december 2026 — Forventet åbning**". "Med første spadestik i maj 2026
  forventer vi at kunne fylde de nye bassiner op ved nytårstid i slutningen af
  året." No slip, no new date, no opening report yet (it is 8 Dec — opening is
  still 19 days out). Facilities as rounds 1–3: outdoor warm-water pool
  (50 m²), cold-water "årstidernes bassin", gus-sauna 35–40 people (district
  heating + electric ovens, ~25,000 kWh/year saved). Contact for the project:
  chairman Jens Ole Engberg Pedersen, tel. 23 29 95 55.
- Swim hall closure for the works (16 Nov–26 Dec 2026) and New Year swim
  31 Dec + 1 Jan 11:00–14:00 stand from round 1 (German hours page).
  Catalogue id `dk-hvide-sande-svoemmehal` (25 m / 6 lanes in catalogue).
- **Adapter built in round 4:** a pre-opening status assertion on the project
  page (requires the "27. december 2026 — Forventet åbning" timeline entry;
  throws if it changes — an opening, a slip, or published outdoor hours all
  surface as re-review, never as silently published hours). See
  `../../adapters-2026-12-09/round4/denmark/`.
- **Re-check after 27 Dec 2026** whether the outdoor area actually opened on
  schedule and what its public hours are.
- Sources: https://hvidesandehallen.dk/haw-paa-land/ . Checked 2026-12-09.

## 4. Sjørring Svømmehal — Thursday free swim still unknown; page re-verified, watch built

**NO CHANGE on the Thursday question — still no day/time anywhere. Hours page
re-fetched 2026-12-09, byte-identical in content to round 3.**
- Hours page https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal (fetched
  2026-12-09) is UNCHANGED: only Mon 17:00–17:45 public swim (20 kr). The
  22 Oct 2026 notice ("Fri svømning starter igen torsdag i uge 43") still has no
  day/time anywhere found — not on the centre's front page, not in search.
  (curl to the operator site returns near-empty HTML — the site is
  JS-rendered; the rendered-text fetch is the source.) The sportogfitness.dk
  "Bemanding i uge 43" Thu 16:00–18:00 is STAFFING, not pool hours — do not
  use it as hours.
- Pool facts stand from round 3 (operator page): pool **8×20 m, 28.5 °C**;
  sauna by the changing rooms; handicap lift in pool hall + changing rooms;
  contact tel. +45 97 97 12 17, sjoerring-hallen@mail.dk. No catalogue id
  (not in catalog.v1.json).
- **Adapter built in round 4:** a Thursday-watch on the hours page (requires
  the exact Monday public-swim line "Mandag: Off. svømning 17:00- 17:45 pris
  20 kr. pr. gang." and requires NO "Torsdag:" hours line; throws if either
  changes — i.e. the Thursday hours finally appearing surfaces as re-review
  instead of the page silently staying "Mon only"). It is a WATCH, not an
  hours parser: it publishes no hours. See
  `../../adapters-2026-12-09/round4/denmark/`.
- Still needs a fresh check of the centre's Facebook/notice board, or a phone
  call, for the Thursday time.
- Sources: https://www.xn--sjrringcenter-cnb.dk/faciliteter/svoemmehal .
  Checked 2026-12-09.

## 5. Skansen, Aalborg — 50 m pool temp still unknown after FOUR rounds

**STILL UNKNOWN — no source anywhere states it. New in round 4: the venue's
history is confirmed, which explains a red herring, but adds no temp.**
- Wikipedia (Nørresundby Idrætscenter): built as the open-air Skansebadet
  (1968), glasshouse + heated pools + slide added 1993 and renamed
  **Svømmeland**, renovated 2022 and renamed **Skansen**. That means
  VisitAalborg's "Svømmeland — Swimming Centre" page (found in round 3) is
  the SAME venue under its old name — and it too states no temp (50 m pool,
  Aqua-relax hot-water pool, Aqua-fun, 46 m slide, no temperatures).
- Searched again in round 4: "Skansen" + vandtemperatur/grader, Trustpilot
  reviews, danskesvommehaller.dk, svømmetider.dk, VisitAalborg — nothing
  states a 50 m temp. (Trustpilot: adult entry 93 kr is a user review, not
  an official price; do not seed it.)
- Standing facts (rounds 2–3): baby swimming in a 34 °C warm-water pool
  (operator); Bad & Wellness centre hours Mon 06:00–21:00, Tue–Thu
  06:00–22:00, Fri 06:00–18:00, Sat–Sun 09:00–16:00 — CENTRE hours, not
  50 m pool hours. New sauna (fire-rebuild, DKK 2.5 m) in use by 8 Oct 2026;
  exact August opening day unpublished. Catalogue id
  `dk-skansen-svoemmehal` (50 m / 8 lanes in catalogue).
- **50 m temp stays unknown.** Only the operator can answer it
  (info@oplevskansen.dk). No hours adapter built: centre hours ≠ pool hours.
- Sources: https://oplevskansen.dk/ ; https://da.wikipedia.org/wiki/N%C3%B8rresundby_Idr%C3%A6tscenter ;
  https://aalborg-tourist.dk/ln-int/gdk/596103 (Svømmeland = same venue, old name).
  Checked 2026-12-09.

## 6. Helsingør Svømmearena — still closed, no reopening date; DM move corroborates

**STILL CLOSED, no reopening date. Round-3 operator source re-verified verbatim.**
- Arena's own site https://helsingor.halbooking.dk/newlook/default.asp?pid=02
  (fetched 2026-12-09, "DRIFTSINFORMATION"): "Kære gæster — Svømmearenaen har
  desværre lukket på grund af udfordringer med ventilationen. Vi melder ud, når
  der er klarhed om dato for genåbning." Period cards extended automatically
  by the number of closed days, at reopening. **No reopening date.**
- **New in round 4:** DM Kortbane 17–20 Dec is officially moved — Dansk
  Svømmeunion announced 6 Dec 2026 ("Gladsaxe til undsætning — DM Kortbane
  reddet"): Gladsaxe Kommune opened Gladsaxe Svømmehal at very short notice
  after SvømDanmark announced on Thursday that the championships could not be
  held in Helsingør Svømmearena. This corroborates the closure but gives no
  reopening date. No reopening news found on sn.dk / Helsingør Avis / the
  municipality in round 4.
- Municipality page remains STALE (says the arena opened spring 2026, no
  closure mention) — do not cite as open. Catalogue id
  `dk-helsingoer-svoemmearena` confirmed.
- **Round-3 closure adapter re-verified** (same sentences, same page, 2026-12-09).
  No new adapter in round 4.
- Sources: https://helsingor.halbooking.dk/newlook/default.asp?pid=02 ;
  https://www.svoem.org/Aktuelt/Nyheder/Nyhed/?id=8217 (SvømDanmark, 6 Dec 2026) ;
  https://www.swimmersdaily.com/2026/12/danish-short-course-championships-in-jeopardy-just-two-weeks-before-event/ ;
  https://www.helsingor.dk/borger/idraets-og-foreningsliv/helsingoer-svoemmearena
  (stale — do not cite as open). Checked 2026-12-09.

## 7. Lyngby Svømmehal — closure re-verified; council decision NOT found; 1 Sep 2027 still unconfirmed

**Closure confirmed, unchanged. NEW IN ROUND 4: no council decision on the
+2.5 m DKK could be found anywhere — it is still pending or unpublished as of
8 Dec 2026. The "1 September 2027" reopening date is still NOT confirmed by
any operator page.**
- Operator hours page https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal
  (fetched 2026-12-09): extended hours **1–13 Dec 2026** unchanged
  (Mon/Wed/Fri 06:30–12:00; Tue/Thu 15:00–20:00; Sat/Sun 10:00–14:00);
  "Lyngby Svømmehal lukker den 14. december 2026 pga. tagrenovering";
  roof over 50 years old; work planned to begin Dec 2026. The per-basin
  tables further down the SAME page are still the OLD normal hours (page
  "Published: 2024-09-25") — **stale, do not use as current hours**.
  No "1. september 2027" appears anywhere in the fetched page text.
- Operator news page (…/nyheder/renovering-af-tag-i-lyngby-svoemmehal-2026-2027,
  published 2025-12-09) still says "cirka 9 måneder" (≈ mid-Sep 2027) and
  "i løbet af 2027". No date.
- Council decision: the 5 Dec 2026 Lyngby-Taarbæk Dagblad article said the
  extra 2.5 m DKK (total 42 m) needed a council decision and without it the
  contract cannot be signed. Round-4 searches (ltk.dk, sagsvagt.dk,
  Dagblad, "Lyngby Idrætsby" + tage/beslutning/42 millioner) found NO
  decision, no follow-up article, no meeting minute. Either the decision
  has not happened yet (only 3 days since the article) or it is unpublished.
  **Do not assume the money was granted or the work started on schedule.**
  Catalogue id `dk-lyngby-svoemmehal` confirmed.
- **Round-3 closure adapter re-verified** (same sentence, same page,
  2026-12-09). It deliberately asserts NO reopening date. No new adapter
  in round 4.
- Sources: https://lyngbyidraetsby.ltk.dk/svoemmehal/aabningstider-i-lyngby-svoemmehal ;
  https://www.lyngbyidraetsby.ltk.dk/nyheder/renovering-af-tag-i-lyngby-svoemmehal-2026-2027 ;
  https://lyngby-taarbaekdagblad.dk/article/svommehal-og-hal-3-i-lyngby-idraetsby-kan-faa-25-millioner-kr-ekstra-til-tage-70543
  (5 Dec 2026). Checked 2026-12-09.

## 8. Aarhus Svømmestadion — no next edition published yet; window still ends 16 Jan 2027

**NO CHANGE — the operator page still lists changes only through 16 Jan 2027.
The window after 16 Jan is unpublished. Re-check after 16 Jan 2027.**
- Source: https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider
  (Aarhus Kommune, fetched 2026-12-09). "Ændringer" list unchanged from round 2:
  7 Dec short course; 16, 17, 18 and 21 Dec open from 15:00 only; **10 Jan
  closed (Midt Øst Cup); 15–16 Jan short course (AGF club championships)**.
  Normal hours UNCHANGED: Mon–Fri 07:00–14:00 + 15:00–21:00; Sat 08:00–17:00;
  Sun 09:00–17:00. Christmas hours unchanged: 23 Dec 09–17; 24–26 Dec closed;
  27–30 Dec 09–17; 31 Dec + 1 Jan closed. Lane split unchanged (50 m Mon +
  Thu–Sun, 25 m Tue–Wed; 5 long / 10 short lanes 07–18, 3/6 at 18–20,
  2/4 at 20:00–20:40). Ticket office closes 45 min before closing.
- The round-2 Aarhus adapter (PR #8) already covers this edition through
  16 Jan 2027. **No new adapter in round 4** — there is nothing new to assert,
  and the page's "Ændringer" list will naturally shed past dates, so a
  status assertion on it would throw spuriously.
- Catalogue id `dk-aarhus-svoemmestadion` confirmed.
- Sources: https://vigirbyenpuls.dk/svoemmehaller/aarhus-svoemmestadion/aabningstider .
  Checked 2026-12-09.

## 9. Venues that remain truly unknown after round 4

*(venue, what was tried in round 4, what is still missing)*

- **Erritsø Idrætscenter** — temp conflict now DATED via Wayback: main page
  27.5 °C since at least Jun 2020; Generelt page 28 °C (≤2021–2022) → 26.5 °C
  (edit 19 Jan 2023, same day both pages were edited minutes apart). Three
  values over time; the live 27.5 vs 26.5 conflict has coexisted since
  19 Jan 2023. No third operator source exists. Needs operator clarification
  (mail@eic.dk). Hours re-verified in round 3 — round-1 adapter timetable
  matches both live pages. Round-3 monitor remains the live guard.
- **Slagelse Svømmehal** — live page still 403 (curl, browser UA, 2026-12-09).
  NEW: Wayback snapshot 20 Jan 2026 of the operator's own day-by-day page
  gives the full pre-August timetable (Tue 05:30–07:40 + 14:00–17:30) and
  refutes the places listing's 07:30. BUT the August 2026 summary changed
  the hours (mornings 08:00, Fri to 14:00) and has no Wayback snapshots, so
  the Jan snapshot is stale and no parser can be built. 25 m pool closed
  until week 1 2027. Re-check after 4 Jan 2027 on Lenovo with a fresh capture.
- **Skansen, Aalborg** — 50 m pool water temp still unknown after FOUR rounds.
  New: venue history confirmed (Skansebadet 1968 → Svømmeland 1993 →
  renovated 2022 → Skansen); VisitAalborg's "Svømmeland" page is the same
  venue under its old name and also states no temp. New sauna opening day in
  Aug 2026 unpublished. Only the operator can answer (info@oplevskansen.dk).
- **Hvide Sande "Haw på land"** — opening still planned 27 Dec 2026; not yet
  open. No public hours for the new outdoor area published yet. NEW: round-4
  pre-opening status adapter watches the project page. Verify after 27 Dec.
- **Sjørring Svømmehal** — Thursday free-swim day/time still unknown; hours
  page unchanged since 22 Oct 2026 (re-verified 2026-12-09). NEW: round-4
  Thursday-watch adapter. Still needs Facebook/notice-board check or a phone
  call. No catalogue id.
- **Helsingør Svømmearena** — still closed, no reopening date (operator's own
  booking site re-verified). NEW: DM Kortbane officially moved to Gladsaxe
  (SvømDanmark, 6 Dec 2026) — corroborates the closure, gives no date.
  Municipality page is STALE — do not cite as open.
- **Lyngby Svømmehal** — closure 14 Dec 2026 re-verified. Reopening date
  still contested: 1 Sep 2027 NOT confirmed on any operator page; operator
  says "cirka 9 måneder" (≈ mid-Sep 2027), "i løbet af 2027". NEW: council
  decision on the +2.5 m DKK (total 42 m) NOT found anywhere as of 8 Dec —
  still pending or unpublished; do not assume funding granted or work
  started on schedule.
- **Aarhus Svømmestadion** — next edition resolved through 16 Jan 2027
  (round 2); the window after 16 Jan is unpublished — re-check after
  16 Jan 2027.

### Carry-forward (unchanged from rounds 1–3 — not attempted in round 4)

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

- All facts checked 2026-12-08/09. "Checked" dates are per-section.
- Round-4 resolutions:
  - **Erritsø temp conflict dated via Wayback** — main page 27.5 °C since at
    least Jun 2020; Generelt page 28 °C → 26.5 °C in an edit dated 19 Jan 2023,
    the same day both pages were edited minutes apart. Three values over time;
    the conflict is not a recent typo and neither value is "the new one".
  - **Slagelse Wayback snapshot found** — one snapshot (20 Jan 2026) of the
    403'd day-by-day hours page; corroborates Tue 07:40, refutes the places
    listing's 07:30, but predates the August 2026 hours change so no parser.
  - **Skansen history confirmed** — Svømmeland page is the same venue under
    its old name; still no 50 m temp anywhere.
  - **Helsingør DM move confirmed** — DM Kortbane 17–20 Dec moved to Gladsaxe
    (SvømDanmark 6 Dec 2026).
  - **Lyngby council decision not found** — +2.5 m DKK decision still pending
    or unpublished as of 8 Dec; do not assume funding granted.
- Round-4 truth-checking catches (do not paper over these):
  - **Erritsø "one page is older" theory is dead** — both pages were edited
    19 Jan 2023 minutes apart and again in Aug 2025, keeping different temps.
  - **Slagelse places listing's Tue 07:30 matches no operator source** — the
    operator's own page (Jan 2026) says 07:40, the August summary says 08:00.
  - **Lyngby funding is NOT confirmed** — no council decision found; the
    5 Dec article said the contract cannot be signed without it.
  - **Aarhus "Ændringer" list sheds past dates** — do not build a status
    assertion on it; it would throw spuriously after each listed date passes.
- Round-4 adapters built (see `../../adapters-2026-12-09/round4/denmark/`):
  Hvide Sande pre-opening status assertion (project page, "27. december 2026 —
  Forventet åbning"); Sjørring Thursday-watch (requires the exact Monday
  public-swim line, requires NO "Torsdag:" hours line). Both are watches, not
  hours parsers — they publish no hours and throw on change as a re-review
  signal. Erritsø: no new adapter (round-3 monitor remains the live guard);
  Slagelse: deliberately NOT built (403 + stale snapshot + renovation closure);
  Skansen: NOT built (centre hours ≠ pool hours); Helsingør/Lyngby: round-3
  adapters re-verified unchanged; Aarhus: NOT built (no new edition, and the
  changes list would throw spuriously).
- Evidence files in this directory: `erritsoe-wayback-temps.txt` (temp values
  + dateModified per Wayback snapshot, 11 snapshots) and
  `slagelse-wayback-20260120-hours.txt` (extracted plain text of the 20 Jan 2026
  snapshot of the 403'd hours page).
- No GitHub writes were made. No branches, pushes, PRs or catalogue edits.
