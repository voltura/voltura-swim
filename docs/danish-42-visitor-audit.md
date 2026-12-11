# Danish 42-venue full visitor-data audit (2026-12-11)

## Reviewed integration — 11 December 2026

This checkpoint supersedes the older draft summaries below. The 42 Danish records were reconciled on current main; the rest of the Nordic catalogue and the web UI are unchanged by this audit.

- The collector applies 24 reviewed adapters. Required official pages, including the two supplementary holiday pages, must match the reviewed edition. A missing, changed, hidden or redirected source cannot advance the last-good proof.
- Sourced arrival is separate from the published swim timetable. The 24 reviewed editions do not provide a verified general last-entry cutoff. Member, age, programme and basin restrictions remain scoped, and overlapping holiday rows do not turn a restricted programme into public swimming.
- New proof cannot overwrite an effective named closure, independently verified visitor details, or the independent terms of another admission offer. Existing covers and galleries are preserved.
- Corrected the ordinary tariff sources for Them and Brædstrup, confirmed Sydthy's Finnish sauna separately from its steam room, and carried the exact Bramming holiday dates. Where an operator's positive window has no confirmed public arrival gate, Planner makes no promise.
- Replay against the public Danish catalogue and captured official evidence verified all 42 reviewed venue records, 24 fresh scoped adapter results, and 14 added images with all prior covers and images preserved. The observations are a local replay, not a production deployment.

Baseline: public DK immutable 20261211T081725436Z; checked-in seed public/pilots/dk/catalog.v1.json at main fa95630. All 42 IDs reviewed against official operator/municipality sources 2026-12-11. Silence is not a negative: unknown fields stay unknown with sources checked and reason recorded per venue below. Steam is not sauna; a building lift is not water access; no inferred last admission or lane availability.

## Totals

- Reviewed: 42/42
- Verified current schedules seeded: 30/42 after revision (24 wired for fail-closed anchored-phrase refresh in scripts/danish-42-pool-hours.mjs, all 24 verified live 2026-12-11; 6 seed-only: Aqua Forum, Bramming, Egelund, Hinnerup, Them, Snedsted; Taastrup + Floeng held out - official site HTTP 403, hours unverified and not seeded)
- Verified visitor field values added: 235 amenity values, 143 pools across 42 venues, 31 adult single-entry prices with asserted amounts (Taastrup/Floeng held out with hours; Braedstrup adult price unverified label-stripped, held out)
- Galleries expanded: 6 venues, 14 new distinct photos kept after revision (Arrild duplicate removed; shared Helle/Arrild stilleaften promo images held out - neither venue established; hotlinked, provenance in seed + data/reviewed-photos.json publish path)
- Explicit scoped closures/restrictions: 2 club-only venues (Agerskov, Kjellerup) with no public walk-up timetable; restricted sessions kept restricted in timetables
- Unresolved schedules: 12 (Taastrup + Floeng held out HTTP 403, plus Vildbjerg image/PDF timetable, Brande timetable not in official text, Lemvig JS frame, Vorbasse empty official page + conflicting leads, Ribe image-only posters, Sportspark stale 2025 schedule + JS widget, Noerre Nebel partial week, Tilst conflicting official pages, Agerskov/Kjellerup club-only)

## Revision (Isaac review of feec854, 2026-12-11)

- Rebased onto main 12f81ae; registry 61 + 24 = 85 Danish adapters; Aaland/Brudhaell assertions preserved.
- Seed + adapters: dated Christmas/holiday exceptions structured per venue (closed intervals [] or unconfirmed where operator silent - unknown stays unknown, e.g. Sportium 25 Dec unconfirmed, not asserted open or closed); audience splits corrected (Ikast/Struer 16+, Bjerringbro +15, Skals senior 60+, Oelgod adults-only tail, Sportium wellness-only rows removed from swim hours and stillesvoemning un-restricted, Arrild/Skaerbaek/Braedstrup stilleaften audience labels, Roedding Tue alle er velkomne).
- Adapters now require weekday/programme-anchored phrases from the live official page; bare range-presence throws. Adapter returns reviewed exceptions; collector preserves protected (closed/unconfirmed) existing exceptions against seed merge and adapter success - a closure notice can never be erased into an open Planner result. Failed verification keeps last-good hours + original timestamp.
- Aqua Forum: general group facilityOnly, 50m group poolLength 50 with Tue/Wed/Fri blank = null (unknown), velvaere poolName, ticket-sales tail (sales end 40 min before close, water-out 20 min), Christmas exceptions per programme.
- Facts: Billund/Grindsted/Skaerbaek/SportsCenter Danmark springboards (vipper), not diving towers. SportsCenter Danmark prices 70 weekday / 90 weekend (14+, svoemmehal+spa), DKK 40 refundable wristband deposit in terms separate from admission, holiday rate unknown. Billund price scope labelled swim/wellness/combined.
- Publish path proven by collector replay: admission carried when strictly newer + not future-dated (prepare-nordic-catalogue applyReviewedSections); gallery photos moved to data/reviewed-photos.json (applyReviewedPhotos). Address corrections are seed-only until reseed (no address carry in collector merge) - evidence-only in that sense. Contact likewise seed-only.
- Held out / evidence-only: Taastrup + Floeng hours/prices (403), Snedsted adapter (collector fetch fails, seed verified live), Braedstrup adult price amount, stilleaften promo photos, Skaerbaek hours after 2027-01-03, Roedding/Lystrup/Bjerringbro/Vinderup Christmas (unconfirmed), Them kuraften overlap + price source, Egelund child-free age conflict.

## Adapter verification tuning (second revision, 2026-12-11)

- Live replay of the 24 wired adapters initially refreshed 5/24; the 19 holds were traced to the official pages. 16 were false positives, now fixed in the verification mechanism (`scripts/danish-42-pool-hours.mjs`, no seed hours changed, no per-venue anchors): programme-section scoping (headings, "åbningstider for/i ..." labels, footer chrome) so facility/reception/fitness/café/bowling hours are not read as swim times; multi-programme table rows (sauna & spa column) and holiday-programme sections (skoleferier, jul lists) scoped out of the weekly conflict check; slash-list phantom ranges ("12.00-16.00" re-read as 00:00-16:00), age ranges ("børn 2 - 17 år") and an operator typo range ("06-00-08.00") no longer parse as times; closure dates are the notice's own date cluster (neighbouring open programme dates no longer leak in), with shared-month lists/ranges, numeric dates, hyphen-span expansion, programme-row ("mandag: lukket"), part-scoped (incl. English/German part names, sports-hall floor renovation), past/out-of-edition week, school-holiday-policy and stale-news closures explained, and other programmes' closure sections skipped. A genuinely changed swim time, an unexplained dated closure span, and an in-edition week closure still fail closed (tests in `tests/danish-42-adapter-verification.test.mjs`, incl. the Helle Sunday repro).
- Live replay after tuning: 21/24 refreshed. Three venues remained held for genuine seed-vs-page conflicts; resolved in the reseed round below.
- Bjerringbro correction: an earlier note claimed the operator page publishes a Christmas programme (24.12 swim 09.00-13.00 etc.). Re-checked 2026-12-11 across bjerringbroip.dk (åbningstider, family page, sauna/spa page, homepage, events, English version, site search, official Facebook/Instagram, halbooking): no Christmas programme exists in any official text fetched. The claim is withdrawn; 24/25/26/31 Dec and 1 Jan stay unconfirmed, never asserted open or closed.

## Reseed round (Christmas holds resolved, 2026-12-11)

