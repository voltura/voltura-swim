# Nordic visitor data: coverage and review

Run `node scripts/audit-nordic-hours.mjs --live` to inspect the published catalogue for Denmark, Finland, Iceland, Norway and Åland. Omit `--live` to inspect this checkout's reviewed seeds. `noPublicProgramme` is a discovery queue, not proof a facility is closed. Review seasonal sites, saunas, hotels, bookings and member-only activities separately. `staleRegularProgramme` identifies schedules to repair without replacing their last-good data.

## Goal and integration

Bring Denmark, Finland, Åland, Iceland and Norway up to Sweden's standard for the free Voltura Swim directory: pools, spas, day spas and saunas. Keep audited work in this branch in reviewable commits and leave main and the live catalogue untouched until the later merge. A listing is accounted for when the source supports its public, seasonal, restricted or closed status, or when the checked sources and the remaining uncertainty are recorded. Do not aim for a low unconfirmed count at the expense of accuracy.

## Source review

- Use Sweden's model: keep the evidence URL and check time on the specific programme, measurement or amenity. Check official parent pages, activity pages, dated calendars, booking pages and operator notices when a directory record is thin. Do not copy one branch's facts to another without an explicit operator statement.
- Read timetables in images and PDFs as well as HTML. For a manually read poster, record the exact original file and check that the authoritative page still advertises it. If the file changes or disappears, keep the last-good hours and their original timestamp. Review a new edition before extending validity. Do not apply a regular week to holiday dates when the source has not confirmed them.
- Keep public swimming, membership, booking-only access, last admission and leaving the water separate. An explicit closure is not an unconfirmed schedule. A booking link is not proof that booking is required.
- Record pool features at the correct section or basin. Keep spa and relaxation separate, list only verified pool dimensions and temperatures, and keep source silence unknown rather than no. Review official operator branding separately from facility photos, following the existing local asset map.

## Facility photos

Check more than the cover. Prefer distinct views that explain the facility, such as a basin, sauna, spa area, accessible entrance or exterior. Use reviewed photo entries with the original source, creator and licence or recorded permission. Attribution identifies a source; it does not replace permission. Avoid misleading old photos (date them when still useful) and photos centered on identifiable swimmers. Link to the public source gallery instead of embedding when reuse terms are unclear. Photo counts in the audit count distinct displayed URLs, not verified viewing angles or licence status.

## Next source batches

Use the report's source groups as leads, then regroup by the actual operator rather than treating a directory host as the schedule source. Denmark: Odsherred public-swim tables and further municipal batches; Finland: LIPAS operator follow-ups and Helsinki Service Map; Iceland: remote municipal pools and spa chains; Norway: municipal follow-ups and mixed public/club slots; Åland: distinguish hotel and member access from ordinary public admission. Re-measure after each batch without inferring access or amenities for unresolved facilities.


## Reviewed batches

| Batch | Newly covered on branch | What remains to review |
| --- | --- | --- |
| North coast, Denmark | Skagen public hours, Frederikshavn confirmed leisure and children’s basin hours, and Helsingør closure | Dated holiday sources; Helsingør reopening |
| Aktiv Aabenraa, Denmark | Rødekro and Tinglev public and dated holiday hours; Bov closure | Check regular hours after January; verify Bov reopening separately; confirm last admission before modeling it |
| First gallery additions, Finland and Iceland | Itäkeskus entrance and Stykkishólmur water slide, with source and credit | Look for recent, distinct views including pool access and sauna |
| Helsinki Service Map (Itäkeskus) | Entry cutoff 20:30, swim end 21:30, 50 m pool division at 20:00 or 18:00 Saturday; four dated closures; five pools, gyms, virtual aqua fitness and pool access details | 23 Dec hall hours only; 26 Dec Helsinki confirms open but no exact timetable found; 6 Jan unconfirmed. Verify a new edition before 8 Jan. |

### 10 December live checkpoint

