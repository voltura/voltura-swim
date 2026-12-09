# Voltura Swim — Denmark school-pool triage + adapter re-review
Research only. No GitHub writes. Repo voltura/voltura-swim, commit 41bc0b69. All checks 2026-12-08. Aggregators used only as leads, never as fact.

## Task 1 — Triage of the 28 follow-ups + Hjortebro
Result: 1 public, 26 school/club-only, 2 unclear, 0 permanently closed. Sankt Annæ is school/club-only AND temporarily closed until Sept 2027.

- Århus Idrætshøjskole (IHÅ): school/club-only. Pool student facility 25x12.5m; Skovbakken: used daily by school and Skovbakken Svømning, rented in free hours — organised rental only.
- Bernstorffsminde Efterskole: school-only. Pool "eksklusivt tilgængelig for vores elever".
- Center for Sergent- og Maritim Uddannelse (CMS, Frederikshavn): school/club-only (military). Sea-rescue training basin for conscripts/sergeants. Only public access ever was a 2008 open-house demo.
- Gerlev Idrætshøjskole: school/club-only. Renovated pool reopened 19 Apr 2026 for students, course participants, clubs. No regular public opening, only one-off inauguration dip 19 Apr 16:30-17:30.
- Gymnastik- og Idrætshøjskolen Viborg: school/club-only. Pool school facility; Viborg booking portal lists basins for rent to approved associations only, lifeguard required.
- Gymnastikhøjskolen i Ollerup: school/club-only. Indoor 25m + outdoor pools, students/courses and local club. No public timetable/admission.
- Hasle Skole, Aarhus: school/club-only. IHF swim club uses facilities lent from Hasle school. Aarhus 4 public pools do not include Hasle.
- Hjerting Skole, Esbjerg: school/club-only. Esbjerg Svømmeklub season courses there.
- Hjørring Seminarium (now UCN Hjørring): school/club-only. S68 club season courses Aug-Dec 2026, enrolment. Hjørring Kommune pool list does not include it.
- Idrætshøjskolen i Sønderborg (IHS): school/club-only. 12x25m for students/diving courses, facilities also for rent. No public hours.
- Institut for Idræt (NEXS, Nørre Allé 51): school/club-only. HSK: "NEXS er en del af Københavns Universitet og er ikke en offentlig svømmehal." KU rents to clubs/associations with CVR.
- Metalskolen Jørlunde: school/club-only (course/conference guests). Pool guest activity during a stay. No public admission.
- Midtjysk Efterskole: school/club-only. Pool students in teaching/free time. Adult swimming via Ejstrupholm Motion & Fitness / Svømmeklub, login booking, winter only.
- Nørregårdshallen, Brøndby: school/club-only. Brøndby assigns pool to approved associations/schools; Vest Brøndby access by enrolment code. No public timetable.
- Oure Skolernes Svømmehal: school/club-only — re-check candidate. Gudme Svømmeklub monthly "Familie svømning" with single tickets, last held 4 Oct 2026, min 20 participants. Next event 6 Dec 2026 deleted, so no upcoming single-ticket session confirmed. Morning swimming season membership 950 kr/half-year. If new family-swim event posted, would qualify as public (limited).
- Sankt Annæ Svømmehal: school/club-only — CLOSED until Sept 2027. SvømKBH: "Benyttes af skoler, institutioner og klubber – ingen offentlig adgang". SAIF: closed for unplanned repairs (loose tiles) until Sept 2027, all holds cancelled, club moved to DGI-byen.
- Sorø Svømmehal / Helsebad: PUBLIC (limited, weekly). Operator helsebad.dk: "primært lejet ud til forskellige foreninger og klubber, men har også offentlig åben 1 gange om ugen, hvor alle er velkomne" and "I offentlig åbningstid er der afsat 2 baner til svømning", max 35 in water. Warm-water basin 24x12.5m, 31-33°C. Caveat: official site does not state weekday/time; aggregators say Wed 18:00-20:00 (unverified — do not publish as fact without confirmation).
- Sølystskolen, Egå: school/club-only. HEI Svømning / IF Lyseng club sessions, Selvtræner-fitness Saturdays (membership + 350 kr).
- Søndermarkskolen, Randers: school/club-only. VFB-Svømning season courses only, no drop-in.
- Søndervangskolen, Viby J: school/club-only. Aarhus booking document lists it as association-bookable, not among 4 public pools.
- Søndre Skole, Viborg: school/club-only. Viborg booking portal rents to associations, lifeguard required.
- Strandby Skole, Frederikshavn: UNCLEAR. Targeted search hit browser-search 429, not retried; no official source found, only directory listings. Needs fresh search next session.
- Svømmehallen ved Trongårdsskolen, Lyngby: school/club-only. Lyngby Svømmeklub teaches in 4 pools incl Trongårdens (25m, 5 banes), club enrolment only.
- Tirsdalsskolen, Randers: school/club-only. RgF season family swimming, Gudenaa kayak club Mondays, school use.
- Tovshøjskolen, Brabrand (now Stensagerskolen): school/club-only. Aarhus booking document, association-bookable, not among 4 public pools.
- UC Syddanmark, Esbjerg: school/club-only. Esbjerg Svømmeklub season courses + Dykkerklubben Esbjerg members Sundays 11-14.
- Uldum Højskole: school/club-only. Pool students ~1 hr/day plus teaching; also Uldum Skole and Idrætsforening.
- Vitaskolen Bohr, Esbjerg: school/club-only. School pool; Esbjerg Svømmeklub season courses + Safe Divers members.
- Hjortebro Svømmehal, Haderslev: UNCLEAR. No official access evidence, only directory listings. Still needs individual-access evidence.