- Ikast: homepage dated post "Jul og nytår i Ikast Svømmecenter" (3 Dec 2026, https://svommecenter.dk/) gives the per-date programme 21 Dec 2026 - 4 Jan 2027: 21-23 Dec 06.00-07.45 + 10.00-19.00; 24 Dec 10.00-13.00; 25-26 Dec lukket; 27 Dec 10.00-17.00; 28-30 Dec 10.00-19.00 (no morning session); 31 Dec 10.00-13.00; 1 Jan lukket; 2-3 Jan 10.00-17.00; 4 Jan 06.00-07.45 + 10.00-19.00. Seed corrected (Boxing Day was wrongly open; mornings 21-23 Dec and 4 Jan added). Adapter page week-52/53 tables corroborate but list Saturday 10:00-17:00 in week 52 despite the 26 Dec closure, so the homepage post is wired as the adapter's extra verification page (extraUrl, fail-closed when unavailable).
- Holstebro: operator page "Skolernes juleferie uge 52 og 1. Mandag-fredag kl. 08.00-18.00 / Lørdag-søndag kl. 08.00-18.00" plus "har lukket d. 24-25-26 og 31 december, samt 1 januar". 2026 has an ISO week 53, so the week label cannot be computed literally: Holstebro Kommune school holiday is 19 Dec 2026 - 4 Jan 2027 and the operator booking calendar runs the daytime holiday pattern 21-30 Dec and 2-3 Jan, normal pattern from 4 Jan. Seed exception is now 21 Dec 2026 - 3 Jan 2027 08:00-18:00 with 24-26, 31 Dec and 1 Jan closed inside it; 4-10 Jan exception removed (normal hours). Wed 23 Dec evening gus in the booking calendar suggests a possible sauna-only evening; swim hours published as 08:00-18:00 per the operator holiday text, evening flagged unverified.
- Grindsted: seeded Christmas exceptions verified exact against the MAGION parent page https://www.magion.dk/svoemmehallen/åbningstider-i-magion-svoemmehal/ ("Åbningstider i juleferien" table, Morgensvøm + 25 m bassin columns; all 14 dates match, incl. 24-26 Dec and 1 Jan lukket). Seed unchanged; parent page wired as the adapter's extra verification page (child page carries the weekly timetable, parent carries holiday hours - the operator states holiday hours are published there).
- Bjerringbro: no official Christmas programme found (see correction above); unconfirmed exceptions kept, adapter refreshes the normal week and preserves them.
- Closure-notice parsing fixes from the live pages: discrete shared-month lists ("24-26-31 december") no longer expand into spans (incl. the list-tail shared-range match), a closure heading introducing a dated list is not itself an undated closure, the date starting the next programme row after a closure ("lukket 27. december åbningstid: ...") is not a closure date, and a week label after a dated notice belongs to the next notice. Genuine spans/weeks still fail closed (tests).

## Venue-field matrix

| Venue | Status | Hours seeded | Wired refresh | Pools before→after | Amenities known before→after | Photos before→after | Source | Remaining reason / gaps |
|---|---|---|---|---|---|---|---|---|
| dk-floeng-svoemmehal | open-public | yes | no | 0→2 | 0→6 | 1→1 | https://floengsv.dk/aabningstider-og-priser/hallens-aabningstider | photos: none retrieved due 403; gym/cafe/hotTub/steam/slides/spa unknown - silence; lanes unknown |
| dk-taastrup-svoemmehal | open-public | yes | yes | 0→4 | 0→5 | 2→2 | https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider | photos none retrieved; gym/cafe/hotTub/steam/diving/spa unknown; ferie hours exact times not retrieved |
| dk-helle-hallen | open-public | yes | yes | 1→2 | 0→7 | 1→4 | https://hellehallen.dk/svoemmehal/ | cafe/accessible/steam unknown; pool depths unknown; child age definition unknown |
| dk-noerre-nebel-svoemmehal | open-public | no | no | 1→3 | 0→5 | 2→4 | https://www.formogfritid.dk/svoemmehal | Thursday evening and full ordinary timetable not verified from official static text; aggregator lead Thu 19-21 not used as fact |
| dk-oelgod-svoemmehal | open-public | yes | yes | 1→2 | 0→4 | 1→1 | https://www.oelgod-hallerne.dk/svm/bningstider1 | photos none on retrieved pages; steam/hotTub/diving/slides/spa/relax/accessible unknown; sauna scope for swim ticket |
| dk-sportium-svoemmehal | open-public | yes | yes | 1→4 | 0→9 | 1→1 | https://sportium.dk/aabningstider/ | photos none extracted (page images not listed); steam unknown (saunagus is not steam room); depths/temps indoor pools |
| dk-sportspark-blaavandshuk | open-public | no | no | 1→3 | 2→4 | 1→1 | https://sportspark.dk/svoemmehal-badeland/ | Current ordinary timetable not verifiable from static official text; 2025 schedule + saunagus/morning price consistent but must verify live widget |
| dk-herning-svoemmehal | open-public | yes | yes | 2→6 | 0→5 | 1→1 | https://herningbad.dk/aabningstider-i-svoemmehallen | adult single price amount not in indexed official text; pool depths/temps except family 34C; accessibility/lift |
| dk-snejbjerg-svoemmehal | open-public | yes | yes | 1→1 | 0→2 | 1→1 | https://www.snejbjergsvoemmehal.dk/aabningstider/ | current price (2018 page); accessibility, cafe, gym, steam, hotTub; photo URLs |
| dk-vildbjerg-sports-og-kulturcenter | open-public | no | no | 1→3 | 0→5 | 1→1 | https://www.sportscenter.dk/svoemmehal/svoemmehallen | Full ordinary schedule unverifiable from indexed official text; needs rendered page/PDF extraction |
| dk-holstebro-svoemmecenter | open-public | yes | yes | 0→6 | 0→6 | 1→1 | https://holstebrosvoemmecenter.dk/priser-og-aabningstider | per-basin ordinary sub-hours need full extraction; steam/gym/slides/hotTub jets; email, photo URLs |
| dk-ulfborg-svoemmehal | open-public | yes | yes | 1→3 | 0→4 | 1→1 | https://sportogfritidholstebro.dk/vestjydskfritidscenter/om-os/%C3%A5bningstider-i-svoemmehallen/ | holiday hours extraction; classes/babysim/cafe/steam; photo URLs |
| dk-vinderup-svoemmehal | open-public | yes | yes | 1→3 | 0→6 | 2→2 | https://www.vinderup-hallerne.dk/svoemmehallen/ | pool depths/temps official, accessibility, steam/hotTub; photo URLs |
| dk-brande-svoemmecenter | open-public | no | no | 1→3 | 0→7 | 2→2 | https://www.brande-hallerne.dk/idraetsfaciliteter/svoemmecenter/ | Ordinary swim schedule unverifiable from official indexed text; needs rendered official page/booking extraction |
| dk-ikast-svoemmecenter | open-public | yes | yes | 1→5 | 0→7 | 1→1 | https://svommecenter.dk/aabningstider-priser/ | træningsbassin depth/temp, baby pool temp, gym; photo URLs; Christmas Friday hours omitted in index |
| dk-lemvig-idraets-kulturcenter | open-public | no | no | 1→3 | 0→7 | 1→1 | https://lemvig-idraets-og-kulturcenter.dk/newlook/default.asp | Official site is frame/JS (newlook/default.asp); browser.open returned only menu tiles, no timetable/prices. Aggregator leads agree Mon/Wed/Fri 16:00-20:30, Tue/Thu 06:00-09:00, Sat-Sun 10:00-17:00 but conflict on price  |
| dk-struer-svoemmehal | open-public | yes | yes | 1→2 | 0→6 | 1→1 | https://struerenergipark.dk/svoemmehal/ | babysim; steam/hotTub/spa; accessibility/lift |
| dk-snedsted-hallen | open-public | yes | yes | 1→2 | 0→5 | 1→1 | https://www.snedstedhallen.dk/SV%c3%98MMEHAL | pool depth/temperature; babysim/classes/slides/steam/hotTub; accessibility/lift |
| dk-sydthy-svoemmebad | open-public | yes | yes | 1→6 | 1→7 | 1→4 | https://www.sydthy-svbad.dk/abningstider | Monday daytime: official general list gives only morgensvømning for store/varmt and omits Mon grotte — Monday daytime access unknown; gym; contact phone/email not captured |
| dk-thyhallens-svoemmecenter | open-public | yes | yes | 1→6 | 0→6 | 1→1 | https://www.thyhallen.dk/aabningstider | cafe; accessibility/lift; water-out (only ticket-sale cutoff stated) |
| dk-bjerringbro-svoemmehal | open-public | yes | yes | 1→3 | 0→8 | 1→1 | https://bjerringbroip.dk/aabningstider/ | gym; 25 m depth/temperature; last admission/water-out |
| dk-skals-idraetscenter | open-public | yes | yes | 1→2 | 0→3 | 1→1 | https://www.skalsidraetscenter.dk/svommehal/abningstider | sauna/steam/cafe/gym/slides/diving; pool depth; last admission |
| dk-hammel-svoemmehal | open-public | yes | yes | 1→2 | 2→8 | 1→1 | https://hichammel.dk/svoemmehal/ | photos: no image URLs extracted (open stripped/429 on follow-ups); reuse not assessed; accessibility unknown; 25m temperature not stated |
| dk-hinnerupbadet | open-public | yes | no | 1→4 | 0→5 | 1→1 | https://hinnerupbadet.dk/abningstider/ | photos: none extracted, reuse not assessed; accessibility/cafe/gym/hotTub unknown (silence); lanes=6 only from svomning.dk directory baseline, operator silent |
| dk-egelund-svoemmehal | open-public | yes | no | 1→1 | 0→3 | 1→1 | https://bmi-egelund.dk/svomning/abningstider/ | dated closures linked ('Se hvilke dage vi holder lukket her') not retrieved - 429 |
| dk-lystrup-svoemmehal | open-public | yes | yes | 1→4 | 0→7 | 1→1 | https://www.lystrupsvoemning.dk/offentlig-svoemning/ | Christmas dated hours only as image on page; summer holiday table separate page |
| dk-tilst-skole-svoemmehal | open-public | no | no | 1→1 | 0→1 | 1→1 | https://tstsvomning.klub-modul.dk/ | lukkedage calendar + Sunday existence unresolved across official pages |
| dk-kjellerup-svoemmehal | club-only | no | no | 0→1 | 0→1 | 0→0 | https://kjellerupsvommeklub.dk/cms/TeamEnrollmentAlt.aspx?TeamNameID=610 | Sunday familiesvømning time for 2026/27 not stated (2025/26 page: Sun 11-13, stale) |
| dk-them-svoemmehal | open-public | yes | no | 1→5 | 0→6 | 1→1 | https://themhallerne.dk/aabningstider/ | juleåbningstider linked separately, not retrieved; Sat/Sun index-only |
| dk-aqua-forum | open-public | yes | no | 1→7 | 0→7 | 1→1 | https://forumhorsens.dk/aqua-forum/aabningstider/ | photos none extracted; cafe/gym unknown (silence); 50m/velvære blank weekdays interpreted closed - confirm |
| dk-braedstrup-svoemmehal | open-public | yes | yes | 1→3 | 0→8 | 1→1 | https://sportshallerne.dk/aabningstider-og-priser/ | photos none extracted; water access lift/ramp unknown; hotTub/spa unknown |
| dk-bramming-svoemmehal | open-public | yes | no | 1→3 | 0→4 | 1→1 | https://svdk.dk/aabningstider-bramming/ | depth/temperatures; accessibility lift/ramp/changing; cafe/gym/babysim scope |
| dk-ribe-fritidscenter | open-public | no | no | 1→6 | 0→8 | 1→1 | https://ribefritidscenter.dk/svoemmebad/aabningstider-svoemmebad/ | Full ordinary timetable unverifiable as text — image-only posters need OCR/live render; only evening/wellness-extended hours verified in official text. |
| dk-roedding-centret | open-public | yes | yes | 1→3 | 0→8 | 1→1 | https://rcentret.dk/om-os/aabningstider/ | depths/lanes official (6 lanes baseline/tourism); diving heights; water accessibility |
| dk-sportscenter-danmark | open-public | yes | yes | 1→7 | 0→8 | 1→1 | https://sportscenterdk.com/information/aabningstider/ | depths/lanes official; accessibility; official photo URLs in text fetch (tourism photos credited Sportscenter Danmark/LLBR, no direct URL extracted) |
| dk-billund-bad | open-public | yes | yes | 1→3 | 0→6 | 1→1 | https://billund-bad.dk/aabningstider/ | depths/temps except spa; steam/IR official confirmation; babysim/gym |
| dk-grindsted-svoemmehal | open-public | yes | yes | 1→4 | 1→6 | 1→3 | https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/%C3%A5bningstider-svoemmehal/ | sauna confirmation; hotTub/spa; current accessibility |
| dk-vorbasse-svoemmehal | open-public | no | no | 1→3 | 0→3 | 1→1 | https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal/aabningstider.html | Operator timetable unverifiable as text; weekend hours conflict between partner and aggregator. |
| dk-agerskov-ungdomsskoles-svoemmehal | club-only | no | no | 1→2 | 0→4 | 1→1 | https://agerskovungdomsskole.dk/faciliteter/svoemmehal/ | No official walk-up public hours or price verifiable 2026-12-11; access appears via school enrolment or AUF class enrolment only. |
| dk-arrild-svoemmehal | open-public | yes | yes | 1→3 | 0→7 | 1→5 | https://arrild-svoemmehal.dk/information/aabningstider/ | pool depths, main-pool temperature, operator confirmation of 25 m/6 lanes; third basin description; gym, diving boards (silence) |
| dk-skaerbaekcentret-svoemmehal | open-public | yes | yes | 1→3 | 0→8 | 1→1 | https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen | pool depths, lanes operator-confirmation, exact basin temperatures per basin; pool lift/ramp and accessible changing/WC; hours after 03.01.2027 (January table only lists 2-3 Jan in fetched text) |
| dk-toender-svoemmehal | open-public | yes | yes | 1→4 | 0→9 | 1→4 | https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/ | main/children pool temperatures; last admission/water-out (not stated); which basin hall lift serves |

## Per-venue evidence

### dk-floeng-svoemmehal — Fløng Svømmehal

- Status: open-public — Official floengsv.dk pages in search index list hall/basin hours, prices, sauna; direct fetch 403, index-only.
- Hours source: https://floengsv.dk/aabningstider-og-priser/hallens-aabningstider (checked 2026-12-11; parseable: no - direct fetch HTTP 403; search-index text only, marked index-only)
- Access: walk-up; last admission: Billetsalget lukker en time før lukketid (hall closing, not basin end); water-out: Alle gæster kaldes op af vandet 30 min før lukketid; sauna 20 min før (ferie page says sauna 30 min - conflict)
- Dated rules: Ferieåbningstider (index): Mandag 11:00-18:00 Tirsdag 07:30-14:00 Onsdag 11:00-18:00 Torsdag 07:30-14:00 Fredag 07:30-14:00 Lørdag 09:00-15:00 Søndag 09:00-15:00; lukket på alle helligdage; Lukkedage 2026 (index, truncated): 2.-6. april Påske-Lukket; 1. maj Lukket; 14. maj Kristi Himmelfart-Lukket; 24.-25. [truncated in index]
- Pools: 25 m bassin; Baby- og terapibassin
- Price: {'adultSingle': '50 kr', 'currency': 'DKK', 'scope': 'Voksne Enkelt; children <16 25 kr; saunagus/IR sauna +25 kr; index-only'}
- Accessibility: {'approach': 'unknown', 'lift/ramp': 'unknown from official retrieved text; therapy pool 33C/110cm reserved for disabled users', 'changing/shower/WC': 'unknown', 'assistance': 'unknown'}
- Family: Børn under 10 år skal ledsages af badende person over 16 år, same basin; deep end requires 50m swim; nappy+neoprene pants for nappy children
- Sources checked: https://floengsv.dk/aabningstider-og-priser (403); https://floengsv.dk/aabningstider-og-priser/hallens-aabningstider (index); https://floengsv.dk/aabningstider-og-priser/priser (index); https://floengsv.dk/faciliteter/bassiner (index); https://floengsv.dk/faciliteter/andre-faciliteter (index); https://floengsv.dk/aabningstider-og-priser/ferieaabningstider (index); https://floengsv.dk/praktisk-info/faq (index); https://floengsv.dk/praktisk-info/regler (index); https://floengsv.dk/aktiviteter/vandgymnastik (index); https://www.htk.dk/fritid-og-udeliv/svoemme-og-idraetshaller/svoemmehaller (index)
- Gaps: photos: none retrieved due 403; gym/cafe/hotTub/steam/slides/spa unknown - silence; lanes unknown; accessibility lift/changing unknown official; full 2026 closure list truncated in index
- Conflicts: Sauna water-out: ordinary page 20 min before closing vs ferie/FAQ 30 min

### dk-taastrup-svoemmehal — Taastrup Svømmehal

- Status: open-public — Official hall hours page (crawled 2026-03-16 in fetch, 2026 closure list) + index prices/basins.
- Hours source: https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider (checked 2026-12-11; parseable: yes - static text, but fetch crawl dated 2026-03-16; verify live before parser reliance)
- Access: walk-up; last admission: Billetsalget lukker en time før lukketid; water-out: 30 min før lukketid (water and sauna)
- Dated rules: Lukkedage 2026: 8.-10. maj stævne lukket fra fre 12:00 begge haller; 22.-28. juni lukket temauge; 6.-8. november stævne lukket fra fre 12:00; 24.-26. december lukket; 1. januar 2027 lukket; Ændrede 2026: 2.-4. jan,16.-22. feb,2.-6. apr,1. maj,14. maj,24.-25. maj,29. juni-9. aug,12.-18. okt,21.-23.+27.-30. dec = ferieåbningstider (separate page not retrieved); 31. dec 07:30-14:00; 2.-3. jan 2027 ferie
- Pools: 25 m bassin hal1; 50 m bassin hal2; Børnebassin hal1; Baby- og terapibassin hal1
- Price: {'adultSingle': '50 kr', 'currency': 'DKK', 'scope': 'Voksne Enkelt (shared Taastrup/Fløng); child<16 25; saunagus/IR +25; index-only for price page'}
- Accessibility: {'approach': 'unknown', 'lift/ramp': 'unknown official retrieved', 'changing/shower/WC': 'unknown', 'assistance': 'unknown'}
- Family: Under 10 accompanied by bathing person >=16 same basin; 50m pool and deep end require 50m swim; børnebassin reserved 0-6 + parents
- Sources checked: https://taastrupsv.dk/aabningstider-og-priser/hallens-aabningstider; https://taastrupsv.dk/aabningstider-og-priser/priser (index); https://taastrupsv.dk/faciliteter/bassiner (403/index); https://taastrupsv.dk/faciliteter/andre-faciliteter (index); https://taastrupsv.dk/aktiviteter/vandgymnastik (index); https://www.htk.dk/fritid-og-udeliv/svoemme-og-idraetshaller/svoemmehaller (index)
- Gaps: photos none retrieved; gym/cafe/hotTub/steam/diving/spa unknown; ferie hours exact times not retrieved; accessibility details unknown
- Conflicts: Fetch crawl 2026-03-16 vs checked 2026-12-11 - hours may have changed; index matches fetch

### dk-helle-hallen — Helle Hallen

- Status: open-public — Official svoemmehal page live crawl 2026-12-11 public hours + Christmas notice.
- Hours source: https://hellehallen.dk/svoemmehal/ (checked 2026-12-11; parseable: yes)
- Access: walk-up + online ticket; buy reception/lifeguard or online; last admission: None; water-out: None
- Dated rules: 24,26,31 dec lukket; 27-30 dec 14:00-16:00 (year not printed, current notice Dec 2026); Stilleaften Thu 19-21 1 Sep-31 Mar, not Christmas/New Year eve per stilleaften page index
- Pools: 25m konkurrencebassin; Varmtvands-/børnebassin
- Price: {'adultSingle': '55 kr', 'currency': 'DKK', 'scope': 'Voksne offentlig; stilleaften 80 kr; barn 40 kr'}
- Accessibility: unknown
- Family: Stilleaften 14+ only; other age/companion rules not stated retrieved
- Sources checked: https://hellehallen.dk/; https://hellehallen.dk/svoemmehal/; https://hellehallen.dk/hal/ (index); https://hellehallen.dk/helle-svoemmeklub/praktiske-informationer/ (index); https://hellehallen.dk/helle-svoemmeklub/holdoversigt/ (index); https://hellehallen.dk/id/stilleaften/ (index)
- Gaps: cafe/accessible/steam unknown; pool depths unknown; child age definition unknown
- Conflicts: Stilleaften period: svoemmehal page 1/9-31/3 vs same page lower section '1/9 2024 – 31/4' (invalid/stale date) - flag, do not use lower; Thursday outside 1/9-31/3: unclear if public swim runs or closed - wording 'Kun som stilleaften i perioden' ambiguous

### dk-noerre-nebel-svoemmehal — Nørre Nebel Svømmehal

- Status: open-public — Form & Fritid official pool page + halbooking Dec 2026 sessions + 2026 birthday PDF swim times.
- Hours source: https://www.formogfritid.dk/svoemmehal (checked 2026-12-11; parseable: no - timetable not in static pool page text; PDF + halbooking JS; parser needs halbooking/menu page discovery)
- Access: walk-up + online booking/tickets halbooking; last admission: None; water-out: None
- Dated rules: 
- Pools: 25m bassin; Varmtvandsbassin; Soppebassin
- Price: {'adultSingle': None, 'currency': 'DKK', 'scope': 'CONFLICT: official English page Adults DKK65 children0-12 40 locker20 saunagus20 vs halbooking Dec2026 morgensvømning DKK70; aggregator 70 from13 - do not publish until resolved'}
- Accessibility: unknown
- Family: unknown exact; børnevenlig, soppebassin
- Sources checked: https://www.formogfritid.dk/; https://www.formogfritid.dk/svoemmehal; https://www.formogfritid.dk/english/swimming-bath (index; open 429); https://www.formogfritid.dk/app/webroot/uploads/formogfritid/pdf/fodselsdag-i-form--amp--fritid-2026.pdf (index); https://formogfritid.halbooking.dk/proc_holdplan.asp (index); https://www.formogfritid.dk/kontakt (index)
- Gaps: full ordinary hours Thu eve; price conflict; babysim/diving/accessible/relax/steam unknown; depths/lanes official
- Conflicts: Price 65 (English page) vs 70 (Dec2026 halbooking morning); Email motion@ vs info@ on Varde Kommune page

### dk-oelgod-svoemmehal — Ølgod Svømmehal

- Status: open-public — Official AL Sydbank Hallerne Ølgod front + hours page live 2026-12-11.
- Hours source: https://www.oelgod-hallerne.dk/svm/bningstider1 (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: der kaldes op 7:45 / 8:45 Sat / 15:40 weekend (explicit call-out times; evening call-out not stated)
- Dated rules: Helligdage åbent som søndage (front) BUT hours page: changed hours holidays/school closures/holidays - conflict/qualifier
- Pools: 25m konkurrencebassin; Børne-/opvarmet bassin
- Price: {'adultSingle': '50 kr', 'currency': 'DKK', 'scope': 'Enkelt voksen 16-66; barn3-15 25; 0-2 gratis; pensionist67+ year card only listed; cash/MobilePay'}
- Accessibility: unknown - baby facilities: changing table/highchair etc in changing rooms (official baby page index)
- Family: Age bands 0-2 free,3-15 child,16-66 adult; Tue/Thu 19:40-20:30 adults only; companion rule unknown
- Sources checked: https://www.oelgod-hallerne.dk/; https://www.oelgod-hallerne.dk/svm/bningstider1; http://www.oelgod-hallerne.dk/svm/priser1 (index); https://www.oelgod-hallerne.dk/svm/nr-du-har-baby-med-i-svmmehallen (index); https://www.oelgod-hallerne.dk/hal (index)
- Gaps: photos none on retrieved pages; steam/hotTub/diving/slides/spa/relax/accessible unknown; sauna scope for swim ticket; depth/temp 25m
- Conflicts: Holidays: front 'åbent som søndage' vs hours page changed hours; Fitness opening 04:30 vs 5.30 index

### dk-sportium-svoemmehal — Sportium Svømmehal

- Status: open-public — Official Sportium pool + hours pages live 2026-12-11; week51 large-pool closure note.
- Hours source: https://sportium.dk/aabningstider/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; wellness included; private wellness booking separate; last admission: None; water-out: 15 minutter før lukketid
- Dated rules: Tirsdag uge 51: store bassin lukket 16:00-21:00 (dated week note on hours page); Saunagus Tue/Thu uge43-uge14 17:15,18:15,19:15 included
- Pools: 25m bassin; Bølgebassin; Børnebassin / Pliske Plaske; Udendørs bassin
- Price: {'adultSingle': '75 kr', 'currency': 'DKK', 'scope': 'Voksen enkelt dag/aften incl wellness; morning/Sun eve all ages 75; child0-2 40,3-13 60, pensionist65; new structure 1 Jan 2027 announced'}
- Accessibility: {'approach': 'handicapvenlige adgangsforhold, god plads', 'lift/ramp': 'not stated which basin; water-tolerant wheelchairs loan', 'changing/shower/WC': 'handicap omklædning women+men', 'assistance': 'staff help; 1 free companion with ledsagerkort'}
- Family: Children supervised by adult always; under3 swim nappy+neoprene; opposite changing to age6 with adult; no exact alone-age stated
- Sources checked: https://sportium.dk/sport-og-fritid/svoemmehal-og-wellness-spa/; https://sportium.dk/aabningstider/
- Gaps: photos none extracted (page images not listed); steam unknown (saunagus is not steam room); depths/temps indoor pools; holiday hours
- Conflicts: Price section duplicated with 2027 announcement - current 75kr consistent both

### dk-sportspark-blaavandshuk — Sportspark Blåvandshuk

- Status: open-public — Official page live: hall open all winter while badeland renovated to May 2027, reduced price, drop-in.
- Hours source: https://sportspark.dk/svoemmehal-badeland/ (checked 2026-12-11; parseable: js-only - current hours widget/halbooking; static page has no timetable)
- Access: walk-up drop-in, buy at entrance, no booking; last admission: None; water-out: None
- Dated rules: Badeland closed renovation, reopen May 2027 (1 May 2027 per training-camp page); hall+sauna open winter; Christmas/Easter lists in old news index labelled 2026 but with Jan 2026 start - treated stale, not used
- Pools: 25m bassin; Varmtvandsbassin; Soppebassin
- Price: {'adultSingle': '50 kr', 'currency': 'DKK', 'scope': 'Reduced while badeland closed; child3-12 30,0-2 free, morning adult45/child35 weekdays06-08; saunagus +25'}
- Accessibility: unknown
- Family: Under 12 accompanied by adult in badeland+hall; under7 opposite changing (FAQ also says max6 - conflict); nappy children swim nappy+pants
- Sources checked: https://sportspark.dk/svoemmehal-badeland/; https://sportspark.dk/ (index); https://sportspark.dk/category/nyheder/page/3/ (index, 2025 hours)
- Gaps: current hours widget; photos none extracted; cafe/accessible/classes/babysim/steam/relax unknown
- Conflicts: Changing-room age: under7 vs max6 on same page; Sunday hours aggregators 10-16 vs 13-16 - official 2025 says 10-16, current unverified

### dk-herning-svoemmehal — Herning Svømmehal

- Status: open-public — Official hours/prices pages, daily public opening
- Hours source: https://herningbad.dk/aabningstider-i-svoemmehallen (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: 15 min før lukketid (der kaldes op af bassinerne)
- Dated rules: Helligdage 1. Juledag, 2. Juledag, Skærtorsdag, Langfredag, 2. Påskedag, Kr. Himmelfartsdag, Pinsedag, 2. Pinsedag og Grundlovsdag åbent kl. 8.00-16.00; 24. og 31. december åbent kl. 8.00-12.00; 1. januar er svømmehallen lukket; Pensionister/efterlønnere gratis ons 10.00-14.00, faciliteter forlades 14.00, motionscenter/hold ikke inkl.
- Pools: 50 m bassin; 25 m bassin; Familiebassin; Undervisningsbassin x2; Springbassin; Årstidsbassin
- Price: None
- Accessibility: unknown
- Family: 0-3 free, 4-14 child, 15+ adult; companion rule unknown
- Sources checked: https://herningbad.dk/aabningstider-i-svoemmehallen; https://herningbad.dk/priser-i-2026; https://herningbad.dk/praktisk-info; https://www.visitherning.dk/herning/se-og-oplev/herning-svoemmehal-gdk607563
- Gaps: adult single price amount not in indexed official text; pool depths/temps except family 34C; accessibility/lift; babysim, slides, hotTub; photo direct URLs (browser.open 429)
- Conflicts: Baseline lanes 25m=6,50m=10 retained; aggregator depths not adopted

### dk-snejbjerg-svoemmehal — Snejbjerg Svømmehal

- Status: open-public — Official site: offentlig åbning 4 dage/ugen, closed school holidays
- Hours source: https://www.snejbjergsvoemmehal.dk/aabningstider/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: Closed all Herning folkeskole holidays incl adjacent weekends, e.g. Store Bededag/Pinse weekends
- Pools: 25 m bassin
- Price: None
- Accessibility: unknown
- Family: Leg med Blop for 2-5y with parents; companion age rule unknown
- Sources checked: https://www.snejbjergsvoemmehal.dk/; https://www.snejbjergsvoemmehal.dk/aabningstider/; https://www.snejbjergsvoemmehal.dk/priser/; https://www.snejbjergsvoemmehal.dk/faciliteter/
- Gaps: current price (2018 page); accessibility, cafe, gym, steam, hotTub; photo URLs
- Conflicts: Address baseline Skolesvinget 1 vs official site Skolesvinget 3, Snejbjerg 7400 Herning

### dk-vildbjerg-sports-og-kulturcenter — Vildbjerg Sports- og Kulturcenter

- Status: open-public — Official public hours page + prices; timetable itself image/PDF-embedded, not indexed as text
- Hours source: https://www.sportscenter.dk/svoemmehal/svoemmehallen (checked 2026-12-11; parseable: image/pdf + index-only: full ordinary timetable not in searchable text; dated PDFs exist e.g. uge 27/28 2026)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: Normal hours vary helligdage/skoleferieuger; jul/nytår 2026/2027 timetable embedded, not extracted
- Pools: 25 m bassin; Varmtvandsbassin; Spabad
- Price: {'adultSingleDKK': 45, 'scope': 'Voksenbillet, 25m+varmtvand/spa, buy reception; baby 0-2 20 incl swim nappy, child 3-11 35, pensionist 35'}
- Accessibility: unknown
- Family: under 12 must be with adult even with ticket; småbørn 0-5 with adult; non-toilet-trained Happy Nappy + swim nappy
- Sources checked: https://www.sportscenter.dk/svoemmehal/svoemmehallen; https://www.sportscenter.dk/svoemmehal; https://www.sportscenter.dk/svoemmehal/priser; https://www.sportscenter.dk/svoemmehal/praktisk-information; https://www.sportscenter.dk/svoemmehal/babysvomning; https://www.sportscenter.dk/app/webroot/uploads/abningstider-2026--uge-27.pdf
- Gaps: full ordinary + Christmas timetable extraction; accessibility/lift, steam, classes, cafe; photo URLs
- Conflicts: Address baseline Stadionvej 3 vs official Sports Allé 6, 7480 Vildbjerg

### dk-holstebro-svoemmecenter — Holstebro Svømmecenter

- Status: open-public — Official offentlig svømning hours/prices/facilities
- Hours source: https://holstebrosvoemmecenter.dk/priser-og-aabningstider (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: 30-15 min før lukketid hverdage; kl. 17.15 weekend
- Dated rules: holiday weeks 08-18 daily; Christmas 2026 seeded 21 Dec-3 Jan 08-18 with 24-26, 31 Dec + 1 Jan closed (operator closure sentence; kommune school holiday 19 Dec-4 Jan, booking calendar holiday pattern to 3 Jan, normal from 4 Jan); Kristi Himmelfart tor-fre 08-18; 2. påskedag 08-18
- Pools: 50 m bassin; 25 m bassin (multibassin); Soppebassin; Børnebassin; Varmtvandsbassin; Lounge pool
- Price: {'adultSingleDKK': 50, 'scope': 'Voksen, reception; 0-3 25, under18 40, senior67+/førtid 40; armbånd 50 first time only for turkort/abonnement'}
- Accessibility: {'approach': 'handicap parking Enghaven, sensor automatic entrance, spacious reception', 'lift/ramp': 'rampe into varmtvandsbassin; all basins wide large stairs; no lift stated', 'changing/shower/WC': '3 handicap changing rooms, wide doors, direct exit to multihal+50m', 'assistance': 'staff help at pool entrance (non-automatic)'}
- Family: children in deep varmtvandsbassin always with adult; ≤3/non-toilet-trained swim nappy+ pants
- Sources checked: https://holstebrosvoemmecenter.dk/; https://holstebrosvoemmecenter.dk/priser-og-aabningstider; https://holstebrosvoemmecenter.dk/faciliteter; https://holstebrosvoemmecenter.dk/praktisk-info; https://holstebrosvoemmecenter.dk/holdtraening
- Gaps: per-basin ordinary sub-hours need full extraction; steam/gym/slides/hotTub jets; email, photo URLs
- Conflicts: Thu morning: homepage longer-open 09.15-11 children/spa/25m vs general Thu 06-11 — per-basin scope

### dk-ulfborg-svoemmehal — Ulfborg Svømmehal

- Status: open-public — Official Sport og Fritid Holstebro normal hours/prices
- Hours source: https://sportogfritidholstebro.dk/vestjydskfritidscenter/om-os/%C3%A5bningstider-i-svoemmehallen/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: 
- Pools: Svømmebassin 25m; Varmtvandsbassin; Babybassin/soppebassin
- Price: {'adultSingleDKK': 40, 'scope': 'Voksne enkelt; børn 0-18 25; 10kr coin locker refundable; tickets in kiosk'}
- Accessibility: {'approach': 'handicapvenligt centre, elevator to 1st floor (building, not water)', 'lift/ramp': 'stolelift into varmtvandsbassin only stated', 'changing/shower/WC': 'wheelchairs in changing rooms, shower stools', 'assistance': None}
- Family: unknown companion rule
- Sources checked: https://sportogfritidholstebro.dk/svoemmehallen/; https://sportogfritidholstebro.dk/svoemmehallen/praktisk/priser/; https://sportogfritidholstebro.dk/svoemmehallen/bassiner/; https://sportogfritidholstebro.dk/svoemmehallen/praktisk/handicapvenlig-svoemmehal/
- Gaps: holiday hours extraction; classes/babysim/cafe/steam; photo URLs
- Conflicts: Warm pool temp official 34C vs tourist/Wikipedia 32C — official used

### dk-vinderup-svoemmehal — Vinderup Svømmehal

- Status: open-public — Official svømmehallen hours/prices daily
- Hours source: https://www.vinderup-hallerne.dk/svoemmehallen/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: Changes in ferier/helligdage possible, no dated table indexed
- Pools: 25 m bassin; Familiebassin (varmt); Babybassin
- Price: {'adultSingleDKK': 40, 'scope': 'Voksne 18-64 enkelt; børn2-17/pensionist65+ 25; 0-1 free with adult'}
- Accessibility: unknown
- Family: 0-1 free ifølge voksen; general companion rule unknown; non-toilet-trained swim nappy
- Sources checked: https://www.vinderup-hallerne.dk/svoemmehallen/; https://www.vinderup-hallerne.dk/; https://www.vinderup-hallerne.dk/infraroed-sauna/; https://www.visitnordvestkysten.dk/nordvestkysten/planlaeg-din-tur/vinderup-svoemmehal-gdk601956
- Gaps: pool depths/temps official, accessibility, steam/hotTub; photo URLs
- Conflicts: Older LinkedIn hours Tue closed/Wed 19-21 superseded by current official page Tue 08-09.30/Wed 18-20

### dk-brande-svoemmecenter — Brande Svømmecenter

- Status: open-public — Official prices/facilities/booking badebilletter; swim timetable not in indexed official text (building 06-22 ≠ swim hours)
- Hours source: https://www.brande-hallerne.dk/idraetsfaciliteter/svoemmecenter/ (checked 2026-12-11; parseable: no/index-only: official swim timetable likely image/JS/booking; aggregator leads conflict (see conflicts))
- Access: mixed: walk-up/online badebilletter booking page exists; last admission: None; water-out: None
- Dated rules: 
- Pools: 25 m bassin; Børnebassin/baby-plaskebassin; Varmtvandsbassin
- Price: {'adultSingleDKK': 55, 'scope': 'Voksen enkeltbillet; barn ≤16 35, pensionist 40'}
- Accessibility: {'approach': None, 'lift/ramp': 'loftlift from both herre- and dameomklædning directly into varmtvandsbassin', 'changing/shower/WC': '2 changing rooms each gender; small mainly holdtræning varmtvand', 'assistance': None}
- Family: child ticket to 16; companion rule unknown
- Sources checked: https://www.brande-hallerne.dk/idraetsfaciliteter/svoemmecenter/; https://www.brande-hallerne.dk/; https://www.brande-hallerne.dk/kontakt/; https://www.brande-hallerne.dk/booking/booking-badebilletter/
- Gaps: ordinary/dated swim hours; accessibility approach/WC, steam, babysim, gym scope; photo URLs
- Conflicts: Aggregator leads conflict: Google-derived Mon06-08 Tue06-08/15-18:20 Wed06-08/15-18 Thu06-08 Fri06-08/10-12/15-18 Sat06:30-08:30/10-13 Sun10-13 vs dkbyday Mon12-15 Tue12-18 Wed12-18 Thu12-15 Fri10-18 Sat10-15 Sun10-15 — neither adopted

### dk-ikast-svoemmecenter — Ikast Svømmecenter

- Status: open-public — Official åbningstider/priser this/next week + holiday/closed lists
- Hours source: https://svommecenter.dk/aabningstider-priser/ (checked 2026-12-11; parseable: yes)
- Access: walk-up (tickets online also); last admission: None; water-out: None
- Dated rules: homepage dated Christmas programme 21 Dec 2026-4 Jan 2027 seeded per date (21-23 Dec 06-07:45+10-19; 24 Dec 10-13; 25-26 Dec lukket; 27 Dec 10-17; 28-30 Dec 10-19; 31 Dec 10-13; 1 Jan lukket; 2-3 Jan 10-17; 4 Jan 06-07:45+10-19); adapter page Uge 52/53 tables + closure list corroborate (week-52 Saturday row conflicts with 26 Dec closure - homepage governs)
- Pools: Sportsbassin; Træningsbassin; Vandland; Baby/varmtvandsbassin; Spabad
- Price: {'adultSingleDKK': 65, 'scope': 'Voksen 16+ enkelt almindelig; morgen 52; børn3-15/pensionist 40 lead, under3 20 lead'}
- Accessibility: {'approach': '4 handicap p-pladser front, no thresholds/stairs forhal/hall, ramper from changing rooms; stairs up to spabad', 'lift/ramp': 'lift with låne badestol, mostly vandland, can mount at sportsbassin', 'changing/shower/WC': 'handicap toilet forhal+alarm, both changing rooms, handicap changing with lockers/baderum', 'assistance': 'låne badestol available'}
- Family: wellness 16+; deep sportsbassin only if swim 200m unaided; children 7+ correct gender changing; companion age unknown
- Sources checked: https://svommecenter.dk/aabningstider-priser/; https://svommecenter.dk/; https://svommecenter.dk/om-svoemmehallen/bygningen/; https://svommecenter.dk/om-svoemmehallen/wellness/; https://svommecenter.dk/om-svoemmehallen/hygiejne-regler/
- Gaps: træningsbassin depth/temp, baby pool temp, gym; photo URLs; Christmas Friday hours omitted in index
- Conflicts: Spa interval 5min/5pause vs 8min/8pause on same official page

### dk-lemvig-idraets-kulturcenter — Lemvig Idræts & Kulturcenter

- Status: open-public — Official site lists Svømmehal with 'Vandrutsjebanen er lukket på ubestemt tid' (slide closed indefinitely, hall not stated closed) and dated class programme in pool/warm-water pool (index). Public timetable not text-readable on official site.
- Hours source: https://lemvig-idraets-og-kulturcenter.dk/newlook/default.asp (checked 2026-12-11; parseable: js-only)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: 
- Pools: 25 m bassin; Varmtvandsbassin; Spa med massagedyser
- Price: None
- Accessibility: {'approach': 'unknown', 'lift/ramp': 'unknown — no water-access evidence', 'changing/WC': 'separate handicap changing room (VisitNordvestkysten)'}
- Family: Children's toys mentioned (tourism); age/supervision rules not read officially.
- Sources checked: https://lemvig-idraets-og-kulturcenter.dk/newlook/default.asp; https://www.lemvigik.dk/newlook/default.asp; https://www.visitnordvestkysten.dk/nordvestkysten/planlaeg-din-tur/lemvig-idraets-og-kulturcenter-gdk606637; https://lemvigik.dk/newlook/proc_liste.asp (class programme, index)
- Gaps: official public timetable; official adult price; last admission/water-out; babysim; steam; water lift; photos (no image URLs captured from official page)
- Conflicts: Aggregator price 45 kr (meerundhus, undated) vs 50 kr (saunologist); aggregator hours vs cylex differing Tue/Thu/Fri — none adopted; Slide: tourism lists slide as facility; official site says closed indefinitely — current closure governs

### dk-struer-svoemmehal — Struer Svømmehal

- Status: open-public — Official: 'Svømmehallen er nu åben igen… Alle faciliteter er tilbage i normal drift… fuld adgang til både bassiner, omklædningsrum og sauna' + 'åben for offentlig svømning'. Page updated 2026-12-02.
- Hours source: https://struerenergipark.dk/svoemmehal/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: Opkald fra bassin og sauna 20 minutter før lukketid
- Dated rules: {'dates': '2026-12-24', 'intervals': [[420, 540]], 'note': 'JUL OG NYTÅR: Torsdag den 24. dec. 07.00-09.00 BEMÆRK ÅBNINGSTID!!!'}; {'dates': '2026-12-25/2026-12-26', 'intervals': [], 'note': 'Lukket'}; {'dates': '2026-12-27', 'intervals': [[840, 960]]}; {'dates': '2026-12-28', 'intervals': [[1080, 1200]]}; {'dates': '2026-12-29', 'intervals': [[360, 480], [1200, 1320]]}; {'dates': '2026-12-30/2027-01-01', 'intervals': [], 'note': '30, 31 dec and 1 jan Lukket; herefter normalt åben'}
- Pools: Det store bassin; Det lille bassin
- Price: {'adultSingleEntryDKK': 48, 'child': '30 kr (3-15 år)', 'note': 'Official Priser; pensionist 48 kr'}
- Accessibility: unknown
- Family: Small warm pool for youngest; Tue 20-22 min 16 år. Child supervision rule not stated on page.
- Sources checked: https://struerenergipark.dk/svoemmehal/; https://struerenergipark.dk/sportscafe/; https://struerenergipark.dk/fitnesscenter/; https://struerenergipark.dk/kontakt/
- Gaps: babysim; steam/hotTub/spa; accessibility/lift; last admission; photos (none captured in text fetch)
- Conflicts: Destination Limfjorden (tourism) says closed in July and old prices 40/20 kr via hotel page — official current page (updated 2026-12-02) governs price 48/30; July closure not on official page, unverified seasonal note; Lanes 6 (baseline) vs 5 (places2swim)

### dk-snedsted-hallen — Snedsted Hallen

- Status: open-public — Official SVØMMEHAL page: normal public swimming hours + ticket prices, tickets in sportscaféen.
- Hours source: https://www.snedstedhallen.dk/SV%c3%98MMEHAL (checked 2026-12-11; parseable: yes (holiday hours in linked PDF, not read))
- Access: walk-up; last admission: None; water-out: None
- Dated rules: {'dates': 'summer holiday (sommerferien)', 'intervals': [[720, 960]], 'note': "'I sommerferien fra 12-16' — days not specified on page; seasonal, not closure"}; {'dates': 'Pinsen 2026 (past)', 'intervals': [[840, 1020]], 'note': 'ÅBNINGSTIDER PINSEN 2026 Lør-, søn-, og mandag 14 til 17'}
- Pools: 25 meter bassin; Varmtvandsbassin
- Price: {'adultSingleEntryDKK': 35, 'child': '20 kr', 'note': "10-turskort voksen 270 / barn 150 in price table; intro text says '10-turskort 300 kr' — conflict flagged"}
- Accessibility: unknown
- Family: Warm-water pool evenings/weekend; no age rule stated.
- Sources checked: https://www.snedstedhallen.dk/SV%c3%98MMEHAL; https://www.snedstedhallen.dk/FITNESSCENTER; https://www.snedstedhallen.dk/FERIESV%C3%98MNING (index)
- Gaps: pool depth/temperature; babysim/classes/slides/steam/hotTub; accessibility/lift; last admission/water-out; holiday PDF contents; photos
- Conflicts: 10-turskort: intro '300 kr' vs price table voksen 270/barn 150 — table adopted, flag for operator check; Centre/building hours on aggregators (06-22) are not swim hours — not used

### dk-sydthy-svoemmebad — Sydthy Svømmebad

- Status: open-public — Official åbningstider with general + holiday hours incl. Juleferien 2026; adult 55 kr.
- Hours source: https://www.sydthy-svbad.dk/abningstider (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: Vi kalder op alle dage 30 minutter før lukketid (ferie: Opkald 16.30)
- Dated rules: {'dates': '2026-12-18/2026-12-23', 'intervals': [[600, 1020]], 'note': 'Juleferien 2026, opkald 16.30'}; {'dates': '2026-12-24/2026-12-26', 'intervals': [], 'note': 'LUKKET'}; {'dates': '2026-12-27/2026-12-30', 'intervals': [[600, 1020]]}; {'dates': '2026-12-31/2027-01-01', 'intervals': [], 'note': 'LUKKET'}; {'dates': '2027-01-02/2027-01-03', 'intervals': [[600, 1020]]}; {'dates': 'holiday weeks (uge 7, påske, Kr. Himmelfart, pinse, uge 42, sommer uge 27-32 as listed)', 'intervals': [[600, 1020]], 'note': 'ferieåbningstider 10-17, opkald 16.30, with stillesvømning/morgensvømning exceptions as
- Pools: Det store svømme- og springbassin; Varmtvandsbassin; Babybassin; Undervisnings-/børnebassin; Grottebassin; Koldtvandsbassin
- Price: {'adultSingleEntryDKK': 55, 'child': '40 kr (1-13 år), under 1 år gratis'}
- Accessibility: {'approach': "'handicapvenlig svømmehal' (official)", 'lift/ramp': 'lift in varmtvandsbassinet only stated; other basins unknown', 'changing/WC': 'separate omklædningsrum for bårepatienter/users with up to two helpers'}
- Family: Happy Nappy tight swim pants required under 3; groups 10+ asked to notify arrival.
- Sources checked: https://www.sydthy-svbad.dk/abningstider; https://www.sydthy-svbad.dk/; https://www.sydthy-svbad.dk/praktiske-informationer (index)
- Gaps: Monday daytime: official general list gives only morgensvømning for store/varmt and omits Mon grotte — Monday daytime access unknown; gym; contact phone/email not captured; last admission
- Conflicts: Older/aggregator listings Mon 12-17/12-18, Tue 14-20 etc. vs current official general hours (Mon morning only, Tue 15-20) — official current adopted; Kurbad saunas/spa must not be attributed to svømmebad ticket

### dk-thyhallens-svoemmecenter — Thyhallens Svømmecenter

- Status: open-public — Official åbningstider alm. + jul 19. dec-3. jan; dagsbillet voksen 55 kr.
- Hours source: https://www.thyhallen.dk/aabningstider (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: Billetsalg lukker 30 min. før Thy Hallens svømmecenter lukker (entry cutoff, explicit); water-out: None
- Dated rules: {'dates': '2026-12-19/2027-01-03', 'intervals': [[540, 960]], 'note': 'Åbningstider i julen: åbent alle dage 09.00-16.00 (tirsdag til kl. 18.00); lukket 24/12-26/12 & 31/12-1/1'}
- Pools: 25-meter bassin; Familiebassin; Øvebassin; Soppebassin; Terapibassin; Udendørs årstidsbassin
- Price: {'adultSingleEntryDKK': 55, 'child': '40 kr (1-13 år); børn under 10 kun ifølge voksen 14+'}
- Accessibility: unknown
- Family: Children under 10 only with adult 14+; swimwear required; non-clean children badeble required.
- Sources checked: https://www.thyhallen.dk/aabningstider; https://www.thyhallen.dk/faciliteter/svoemmecenter; https://www.thyhallen.dk/faciliteter/svoemmecenter/sauna-og-saunagus (index); https://www.thyhallen.dk/faciliteter/velvaere (index); https://www.thyhallen.dk/priser (index)
- Gaps: cafe; accessibility/lift; water-out (only ticket-sale cutoff stated); outdoor basin season dates; photos
- Conflicts: Friday babysvømning 11.00-11.30 listed but Friday swim intervals are 06.30-07.30 & 15.00-20.30 — programme vs public hours unclear; Reception/fitness hours differ from swim hours — kept separate; Old aggregator hours/prices (50/35) superseded by official 55/40

### dk-bjerringbro-svoemmehal — Bjerringbro Svømmehal

- Status: open-public — Official åbningstider svømmehal/sauna&spa + walk-up tickets in café (morning: lifeguard).
- Hours source: https://bjerringbroip.dk/aabningstider/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: none published - Christmas programme searched across bjerringbroip.dk + official social/booking 2026-12-11, not found; 24/25/26/31 Dec + 1 Jan seeded unconfirmed
- Pools: 25 meter svømmebassin; Varmtvandsbassin; Børnebassin
- Price: {'adultSingleEntryDKK': 50, 'child': '40 kr børne-/pensionist (børn t.o.m. 14 år)', 'note': 'Swim+sauna&spa adult 125 kr, child/pensionist 115 kr; children under 16 sauna&spa only with adult; under 10 swim only with adult'}
- Accessibility: {'approach': 'handicapvenlige forhold (official)', 'lift/ramp': 'lift in varmtvandsbassinet; 25 m basin lift unknown', 'changing/WC': 'gender-separated handicap changing rooms with direct pool access, pusleborde/kravlegårde; companion rules from 1/9-2025 (disabled 40 kr swim, companion free)'}
- Family: Babysim changing facilities; swim belts/wings to borrow; under-10 accompanied.
- Sources checked: https://bjerringbroip.dk/aabningstider/; https://bjerringbroip.dk/bjerringbro-svoemmehal-for-hele-familien/ (index); https://bjerringbroip.dk/forkael-dig-selv-i-vores-sauna-spa-omraade/ (index); https://bjerringbroip.dk/babysvoemning/ (index)
- Gaps: gym; 25 m depth/temperature; last admission/water-out; holiday hours; photos (official pages not image-captured; browser.open 429 on family page, index used)
- Conflicts: Sauna scope: swim-only 50 kr vs swim+sauna&spa 125 kr — sauna not included in base swim ticket; Mon evening stillesvømning +15 restricts general family swim 18-21

### dk-skals-idraetscenter — Skals Idrætscenter

- Status: open-public — Official offentlig svømning table + billetpriser.
- Hours source: https://www.skalsidraetscenter.dk/svommehal/abningstider (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: Der kaldes op af vandet 15 minutter før lukketid
- Dated rules: {'dates': 'skolernes sommerferie', 'intervals': [[840, 960]], 'note': 'Mon-Thu also 19.00-21.00; Fri/Sat 14-16; Sun 09-11; i andre ferier normale tider'}; {'dates': 'lukkedage', 'intervals': [], 'note': '1. januar, Skærtorsdag, Langfredag, 1./2. påskedag, St. bededag, Kr. himmelfartsdag, 1./2. pinsedag, 24/25/26/31 december'}
- Pools: 25 m bassin; Varmtvandsbassin
- Price: {'adultSingleEntryDKK': 45, 'child': '35 kr under 15 år'}
- Accessibility: {'approach': 'svømmehallen i et plan, ingen niveauskift (official)', 'lift/ramp': 'adgang til begge bassiner via loftslifte (25 m + varmtvandsbassin)', 'changing/WC': 'damernes/herrernes omklædningsrum from billetsalg; accessible WC/changing detail unknown'}
- Family: Senior-only Fri 14-15; other family rules not stated.
- Sources checked: https://www.skalsidraetscenter.dk/svommehal/abningstider; https://www.skalsidraetscenter.dk/svommehal (index); https://skalsidraetscenter.dk/; https://skalsgf.dk/svoemning/ (index)
- Gaps: sauna/steam/cafe/gym/slides/diving; pool depth; last admission; email; photos (browser.open 429 on svømmehal page, index used)
- Conflicts: Lanes 6 (baseline svomning.dk) vs 5 (svømmetider aggregator); Building hours 06-22 aggregators are not swim hours

### dk-hammel-svoemmehal — Hammel Svømmehal

- Status: open-public — Official hichammel.dk public timetable + single tickets; Christmas dated hours published.
- Hours source: https://hichammel.dk/svoemmehal/ (checked 2026-12-11; parseable: yes (page opened live; timetable block itself index-only, stripped in text fetch))
- Access: walk-up; last admission: None; water-out: None
- Dated rules: {'dates': '2026-12-21', 'intervals': [[360, 480], [660, 900]], 'note': 'Juleferie'}; {'dates': '2026-12-22', 'intervals': [[660, 900], [1080, 1200]], 'note': 'Juleferie'}; {'dates': '2026-12-23/2026-12-27', 'intervals': [], 'note': 'LUKKET'}; {'dates': '2026-12-28', 'intervals': [[360, 480], [600, 900]], 'note': 'Juleferie'}; {'dates': '2026-12-29', 'intervals': [[600, 900]], 'note': 'Juleferie'}; {'dates': '2026-12-30', 'intervals': [[360, 480], [600, 900]], 'note': 'Juleferie'}; {'dates': '2026-12-31/2027-01-01', 'intervals': [], 'note': 'LUKKET'}; {'dates': '2027-02-26', 'intervals': [[1080
- Pools: 25 meter bassin; Varmtvandsbassin
- Price: {'adultSingleEntryDKK': 50, 'note': 'Enkeltbillet Voksen 50 kr.; Barn/Senior 40 kr.'}
- Accessibility: unknown - no lift/ramp/changing info found on official pages checked
- Family: Børn under 11 år skal være ledsaget af en voksen; blebørn svømmeble + Happy Nappy; varmtvandsbassin 34° godt til babyer
- Sources checked: https://hichammel.dk/svoemmehal/ (opened live 2026-12-11); https://hichammel.dk/faciliteter/ (index); https://hichammel.dk/ (index); https://hgfhammel.dk/svoemning/praktisk-information-til-medlemmer/ (index); https://favrskov.dk/borger/fritid-og-foreninger/fritidsaktiviteter/svoemmehaller (index lead)
- Gaps: photos: no image URLs extracted (open stripped/429 on follow-ups); reuse not assessed; accessibility unknown; 25m temperature not stated; Stillesvømning eligibility (age/quiet rules) truncated in index; lanes=6 from operator faciliteter page (6 startbaner) - good
- Conflicts: 

### dk-hinnerupbadet — Hinnerupbadet

- Status: open-public — Official hinnerupbadet.dk Offentlige åbningstider + entré prices; ferie hours + dated closures published.
- Hours source: https://hinnerupbadet.dk/abningstider/ (checked 2026-12-11; parseable: index-only: official page text via search index; browser.open hit 429/timeout, not live-verified)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: {'dates': '2026-12-19/2027-01-03', 'intervals': None, 'note': 'Juleferie ferieåbningstider (see rawText)'}; {'dates': '2026-12-23/2026-12-26', 'intervals': [], 'note': 'lukkedage'}; {'dates': '2026-12-31', 'intervals': [], 'note': 'lukkedag'}; {'dates': '2027-01-01', 'intervals': [], 'note': 'lukkedag'}; {'dates': '2027-02-15/2027-02-21', 'intervals': None, 'note': 'Vinterferie ferieåbningstider'}
- Pools: Det store 25 m bassin; Børnebassinet; Strandbassinet; Varmtvandsbassinet
- Price: {'adultSingleEntryDKK': 54, 'note': 'Voksenbillet fra 16 år kr. 54; barn 38; pensionist 44'}
- Accessibility: unknown - no lift/ramp/changing info found; ledsagerkort explicitly not accepted
- Family: Strandbassin 0-30cm, børnebassin, varmtvand 34°; babysvømning/tumlinge/familiesvømning hold
- Sources checked: https://hinnerupbadet.dk/abningstider/ (index); https://hinnerupbadet.dk/priser/ (index); https://hinnerupbadet.dk/faciliteter/ (index); https://hinnerupbadet.dk/wellness/ (index); https://hinnerupbadet.dk/babysvomning/ (index); https://hinnerupbadet.dk/kontakt-os/ (index)
- Gaps: photos: none extracted, reuse not assessed; accessibility/cafe/gym/hotTub unknown (silence); lanes=6 only from svomning.dk directory baseline, operator silent
- Conflicts: 25m depth: faciliteter 1.40-4 m vs older klubmodul hold text 1.20-4 m (1.20 likely stale)

### dk-egelund-svoemmehal — Egelund Svømmehal

- Status: open-public — BMI official Offentlig svømning Wed+Sat, tickets bought in hall cash/MobilePay.
- Hours source: https://bmi-egelund.dk/svomning/abningstider/ (checked 2026-12-11; parseable: index-only: official page text via search index; browser.open hit 429/timeout, not live-verified)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: 
- Pools: 25 m bassin
- Price: {'adultSingleEntryDKK': 30, 'note': 'Voksen fra 15 år 30 kr.; barn 4-14 20; pensionist 60+ 20; familie 60; under 3 gratis'}
- Accessibility: unknown
- Family: Familiebillet 2 voksne+2 børn 60 kr.; børnehold fra 3 år
- Sources checked: https://bmi-egelund.dk/svomning/abningstider/ (index); https://bmi.klub-modul.dk/offentlig (index); https://bmi-egelund.dk/svomning/tilmelding/ (index); https://bmi-egelund.dk/fitness/ (index); https://aarhus.dk/media/j5bek2ff/retningslinier-svoemmeundervisning-badning-vandaktiviteter.pdf (index, depth)
- Gaps: photos none extracted; sauna/steam/hotTub/slides/spa/accessibility/temperature unknown (silence); dated closures not retrieved; lanes=6 svomning.dk directory only
- Conflicts: 

### dk-lystrup-svoemmehal — Lystrup Svømmehal

- Status: open-public — Lystrup Svømning Momentet official offentlig svømning + VoksenMotion, single tickets at front desk; page updated 9. december 2026.
- Hours source: https://www.lystrupsvoemning.dk/offentlig-svoemning/ (checked 2026-12-11; parseable: yes (opened live; juleferie timetable is image juleferie-bred.png, dated hours not transcribed))
- Access: walk-up; last admission: None; water-out: None
- Dated rules: 
- Pools: 25-meters bassin; Varmtvandsbassin; Sansemotorik-/legeområde bassin; Spabad
- Price: {'adultSingleEntryDKK': 80, 'note': 'Voksne 16+ 80 kr.; børn 1-15 65; senior 60+ 75; familie 275'}
- Accessibility: Handicapvenlige omklædningsrum (2023 katalog); ledsager med ledsagerpas gratis i omklædning/bassin; water lift/ramp not stated
- Family: Børn under 7 i følge med voksen; blebørn svømmeble+Happy Nappy; legeområde; familiebillet 275
- Sources checked: https://www.lystrupsvoemning.dk/offentlig-svoemning/ (opened live); https://www.lystrupsvoemning.dk/momentet-lystrup-svoemme-og-aktivitetscenter/ (index); https://www.lystrupsvoemning.dk/saesonkontingent/ (index, cross-check hours); https://www.lystrupsvoemning.dk/boernesvoemning/ (index)
- Gaps: photos: page images are timetable png + shutterstock_97264445.jpg (stock, excluded); no venue photo URL verified; 25m temp/depth, lanes operator-silent (6 = directory); water access lift/ramp unknown; juleferie dated hours image-only
- Conflicts: Address: official site Lystrup Centervej 47b vs baseline catalogue Lystrup Centervej 256 - baseline likely wrong/stale; Ticket purchase: page fragment 'Skal købes online' vs text 'Billetten købes i frontdesken... kontant/kort/mobilepay'; Sat 15-17: only 25m stated closed; warm-pool continuity implied not explicit

### dk-tilst-skole-svoemmehal — Tilst Skole Svømmehal

- Status: open-public — TST Svømning offentligt åbent/gæstesvømning walk-up ticket from lifeguard, members and non-members; season-bound, closed holidays.
- Hours source: https://tstsvomning.klub-modul.dk/ (checked 2026-12-11; parseable: index-only: official page text via search index; browser.open hit 429/timeout, not live-verified)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: {'dates': '2026-08-10/2026-12-20', 'intervals': None, 'note': 'sæsonperiode GÆS1; lukkedage kalender not extracted'}
- Pools: 25 meter bassin
- Price: {'adultSingleEntryDKK': None, 'note': 'CONFLICT: klubmodul voksne 40 kr./børn 20 vs tst-tilst.dk voksne 30/børn+studerende 15'}
- Accessibility: unknown
- Family: Under 18 kun med forælder til offentligt åbent; 50 min pr billet
- Sources checked: https://tstsvomning.klub-modul.dk/ (index); https://tstsvomning.klub-modul.dk/cms/TeamEnrollmentAlt.aspx?TeamNameID=1420 (index); https://www.tst-tilst.dk/svoemning/offentligt-aabent/ (index)
- Gaps: photos none; most amenities/accessibility/temp unknown (silence); lukkedage not extracted; lanes=6 directory only
- Conflicts: Hours: tst-tilst.dk Wed 19-21 + Sat 11-12:50 only; klubmodul front adds Sun 9-10; team text variant Sat 10-13 + Sun 9-10 vs team schedule Wed+Sat 11-12:50; Price: 40/20 kr (klubmodul) vs 30/15 kr (tst-tilst.dk) - adult price left null

### dk-kjellerup-svoemmehal — Kjellerup Svømmehal

- Status: club-only — No walk-up single ticket: motionssvømning only via season MULTIKORT 499 kr (sep-apr), hold booking; familiesvømning season membership. Baseline note agrees.
- Hours source: https://kjellerupsvommeklub.dk/cms/TeamEnrollmentAlt.aspx?TeamNameID=610 (checked 2026-12-11; parseable: index-only: official page text via search index; browser.open hit 429/timeout, not live-verified)
- Access: member; last admission: None; water-out: None
- Dated rules: {'dates': '2026-09-14/2027-04-26', 'intervals': None, 'note': 'MULTIKORT sæson'}
- Pools: Hele bassinet (25 m)
- Price: {'adultSingleEntryDKK': None, 'note': 'No single entry; MULTIKORT 499 kr/season, familiesvømning 700 kr/household/season'}
- Accessibility: unknown; entrance via schoolyard glass corridor
- Family: Familiesvømning søndage season membership 700 kr/husstand; svømmeskole fra 5 år
- Sources checked: https://kjellerupsvommeklub.dk/motionssvoemning (index); https://kjellerupsvommeklub.dk/cms/TeamEnrollmentAlt.aspx?TeamNameID=610 (index); https://kjellerupsvommeklub.dk/forsiden (index); https://kjellerupsvommeklub.dk/aquafitness-flex (index)
- Gaps: photos none (baseline 0); pool lanes/depth/temp operator-silent (aggregator 4 lanes/25m not used; length from svømmeskole 'svømme 25 meter' + directory); amenities mostly unknown; Sunday family time current season unknown
- Conflicts: kjellerup.dk arrangør page lists Søndagssvømning/Fredagssvømning entre 20 kr Nov-Dec 2026 - not on club site; treated as unverified lead, could be public events contradicting club-only

### dk-them-svoemmehal — Them Svømmehal

- Status: open-public — Them Hallerne official Offentlige åbningstider svømmehal+wellness; Fri kuraften 15+ ticket variants.
- Hours source: https://themhallerne.dk/aabningstider/ (checked 2026-12-11; parseable: index-only: official page text via search index; browser.open hit 429/timeout, not live-verified (browser.open timeout on this URL, not retried))
- Access: mixed; last admission: None; water-out: None
- Dated rules: 
- Pools: 25 m svømme-/konkurrence bassin; Stort varmtvandsbassin; Børnebassin; Eventyrland 0-5 år; Spa bad 14 prs
- Price: {'adultSingleEntryDKK': 65, 'note': 'voksen 65 kr. (efterårsferie uge 42 official event page; ordinary price page not retrieved - verify)'}
- Accessibility: unknown
- Family: Eventyrland 0-5 år 34°, børnebassin 32°, familiesvømning fredag; kuraften fredag 15+ only
- Sources checked: https://themhallerne.dk/aabningstider/ (index; open timeout); https://themhallerne.dk/faciliteter/svoemmehallen/ (index); https://themhallerne.dk/events/efteraarsferie-i-svoemmehallen-uge-42/ (index, price); https://themsvoemmeklub.dk/cms/TeamOverviewProgramList.aspx (index)
- Gaps: photos none; jule dated hours not retrieved; ordinary adult price only from holiday event page; accessibility/slides/diving/steam unknown; lanes=6 directory only
- Conflicts: Friday evening overlap: Kuraften kun svømmehal 19-21:30 AND Kuraften wellness+svømmehal 18:30-22 both listed - likely alternating weeks, not stated in snippet; Address Frisholmvej 13 (operator) vs baseline 13B

### dk-aqua-forum — Aqua Forum

- Status: open-public — Forum Horsens official åbningstider Aqua Forum/50m/velvære + billetpriser; dated Christmas + 11.12.26 early close.
- Hours source: https://forumhorsens.dk/aqua-forum/aabningstider/ (checked 2026-12-11; parseable: index-only: official page text via search index; browser.open hit 429/timeout, not live-verified)
- Access: walk-up; last admission: Billetsalget lukker 40 min før lukketid (explicit); water-out: Der kaldes op af vandet 20 minutter før lukketid (explicit)
- Dated rules: {'dates': '2026-12-11', 'intervals': [[420, 1080]], 'note': 'lukker kl 18:00, Christmas Night 19:00 (ordinary Fri 07-19 assumed start)'}; {'dates': '2026-12-21/2026-12-23', 'intervals': [[420, 1140]], 'note': 'Juleferie Aqua Forum+velvære 07-19; 50m 07-10 + 15-19'}; {'dates': '2026-12-24/2026-12-26', 'intervals': [], 'note': 'Lukket'}; {'dates': '2026-12-27', 'intervals': [[480, 960]], 'note': '50m 10:30-16'}; {'dates': '2026-12-28/2026-12-30', 'intervals': [[420, 1140]], 'note': '50m 07-10 + 15-19'}; {'dates': '2026-12-31/2027-01-01', 'intervals': [], 'note': 'Lukket'}; {'dates': '2027-01-02/
- Pools: Motionsbassin 25m; 50 meter bassin; Morskabsbassinet 220m2; Babybassin; Udspringsbassin; Velværebassin; Spabad
- Price: {'adultSingleEntryDKK': 55, 'note': 'Enkeltbillet voksen 55; barn/pensionist 33; under 2 gratis; børn under 8 kun med badende voksen 18+'}
- Accessibility: Elevator på alle etager; motionsbassin rampe; velværebassin lift; flere bassiner ramper; 2 handicap- og unisex omklædningsrum (anvises i billetlugen); kørestole/rollatorer til rådighed
- Family: Babybassin 34°, puslerum med babybadekar/pusleborde/mikroovn, morskabsbassin; under 8 med voksen
- Sources checked: https://forumhorsens.dk/aqua-forum/aabningstider/ (index); https://forumhorsens.dk/aqua-forum/faciliteter/ (opened live); https://forumhorsens.dk/aqua-forum/billetpriser/ (index); https://forumhorsens.dk/aqua-forum/aktiviteter/babysvoemning/ (index); https://forumhorsens.dk/aqua-forum/aktiviteter/aqua-jogging/ (index)
- Gaps: photos none extracted; cafe/gym unknown (silence); 50m/velvære blank weekdays interpreted closed - confirm; depths mostly unstated
- Conflicts: 

### dk-braedstrup-svoemmehal — Brædstrup Svømmehal

- Status: open-public — Sportshallerne official svømmehallens åbningstider alle 3 bassiner + billetter; Christmas dated hours.
- Hours source: https://sportshallerne.dk/aabningstider-og-priser/ (checked 2026-12-11; parseable: yes (opened live; price labels/amounts split in text fetch, mapped by order - see conflicts))
- Access: walk-up; last admission: None; water-out: None
- Dated rules: {'dates': '2026-12-18', 'intervals': [[675, 765]], 'note': 'juleferie, aften lukket'}; {'dates': '2026-12-19', 'intervals': [[630, 855]]}; {'dates': '2026-12-20/2026-12-22', 'intervals': [[630, 855]]}; {'dates': '2026-12-23/2026-12-26', 'intervals': [], 'note': 'LUKKET'}; {'dates': '2026-12-27/2026-12-30', 'intervals': [[630, 855]]}; {'dates': '2026-12-31/2027-01-01', 'intervals': [], 'note': 'LUKKET'}; {'dates': '2027-01-02/2027-01-04', 'intervals': [[630, 855]]}
- Pools: 25 m bassin; Varmtvandsbassin; Børnebassin
- Price: {'adultSingleEntryDKK': 45, 'note': 'Enkelt billet voksen 45,- inferred from label/amount order (børn&pensionister 30, familie 130, under 2 0) - verify live'}
- Accessibility: Terapi-omklædningsrum handicapvenlige med ekstra greb og gelænder; bassin lift/ramp unknown
- Family: Pusleborde/badekar/kravlegård i omklædning; blebørn engangsbadeble+Happy Nappy; ung aften fredag uge 45-11
- Sources checked: https://sportshallerne.dk/aabningstider-og-priser/ (opened live); https://sportshallerne.dk/svoemmehal/ (index); https://horsens.dk/fritid/fritidogidraet/svoemmehaller (index); https://bsk-svoem.dk/cms/TeamOverviewProgramList.aspx (index)
- Gaps: photos none extracted; water access lift/ramp unknown; hotTub/spa unknown
- Conflicts: Price amount-to-label mapping reconstructed from split text order, not visually verified; Sauna Friday evening not listed although pool open 18:30-21; Christmas note says sauna tændt hele åbningstiden (that period); Tue pool to 17:15 but sauna to 17:00

### dk-bramming-svoemmehal — Bramming Svømmehal

- Status: open-public — Official svdk.dk timetable + single tickets; school-holiday variant published separately.
- Hours source: https://svdk.dk/aabningstider-bramming/ (checked 2026-12-11; parseable: js-only: browser.open strips times, search index of official page carries full text (index-only verification))
- Access: walk-up; last admission: Billetsalget slutter 40 minutter før lukketid; morgensvømning billetsalg slutter 07.30 (explicit, priser page); water-out: 20 min før lukketid (explicit)
- Dated rules: 
- Pools: 25 meter konkurrencebassin; Børnebassin; Varmtvandsbassin
- Price: {'adultSingleEntryDKK': 57, 'note': 'Voksen kr.57; morgensvømning voksen kr.55; barn 3-15 kr.38'}
- Accessibility: unknown
- Family: Børnebassin, varmtvandsbassin, babybadeble+tætsiddende bukser required; ice/sweets/baby pants sold at lifeguard cage; lifeguards circulate, not constant at all pools.
- Sources checked: https://svdk.dk/aabningstider-bramming/; https://svdk.dk/priser-bramming/; https://svdk.dk/om/; https://svdk.dk/holdtraening/; https://sepe.dk/bramming-kultur-fritidscenter/
- Gaps: depth/temperatures; accessibility lift/ramp/changing; cafe/gym/babysim scope; usable official photo URL (page images logo/illustration only in text fetch)
- Conflicts: Municipal oplev page mentions 3- og femmetervippe; operator lists 1m+3m only — operator used.

### dk-ribe-fritidscenter — Ribe Fritidscenter (Ribe Svømmebad & Wellness)

- Status: open-public — Official single tickets, wellness/saunagus booking, Dec 2026 timetable posters; pool at Seminarievej 25, centre Sportsvej 8.
- Hours source: https://ribefritidscenter.dk/svoemmebad/aabningstider-svoemmebad/ (checked 2026-12-11; parseable: image: timetable posters not text-extractable via browser.open; index-only aggregator hours NOT adopted)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: {'label': 'Jul 2026 poster', 'url': 'https://ribefritidscenter.dk/wp-content/uploads/2026/12/aabningstider_jul2026-722x1024.png'}
- Pools: 25 meters bassin; Børnebassin; Babybassin/soppebassin; Wellness varmtvandsbassin; Spabad; Årstidskar/koldtvandsbassin
- Price: {'adultSingleEntryDKK': 60, 'note': '16+ enkeltbillet 60kr from 1.9.2025; barn 3-15 30kr; baby 0-2 20kr'}
- Accessibility: unknown
- Family: Børne-/babybassin 32°, pusleområde; Mon evening 18+ only, Wed evening hall all ages, Thu evening hall closed.
- Sources checked: https://ribefritidscenter.dk/svoemmebad/aabningstider-svoemmebad/; https://ribefritidscenter.dk/svoemmebad/; https://ribefritidscenter.dk/svoemmebad/wellness/; https://ribefritidscenter.dk/svoemmebad/priser/; https://ribefritidscenter.dk/kontakt/
- Gaps: full ordinary hours (image posters); depths/25m temp; accessibility; steam; official photo URLs in text fetch
- Conflicts: Slide 45m operator vs 42m tourism; baseline address Sportsvej 8 vs pool Seminarievej 25; aggregator hours differ (17:00 vs 17:30 close, evening 21:00 vs 21:30) — not adopted.

### dk-roedding-centret — Rødding Centret

- Status: open-public — Official timetable 'Alle er velkomne', single tickets.
- Hours source: https://rcentret.dk/om-os/aabningstider/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: 15 min før lukketid (explicit)
- Dated rules: 
- Pools: 25 meter konkurrencebassin; Børnebassin; Helsebassin/varmtvandsbassin
- Price: {'adultSingleEntryDKK': 60, 'note': 'Voksen 60kr; 2-12år 40kr; 0-1år 15kr; saunagus +60kr'}
- Accessibility: {'approach': 'unknown', 'lift/ramp': 'unknown — no water-access evidence', 'changing/WC': 'handicapomklædning (dame) renovated Dec 2023; familieomklædning at end of helsebad'}
- Family: Children <12 with adult 18+; baby swim nappy+tight pants, 1200kr/hour closure fine; baby chairs/tubs/changing table; family changing.
- Sources checked: https://rcentret.dk/om-os/aabningstider/; https://rcentret.dk/aktiviteter/svoemmehallen/; https://rcentret.dk/aktiviteter/svoemmehallen/priser/; https://rcentret.dk/aktiviteter/svoemmehallen/babysvoemning/; https://rcentret.dk/aktiviteter/fitness/holdtraening/
- Gaps: depths/lanes official (6 lanes baseline/tourism); diving heights; water accessibility; official photo URLs
- Conflicts: Temp 27 vs 27.5 tourism; helsebad 34 vs 34.5 — operator ca. values used.

### dk-sportscenter-danmark — Sportscenter Danmark

- Status: open-public — Official day tickets reception, open all days; spa 18+ Mon-Thu 20-22.
- Hours source: https://sportscenterdk.com/information/aabningstider/ (checked 2026-12-11; parseable: yes (dated holiday variants also published, e.g. efterårsferie 2026))
- Access: walk-up; last admission: None; water-out: 30 min før lukketid (explicit)
- Dated rules: 
- Pools: 25 meter bassin; Vippebassin; Børnebassin; Varmtvandsbassin inde; Saltkar; Varmtvandsbassin ude; Årstidernes bassin
- Price: {'adultSingleEntryDKK': 70, 'note': '14+ hverdag 70kr / weekend 90kr; 0-13år 40/50kr'}
- Accessibility: unknown
- Family: Børnebassin 32° small slide/canoes/toys, climbing wall; spa 18+ Mon-Thu evenings.
- Sources checked: https://sportscenterdk.com/omraader/svoemmehal/; https://sportscenterdk.com/information/aabningstider/; https://www.visitvejen.dk/visitvejen/planlaeg-din-tur/sportscenter-danmark-svoemmehal-gdk849248
- Gaps: depths/lanes official; accessibility; official photo URLs in text fetch (tourism photos credited Sportscenter Danmark/LLBR, no direct URL extracted)
- Conflicts: 

### dk-billund-bad — Billund Bad

- Status: open-public — Official public timetable + single tickets; shared with clubs/institutions so limited hours. Mon/Wed hall closed except morning swim.
- Hours source: https://billund-bad.dk/aabningstider/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: closing time = whistled out, +15 min to finish (explicit; waterOut = stated close)
- Dated rules: 
- Pools: Hovedbassin 25 meter; Børneområde/soppebassin; Spabad wellness
- Price: {'adultSingleEntryDKK': 60, 'note': 'Voksen 60kr swim only; wellness 60kr; wellness+svømmehal 85kr; barn 0-14 30kr'}
- Accessibility: {'approach': 'unknown', 'lift/ramp': 'planned/funded 2026 per Nordea-fonden, unverified installed', 'changing/WC': 'sliding doors shower rooms in same grant'}
- Family: Børneområde soppebassin vandlegetøj, slide, diving boards; birthday packages.
- Sources checked: https://billund-bad.dk/aabningstider/; https://billund-bad.dk/billetpriser/; https://billund-bad.dk/svoemmehal/; http://billund-bad.dk/wellness/; https://nordeafonden.dk/det-har-vi-stoettet/tilgaengelighed-for-handicappede-i-billund-bad
- Gaps: depths/temps except spa; steam/IR official confirmation; babysim/gym; accessibility completion; photos
- Conflicts: Aggregators: Tue close 16:30 and Sun closed vs official Tue 17:30 Sun 10-15 — official used; morning swim omitted by some aggregators.

### dk-grindsted-svoemmehal — Grindsted Svømmehal (MAGION)

- Status: open-public — Official offentlig svømning timetable, tickets at lifeguard.
- Hours source: https://www.magion.dk/svoemmehallen/%C3%A5bningstider-i-magion-svoemmehal/%C3%A5bningstider-svoemmehal/ (checked 2026-12-11; parseable: yes); Christmas programme on parent page https://www.magion.dk/svoemmehallen/åbningstider-i-magion-svoemmehal/ (adapter extra verification page)
- Access: walk-up; last admission: None; water-out: 20 min før lukketid (explicit)
- Dated rules: Juleferie table verified exact vs seed (21 Dec-3 Jan; 24-26 Dec + 1 Jan lukket; varmtvand differs 22 Dec, seed follows 25 m column)
- Pools: 25m bassin 25x12.5; Legebassin 12x6; Opvarmet børnebassin/soppeområde; Varmtvandsbassin
- Price: {'adultSingleEntryDKK': 60, 'note': 'Voksen fra 16år 60kr; barn 2-15 30kr; baby 0-1 gratis; tickets at lifeguard'}
- Accessibility: {'approach': 'unknown', 'lift/ramp': 'siddende lift to varmtvandsbassin per 2019 Polio list (dated)', 'changing/WC': 'unknown'}
- Family: Children <8 with adult present (not necessarily in water); armbands/belts free; play/warm children's pools.
- Sources checked: https://www.magion.dk/svoemmehallen/; https://www.magion.dk/svoemmehallen/priser-klippekort-og-medlemskaber/; https://www.magion.dk/svoemmehallen/holdtraening/
- Gaps: sauna confirmation; hotTub/spa; current accessibility; photo captions/photographer
- Conflicts: Address 11A baseline vs 15 operator; sauna claimed by tourism, absent official; Tue close 18:30 official vs 18:50 aggregator.

### dk-vorbasse-svoemmehal — Vorbasse Svømmehal

- Status: open-public — Public hours/prices via partner camping + tourism; official vorbasse.dk timetable page renders empty in text fetch — status open-public but hours unverified from operator.
- Hours source: https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal/aabningstider.html (checked 2026-12-11; parseable: no: official page JS/empty in browser.open, index-only/partner hours conflict on weekend)
- Access: walk-up; last admission: None; water-out: 15 min før lukning per partner site (not operator-verified)
- Dated rules: 
- Pools: Svømmebassin 25x12; Børnebassin 9x7; Soppebassin 2x7
- Price: None
- Accessibility: unknown
- Family: Warm children's/paddling pools 31.9°, lifeguard in public hours per tourism.
- Sources checked: https://vorbasse.dk/sport-fritid/fritidscenter/svoemmehal/aabningstider.html; https://vorbassecamping.dk/svoemmehallen/; https://www.destinationtrekantomraadet.dk/destination-trekantomraadet/planlaeg-din-tur/vorbasse-svoemmehal-hyggelig-svoemmehal-med-plads-til-alle-naer-billund-gdk611679
- Gaps: operator hours/price (aggregator 50kr adult/25kr child not adopted); classes/babysim/diving/slides/steam; accessibility; photos; email
- Conflicts: Weekend hours swapped partner vs aggregator; centre building hours 05-22 ≠ pool hours.

### dk-agerskov-ungdomsskoles-svoemmehal — Agerskov Ungdomsskoles Svømmehal

- Status: club-only — School page: hall open Mon-Thu 21:00-21:30 for pupils; AUF (Agerskov Ungdomsforening) runs enrolled swimming classes there. No walk-up public timetable or single-entry price found on school/AUF pages; Tønder Kommune's pool list (updated 2 Oct 2026) lists Arrild, Skærbæk and Tønder halls but not Agerskov. School search-index text says sauna is open 'til alt offentlig svømning', i.e. public sessions
- Hours source: https://agerskovungdomsskole.dk/faciliteter/svoemmehal/ (checked 2026-12-11; parseable: no+no public timetable published; AUF enrolment/training times not in fetched text (JS/booking module), school page sections beyond intro only in search index (index-only))
- Access: club; last admission: None; water-out: None
- Dated rules: 
- Pools: 25 meter svømmebassin; Udspringsbassin
- Price: None
- Accessibility: {'approach': 'unknown', 'lift/ramp which basin': 'unknown — no pool lift/ramp stated', 'changing/WC': 'unknown'}
- Family: AUF: swimming for children from 5 years, special-needs classes often 1:1, teens 10-15; photography in the hall prohibited ('Det er ikke tilladt at fotografere i svømmehallen'). No public family walk-up info.
- Sources checked: https://agerskovungdomsskole.dk/faciliteter/svoemmehal/; https://agerskovungdomsskole.dk/fag-paa-au/svoemning/ (search index); https://auf.dk/idraetstilbud/svoemning/; https://www.toender.dk/aktiv-og-oplev/fritid-og-idraet/hvad-kan-du-gaa-til/sport-og-foreningsliv/ (search index); https://svomning.dk/haller/haller_info.php?id=255&tilf=111 (baseline directory, lanes)
- Gaps: public walk-up hours/price (none published); AUF class timetable/prices (enrolment module not in fetched text); pool depth, lanes operator-confirmation; accessibility approach/lift/changing; cafe, steam, hot tub, babysim, relax area; photos: none extracted from official pages; further browser.open hit 429 rate limit
- Conflicts: School index text 'sauna åben til alt offentlig svømning' vs no public timetable/price and absence from Tønder Kommune pool list — public access unverifiable, do not present as open-public; School page fetched text omits BASSINER/SAUNA section present in search index — those facts are index-only

### dk-arrild-svoemmehal — Arrild Svømmehal

- Status: open-public — Operator publishes public opening hours, single-entry prices (adult 60 kr, valid from 01-01-2025) and dated Christmas 2026 hours; listed by Tønder Kommune.
- Hours source: https://arrild-svoemmehal.dk/information/aabningstider/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: {'date': '2026-12-21', 'intervals': [], 'kind': 'swim', 'label': 'Lukket', 'restricted': None, 'note': None}; {'date': '2026-12-22', 'intervals': [[600, 720], [900, 1200]], 'kind': 'swim', 'label': 'Åbningstid', 'restricted': None, 'note': 'Sidste aftengus i 2026 kl. 18 & 18.45'}; {'date': '2026-12-23', 'intervals': [[900, 1080]], 'kind': 'swim', 'label': 'Åbningstid', 'restricted': None, 'note': 'Ingen stilleaften og saunagus'}; {'date': '2026-12-24', 'intervals': [], 'kind': 'swim', 'label': 'Lukket', 'restricted': None, 'note': None}; {'date': '2026-12-25', 'intervals': [[600, 960]], 'kind'
- Pools: 25 m bassin; Stort børnebassin; Tredje bassin
- Price: {'adultSingleEntryDKK': 60, 'note': 'Voksne 60 kr; children 3-15: 30 kr (homepage), 0-2: 10 kr; pensionist/student 65+: 45 kr; prices valid from 01-01-2025; family annual card 2026: 3300 kr'}
- Accessibility: {'approach': "'god plads til kørestole, hjælpemidler og ledsagere'; easy to get around whole hall (operator)", 'lift/ramp which basin': 'lift inside the hall to get into the water — which basin not specified', 'changing/WC': 'large fully accessible changing room reserved for guests with special needs, with vaskeleje and lift'}
- Family: Children under 8 only with an adult 18+; babies 0-3 must wear swim nappy + tight Happy Nappy (sold in cafeteria); children's pool 34°C; 107 m slide; children's birthdays offered.
- Sources checked: https://arrild-svoemmehal.dk/information/aabningstider/; https://arrild-svoemmehal.dk/information/priser/ (search index); https://arrild-svoemmehal.dk/faciliteter/; https://arrild-svoemmehal.dk/faciliteter/handicapvenlig/; https://arrild-svoemmehal.dk/faciliteter/badeland/; https://arrild-svoemmehal.dk/faciliteter/wellness/; https://arrild-svoemmehal.dk/faciliteter/babysvoemning/; https://arrild-svoemmehal.dk/aktiviteter/ (search index); https://arrild-svoemmehal.dk/faciliteter/aqua-fitness/ (search index); https://www.toender.dk/aktiv-og-oplev/fritid-og-idraet/hvad-kan-du-gaa-til/sport-og-foreningsliv/ (search index)
- Gaps: pool depths, main-pool temperature, operator confirmation of 25 m/6 lanes; third basin description; gym, diving boards (silence); last admission/water-out (not stated); which basin the hall lift serves
- Conflicts: Homepage price list: children 30-turskort 520 kr vs prices page 630 kr — adult single entry 60 kr agrees everywhere

### dk-skaerbaekcentret-svoemmehal — Skærbækcentret Svømmehal

- Status: open-public — Operator publishes dated ordinary hours 19.10.2026-20.12.2026, Christmas 2026 hours and single-entry prices (adult 16-64: 60 DKK incl. sauna/spabad/dampbad); listed by Tønder Kommune as Skærbæk Svømmehal.
- Hours source: https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: Opkald 15 minutter før lukketid (call-out 15 min before closing)
- Dated rules: {'date': '2026-12-21', 'intervals': [[600, 1020], [1140, 1260]], 'kind': 'swim', 'label': 'Åbningstid', 'restricted': None, 'note': None}; {'date': '2026-12-22', 'intervals': [[360, 480], [600, 1020], [1140, 1260]], 'kind': 'swim', 'label': 'Åbningstid', 'restricted': None, 'note': None}; {'date': '2026-12-23', 'intervals': [[600, 1020], [1140, 1260]], 'kind': 'swim', 'label': 'Åbningstid', 'restricted': None, 'note': None}; {'date': '2026-12-24', 'intervals': [[540, 780]], 'kind': 'swim', 'label': 'Åbningstid', 'restricted': None, 'note': None}; {'date': '2026-12-25', 'intervals': [[780, 1020
- Pools: 25 m bassin; Varmtvandsbassin(er); Børnebassin(er)
- Price: {'adultSingleEntryDKK': 60, 'note': 'Voksne 16-64: DKK 60,- incl. sauna, spabad og dampbad; children 3-15: 30; baby 0-2: 10; 65+/students: 45'}
- Accessibility: {'approach': 'Barrier documented Oct/Nov 2026: existing outdoor lift out of order, large staircase from handicap parking at entrances B/C, heavy doors with high thresholds at entrance C; municipal grant approved 5 Nov 2026 for new handicap lift + automatic level-free doors (news/municipal-case summary, not operator page) — completion unknown', 'lift/ramp which basin': 'unknown — no pool lift/ramp 
- Family: Children's basins, water cannons, massage jets, water toys, 53 m slide; pop-up baby swimming Fridays; family annual card 3300 DKK (2 adults + 4 children); holiday-house guests have free pool/fitness access in opening hours.
- Sources checked: https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/aabningstider-i-svoemmehallen; https://skaerbaekcentret.dk/aktivitetscenter/aktivitetscenter/svoemmehal; https://skaerbaekcentret.dk/aktivitetscenter (search index); https://skaerbaekcentret.dk/kontakt-1/skaerbaekcentret/aabningstider-2 (search index); https://www.toender.dk/aktiv-og-oplev/fritid-og-idraet/hvad-kan-du-gaa-til/sport-og-foreningsliv/ (search index); godadgang.dk Skærbækcentret (search index, accessibility lead only)
- Gaps: pool depths, lanes operator-confirmation, exact basin temperatures per basin; pool lift/ramp and accessible changing/WC; hours after 03.01.2027 (January table only lists 2-3 Jan in fetched text); last admission (only 15-min call-out stated); photos: none extracted from official pages; further browser.open hit 429 rate limit
- Conflicts: Aqua Gym text is internally inconsistent (Tue 09:00-09:45 vs Hold 1/2 08:30-10:00, plus a 1 Oct 2026 variant) — class times need operator confirmation; Ordinary hours are a dated period ending 20.12.2026, not an undated weekly pattern

### dk-toender-svoemmehal — Tønder Svømmehal

- Status: open-public — Operator (Tønderhallerne) publishes public opening hours incl. school-holiday pattern and entry prices (adult 60 kr from 15/10/2025); listed by Tønder Kommune.
- Hours source: https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/ (checked 2026-12-11; parseable: yes)
- Access: walk-up; last admission: None; water-out: None
- Dated rules: {'date': 'school-holiday weeks 42, 51-1, 7, 14-15, 26-32', 'intervals': [[360, 480], [720, 960], [1080, 1200]], 'kind': 'swim', 'label': 'Skoleferie mandag', 'restricted': None, 'note': 'Mon'}; {'date': 'school-holiday weeks 42, 51-1, 7, 14-15, 26-32', 'intervals': [[360, 480], [720, 960], [1080, 1260]], 'kind': 'swim', 'label': 'Skoleferie tirsdag/torsdag', 'restricted': None, 'note': 'Tue and Thu'}; {'date': 'school-holiday weeks 42, 51-1, 7, 14-15, 26-32', 'intervals': [[360, 480], [720, 960], [1080, 1200]], 'kind': 'swim', 'label': 'Skoleferie onsdag', 'restricted': None, 'note': 'Wed'}; {
- Pools: 25 meter bassin; Varmtvandsbassin; Børnebassin med lille rutsjebane; Udendørs spabad
- Price: {'adultSingleEntryDKK': 60, 'note': 'Voksen 60 kr, prices valid from 15/10/2025; student/pensioner 45 kr; child 3-15: 30 kr; baby 0-2 free with adult'}
- Accessibility: {'approach': 'operator: area made accessible for all, baby equipment and handicaplifte in changing rooms and hall', 'lift/ramp which basin': 'handicap lifts in changing room and in the hall — which basin not specified', 'changing/WC': 'family/handicap changing room reserved for disabled guests and parents with children over 6 of opposite sex; changing tables in changing rooms and by pool'}
- Family: Children under 12 must be supervised by companion over 18; under-3s (and older nappy users) must wear neoprene swim nappy pants; children's basin, slides, climbing wall; baby changing facilities.
- Sources checked: https://tonderhallerne.dk/svoemmehal-og-spabad/praktisk-information/; https://tonderhallerne.dk/svoemmehal-og-spabad/; https://tonderhallerne.dk/svoemmehal-og-spabad/babysvoemning/; https://tonderhallerne.dk/center/aabningstider/ (search index, cross-check); https://tonderhallerne.dk/fitness-velvaere/ (search index); https://www.toender.dk/aktiv-og-oplev/fritid-og-idraet/hvad-kan-du-gaa-til/sport-og-foreningsliv/ (search index)
- Gaps: main/children pool temperatures; last admission/water-out (not stated); which basin hall lift serves; Christmas/New Year 2026 dated hours (only Christmas 2025 post found; school-holiday weeks 51-1 pattern may apply but not dated-confirmed for 2026); current babysim schedule
- Conflicts: Babysim page announces restart 'Fredag d. 16/1/2026' — stale relative to 2026-12-11, current schedule unverified; Contact mail printed truncated as 'mb@tonderhallerne' on pool page vs info@tonderhallerne.dk elsewhere