All five markets were checked at 20:59 UTC (1,004 listings). The live audit reports **691** with no public programme (Åland 5, Denmark 196, Finland 285, Iceland 70, Norway 135) and **808** app-unconfirmed at that instant (5 / 225 / 323 / 85 / 170). Counts are different because stale, out-of-period and restricted schedules are not equivalent to a missing regular programme. The Itäkeskus patch corrects an existing Finnish programme and confirms two previously unknown amenity flags (gym and classes); it does not add a facility or count as a new regular programme. Denmark's six-facility release was already live.

**Odsherred queue:** [Asnæs](https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/asnaes/) and [Nykøbing Sj](https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/nykoebing-sj/) already have distinct public seeds through 20 Dec. The municipal tables distinguish public bathing from morning training and give one-hour last entry and approximately 30-minute swim exit. Nykøbing's secondary block groups weekends and holidays, but no dated end-of-year programme was found; do not extend that rule to dates like 24 or 31 Dec. [Vig](https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/vig/) lists morning training only, restricts non-independent swimmers, and advertises a monthly morning pass; ordinary public entry remains unconfirmed. All three operator pages have facility-level facts ready for a separate patch (sauna, accessibility scope, dimensions and temperatures).

**Odsherred visitor facts (10 December):** The three municipal pages confirm saunas, diving boards, adapted changing and a 27–28 °C main pool. Asnæs has an attached child area, not a second basin. Nykøbing adds a separate 32–33 °C warm basin and Vig a 31–32 °C one. Vig's access evidence is changing only; no entrance, pool lift or drop-in access is implied. Neither public hours nor holiday coverage changed in this patch.

**Pirkkola (10 December):** Helsinki’s [service map](https://palvelukartta.hel.fi/fi/unit/40774) identifies admission hours for the winter season through 30 May and a separate 30-minute swim period after admission ends. It explicitly gives 23 and 31 Dec 07:00–15:00 admission, and closures on 12, 24–26 Dec and 1 Jan. Other holiday exceptions are not assumed. The city distinguishes two lift-equipped basins from the inaccessible children’s basin and identifies the tower as club-only. The accessible shower/sauna reservation is not applied to ordinary swimming. Next Helsinki source: [Jakomäki](https://palvelukartta.hel.fi/fi/unit/40838) has public morning slots, distinct club/women-only reservations, and published Christmas closures; preserve those distinctions before wiring.

**Árborg visitor facts (10 December):** The two municipal pages confirm the pools at both Árborg pools — Selfoss has an 18 m indoor and a 25 m outdoor pool plus a children's pool with three slides and a wading pool; Stokkseyri an 18 m outdoor pool with a slide and a wading pool. Both confirm hot tubs (Selfoss hot and cold tubs) and re-source sauna and gym from laug.is to arborg.is. Selfoss adds adapted changing in both changing rooms and the World Class gym upstairs as a separate operator with shared reception; its indoor pool is a training pool, open to guests when no training is on. Sauna, gym and classes at Stokkseyri stay unconfirmed — not listed on the operator page — and its hours stay unknown in this patch; the wired Árborg hours adapter already covers both pools. Lanes and water temperatures are unpublished for both pools.

**Iceland visitor facts (10 December):** The draft reviewed the catalogue’s 149 existing venues; this does not establish 149 confirmed schedules. Preserve previously sourced basin measurements unless replaced by better evidence. Laugum and Ólafsvík now use the operators’ 25 m measurements. A steam room does not establish a dry sauna, and an operator page that omits an amenity does not prove its absence. The refresh independently reads current closure notices for Bjórböðin (temporarily closed; no reopening date announced) and Reykholtslaug (pool and gym closed for renovation; sports hall open). It preserves the previous data and check time when a notice cannot be verified. No opening hours were added in this batch. Grímsey winter hours remain unknown; its municipal pool phone number is source-gated in the refresh. Other proposed contact changes are deferred pending separate verification. The collector skips review timestamps in the future; verify those rows against the live feed after refresh. Urriðaholtslaug and Búðardalur remain separate venue-inclusion questions.
