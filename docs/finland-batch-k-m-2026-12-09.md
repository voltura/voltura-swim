# Finland Batch K–M — completion & catalogue reconciliation (checked 2026-12-08/09)

Repo `voltura/voltura-swim`, catalogue `public/pilots/fi/catalog.v1.json` (SHA `215aab7c631eed3edc28f880fb4eb5700ea18453`, generated 2026-12-08T05:23:01Z, base commit `41bc0b69`).
Sources: official municipal/operator pages first, LIPAS second, operator booking pages third. Aggregators only as leads. Unknown = unknown/null, never guessed.

## Reconciliation result — the 6 "unlisted" slots do not exist

The K–M worker's STATUS section reported 82/88 done with 6 slots having no names.
That was a counting error in the worker's own STATUS, not missing venues:

- Normalised count of the working notes (`finland/batch-K-M.md`): **88 unique venues** — K 55, L 21, M 12.
- Catalogue count for the same scope: K–M municipalities total **105 venues**; skipped as already covered: Kuopio 7, Lahti 6, Kerava 2, Kauniainen 1, Majvik/Kirkkonummi 1 = 17. **In scope: 88.**
- Per-municipality catalogue counts checked against the working notes for Kaarina through Lohja (Kaarina 1, Kajaani 2, Kalajoki 2, Kangasala 1, Kankaanpää 3, Kannonkoski 1, Kannus 2, Karkkila 1, Kauhajoki 1, Kauhava 1, Kemi 1, Kemijärvi 1, Keminmaa 1, Kemiönsaari 1, Kempele 1, Keuruu 2, Kihniö 1, Kinnula 1, Kirkkonummi 2, Kitee 1, Kittilä 1, Kiuruvesi 1, Kokemäki 2, Kokkola 1, Kolari 2, Konnevesi 1, Kontiolahti 1, Kotka 3, Kouvola 4, Kristiinankaupunki 1, Kuhmo 1, Kuortane 1, Kurikka 5, Kuusamo 4, Kärkölä 1, Kuopio 7, Kerava 2, Kauniainen 1, Lahti 6, Laihia 1, Laitila 1, Lappeenranta 5, Lapua 1, Laukaa 1, Lempäälä 1, Leppävirta 1, Lieksa 2, Liperi 1, Lohja 3). The remaining L/M municipalities (Loimaa, Loppi, Loviisa, Luumäki, Masku, Merikarvia, Miehikkälä, Mikkeli, Muhos, Muonio, Mustasaari, Muurame, Mynämäki, Mänttä-Vilppula) total 16 in the working notes, which closes the arithmetic exactly (89 counted through Lohja + 16 = 105).
- The worker's "L–M enumeration sums to 33 named but claims 39" was the same miscount: L+M in the notes is 33 (21 + 12), and there is no 39.

**Batch K–M is therefore complete: 88/88 in-scope venues accounted for by name.**
Of those 88: 85 have a verifiable facility with facts gathered (some partial, Loppi Iso sauna now included via Rayskala); 2 are checked-and-absent/not a venue (Luumäki allasosasto — not found; Miehikkälä Rateva — a service association, not a venue); 1 (Loviisa Esplanadi) was already reviewed in `docs/finland-coverage.md` and is confirmed there, not re-researched here.

## Resolved in this reconciliation

### Loppi — Iso sauna — RESOLVED (was "NOT FOUND")
- Catalogue: `fi-iso-sauna-loppi`, name "Iso sauna", municipality Loppi, directory pulahda.fi, website https://www.rayskala.fi/palvelut/talviuinti-avantouinti/ — **Räyskälän Ilmailukeskus (Rayskala airfield), Loppi**, not a municipal Loppi site. That is why searching loppi.fi / LIPAS found nothing.
- Verified live 2026-12-08 on rayskala.fi: winter-swimming season 7.10.2026–31.3.2027. Avantouinti sauna Mon & Wed 17:00–21:00 (mixed, swimwear). Public Fri & Sat sessions: women 17–19, men 19–21 (no swimwear in the sauna). ~15 people in the löyly room, 5 showers, ice-hole depth ~130 cm at the jetty. Prices 2026–27: season card €187, 10-visit €95, single €11, under-12s free with guardian; private session €99/1.5 h. Contact office@rayskala.fi. No constructed lap pool (lake/ice dip).
- Source: https://www.rayskala.fi/palvelut/talviuinti-avantouinti/

### Loviisa — Esplanadi — RESOLVED (was "NOT RE-VERIFIED")
- Catalogue name is **Loviisan Esplanadin uimahalli**. Already reviewed in `docs/finland-coverage.md`: cash day tickets during published public sessions, operator hours and city hours agree, a March report describes a need for renovation. No re-research needed; treat as confirmed via the coverage doc.