Only Sorø is a new public candidate (weekday/time still needs confirming). Oure is nearest miss.

## Task 2 — Adapter re-review (draft only, no writes)
Scripts read at 41bc0b69: copenhagen-pool.mjs, odense-pool.mjs, nordic-public-hours.mjs (parseAarhusPool), prepare-nordic-catalogue.mjs (routing only; never refreshes contacts).

### Aarhus — VERIFIED, still matches, for Stadion + Lyseng
- Stadion: "Normale åbningstider" + Mon-Fri 07-14 + 15-21, Sat 08-17, Sun 09-17; "Billetsalget lukker 45 min. før lukketid. Vi kalder dig op af bassinerne 20 min."; "7. december er der kortbaner"; "16., 17. og 18. samt 21. december åbner svømmehallen først kl. 15.00"; Juleåbningstider 7 items, required keys 24,25,26,31 Dec, 1 Jan present.
- Lyseng: "Åbningstider" Mon 14-17, Tue 14-20, Wed 06-08 "(saunaen tænder først 07.45)", Thu 14-17, Fri LUKKET, Sat/Sun 13-17; Juleåbningstider per pool.
- Not re-verified live (rate-limited): Badeanstalten Spanien (incl Tue/Thu 18:00 adult-evening rule) and Gellerupbadet.
- Next edition must start 2027-01-04. No end date published anywhere — do not invent one. Pages list post-edition changes current parser ignores: Stadion closed 10 Jan 2027 (Midt Øst Cup) and short course 15-16 Jan 2027 (AGF klubmesterskaber). Next-edition parser must parse "Ændringer" list as dated exceptions instead of only hardcoded 16/17/18/21 Dec late-opening rule. Draft: startDate="2027-01-04", endDate TBD on review, Christmas block replaced by generic dated-exceptions parser, stadium exceptions extended with {"2027-01-10": []} and short-course flags 2027-01-15/16.

### KAI — AT RISK, needs raw-HTML check on Lenovo
- Status page matches exactly: Driftsinfo → "Normal drift"; both required notices verbatim ("Tirsdage åbner motionsbassinet først kl. 08", "Onsdage er Dalbassinet og Onsen lukket fra kl. 10 - 14").
- Hours page fetched text (kai.kk.dk/vand) contains NO "KAI holder åbnet hver dag kl. …" sentence and NO "Ændrede åbningstider over julen" section — only ticket/Wellness info. If raw HTML matches fetched text, parseKaiPool throws "Missing KAI regular public swim timetable" on next refresh. Possibly sentence moved out of <main><p> or removed. Verify raw HTML before changing regex. Also new: harbour pools "forventes at åbne primo 2027".

