# Norway gap-fill round 2 — research 2026-12-08 (evening CET)

Research only, no GitHub writes. Method: browser.search + browser.open on official
municipal/operator pages only; widened beyond catalogue URLs (parent pages, subsites,
booking/timetable pages, PDFs, Facebook mirrors). Aggregators only as leads, never as
fact. Unknown stays unknown. Builds on round 1
(`../norway.md`, 2026-12-08/09) — this file records ONLY what round 2 re-checked,
resolved, corrected or newly found. Checked date for every fact below is 2026-12-08
(evening CET) unless stated. Catalogue ids below are from
`~/workspace/goals/voltura-swim-norway/hidden_files/no-venues.json` (216 venues);
Stranda symjehall is confirmed absent from that list — no id invented.

---

## 0. Round-1 corrections found in round 2

These change what round 1 recorded. Each is flagged where the venue is covered below.

1. **Råholt Bad (§11 round 1) — hours changed.** The main page (last changed
   16.11.2026) now says Mon 11:00–20:00, Tue–Thu 14:00–20:00, Fri 11:00–20:00
   (mornings Mon/Wed/Fri 06:30–08:30, Sat/Sun 09:00–17:00). Round 1 recorded
   Mon/Tue 10:00–20:00, Wed/Thu 10:00–15:00 from the same page. Either the page
   was re-saved 16 Nov with winter hours or round 1 read a cached copy. Current
   crawl (2026-12-08 22:23 UTC) is authoritative; the parser is built from it
   and throws on any change. The Tue–Thu 14:00 opening fits the school-swimming
   block (08:30–14:00) round 1 already recorded.
2. **Asker halls (§6 round 1) — ticket-sales rule is 1 hour, not 45 min.**
   Both the Holmen and Risenga pages now say "Billettsalg og inngang avsluttes
   én time før stengetid" (fetched 2026-12-08 22:22 UTC). Round 1's 45 min is
   corrected.
3. **Austevollbadet (§8 round 1) — rheumatism water gym is 19:00–19:45, as
   round 1 said.** A search snippet in round 2 showed 18:00–18:45; a direct
   read of https://www.austevollbadet.no/kurs-aktivitetar (2026-12-08 22:23 UTC)
   confirms 19:00–19:45. The snippet was wrong, not the page.
4. **Bøler bad (§3 round 1) — address is Bølerlia 3D, not 3B.** Official page
   (fetched 2026-12-08 22:22 UTC): "Bølerlia 3D, 0691 Oslo", phone 21 80 21 80,
   email postmottak@bym.oslo.kommune.no. Sauna opens 12:30 Mon–Fri confirmed.
5. **Risenga (§6 round 1) — Christmas week Wed 23 Dec public swimming ends
   16:30, not 17:30.** The weeks 52–53 25 m-pool PDF says "16:30–17:30
   Organisert trening – hele bassenget stengt for publikum" on Wednesday.
   Round 1's "21–23 Dec 09:00–17:30" is corrected for 23 Dec.

## 1. Pirbadet (Trondheim) — Sat/Sun 09:00 vs 10:00 RESOLVED, parser now publishes

**RESOLVED in favour of the visible page text: Sat/Sun 09:00–19:00.**
Sources: https://www.pirbadet.no/apningstider (re-fetched 2026-12-08 22:21 UTC) +
https://www.pirbadet.no/home (EN) + news post
https://www.pirbadet.no/nyheter/vi-endrer-pningstiden-p-lrdager-og-sndager-kl0900-1900
(all official, checked 2026-12-08; round 1 already gathered these, round 2
re-verified the live page still shows both values).

