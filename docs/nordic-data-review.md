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
