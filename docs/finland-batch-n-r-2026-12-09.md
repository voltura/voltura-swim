# Finland batch research — municipalities N–R (54/54 complete)

Research-only documentation. **No catalogue seed changed, no existing file
edited, no script changed in this PR.** All facts were checked 2026-12-08
against official municipal/operator pages first, LIPAS (`api.lipas.fi`)
second, operator booking systems third. Aggregator sites (uinti.info,
huts.fi, saunahaaste, VisitFinland, etc.) were never used as evidence;
where one is mentioned it is labelled low-confidence/secondary. `unknown`
means checked and not published online — nothing was guessed. Every
per-venue entry in the working notes carries its source URL and checked
date.

This is the third Finland checkpoint PR. PR #3
(`finland-data-quality-2026-12-09`, draft) holds Batch 1/2 (Lahti, Kuopio,
Pori, Tampere, Jyväskylä, Turku), the LIPAS triage, the draft municipal
adapters and the Lenovo deployment guide. PR #4 holds batches A–E, K–M
(checkpoint), S–T and U–Ö. This PR adds batch N–R.

## Counts

- **Venues in scope: 54. Done: 54 (100%). Not done: 0.**
- Verified with an official source and hours confirmed: ~38 of 54. The
  other 16 are verified with partial evidence (season/hours not published
  online, or a single official page with limited detail) — see the
  per-venue Open Q lines in the working notes.
- No-online-source / weak-evidence (3): Kyrön maauimala (rental-only, no
  public sessions evidenced); Sauna Vitören (no hours/contact published —
  community island sauna); Puikkari — **conflict now closed, see below**.
- Excluded per scope: Pori (Batch 2) and the Oulu live-adapter pools
  (Raatti, Linnanmaa, Vesi-Jatuli). Oulu saunas stayed in scope.

## Key findings

- **Naantalin kylpylä (Naantali Spa):** 5 pools — outdoor 30 °C
  year-round (frost limit −15 °C), Roman pool 35 °C, exercise pool 30 °C
  (Hydrohex), hot tub 35 °C, therapy pool 27 °C; all 153 cm deep; no
  children's pool. 5 theme saunas; OLOfitness gym included in day ticket;
  pool bar. Day ticket adult 30 € Sun–Thu / 35 € Fri–Sat (3 h), pensioner
  10 €, child 4–12 y 9/13 €, family 60/78 €, hotel guests free. Hours
  (week 49): pools Mon–Thu 16–20, Fri 15–21:30, Sat 12–21:30,
  Sun 14–18; saunas+pools Mon–Thu 08–20:45, Fri–Sat 08–21:45,
  Sun 08–20:45; Fri–Sat 20–22 adults only. Christmas week not yet
  captured. Contact: 02 44 55 100, info@naantalispa.fi.
- **Nokian uimahalli:** fitness pool 25 m × 12.4 m, **6 lanes, 26 °C**,
  depth 1.1–4 m; diving tower 3 m + 5 m + 1 m springboard, diving hour
  Sat 14–15; children's pool 12 m 32 °C; wading pool 2.5 m 32 °C; hot tub
  34 °C; therapy pool 18 × 5 m 32 °C; cold pool (out of use). Saunas M/F
  ×2 (hot ~90 °C, milder ~70 °C), one wheelchair-accessible; bookable
  family sauna + fireplace sauna; gym included (15+); rollators loanable;
  lift; therapy-pool ramp. Christmas: 23.12 06–16, closed 24–26.12,
  31.12 and 1.1. Source: nokiankaupunki.fi (updated 6.10.2026) + LIPAS
  505917.
- **Rajamäen uimahalli (Nurmijärvi):** main pool 25 × 20.5 m, **8 wide
  lanes (2.5 m), 27 °C**, depth 1.8 m; children's pool 16.3 × 10.5 m
  32 °C; multi-purpose pool 10.5 × 8.5 m 32 °C, adjustable depth, pool
  lift; diving pool 11.5 × 10.5 m 4 m 27 °C; warm pool 32 °C; cold pool
  8 °C. Step-free access, dedicated sauna for disabled visitors. Hours
  Mon–Wed 06–21, Thu 10–21, Fri 06–21, Sat–Sun 10–19; 24.12 06–10.
  Contact: (09) 276 6720, asiakaspalvelu@rajamaen-uh.fi.