- The visible timetable still says Sat/Sun **09:00–19:00** (Mon/Wed/Fri
  06:30–21:00, Tue/Thu 12:00–21:00). The structured-data block on the same page
  still says Sat/Sun 10:00–19:00 (visible in the crawl's "Hours:" footer line).
- Resolution rationale (recorded for the parser): the visible timetable is what
  visitors see and what the operator edits; the 2022 news post explicitly
  documents the change to 09:00 ("Vi utvider åpningstiden og åpner allerede
  kl. 09.00"); the EN page agrees; every secondary source agrees on 09:00. The
  structured-data block is a stale Squarespace SEO block the operator evidently
  never updated. The round-1 verify-and-refuse parser is replaced in round 2 by
  a publishing parser that trusts the visible text and still throws on ANY
  change to it. The structured-data cross-check is removed, with this reasoning
  in the code comments.
- **Parser blocker found on the real page:** the page carries THREE blocks with
  weekday lines (pool hours, café hours, Christmas hours). The round-1 shared
  parser ("exactly one candidate paragraph") throws on the real page. Round 2
  refines the shared parser with a `blockHeading` option: the pool block is
  selected by its heading "Ordinære åpningstider badet". The café block
  (Mon/Wed/Fri 11:00–19:30, Tue/Thu 13:00–19:30, Sat/Sun 11:00–18:00; hot food
  ends 30 min before café closes) and the Christmas block are not parsed.
- Christmas (official, re-verified on the page): 23 Dec 06:30–16:00, 24–25 Dec
  closed, 26–27 Dec 09:00–19:00, 28 Dec 06:30–19:00, 29 Dec 10:00–19:00,
  30 Dec 06:30–19:00, 31 Dec 10:00–16:00, 1 Jan closed. Full coverage
  23 Dec–1 Jan. Last entry 1 h 15 min before closing (now modelled as an entry
  timetable, as the regular week is resolvable).
- Contact (re-verified): 73 83 18 00, firmapost@pirbadet.no, Havnegata 12,
  7010 Trondheim. Catalogue id `no-pirbadet`. Pool in catalogue: 50 m,
  27–28 °C; sauna, classes, café, diving tower, baby swim, relax area,
  accessible — already seeded.
- Still unknown: accessibility details beyond the catalogue, baby-swim schedule.

## 2. Horten svømmehall — FULLY FILLED (ordinary + Christmas), new parser

**FILLED.** Source: https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/
(official, last changed 02.12.2026, fetched 2026-12-08 22:22 UTC). Catalogue id
`no-horten-svommehall` (pools/contact empty in the catalogue — all of this is
new seed material).
- Pool: **25 × 12.5 m, 28.5 °C**, diving 1/3/5 m, slide, sauna. 1 hour bathing
  time; out of the water 25 min before closing; ticket sales end 1 h before
  closing. Closed all public holidays.
- Ordinary hours (official table, Dag | Type bad | Klokkeslett):
  Tue Morgenbad 06:00–08:30 + Fellesbad 15:00–19:00 + Voksenbad 19:00–21:00;
  Wed Morgenbad 06:00–08:30 + Fellesbad 12:00–17:00;
  Thu Morgenbad 06:00–08:30 + Fellesbad 15:00–19:00 + Voksenbad 19:00–21:00;
  Fri Fellesbad 15:00–21:00; Sat Fellesbad 10:00–15:00; Sun Fellesbad
  10:30–15:00; **Mon closed** (no row).
- Christmas 2026/2027 (official table, full coverage 24 Dec–1 Jan):
  24, 25, 26 Dec closed; Sun 27 Dec Fellesbad 10:30–15:00; Mon 28 Dec closed;
  Tue 29 Dec Morgenbad 06:00–08:30 + Fellesbad 15:00–21:00; Wed 30 Dec
  Morgenbad 06:00–08:30 + Fellesbad 12:00–17:00; 31 Dec closed; 1 Jan closed.
  Normal hours from Sat 2 Jan.
- Rules: children alone from swim-capable + 200 m (until 19:00 Tue/Thu/Fri);
  non-swimmers need an adult. Sauna + gym room (trimrom) 16+. Women/men swim
  sessions via "Aktiv i Horten" app / hvaskjer.horten.no. Rental via BookUp.
- Contact: hall **480 66 072**, duty phone 479 08 041, manager Kim Daniel
  Jensen <kim.jensen@horten.kommune.no>, 97 55 04 94.
- Prices (from 1.1.2026): adult 75 kr, child/pensioner/student 50 kr, family
  (5 pers.) 200 kr, clip card 10× adult 600 / child-honnør 400 / student 450.
- Still unknown: lanes count, hot tub (none mentioned), baby swim, classes.

## 3. Oasen svømme- og miljøsenter (Namsos) — FULLY FILLED, new parser

**FILLED.** Source: https://billett.oasennamsos.no/ (operator booking system,
fetched 2026-12-08 22:22 UTC — the page text DOES render, contrary to the
round-1 assumption that only a search crawl exposed it). Catalogue id
`no-oasen-svomme-og-miljosenter` (pools/contact empty in the catalogue).
- Facility: Mon–Fri 09:00–20:00, Sat–Sun 10:00–16:00.
- **Pool (Basseng): Mon–Fri 09:00–19:30, Sat–Sun 10:00–15:30.**
  **Saunas (Badstuer): Mon–Fri 09:30–19:45, Sat–Sun 10:30–15:45.**
  **Hot tub (Boblebad): Mon 10:00–19:15, Tue–Fri 09:30–19:15, Sat–Sun
  09:30–15:15.** Pool closes 30 min before the facility closes. Hot tub runs
  on the hour/half hour, 15 min at a time. Steam sauna currently has issues.
- Christmas 2026 (booking page): **23 Dec 09:00–12:00; 24–26 Dec closed;
  31 Dec closed; 1 Jan closed; otherwise normal.** The 23 Dec time is the
  facility time; the parser derives pool 09:00–11:30 from the stated "pool
  closes 30 min before the facility" rule — derivation documented in the code.
  "Ellers holder vi åpent som vanlig" covers 27–30 Dec and 2 Jan as normal days.
- Booking REQUIRED via the booking system; max 40 visitors; no door sales;
  everyone entering needs a ticket incl. non-bathers. Hydrohex water training
  from week 50 — Wed + Fri, 2 open groups max 15 pers, 14:00 and 14:50,
  signup behind reception.
- Contact: 74 21 90 40, oasen@namsos.kommune.no, Jarle Hildrums veg 6,
  7800 Namsos. Gym/training studio reopened 31 Mar 2026, included in entry.
- Still unknown: pool temps/lanes (50 m, warm pool 36 °C per chunk 3), baby
  swim, café current status, slide reopening date. Correction vs round 1: the
  municipal hours page is stale (still says café + gym closed) — do not use it.

## 4. Øygarden — all four public pools re-verified; three parsers built

**FILLED.** Source: https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/offentleg-bading/
(municipal, last changed 27.10.2026, fetched 2026-12-08 22:22 UTC). The page
lists four pools; hours follow the school calendar and pools are closed in
school holidays — so NO Christmas hours exist for any of them and every
Øygarden parser edition ends 20 Dec 2026. Out of pools 15 min before closing.
Prices (shared): child 50 kr, adult 90 kr per hour. Children swimming without
adults must be 12+ and swim-capable (200 m). Aktivitetskortet holders swim free
with a friend/guardian.
- **Straume terapibasseng** (`no-straume-terapibad`): Fri 16:00–20:00,
  Sat–Sun 10:00–15:00. Pool facts (official Øygarden therapy page,
  oygarden.kommune.no/…/terapibasseng-straume/): **12.5 m, ~33.9 °C average**,
  bubble corner, massage bench, massage jets, water-massage jet,
  counter-current system, **sauna 85 °C**, HC changing room. Contact: Øyane
  svømmeklubb, post@oyanesvomming.no, 476 43 583. Address Blombakkane 7,
  5354 Straume.
- **Hjeltefjorden Arena symjehall** (`no-hjeltefjorden-arena-svommehall`):
  Wed 17:00–21:00, Sat–Sun 10:00–15:00. Pool facts (Øyane svømmeklubb,
  oyanesvomming.no/offentlig-bading/ + svom.no + Asplan Viak project page):
  **25 × 12.5 m, 6 lanes, adjustable bottom to 3.6 m**, 1 m springboard + 3 m
  diving tower, heated children's pool, **sauna**, opened autumn 2020. Contact:
  Øyane svømmeklubb (same as Straume). Address Ternholmvegen 61, 5337 Rong.
  NOTE: the catalogue URL for this venue is the old path
  (…/fritid/offentleg-bading/) — the live page moved to …/idrett/offentleg-bading/.
- **Symjebasseng på Ågotnes** (`no-agotnes`): Tue + Thu 17:30–20:45. Contact:
  Bergen vest svømmeklubb, post@bvsk.no, 989 01 841. Address Hamramyra 10,
  5363 Ågotnes (Ågotnes skule). Pool length/lanes/temp still unpublished.
- **Stranda symjehall — new seed entry, NO catalogue id (confirmed absent
  from no-venues.json).** Hours (official, same page): **Tue + Thu family swim
  17:00–19:00, adult swim 19:00–21:00.** Address Tveitane 13, 5379 Steinsland
  (Stranda skule). Contact: Øyane svømmeklubb, post@oyanesvomming.no,
  476 43 583. Operator: Øyane svømmeklubb runs public bathing at Hjeltefjorden,
  Straume and Stranda (oyanesvomming.no); Vibeke Berge is badebestyrer at
  Stranda symjehall. Follows the school calendar; closed in school holidays.
  Pool length/lanes/temp, sauna/hot tub, baby swim, classes, accessibility:
  still unpublished anywhere found (searched 2026-12-08). Do NOT invent an id;
  the Øygarden parser pattern extends to Stranda once a seed id exists.
- Side find (same municipality, NOT one of the four): the therapy pool at Rong
  (Stranda skule) is **closed** — "NB! Terapibassenget på Rong er stengt"
  (oygarden.kommune.no, last changed 21.01.2026). Do not confuse it with the
  Straume therapy pool, which is open.

## 5. Frolandia (Froland) — ordinary hours confirmed in table form, new parser

**FILLED (ordinary hours).** Source: https://www.froland.kommune.no/frolandia/bad/apningstider/
(official table, fetched via search crawl 2026-12-08). Catalogue id
`no-frolandia-bad` (pools/contact empty in the catalogue).
- Ordinary hours (official table, Ukedag | Morgen | Kveld):
  Mon morning closed, evening **16:00–20:00 adult swim only** (therapy/warm
  pool closed, sauna open); Tue **06:30–11:00** + **15:00–20:00** (adult-only
  17:00–20:00, from age 17); Wed **09:00–11:00** + **15:00–20:00**;
  Thu **08:30–11:00** + **15:00–20:00**; Fri **15:00–20:00**;
  Sat/Sun **11:00–17:00**.
- Warm-water pool (not baby pool) occupied Tue 10:00–11:00, Wed 10:00–11:00 +
  15:00–15:30, Thu 10:00–11:00. Gym (separate hours): Mon 08:00–21:30,
  Tue 06:00–21:30, Wed 08:00–21:30, Thu 06:00–21:30, Fri 08:00–21:30,
  Sat/Sun 09:00–20:00. Children swim free Fridays. Café + shop + activities +
  membership on site. Pools (BarnasNorge, secondary): competition pool
  15.5 × 25.0 m, children's pool, therapy pool.
- Contact: Bad 37 50 24 05; Jomåsveien 33, 4820 Froland.
- Christmas 2026 hours: STILL not on the official hours page; BarnasNorge
  (secondary) says closed Mon, 1 Jan, 24–25 Dec, 31 Dec — not confirmed
  officially. Parser edition therefore ends 20 Dec 2026.
- Still unknown: pool temps, hot tub, baby swim, classes, accessibility.

## 6. Råholt Bad (Eidsvoll) — current hours differ from round 1, new parser

**FILLED (ordinary hours, current page).** Source:
https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/
(official main page, last changed 16.11.2026, fetched 2026-12-08 22:23 UTC).
Catalogue id `no-raholt-bad` (pools/contact empty in the catalogue).
- Ordinary hours (official table, Morgensvøm | Svømming):
  Mon 06:30–08:30 + **11:00–20:00**; Tue **14:00–20:00**; Wed 06:30–08:30 +
  **14:00–20:00**; Thu **14:00–20:00**; Fri 06:30–08:30 + **11:00–20:00**;
  Sat/Sun **09:00–17:00**.
- This DIFFERS from round 1 §11 (which recorded Mon/Tue 10:00–20:00,
  Wed/Thu 10:00–15:00 from the same page). See §0.1. The parser is built from
  the current text and throws on any change; Lenovo raw-HTML validation must
  confirm which reading is live. The stale sub-page
  (…/raholt-bad/apningstider/, last changed 22.03.2024) is NOT used.
- Ticket sales + entry end 30 min before closing; out of the building 30 min
  after closing; hours adjust in school holidays. Facilities: 25 m sports pool,
  wellness pool, children's pool, wellness department, atrium, café, swim shop,
  diving.
- Contact (NEW — email was unknown): **raholt.bad@eidsvoll.kommune.no**,
  reception 909 47 597, duty phone 474 95 521; Gladbakkgutua 4, 2070 Råholt.
- Still unknown: Christmas 2026 hours, pool temps, baby-swim schedule,
  gym (none mentioned).

## 7. Smia (Indre Fosen) — folkebad time confirmed, frequency still unresolved

**PARTLY FILLED.** Sources: https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/
(official municipal page) + https://leksvikil.no/svomming/folkebad-i-smia
(Leksvik IL — navigation only in the text crawl, no schedule extracted) +
https://infosen.no/hendelse?Id=2745963 (Indre Fosen foreningsportal) +
https://svom.no/svommehall/smia-svommehall (secondary). Catalogue id
`no-smia-svommehall` (pools already seeded: 25 m 27–28 °C, 12.5 m 32 °C,
diving tower — confirmed below).
- Pool facts (official municipal page): opened 2019; **25 m pool, 27–28 °C**,
  1 m springboard + 3 m diving tower; **12.5 m therapy pool, 32 °C** (can be
  raised to 35 °C for physio), adjustable depth; sauna usable; HC + companion
  changing rooms, wheelchair to borrow; toys, small slide, float equipment.
- Folkebad (official municipal page): **Sundays 12:00–15:00**, arranged by
  Leksvik IL; children under 10 / non-swimmers must come with an adult 18+.
  Prices (Leksvik IL 2025 post): adult 80 kr, honnør/student 70 kr, child
  4–17 yrs 50 kr, small child 0–3 yrs 30 kr, family 200 kr (2 adults + 3
  children); Vipps 750675.
- **Frequency STILL UNRESOLVED:** the municipal page says "Sundays 12:00–15:00"
  without saying every or every other Sunday; svom.no says every OTHER Sunday
  (even weeks) in the school year; the Leksvik IL autumn/winter 2025 post says
  every Sunday from 16 Nov. No current (Dec 2026) folkebad post was found.
  Do NOT seed a weekly slot until the frequency is confirmed.
- Pool is operating in Dec 2026: warm-water physio Thu 10 Dec 2026
  10:30–12:30 (Leksvik Helselag, foreningsportal) — proof of operation after
  the Apr–week 40 2026 savings closure. Leksvik IL training resumed (baby +
  pregnancy swim Tue, swim courses Mon/Thu, adult swim Mon/Thu evenings);
  swim leader Ingrid Hagen Aune, 482 06 009, leder.svomming@leksvikil.no.
- "Åpningstider – Alle dager mellom 08:00 og 21:00" on the municipal page is
  the Smia building's general opening, NOT pool hours — do not seed as swim hours.

## 8. Tingvoll svømmehall — re-checked: still closed, season page is stale

**RE-CHECKED 2026-12-08 22:21 UTC — closure stands; the season page does NOT
move the blocker.** Sources:
https://www.tingvoll.kommune.no/tjenester/natur-kultur-og-fritid/idrettshaller-og-svommehall/tingvoll-svommehall/
(official, fetched in full) +
https://www.tingvoll.kommune.no/aktuelt/pressemelding-fra-tingvoll-kommune-pavist-legionella.10155.aspx
(official press release, published 10.11.2026 10:24).
- The season page lists the PLANNED 2026/2027 season: autumn season opens week
  44, Tue 27.10.26, last day Sat 19.12.26; spring season Tue 5 Jan 2027 –
  Sat 6 Mar 2027. Hours Tue + Thu 17:00–20:00 (quiet adult swim 19:00–20:00);
  Wed + Sat group rental only. **The page mentions the legionella closure
  nowhere** — it is the pre-closure plan (the 27 Oct opening was the day after
  the 26 Oct closure). Do NOT treat it as evidence of reopening.
- The press release (10 Nov 2026) still stands: legionella in the shower
  systems of Tingvollhallen, the TBU gym changing rooms and the swim hall;
  showers closed, affected installations out of service, permanent remediation
  being established, control samples to follow; the municipality "planlegger at
  tiltakene … vil ha virkning innen 3 uker" (from ~10 Nov, i.e. ~1 Dec) — but
  NO reopening notice, no "documented safe" statement and no new opening date
  was found anywhere as of 2026-12-08. NRK 26 Oct: the hall opens only when
  documented safe. Status remains: **closed indefinitely until documented
  safe.** No parser, by instruction.
- New contacts: Tingvoll kommune **71 53 24 00** (phone hours 10:00–11:30,
  12:30–14:00); Røde Kors contact Trond Eri, tronder2@gmail.com;
  driftsleder Alf-Ivar Aslaksen, 958 78 467 (press release).
- Address: Skolevegen 28, Tingvoll barne- og ungdomsskole. Children/young
  people free entry (municipal prices); non-swimmers only with a swim-capable
  adult.

## 9. Grottebadet (Harstad) — Christmas extended, still incomplete

**PARTLY FILLED.** Sources: official event pages on grottebadet.no (search
crawl 2026-12-08) + https://grottebadet.no/2026/12/01/apningstider-i-juleferien-2/
(direct open 2026-12-08 — body text does NOT render; only the
camera-surveillance note + contact) + https://grottebadet.no/apningstider/
(direct open 2026-12-08 — NO timetable text at all; hours live in a calendar
widget). Catalogue id `no-grottebadet`.
- Christmas 2026 (official event pages, day-by-day):
  **23 Dec (lille julaften) 11:00–15:00; 24 Dec CLOSED ("OBS! Julaften
  (STENGT)"); 25 Dec CLOSED; 26 Dec (2. juledag) 11:00–18:00; 27 Dec
  11:00–18:00; 28 Dec 11:00–18:00; 29 Dec 11:00–18:00; 30 Dec 11:00–18:00.**
  New vs round 1: 24 Dec closed and 26 Dec 11:00–18:00.
  Still missing: **21, 22, 31 Dec, 1, 2, 3 Jan** — no event pages for these
  days were found/indexed; the news page says only "open most days
  21 Dec–3 Jan". Do not guess.
- Ordinary hours: STILL only secondary. New conflict on mornings: svom.no now
  lists Mon 16–21, Tue 16–21, Wed 16–22, Thu 16–21, Fri 14–20, Sat 10–18,
  Sun 11–18 (NO morning swim); the round-1 Facebook mirror (24/11/2026 post)
  listed Mon 06:30–09:00 + Thu 06:30–11:00 morning swim. Whether morning swim
  still runs is unresolved. Pool area must be left 30 min before closing
  (morning swim 15 min). Prices (official, valid from 1 Feb 2026): weekend/
  holiday single adult 268 kr, youth 10–15 yrs 177 kr, child 3–9 yrs 166 kr,
  family 2+1 632 kr (table partly extracted).
- Still unknown (official): ordinary hours text, pool temps/lanes from an
  official source, the six missing Christmas days. Needs a live-browser check
  of grottebadet.no/apningstider/ and the Christmas news page.

## 10. Austevollbadet (Storebø) — hours still secondary-only

**NO CHANGE on hours.** Sources: https://www.austevollbadet.no/opningstider
(official, contact only — no timetable text) +
https://www.austevollbadet.no/kurs-aktivitetar (official, direct open
2026-12-08 — courses table confirmed) + https://svom.no/svommehall/austevollbadet
+ https://exa.ai/library/place/25n1j1gmk5x (secondary). Catalogue id
`no-austevollbadet`.
- Hours conflict persists: svom.no Tue/Thu 16:00–20:00, Sat/Sun 11:00–16:00,
  Mon/Wed/Fri closed; exa.ai Fri 10:00–14:00, Sat/Sun 10:00–16:00, Tue/Thu
  16:00–20:00. No official hours anywhere. The operator itself points visitors
  to Facebook/Instagram for hours (Tysnesingen 2019 + Visit Norway listing).
  Needs a live-browser check of the JS hours page or Facebook.
- Courses (official, direct read): water gym pensioners Tue 11:45–12:30;
  water gym Tue 18:30–19:15; pregnancy water gym Tue (own course, no time in
  table); **rheumatism water gym Wed 19:00–19:45** (round 1 confirmed — see
  §0.3); Tabata Thu 18:00–18:30; Aufguss sauna sessions with sauna master.
  Austevoll IK swim training Mon 15:00–19:00 + Wed 16:00–19:00 (members only).
- Pools (official): 25 m, 6 lanes, 28 °C; therapy pool 32 °C. Sauna with sea
  view. Temp conflict (unresolved): operator 28/32 °C vs Austevoll IK
  27/31 °C. Still unknown: official hours, Christmas hours, hot tub, gym,
  baby swim, accessibility details.

## 11. Polarbadet (Bardufoss) — ordinary hours still unresolved

**NO RESOLUTION.** Sources: https://www.polarbadet.no/ (official, re-fetched
2026-12-08 21:55 UTC — Christmas hours re-confirmed, ordinary hours still
behind "Se våre åpningstider / Se ukeplan/kalender" JS links, no timetable
text) + https://www.globgov.com/NO/Bardufoss/156258967734641/Polarbadet
(Facebook mirror) + svom.no / BarnasNorge / enjoy.ly / exa.ai (secondary).
Catalogue id `no-polarbadet`.
- Secondary copies still disagree and now span FIVE versions: svom.no
  Tue–Fri 16–20, Wed 10–20, Sat/Sun 11–17, Mon closed; BarnasNorge Tue 16–20,
  Wed 10–12 + 16–20, Fri 16–20, Sat/Sun 11–17 (no Thu); enjoy.ly Tue 16–20,
  Wed 10–12 + 16–20, Thu adult swim 19:30–22 only, Fri 16–20, Sat/Sun 11–17;
  exa.ai/Google Mon 08–15, Tue–Wed 09:30–15/20, Thu 09:30–18:30 + 19–22,
  Fri 06:45–09:00 + 15:30–20:00, Sat 11–17, Sun 10–17;
  norskesvommehaller.no Tue–Sun 11–17. None is the official week plan.