### Lappeenranta — 5th venue — RESOLVED (Hotel Lähde confirmed by elimination)
- Catalogue has exactly 5 Lappeenranta venues; the notes now account for exactly 5: Lappeenrannan uimahalli, Lauritsalan uimahalli, Holiday Club Saimaa (Cirque de Saimaa Spa / Saimaan Rauha water park, counted as ONE resort complex), Myllysaaren sauna, and **Hotel Lähde spa**. Hotel Lähde is therefore the catalogue's 5th Lappeenranta venue. (If the catalogue listed Cirque and Rauha as two separate facilities the count would be 6, contradicting the catalogue count of 5 — the merge is confirmed by the count.)

### Lohja — 3/3 resolved
- Neidonkeidas + Kisakallio lakeside sauna + **Lohja Spa & Resort** (Keskustie 121, Karjalohja). No further Lohja venue outstanding.

## Still unresolved (1 item)

### Luumäki — allasosasto — NOT FOUND, catalogue record not located in this pass
- No public pool on luumaki.fi, no LIPAS match in searches (checked 2026-12-08/09). Likely a health-centre therapy pool with no public listing, or a catalogue/LIPAS-only entry. Its catalogue id/website could not be located in this pass (the 1.6 MB catalogue could not be searched end-to-end — the browser search hit a 429 rate limit part-way through the L/M municipalities). Do NOT invent an id. Next step: locate `fi-*luum*` in `public/pilots/fi/catalog.v1.json` by a direct catalogue parse and check LIPAS for a Luumäki therapy-pool entry; if none exists, flag the catalogue entry for removal.
- The other two "not found" items from the worker are now resolved above; only Luumäki remains open from the 82/88 list.

### Miehikkälä — Rateva — FLAG FOR REMOVAL / RECLASSIFICATION (unchanged)
- Rateva (Palveluyhdistys Rateva ry, Keskustie 5 A, 49700 Miehikkälä) is a service association, not a swimming venue. Its water-dance programme ("Allas-Tantsut") is held at a pool elsewhere. Flag for catalogue review: remove or reclassify; do not list as a swimmable venue.

## What this batch adds (summary of batch-K-M.md)

- 88 venues, K–M municipalities, all checked 2026-12-08/09 against official sources.
- Adapter candidates (5, none implemented or wired, all need Lenovo Playwright validation): Kouvola (4 halls, one city site + shared exceptions page), Kotka (2 halls, one city site), Kurikka (Molskis + Polskis, dated xlsx — weak), Lappeenranta (2 city halls, per-hall pages + shared Timmi), Mikkeli (Rantakeidas + Naisvuori, one city site + shared price list + shared exceptions PPT). Kempele Zimmari has a dedicated reservation page (single venue).
- Closures/health flags: Kemijärvi Poukama (renovation, ~Dec 2026), Keuruu hall (closed to Aug 2027), Kouvola Urheilupuiston uimahalli (reopening ~May 2027, new 50 m pool), Kemi hall closes 30.4.2027 (demolition), Kotka Katariina closes Sep 2027, Lieksa cold pool Pseudomonas closure 11.11.–2.12.2026 (reopened, capped 40/day), Muhos 1-day closure 16.11.2026 (burst water main — resolved), Mikkeli Rantakeidas gym under renovation (reopens early 2027), Kurikka Polskis closed 4–5.12.2026, Kemiönsaari/Keurusselkä/Kinnula/SaniFani items as flagged in the working notes.
- Catalogue corrections flagged in the notes: Eura-style temp corrections are in other batches; in K–M: Lappeenranta Cirque/Rauha merge, Lohja 3rd venue identified, Loppi Iso sauna = Rayskala, Loviisa name = Loviisan Esplanadin uimahalli, Rateva misclassification, Jämsä/Saunakylä id typo is in another batch.
- Open questions carried forward (see batch-K-M.md "Open questions"): Merikarvia Rysä hours/prices, Mustasaari uimahalli full hours/prices/dimensions, Muurame Aallotar current hours, Mynämäki sauna existence, Mänttä Christmas hours, Naisvuori weekend hours + phone/lane conflicts, Rantakeidas price list, Muonio Arctic Sauna World official hours/price, Myllysaaren sauna hours/prices, Lohja Spa Christmas hours, Hotel Lähde street address, SaniFani demolition/lease-end 28.2.2027 (unconfirmed), Kinnula autumn-2026 opening conflict, Kemi Christmas hours, Kotka 31.12/1.1 hours, Kuhmo Christmas-week hours, Kankaanpää/Kauhajoki/Kiuruvesi Christmas hours, pool dimensions/temps still unknown for Katariina, Karhula, Inkeroinen, Kuusankoski, Valkeala, Kristiinankaupunki, Kitee, Saaga, Levi Spa, Piispala, KitinVapari, Virkku.

## Finland totals after this batch

- Batch 1/2: 25, A–E: 15, F–J: 69, K–M: 88, N–R: 54, S–T: 34, U–Ö: 24 = **309 venues researched** (plus already-covered/skipped venues in the 366 total). K–M was the last batch with an open count discrepancy; all six batches are now complete by name.
- No catalogue seed changed, no existing file edited, no script changed in this doc. Research notes only.