### Copenhagen — NOT directly verified on individual pool page
- Overview page contains 10+ tables whose last header is "Åbningstider", day rows and HH:MM-HH:MM / "Lukket" — table shape still matches. Parser requires exactly one such table in <main>, so reads individual pool pages, not overview; Bellahøj fetch failed with browser 429. Gap to close on Lenovo / next session. Tingbjerg special-case not re-checked.

### Odense — STRUCTURE UNCONFIRMED, data present
- Bolbro page text now shows week sections ("Uge: 49/50/51/52/53/1/2/3") with plain day lines ("mandag (30/11) 14:00 - 18:00", "Lukket") — no visible Bootstrap carousel. Parser requires #openinghour #week-carousel, .carousel-inner > .item first .active, .open-hours-day rows with .pull-right. Text extraction cannot prove/disprove those selectors; final Bolbro fetch failed with 429. Verify raw HTML on Lenovo before next refresh; if carousel gone, parser needs rewrite to week-section format. Data live: normal weeks Mon 14-18, Tue 06:30-19:30, Wed 14-18, Thu 14-17:30, Fri 06:30-19:30, Sat/Sun 08-17:30; Christmas weeks 52/53 08:30-17:30 with 24-26 Dec and 31 Dec-1 Jan closed; week 1 Mon 04/01 08:00-17:30.

### Draft code changes (report only — not applied)
1. Aarhus next edition (nordic-public-hours.mjs): replace startDate="2026-12-07"; endDate="2027-01-03" with startDate="2027-01-04" and endDate only when site publishes next window; replace hardcoded Christmas parser with generic Ændringer-list parser producing dated exceptions; keep 45-min/20-min ticket rule and Spanien Tue/Thu-18:00 adult-evening check; re-verify Spanien + Gellerupbadet live first.
2. KAI (copenhagen-pool.mjs): do not loosen regex until raw HTML checked. If opening sentence gone, replace main p regex with page's actual current element and add harbour-pool exception path for primo-2027 opening; keep Driftsinfo + two-notice checks unchanged.
3. Odense (odense-pool.mjs): if raw HTML confirms carousel gone, rewrite to iterate "Uge: N" sections (parse mandag (DD/MM) HH:MM-HH:MM / Lukket lines, derive each week's Monday from dates in lines), keep 3-week output shape and Lukket → [] mapping; keep prepare-nordic-catalogue.mjs Odense URL regex unchanged.
4. prepare-nordic-catalogue.mjs: no routing change needed for above; only add new branches following existing else if (bergen || stavanger || aarhus) pattern.

### Most valuable new municipal adapters (one per city site)
1. Sønderborg — Humlehøj Svømmehal (sonderborg.dk/kultur/svoemmehal/): public hours + Christmas hours published (Tue 06-07:45 + 14-20, Wed 14-16:30, Thu 06-07:45 + 14-21:30, Fri 06-07:45 + 11-16, Sat 08:30-16:30, Sun 09-13; closed 24 Dec-1 Jan, normal from 2 Jan 2027).
2. Esbjerg — Svømmestadion Danmark (svdk.dk/aabningstider-svdk/): Mon-Thu 06-21, Fri 06-18, Sat/Sun/holidays 09-18.
3. Hjørring — Vandhuset (hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser): full hours + prices, incl Thu 20-22 adult evening (16+).
4. Viborg — Viborg Svømmehal (viborgsvoemmehal.viborg.dk/aabningstider-for-svoemmehallen-og-varmtvandsbassin/): Mon 10-20, Tue 06-21, Wed 06-21, Thu 06-21, Fri 10-18, Sat/Sun/holidays 09-17, updated 12 Oct 2026.
Lower priority: Slagelse-Korsør (page structure not fully mapped). Not proposed: Randers Water & Wellness and Aalborg — not verified in this pass.

### Gaps / follow-ups
- Strandby Skole: re-run targeted search next session (429).
- Sorø: confirm weekday/time of weekly public opening with operator before publishing hours.
- Oure: re-check club event list for new family-swim date.
- Live re-checks owed: individual Copenhagen pool page (Bellahøj), Odense raw HTML, KAI raw HTML, Spanien + Gellerupbadet Aarhus pages.