- New Facebook datapoints (operator's own posts, via globgov mirror):
  **Friday morning swim 06:45 exists** (01/10/2026 post: "vi har ikke
  morgenbad i morgen fredag i høstferien kl 0645" — i.e. normally there IS a
  Friday 06:45 morning swim); children's disco Fri 13 Nov 17:00;
  "Den store badedagen" Sun 20 Sep, open 10:00–17:00 (special day).
  The Google-hours version (Fri 06:45–09:00) is consistent with the morning
  swim existing, but Google hours are not an official source.
- Christmas 2026 (official, re-verified): ordinary hours until 22 Dec; closed
  23–26 Dec; open 10:00–15:00 on 27–30 Dec; closed 31 Dec + 1 Jan; ordinary
  from 2 Jan 2027. Price list is an image (priser.png) — not readable as text.
- Still unknown (official): ordinary hours, pool length/lanes/temp, baby-swim
  schedule, gym. Needs a live-browser read of the week-plan page.

## 12. Kippermoen (Mosjøen) — hours still secondary-only; svom.no fuller

**PARTLY FILLED.** Sources: https://svom.no/svommehall/kippermoen-idrettssenter
(secondary — now shows a fuller week) + official Vefsn kommune news (reopening
Feb 2026, Easter 2026 hours) + https://www.enjoy.ly/no/kippermoen-folkebad-467542
+ https://www.barnasnorge.no/aktiviteter/kippermoen-folkebad (stale) +
https://visithelgeland.com/no/product/kippermoen/. kippermoen.no itself still
yields no extractable text (fetch failed again 2026-12-08 — JS-only site, not
retried per instruction). Catalogue id `no-kippermoen-idrettssenter`.
- svom.no now lists: Mon "Ikke oppgitt", Tue–Fri 16:00–19:00, Sat/Sun
  12:00–17:00, and notes "rehabilitering 2025, gjenåpnet februar 2026".
  This aligns with the official Easter 2026 hours (Tue 31 Mar 16–19, Wed 1 Apr
  12–17, Sat 12–17). enjoy.ly still lists the OLD hours (Tue–Fri 15–20,
  Sat/Sun 12–18, morning swim Tue/Thu 06:30–08:30, Mon water gym 15:00 +
  19:00) — conflicts, likely pre-renovation. Visit Helgeland: "open all year
  except Mondays". BarnasNorge still shows the pre-renovation closure text
  ("stengt fra juni 2025 … gjenåpning forventes ved årsskiftet 2025/2026") —
  stale, ignore. Christmas: BarnasNorge's "closed 23–31 Dec" is from the
  pre-renovation page — not trusted.
- Reopening confirmed (official, Feb 2026): pools reopened after acrylic-coating
  renovation; full operation from that Friday. Pools closed weeks 27–28 2026
  for maintenance; centre closed week 26 (municipal news Jun 2026).
- Facilities (secondary): 25 m pool, children's pool, therapy pool, 37 m slide
  with timing; gym/training rooms + squash on site. Contact: 75 10 17 30,
  idrettssenteret@vefsn.kommune.no; manager Kjetil Hoff 901 71 017;
  Kippermovegen 30, 8661 Mosjøen. Facebook: facebook.com/kippermoen.
- Still unknown (official): current ordinary hours text, pool temps/lanes,
  sauna, Christmas 2026 hours. Needs a live-browser check of kippermoen.no
  or Facebook.

## 13. Holmen + Risenga (Asker) — weeks 52–53 PDFs read as text

**FILLED (Christmas weeks 52–53, 25 m pools).** Sources: official Asker kommune
pages (fetched 2026-12-08 22:22 UTC) + the weeks 52–53 PDF timetables, read as
text via the page links:
https://www.asker.kommune.no/contentassets/d6d9ffa8e1164306b6367e8218bb48b5/timeplaner/hol_25m_h26_u52-53_1208.pdf
(Holmen) and
https://www.asker.kommune.no/contentassets/3f0113860d264d25a1697e0282657f3b/timeplaner/ris_25m_h26_u52-53_1208.pdf
(Risenga). Both PDFs are dated/updated 08.12.2026. Catalogue ids
`no-holmen-svommehall`, `no-risenga-svommehall`.
- **Holmen 25 m pool, weeks 52–53:** week 52 — Mon 06:00–20:45, Tue
  06:00–20:45, Wed 06:00–17:45, Thu 24 – Sat 26 Dec closed, Sun 09:00–17:45;
  week 53 — Mon 09:00–17:45, Tue 09:00–17:45, Wed 09:00–17:45, Thu
  09:00–15:45, 1 Jan closed, Sat 09:00–17:45, Sun 09:00–17:45. Hydrohex
  sessions inside those hours (Tue 13:35–14:35, Thu week 53 13:35–14:20).
  Matches round 1's Christmas hours exactly.
- **Risenga 25 m pool, weeks 52–53:** week 52 — Mon 09:00–17:30, Tue
  09:00–17:30, **Wed 09:00–16:30 public** (16:30–17:30 organised training,
  whole pool closed to the public — see §0.5), Thu 24 + Fri 25 Dec closed,
  Sat 09:00–17:30, Sun 09:00–17:30; week 53 — Mon–Wed 09:00–17:30, Thu
  09:00–15:30, Fri 1 Jan closed, Sat–Sun 09:00–17:30. Obstacle course out
  Fri–Sun in these weeks.
- **No parser built (deliberate):** the PDF text extraction loses the lane
  colour coding (Publikum / Trening / Skole / Reservert), so the extracted
  segments are overlapping lane blocks, not a public-hours timetable — a
  strict parser cannot tell public-open from training-only segments from the
  text alone (e.g. Risenga's "20:45" fragments, Holmen's overlapping
  06:00–09:00 / 09:00–11:00 / 11:00–20:45 lane blocks). The pipeline parses
  HTML, not PDFs, and Sweden's PDF lane parsing (parseLanePdf) works from
  positioned text, not this jumbled extraction. Needs a Lenovo decision on
  PDF handling before any Asker parser is written.
- Other new facts: both pages now say ticket sales + entry end **1 hour**
  before closing (§0.2). Holmen prices (current): child 85 kr, adult 140 kr,
  honnør 105 kr, student 85 kr, shower+sauna only 80 kr; period cards listed.
  Risenga prices: child weekday 135 / weekend 155 kr, adult 185 / 200 kr,
  honnør 150 / 165 kr, student 135 / 155 kr; before-12:00 and last-hour
  tickets 115 kr (Mon–Fri, not school holidays). Risenga slides not switched
  on before 11:00 Mon–Thu (except holidays); obstacle course out Fri 14–15
  through Sunday, usually out all day in school holidays. Risenga ~1.7M
  visitors/year. Both halls' timetables updated 08.12.2026 (warm-water pool
  weeks 50/51/52–53, 25 m pool weeks 50/51/52–53, Hydrohex weeks 48–51/52–53).
