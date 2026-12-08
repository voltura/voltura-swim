# Iceland — synthesis (all 149 venues, checked 2026-12-08)
**Research only. No GitHub writes made. No branch, push, or PR exists for Iceland.**

## Baseline (recomputed from public/pilots/is/catalog.v1.json, generated 2026-12-08)
- 149 venues, 57 municipalities; 32 municipalities complete / 25 in review.
- **47 venues have current swim hours** (`kind:"swim"`, valid window covering 2026-12-08, non-empty weekday slot). Docs say 33 (priority table) and 25 (field-audit table) — those use narrower, undocumented definitions; 47 is the snapshot count by the stated definition. 102 venues have no current swim hours.
- 65 venues have any hours; 53 have any current hours kind; 125 sections have a contact; 115 pools total; photos 146/149.
- Live adapters: 13 venues (Reykjavík 8, Kópavogur 2, Hafnarfjörður 3), all expire 2027-01-06.
- Sources: official municipal/operator pages only; aggregators (laug.is, sundlaugar.is, Visit sites) only as leads, flagged AGG where used. Unknown = unknown/null, never guessed.

## Coverage — 149/149, four batches
1. **Capital & Southwest (39)** — [iceland-capital-southwest-research.md](sandbox://workspace/voltura-swim-work/iceland/iceland-capital-southwest-research.md)
2. **West / Westfjords / Northwest (48)** — [iceland-west-research.md](sandbox://workspace/voltura-swim-work/iceland/iceland-west-research.md)
3. **North & East (36 + Forest Lagoon)** — [iceland-north-east-research.md](sandbox://workspace/voltura-swim-work/iceland/iceland-north-east-research.md)
4. **South / Highlands / spas (26)** — [iceland-south-research.md](sandbox://workspace/voltura-swim-work/iceland/iceland-south-research.md)

## Headlines
- **Existing 13 adapters verified, format unchanged** (Reykjavík 8 pools one page, Kópavogur 2, Hafnarfjörður 3). **Sundhöll Reykjavíkur returned to regular hours** — women's changing room reopened 13 Nov 2026, guest cap lifted; Aug 2026 split-hours notice superseded, no adapter change needed.
- **Kópavogur Christmas tables differ per pool** — Kópavogslaug omits 25 Dec entirely, closes 26 Dec, open 1 Jan 10–18; Salalaug closes 25 Dec, open 26 Dec 08–18, closes 1 Jan. Parser must stay per-pool; a missing holiday row is unknown, not closed/open.
- **6 Jan 2027 is unpublished everywhere checked** (all 149 venues). Reykjavík holiday table is titled 2026 but contains 1 Jan 2027 and no 6 Jan row.
- **Bjórböðin — critical conflict:** operator site shows hours; Visit Akureyri 2026 PDF says closed through 2026 into 2027 for renovations. Phone operator (414 2828) before any entry.
- **Reykholtslaug pool + gym CLOSED for renovation** (sports hall open, reopening date unknown; still closed Dec 2026 despite "~1 year from 11 Sep 2025" estimate). **Highland Baths closed to the public in winter** (season ended 31 Oct; season-window conflict 1 Jun–31 Oct vs 15 Jun–30 Sep).
- **Vík hours UNCONFIRMED** — official pool page lists no hours, linked opening-times page is 404, secondary sources conflict. Do not publish any hours for Vík.
- **Hvolsvöllur official site blocked** by browser policy — hours are secondary consensus only; phone conflicts (488 4297 vs 488 4295). Needs live-browser check on Lenovo.
- **Fjallabyggð (Ólafsfjörður, Siglufjörður) hours exist only as images/PDF** — needs a visual read; do not substitute sundlaugar.is text.
- **Forest Lagoon = Skógarböðin** confirmed in catalogue as `is-skogarbod`, not a missing venue. **Earth Lagoon** = former Mývatn Nature Baths, reopened summer 2026 after rebuild (date conflicts 9 vs 27 Jul). **Reykjaböð** (opened 5 Sep 2026) and **Laugarás Lagoon** (opened 2025) are two distinct spas. **Húsafell Canyon Baths is a real missing venue, distinct from Lindin** (guided-only, 1h45, from 10,900 ISK, 2 pools 30–41 °C).
- **Laugum length correction:** catalogue 12 m is the width; pool is 25 m.
- **Hrunalaug is NOT timed booking** (correcting the brief): first-come first-served, 90-min limit, ~25–30 spots; explicitly NOT wheelchair-accessible. **Seljavallalaug** is free, unstaffed, open access, 25 m, built 1923, protected structure, no facilities.
- **Christmas hours published on the operator page for only a minority of venues** — e.g. 9 of 26 in the South batch. Ísafjörður Christmas 2026 not yet published (latest notice 19 Dec 2025); Glerárlaug Christmas 2026 unpublished (2025 pattern only). Do not carry 2025 holiday dates forward as 2026 fact anywhere.
- **"Sauna" vs steam bath:** catalogue marks sauna=true (laug.is) for many venues where official pages list only steam (gufubað) or nothing — Dalslaug, Ásgarðslaug, Salalaug, Seltjarnarnes, Þorlákshöfn, Borg, Laugaskarði, Hvolsvöllur, Skeiðalaug. Do not conflate steam with dry sauna.
- **Accessibility detail is published almost nowhere** — strong only at Reykjavík (city-wide page), Ásvallalaug (Poolpod lift — best in the country), Akureyri main pool, Glerárlaug, Grenivík, Grímsey (explicitly no dedicated facilities), Vök (free assistant admission), Borgarnes, Ísafjörður (no private changing rooms). Schema needs a free-text accessibility detail field, not just a boolean.
- **Lanes and per-pool water temps are unpublished for nearly all municipal pools.** Classes/baby swim confirmed only at a handful (Ásvallalaug, Suðurbæjarlaug, Akureyri, Ólafsvík, Stykkishólmur, Borgarnes). No diving tower found except Sundhöll Reykjavíkur (diving tower, winter hours published).

## New adapter candidates (consolidated, strongest first)
- **Ísafjarðarbær** (4 pools, one shared page) — strongest in West. Holiday hours come as a dated December news post; missing current-year post = `unconfirmed`, never reuse last year's.
- **Skagafjörður** (4 pools, one hours page). Watch Hofsós winter start (28 Sep vs 21 Sep).
- **Borgarbyggð** (3 pools, one page). Varmaland "til júní 2027" needs a date-assert; exact reopening day unknown.
- **Vesturbyggð** (4 per-pool pages). Bylta has no lap pool — model as hot-tub-only or exclude (decision needed).
- **akureyri.is** (4 pools, one URL pattern). Glerárlaug winter split (outdoor-only 16:00–18:00) needs section-level hours.
- **fjardabyggd.is** (5 pools on ONE page). Watch Breiðdalur 1–15 Sep overlap (winter row says closed, summer row says open).
- **mulathing.is** (3 pools, one page). Separate gym hours at Egilsstaðir.
- **Árborg** (Selfoss + Stokkseyri, strongest in South). Shared template, "Frídagar 2026" holiday block, 15-min entry cutoff. Fail closed when the year rolls.
- **Rangárþing ytra** (Hellu + Laugalandi). No exit/entry rule published — strict contract's exit-rule requirement cannot be met; document the deviation or don't wire.
- **Garðabær** (Ásgarð + Álftanes). Stale Sunday 22:00 in embedded tables vs 18:00 summary; Álftanes holiday table truncated in crawl.
- **Seltjarnarnes** (1 pool, cleanest candidate), **Reykjanesbær** (3 pools, regular hours only — needs a "no holiday data" state), **Mosfellsbær** (2 pools, one page, regular only), **Suðurnesjabær / ig.is** (2 pools incl. dated Christmas 2026 table — verify ig.is is the official sports-centre domain), **Vogar** (1 pool, regular only), **Ylströnd** (extend Reykjavík adapter).
- **Bláskógabyggð** (medium — Laugarvatn hours in a PDF, Reykholt must be a closure), **Skeiða- og Gnúpverjahreppur** (medium), **Ölfus** (single-pool), **vopnafjardarhreppur.is** (Selárlaug + sports hall, per-facility /opnunartimar + /verdskra), **nordurthing.is** (Húsavík + Raufarhöfn; 19:00/19:30 conflict), **thingeyjarsveit.is / storutjarnaskoli.is** (Laugum + Stórutjörnum), small-municipalities group (esveit, horgarsveit/jonasarlaug, grenivik, langanesbyggd, Snæfellsbær, Hvalfjarðarsveit, Strandabyggð, Húnabyggð, Húnaþing vestra, Skagaströnd, Bolungarvík, Stykkishólmur, Grundarfjörður — single-pool pages each).
- **Not adapter-able:** all spas/lagoons with booking engines (Vök, GeoSea, Forest Lagoon, Earth Lagoon, Secret Lagoon, Fontana, Laugarás, Reykjaböð, Highland Baths, Hrunalaug, Sky Lagoon, Blue Lagoon, Hvammsvík, KEF SPA) — manual/seasonal-window seed entries, not scrapers; Krauma (spa hours page, not a swim timetable); Fjallabyggð (images/PDF); Vík (no hours), Hvolsvöllur (unverified), Seljavallalaug (no operator/hours), and the unstaffed natural pools (Pollurinn, Reykjafjarðarlaug, Pottarnir, Krossneslaug — trivially encodable as static, not scraped).

## Draft adapter notes (for wiring, to be verified against scripts/finnish-icelandic-pool-hours.mjs on the Lenovo)
- Follow the existing strict pattern: cheerio load, whitespace-normalised strict `interval()`, `regularHours(label, kind, week[7], validFrom, validTo, source)`, `dateIn(source, tz)` edition-window guard, per-site URL function + `parse*Pool(html, source, id)`, holiday exceptions as `{from, to, kind:"swim", intervals}` or `{…, unconfirmed:true}`; throw on any unexpected label/layout/weekday rather than guessing.
- Add a `splitIntervals()` helper for `og`-joined ranges (`7-8 og 16-21`, `07:00 - 13:00 og 17:00 - 20:00`); `Lokað` → `[]`.
- Proposed edition window for new adapters: **2026-12-08 → 2027-01-31**, timezone `Atlantic/Reykjavik`. Re-review before 2027-01-31. Existing adapters expire 2027-01-06.
- Section-level hours needed where sites split them: Glerárlaug winter outdoor-only vs pool; Raufarhöfn key-card gym vs public swim; Egilsstaðir pool vs Héraðsþrek gym; Þórshöfn pool vs gym; Vopnafjörður sports hall vs sauna sessions (separately priced).
- Seasonal-closure kinds needed: `summer-only` (Svalbarðsströnd, Illugastaðir, Stöðvarfjörður, Breiðdalur, Heiðarbær, Laugarfell), `winter-only` (Fáskrúðsfjörður), `closed-window` (Stórutjörnum 17 Jul–14 Aug; Laugum cleaning week 1–6 Sep 2026), `private-rental-only` (Laugarfell Oct–May).
- Price/dynamic-pricing: GeoSea, Earth Lagoon, Vök, Forest Lagoon use dynamic/tiered pricing — store `priceFrom` + booking URL, never a single fixed price; Bjórböðin prices are per private tub session, not admission.
- Name handling: Earth Lagoon `formerNames: ["Mývatn Nature Baths", "Jarðböðin við Mývatn"]`; Forest Lagoon `icelandicName: "Skógarböðin"`; Þelamörk `alsoKnownAs: "Jónasarlaug"`; Laugum length 12 m → 25 m.
- Árborg `Opið til HH:MM` holiday lines (open-to time, no start) cannot be converted to an interval without assuming the regular start — record as unconfirmed exception, or carry the regular start only when the holiday line is on the same page as the regular table; decide at wiring time, do not guess.
- **Do not wire any new adapter until selectors are verified against live HTML on the Lenovo publisher** (rendered-text-derived selectors are placeholders). Laugarvatn's winter hours are in a PDF, not HTML — an HTML adapter cannot parse it.

## Catalogue corrections to apply at PR time
- Klébergslaug phone **411 5660** (not 411 7174); Salalaug phone **441 8600** (not 441 8500); Stapalaug phone **420 1651** (not 421 6700).
- Álftaneslaug email `thorkell@thorkell.lv` is bogus — remove. Kópavogslaug manager email `jakob@kopavogur.is` is AGG-only.
- Dalslaug / Ásgarðslaug / Salalaug / Seltjarnarnes "sauna: true" is AGG-only (official pages list steam only). Same for Þorlákshöfn, Borg, Laugaskarði, Hvolsvöllur, Skeiðalaug.
- Varmárlaug length and Klébergslaug pool length are officially unpublished. Parliament Spa "indoor pool" is Hilton-listing-only, not on the operator page.
- Laugum length 12 m → 25 m (12 m is width). Stórutjörnum lanes=5 confirmed.
- Húsafell Canyon Baths is a missing venue (distinct from Lindin) — needs a new catalogue entry, West batch.
- Blönduós phone conflict (455-4780 imb.is vs 452 4178 hunabyggd.is); Bolungarvík weekday close 21:00 (official) vs 22:00 (westfjords.is); Krauma hours 12–20 (krauma.is) vs 11–21 (west.is).

## Open questions / unconfirmed items (consolidated)
1. Bjórböðin open or closed through 2026 into 2027? Phone 414 2828.
2. Vök Baths Christmas hours: operator 11:00–15:00 / 1 Jan 16:00–22:00 vs sundlaugar.is 10:00–16:00; verify in booking engine.
3. GeoSea: current winter hours + "closed 12–16th" notice (month cut off); price 7,490 vs 6,490 kr adult.
4. Earth Lagoon: reopening 9 vs 27 Jul 2026; "from" price 7,400 vs 7,900 kr; temp 36–40 °C secondary-only.
5. Forest Lagoon: opening 09:00 vs 10:00; pool sizes/temps conflict homepage vs FAQ; children's last-entry/after-20:00 rules conflict; email unverified.
6. Fjallabyggð: visual read of images/PDF needed; Tue/Thu extended hours (20:00/20:30) vs 19:45 close conflict.
7. Christmas 2026 unpublished for most small pools (incl. Glerárlaug, Húsavík, Raufarhöfn, all Fjarðabyggð + Múlaþing pools, Dalvík, Grenivík, Þórshöfn, Selárlaug, Hornafjörður, Vík, Kirkjubæjarklaustur, Hvolsvöllur, Laugalandi, Flúðir, Laugaskarði, Borg, Neslaug, Skeiðalaug, Laugarvatn, Riverside Spa, Hraunborgir). Ísafjörður Christmas not yet published (expected ~19 Dec). Ísafjörður Friday extension from January not found on any official page.
8. 25/26 Dec + 1 Jan where operators list only 24/31 Dec exceptions (Secret Lagoon, Fontana, Reykjaböð, Hrunalaug "all other days"): open normal hours on Christmas Day? Verify before publishing.
9. Kópavogslaug 25 Dec row missing — closed is likely but not stated; needs operator confirmation.
10. Hrísey Christmas 27–29 Dec conflict between two sources; Raufarhöfn winter close 19:00 vs 19:30; Stórutjörnum Monday 18:30–19:30 vs 20:30; Laugum summer end 18 vs 31 Aug; Þelamörk wading temp 35–37 vs 37–39 °C; Laugaskarði opening 06:30 vs 06:45; Hellu winter date-range 25 Aug–25 May vs 17 Aug–22 May.
11. Varmaland exact reopening June 2027 (only "til júní 2027"); three conflicting summer-hour variants.
12. Sælingsdalslaug hours conflict + no official page; Hreppslaug no official page; Heiðarborg hot tub status after May 2026 works; Reykjafjarðarlaug no official page/contact; Pollurinn temps/accessibility secondary-only; Guðlaug hours unpublished.
13. Bylta modelling decision: sports centre with hot tub/steam, no lap pool — `swim`, hot-tub-only, or excluded?
14. Hjalteyri hot tub: no official hours/price/contact — confirm with Strýtan / Hörgársveit, or keep null.
15. Laugarfell: "closed through 31 May 2027" not found verbatim; day-visitor prices secondary-only; email unverified.
16. Dalvík steam bath closed for repairs since 19 Jan 2026 (new sauna opened 21 Oct 2026); Grímsey open status winter 2026/27 unconfirmed after 2025 maintenance closure; Húsavík 2026 municipal hours vs older split-day hours.
17. Grindavík pool hours ambiguous (sports-hall page reads as hall hours); Laugar Spa hours/facilities secondary-only and conflicting; Natura Spa no official data at all (hotel renamed Askja); Garður regular hours secondary-only; Álftaneslaug Christmas table truncated; Vatnaveröld Christmas AGG-only; Sky Lagoon 23 Dec & 6 Jan unconfirmed; Laugarás summer hours not captured; Highland Baths public season 1 Jun–31 Oct vs 15 Jun–30 Sep.
18. Pool sizes/temps/lanes still unknown from any official source for most venues (list per batch file). Accessibility detail unpublished for the great majority — will remain largely null unless operators are contacted.

## What still needs Lenovo validation
- All new adapter selectors against live HTML (rendered-text-derived selectors are placeholders); PDF/image hours for Fjallabyggð and Laugarvatn; Hvolsvöllur official site (blocked in this session); Sky Lagoon operator opening-hours page (renders as loading image in text fetch).
- Run the refresh scripts on the Lenovo publisher machine, verify publication, and check the live iOS web application — Joakim validates scripts himself on the Lenovo.
- Re-check after ~19 Dec for Ísafjörður Christmas 2026 publication and any other December holiday notices.

## Tomorrow's push plan (only after Joakim says go)
- ONE branch `iceland-data-quality-2026-12-09`, ONE batched `push_files` call with all files, ONE draft PR — never `main`, no merges.
- Files to push: this synthesis + the four per-batch research files + draft adapter/wiring changes in `scripts/finnish-icelandic-pool-hours.mjs` / `scripts/prepare-nordic-catalogue.mjs` (to be written from the draft notes above, verified against the adapter file) + catalogue corrections.
- Context from MEMORY.md (2026-12-08 22:31–22:32 CET): Finland is complete — PR #3 (draft, do not merge), 303/366 venues; Denmark research is complete, research only, no branch/PR yet. Iceland follows the same one-branch/one-push/one-draft-PR model.