- **Pudasjärven Puikkari — reopening confirmed, conflict closed:** pool
  section reopened after renovation **13.10.2026** (official
  pudasjarvi.fi hours "from 13.10.2026"). Earlier suomi.fi (17.9.2026) /
  uinti.info "closed, no reopening date" notes are stale — no Lenovo
  check needed. Pools (operator): main 25 m, 6 lanes, 28 °C, depth
  1.3–4 m; teaching pool 29 °C; slide pool + slide; children's wading
  pool 30 °C; cold pool; hot tub; multi-purpose pool 30 °C. Sauna yes,
  gym yes (access card). Hours: Mon closed, Tue 06:15–09 + 12–20,
  Wed 12–20, Thu 06:15–20, Fri–Sat 12–18, Sun closed. Contact:
  040 826 6440, puikkari@pudasjarvi.fi. Open Q: Christmas notice contents
  only (linked notice not yet extracted).
- **Rovaniemi Vesihiisi:** pools (LIPAS) 25 m/6 lanes/27 °C, 25 m/26 °C,
  18 m/31 °C, 10 m/26 °C, 8 m/29 °C; sauna yes; hot tub yes; diving
  tower Mon/Wed/Thu/Fri 18:00, Sat–Sun 12:30 + 15:00, Tue closed; swim
  schools + baby/toddler swim; accessibility excellent (pool lifts,
  accessible changing/washing, shower wheelchair/rollator loan).
  Christmas: 23.12 08–15, closed 24–25.12, 26–27.12 10–16:30,
  31.12 08–15, 1.1 closed, 6.1 10–16:30.
- **Rovaniemi Santasportin kylpylä:** big pool 4 lanes 8 × 25 m (LIPAS
  25 m/4/27 °C), children's teaching pool 6 × 10 m, massage pool,
  hot-water pool 36 °C, cold pool 7–9 °C, round warm pool, hot tub 34 °C,
  slide; saunas M/F; pool lift + shower wheelchairs. Hours Mon–Fri
  14–21, Sat–Sun 12–19; morning swim Mon–Fri 06:30–08, Sat–Sun 07:30–09.
  Christmas 21.12.2026–8.1.2027: morning swim Mon–Fri 07:30–09,
  otherwise normal; candlelight swim daily in Dec 14–18:45.
- **Riihimäen maauimala:** outdoor, summer 2026 only. Pools 50 m/8 lanes
  25 °C, 25 m/8 lanes 25 °C + 10 m diving tower, teaching pool 26 °C,
  children's pool 26 °C, 75 m slide; guided aquafit, swim schools, baby
  swim. Hours Mon 06–21, Tue 13–21, Wed–Fri 06–21, Sat–Sun 10–18.
  Indoor hall closed for renovation over Christmas. 2027 season dates
  unknown.
- **Närpiön uimahalli:** big pool 25 m, 4 lanes, 27–28 °C, depth
  1.20–2.05 m; children's pool 10 × 6 m 27–28 °C; therapy pool 8 × 8 m
  32 °C (pool lift); hot tub 34 °C; sauna 75 °C + steam sauna; gym yes;
  cafe yes; guided + virtual aquafit, baby swim Sat 09–11 (therapy
  pool). Full Christmas hours published (closed 24–27.12, 1.1, 6.1).
- **Rauma — 7 city beach saunas on one municipal page:**
  Lillonkarin (free, Jun–Aug Tue+Thu 18–21, Sun 16–20),
  Noitajärven (2 €, cottage + two wood saunas), Pitkäjärven (free),
  Tenhonperän (free, not rentable) — all summer-only, closed over
  Christmas; 2027 dates open. Plus Marine Sauna (year-round, cafe, hot
  tub Fri–Sun) and the indoor hall + Makis outdoor pool.
- **Oulu saunas (5, not live-adapter venues):** Kesän Sauna (season ended
  3.10.2026, closed for winter); Koivurannan saunalautta (year-round,
  hot tub 4 €, cafe; Christmas: 23.12 JOULUSAUNA 12–20, closed 24–25.12);
  Lainesauna (floating wood sauna, hot tub, licensed bar); Olosauna
  (floating village sauna, cafe, Neurosonic); Hehku/Bastusauna (floating
  sauna, self-service PIN entry, **not accessible** — pier stairs).
- **Paimio Maauimalan sauna (Ankkalammen sauna):** lakeside sauna, lake +
  winter swimming; public sessions Mon 14–16, Tue 16–21:30, Wed 09–13,
  Thu 16–21:30, Sun 09–13 + 16–21:30; adult 3 €. Full Christmas hours
  published (closed 24–26.12, 31.12–2.1).
- **Ristijärvi Virtaala:** therapy pool; organised aquafit, baby swim
  from 3 months, swim schools; gym (free for Ristijärvi pensioners);
  cafe. Pool size/temp/lanes and sauna unknown; hours not on municipal
  page (weekly programme at virtaala.fi, not fetched).