- Still unknown: warm-water pool Christmas sessions, per-pool public hours in
  ordinary weeks 50–51, lanes for Risenga 25 m pool, emails (blank on pages).

## 14. Oslo municipal baths — still JS; Bøler re-verified

**NO CHANGE on hours.** Source: https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/boler-bad/
(official, fetched 2026-12-08 22:22 UTC). The "Åpningstid — Billettsalg"
section renders only the rule text (pool closes 30 min after ticket sales,
changing rooms 1 h after) — NO times. Facilities re-verified: 25 m pool,
0.9–1.8 m, **32 °C**, **6 lanes**; sauna opens 12:30 Mon–Fri; 1 HC changing
room, HC ramp, HC/pool lift, shower chairs; address **Bølerlia 3D, 0691 Oslo**
(§0.4); phone 21 80 21 80; postmottak@bym.oslo.kommune.no. Manglerud weekend
closing conflict (svom.no 09:00–17:00 vs BarnasNorge 09:00–16:00 vs
norskesvommehaller 10:00–16:00) and all Oslo Christmas hours remain unresolved.
Needs Lenovo raw-HTML validation of the existing `parseOsloPool`
(`data-ods-dat-*` attributes). No new parser.

## 15. Bergen municipal halls — no spring timetable yet; 22 Dec expiry stands

**RE-CHECKED 2026-12-08.** Source:
https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller
(search crawl 2026-12-08) + https://bergenaktuelt.net/bo-i-bergen/svommehaller-i-bergen/
(checked 2 Oct 2026, corroborates all five halls).
- The municipal page still shows the autumn 2026 season only (Garnes Sat
  10:00–14:00; Ortun training Wed/Sat/Sun + teaching Mon/Sat/Sun; Slåtthaug
  Tue/Thu/Sat/Sun; Stemmemyren Wed only; Åstveit Tue/Thu/Sat/Sun). **No
  spring-2027 timetable and no Christmas hours are published.** The existing
  Bergen adapter's 22 Dec 2026 expiry stands; re-review on Lenovo before
  22 Dec, capture the next season's timetable then.
- New detail: Garnes pool depth 100–310 cm (25 × 8 m, already known). New
  conflict noted: svom.no lists Stemmemyren Mon 16:00–21:30, Wed 08:30–14:30,
  Fri 16:00–21:30, Sat 09:00–14:30, Sun 10:00–14:30 — the official page says
  Wed only. Official wins; svom.no is stale/wrong here.
- Slåtthaug 17 Dec exception (public bathing from 19:00 instead of 18:00)
  still present on the page per round 1; not re-verified verbatim in round 2.