- **Pietarsaaren Uimahalli:** operator data supersedes LIPAS (6 lanes).
- **Pöytyä Kyrön maauimala:** rental-only, no public sessions evidenced
  (weak evidence).
- **Parainen Sauna Vitören:** community island sauna, open to all
  archipelago users, free, no hours/booking/contact published; boat
  access only.
- **Ruokolahti sataman rantasauna:** renovated lakeside sauna, private
  rental only (20 €/h, self-service, ASIO booking); no public sessions
  evidenced.

## Catalogue URL changes found (3)

- Pirkkala Reipin sauna: old path 404 →
  `pirkkala.fi/toimipisteet/reipin-sauna/`.
- Puumala Niskalammen: old `/sauna-paivat/` redirects to homepage →
  `sahanlahtiresort.fi/aktiviteetit/saunapaeivaet`.
- Rauma rantasaunat: old `/liikunta/rantasaunat/` 404 →
  `…/liikuntatilat-ja-paikat/uimapaikat-ja-rantasaunat/`.

## Catalogue gap flagged

Rauma city owns **7** beach saunas but only 4 (+ Marine) are in this
batch — Kaljasjärven, Lapin (Puusaun, year-round) and Mantereenpään
rantasaunat are not in the catalogue. Check whether they belong in it.

## Adapter candidates (2)

- **Riihimäki (strongest):** indoor hall + outdoor pool on riihimaki.fi,
  stable tables.
- **Rauma (now confirmed multi-venue):** one municipal page
  (`rauma.fi/…/uimapaikat-ja-rantasaunat/`) covers the indoor hall + all
  7 city beach saunas; one adapter could cover the hall + the 4 batch
  saunas.

Both are candidates only: one adapter per city site, not per pool, and
**HTML selectors must be verified against live HTML on the Lenovo
publisher with Playwright before any adapter is wired** into
`scripts/prepare-nordic-catalogue.mjs` (see PR #3's Lenovo guide).
No adapter in this PR is wired, and no existing adapter guard was touched.

## Open questions

- Christmas hours not yet captured: Lainesauna, Olosauna, Hehku, Marine
  Sauna, Reipin ("to be confirmed later"), Käenkoski, Kairosmaja,
  Rantamakasiini, Puikkari (linked notice, not yet extracted), Naantali
  Spa, Rajamäki (full).
- 2027 summer-season dates for all seasonal outdoor pools and beach
  saunas.
- Virtaala hours (virtaala.fi, not fetched); Pukkila weekly open-swim
  timetable (separate schedule page).
- Rautalampi pool-length conflict (operator 8 m vs LIPAS 16.6 m).
- Raahe 23.12 start-time conflict (06:15 vs 07:45).
- Porvoo women's red-side steam sauna outage (secondary only).
- Pirkkala: municipality sought an operator for a NEW Reipin sauna
  (Apr 2026) — existing sauna still operating; flag for re-check.
- Kesän Sauna: email address not readable in the text fetch — flagged,
  not guessed.

## What this PR does NOT do

- **No catalogue seed changed** (`public/pilots/fi/catalog.v1.json`
  untouched). Pool facts, contacts and amenities in this document are
  research notes for the reviewed-seed path; applying them to the seed
  needs the schema decisions from PR #3 (validator lines for `lanes` and
  `reservationOnly`, `swimLength` vs `length` drift, accessibility detail
  storage, source-precedence rule) and a route for editing the 1.6 MB seed.
- **No scripts changed.** The draft adapters in PR #3 are unchanged; the
  2 adapter candidates above are not implemented or wired here.
- **No HTML selectors verified.** Every adapter candidate needs Lenovo
  Playwright validation against live HTML before wiring.
- **No live-publisher state verified.** Timers, last successful run per
  market and `publication.json` can only be checked on the Lenovo machine
  (see `docs/lenovo-finland-deployment.md` in PR #3).
- **Not covered here:** F–J (49/69 done at last checkpoint) was still in
  progress when this PR was opened — follow-up PR per city batch. K–M
  has 54 venues left (resume list in PR #4). Per-venue working notes for
  this batch are kept in the workspace and can be added under `docs/` in
  a follow-up if wanted.

## Method note

Sources in priority order: 1) municipal/operator official page,
2) LIPAS / national registry, 3) operator booking system. Aggregators are
leads only, labelled low-confidence/secondary when mentioned. Catalogue
URLs that were dead, changed or incomplete were replaced with the current
official page and the change noted per venue. Facts carry source URL +
checked date in the working notes; this document summarises them.