## 16. Barentsbadet (Kirkenes) — 27–30 Dec STILL unextractable

**NO PROGRESS.** Sources: https://sor-varanger.kommune.no/tjenester/kommunale-foretak/barentshallene-kf/anlegg-og-haller/barentsbadet/
(direct open 2026-12-08 22:22 UTC — renders as a stub with NO timetable text;
the tables live in a component the text fetch does not expose) + targeted
search crawl of the same page (2026-12-08). The ordinary-hours table is fully
confirmed again (Mon 19:00–20:30 adult 18+; Tue 06:00–08:00 + 15:00–20:00;
Wed 17:30–20:00; Thu 06:00–10:30 + 14:00–20:00; Fri 14:00–20:00, baby swim
unorganised 10:30–11:30; Sat 13:00–18:30; Sun 14:00–19:30; facility closes
30 min after bathing ends; café open from 12:00). The special-hours table
confirms: Sat 5 Dec 13:00–17:00; Sun 6 Dec closed; Sun 13 Dec (Julebad!)
13:00–19:00; Mon–Wed 21–23 Dec 13:00–19:00; 24, 25, 26 Dec closed;
**"Søndag t.o.m. onsdag" (27–30 Dec) — the row exists but its time cell is
still not extractable from any crawl**; 31 Dec + 1 Jan not visible. Needs a
direct read of the table (live browser on Lenovo). No parser.

## 17. Lustrabadet — Christmas hole persists; new conflicting signal

**NO CHANGE on the hole.** Source: https://www.lustrabadet.no/opningstider
(search crawl 2026-12-08) + https://www.sognasamla.no/arrangement/event-593904a2-f94d-4f86-8ae4-cac7e50d4702.
Catalogue id `no-lustrabadet`.
- Christmas schedule as published: 21–22 Dec 10:00–18:00, 23–25 Dec closed,
  28–31 Dec 10:00–18:00. **26–27 Dec are still not published.** The round-1
  verify-and-refuse parser stands (requireCoverage throws).
- Conflicting signal, NOT seeded: Sognasamla lists a "Bade-disco" family event
  at Lustrabadet on **25 Dec 2026, 18:00**, while the official page says closed
  23–25 Dec. Either the event is in the building while the pools are closed,
  or one of the two is wrong. Needs operator confirmation.
- Other: steam sauna ("Dampbadstova") out of order since 27 Nov 2026
  (driftsmelding on the front page). Week re-verified: Mon/Thu 15:00–20:30,
  Tue 10:00–20:30, Wed/Fri 06:30–08:30 + 12:00–20:30, Sat–Sun 10:00–17:00.
  Contact: reception 57 68 56 80, post@lustrabadet.no; Rådhusvegen 7B,
  6868 Gaupne. Warm pool 34 °C (official facilities page).

## 18. Hitrahallen — Christmas still image-only

**NO PROGRESS on Christmas.** Sources: https://www.hitrahallen.com/ +
https://www.hitrahallen.com/apningstider/ (search crawl 2026-12-08). The front
page still has only the heading "Åpningstider julen 2026" with no extractable
times (likely an image). Ordinary hours re-confirmed: swim hall Mon–Tue
closed, Wed–Fri 16:00–20:00, Sat–Sun 11:00–17:00; morning swim Wed
06:30–08:00. Bowling Mon–Fri 16:00–20:00, Sat–Sun 11:00–17:00; activity hall
Mon–Sun 08:00–20:00; gym (members) Mon–Sun 06:00–23:00. BarnasNorge
(secondary) says closed 1–2 Jan, 24–25 Dec, 31 Dec — not confirmed officially.
Needs an image read or live-browser visit. No parser. Catalogue id
`no-hitrahallen-svommebasseng`.

## 19. Lofoten Arena — Christmas still unpublished; hours re-verified

**NO CHANGE.** Source: https://www.lofotenarena.com/apningstider (search crawl
2026-12-08) + https://www.vestvagoy.kommune.no/samfunn-og-fritid/fritid-frivillighet/svommehall-lofoten-arena/
(municipal, last changed 07.05.2026). Ordinary hours re-verified verbatim
(Mon–Fri 16:00–19:00 family + 19:00–21:00 swimmers only; Tue 14:00–15:30
pensioners; Wed/Fri 06:30–08:00 morning swim; Wed 19:00–20:00 water aerobics;
Sat 10:00–17:00, Sun 11:00–17:00 family; ticket desk + café close 1 h before
the bath closes). **Christmas 2026 hours are still not published on the hours
page.** No parser change (round-1 parser stands, edition ends 20 Dec).
Municipal page confirms: arena opened 25 Oct 2025, owned by Vestvågøy kommune,
operated by Lofothallen AS, Idrettsgata 56, 8370 Leknes. Baby swimming courses
run (news: "Babysvømming 2 – nytt kurs starter 29. september"). Still unknown:
lanes, pool temps, diving/slide, Christmas hours.

## 20. Christmas 2026 — other halls (re-checked or newly filled)

- **Førdehuset (Førde).** Ordinary hours re-verified (fordehuset.no/symjehallen,
  search crawl 2026-12-08): Tue–Fri family 18:00–20:00 + adult 20:00–21:00;
  Sat family 10:00–16:00; Sun family 12:00–16:00; morning swim Mon/Wed/Fri
  07:00–08:45 (season/clip-card holders only). **Christmas 2026 hours STILL
  not published** — only the 2025 table is on the Familiebading page. New pool
  facts (svom.no, secondary): 25 m main pool, diving pool 1/3/5 m, children's
  pool ~32 °C with short slide. Ventilation problem persists ("litt kaldare …
  enn vanleg", waiting for spare parts). Thu 3 Dec: no public bathing (Førde IL
  Symjing 50-year anniversary). Catalogue id `no-fordehuset-svommehall`.
- **Frolandia.** See §5 — Christmas 2026 still unpublished officially.
- **Ankerskogen (Hamar).** Christmas 2026 hours STILL not found on the operator
  site (only a 2019 promo). Ordinary hours re-verified (ankerskogen.no calendar
  page): swim hall + water park Mon–Fri 10:00–21:00, morning swim Tue/Thu
  06:30–08:00, Sat–Sun 10:00–17:00. 50 m pool closed to 2027 re-confirmed
  (Koigen: "Ankerskogen badeland lør–søn 10–17. Badetid til 16:30.
  50-metersbassenget er stengt til 2027."). Catalogue id unknown to this file —
  not looked up; do not guess.
- **Kongstenbadet (Fredrikstad).** Christmas re-confirmed (fredrikstad.kommune.no):
  closed 24/25/26 Dec, 31 Dec, 1 Jan, and 4 Jan (staff lifeguard course);
  otherwise normal hours.
- **Ringeriksbadet.** Christmas re-confirmed (ringeriksbadet.no): closed 14–20
  Dec; 21 Dec 06:00–21:00; 22 Dec 08:30–21:00; 23 Dec 07:00–15:00; 24–26 Dec
  closed; 27–30 Dec 10:00–17:00; 31 Dec–1 Jan closed; normal from 2 Jan.
- **Horten svømmehall.** See §2 — full Christmas table filled in round 2.
- **Noresund svømmehall (Krødsherad).** Closed 24 Dec–3 Jan; morning swim Wed
  23 Dec cancelled; reopens Mon 4 Jan (round 1, not re-checked in round 2).
- **Flå kommune svømmehall.** Last swim before Christmas Fri 18 Dec 2026;
  reopens Tue 5 Jan 2027 (flaa.kommune.no, published 03.12.2026 — found in
  passing, not in the catalogue scope of this file).

## 21. Venues that remain truly unknown after round 2

Do not seed; re-check on the Lenovo machine (live browser) or by phone.

1. **Polarbadet — ordinary hours.** Five secondary versions disagree (§11).
   Needs a live-browser read of the JS week plan.
2. **Austevollbadet — official hours.** JS/shop page, no timetable text (§10).
3. **Grottebadet — official ordinary hours + 21, 22, 31 Dec, 1–3 Jan** (§9).
4. **Kippermoen — current ordinary hours (official)** (§12). kippermoen.no
   yields no text; svom.no is the best secondary (Tue–Fri 16–19, Sat/Sun 12–17).
5. **Smia (Leksvik) — folkebad weekly vs fortnightly** (§7). Time (Sun 12–15)
   confirmed; frequency not.
6. **Manglerud bad (Oslo) — weekend closing time.** Three secondaries disagree
   (§14). Official page gives no hours in text.
7. **Oslo baths — Christmas 2026 hours** (Bøler, Manglerud, Stovner). JS pages.
8. **Lofoten Arena — lanes, water temps, diving/slide, Christmas 2026** (§19).
9. **Hitrahallen — Christmas 2026 hours** (image-only, §18).
10. **Barentsbadet — 27–30 Dec times + 31 Dec/1 Jan** (§16).
11. **Lustrabadet — 26–27 Dec** (§17) + the 25 Dec Bade-disco conflict.
12. **Finnøy svømmebasseng + Rennesøyhallen — hall phone numbers** (round 1
    §25 — no hall-direct number exists on official sources; not re-checked).
13. **Førdehuset — Christmas 2026 hours** (§20). Only 2025 published.
14. **Frolandia — Christmas 2026 hours** (§5). Ordinary hours now have a
    parser; Christmas still unpublished.
15. **Ankerskogen — Christmas 2026 hours** (§20).
16. **Horten svømmehall — lanes count** (§2). Pool 25 × 12.5 m, 28.5 °C known;
    lanes not stated.
17. **Stranda symjehall — pool length/lanes/temp, sauna/hot tub, baby swim,
    classes, accessibility** (§4). Hours/contact/address known; the rest is
    genuinely not published online.
18. **Bergen — spring 2027 timetable + Christmas hours** (§15). Adapter
    expires 22 Dec 2026.
19. **Holmen/Risenga — warm-water pool Christmas sessions + ordinary-week
    per-pool public hours** (§13). Blocked on the PDF-parsing decision.
20. **Lanes/temps for most small municipal halls** — still unpublished anywhere
    found (e.g. Sofiemyr §13 round 1; Ågotnes §4; Finnøy/Rennesøy round 1 §25).
    Only a phone call or a visit would settle them.
21. **Sauna-only venues classification** (round 1 §26) — not attempted; product
    decision, not a research gap.

---
*Research notes only — no code, no catalogue/seed changes, no PR changes. All
facts checked 2026-12-08 (evening CET) unless dated otherwise in the text.
Where sources disagree, the conflict is recorded, not resolved by guessing.
Round-2 corrections to round 1 are listed in §0.*
