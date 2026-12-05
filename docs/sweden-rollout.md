# Adding a swimming pool or timetable source

## Discovery and publishing

Include indoor pools and built outdoor pools where the operator, owner, municipality or swimming organiser confirms a way to swim. Seasonal admission, bookable swimming and memberships that individuals can buy or apply for qualify. A purpose-built seawater basin qualifies when a structure separates it from open water. Use `memberSwimming` when membership is the verified route for ordinary swimming and link to the membership terms. Describe verified drop-in or guest access separately when it exists. Natural bathing sites and pools reserved for pupils, residents or overnight guests fall outside the catalogue unless there is a separate qualifying way to swim.

1. **Identify the venue.** Check the [venue registry](../data/registered-venues.json) for the name, address and existing sections before adding a record. Preserve its ID when the operator changes so shared links and ratings still work. Confirm catalogue facts with a primary source. Use comparison directories to discover candidates. Record the physical municipality separately from the operator. When the spa and operator names do not already cover the hotel's verified name, add `hotel` to the main venue record for search. Co-located indoor and outdoor pools can have different seasons and hours.
2. **Verify what the hours mean.** Link the official facility page and the timetable for the verified access type. Distinguish public swimming, member swimming, lap swimming, classes, reception hours and last admission. Preserve age limits, booking requirements, dated exceptions and closures. A venue with verified access can be listed with opening status unconfirmed when the timetable cannot be read reliably. Keep member-only times out of public availability.
3. **Register and test the source.** Reuse a matching format in the [registered-venue importer](../scripts/registered.mjs). If the format needs new parsing logic, add a focused test with representative source content, an explicit Stockholm date and the expected public hours. The [dated municipal calendar test](../tests/swim.test.mjs) shows how to check that a one-week timetable does not repeat the following week. Run that example with `node --test --test-name-pattern="dated municipal calendars" tests/swim.test.mjs`.
4. **Preserve freshness.** A failed request or unreadable timetable must keep the original timestamp on any carried-forward hours. A successful fetch of an unrelated page, such as a maintenance notice, cannot confirm today's schedule.
5. **Record coverage separately.** Update the [municipality coverage registry](../data/coverage.json) with the official evidence and review status. Adding one venue does not establish that the municipality is fully covered. Resolve possible duplicates and outstanding public-access questions before marking a review complete.

Use `spaAmenityPages` when a spa or hotel describes visitor amenities on its official facility, FAQ or day spa page. Each entry lists the exact URL and the amenity keys reviewed for that facility. Check what day visitors can use and use a content selector or an evidence pattern if a page also describes hotel rooms, other properties or a separate facility. These sources refresh independently of admission, with their own check times.

Record spa classifications in [the spa inventory](../data/reviewed-spas.json) with the section ID and the official page for the spa or dedicated wellness area. When the spa is part of an existing listing, use its main section ID and record the spa's name so visitors can search for it. The linked spa page provides its admission details. Where the catalogue lists the spa as a separate section, classify that section, as at Spa Horisont and the Stora Blå family pool. [TanumStrand visitor information](https://tanumstrand.se/en/about-us/good-to-know/)

Run `node scripts/audit-amenities.mjs --release current --spas` to scan official pages for every catalogue section. Use `--catalog public/data/catalog.v1.json` in place of `--release current` to start from the checked-in catalogue. The report records matched text and source failures. Check the operator's wording and which bath the spa admission covers before recording a classification.

## Amenity audits

Run the audit from the collector checkout on Lenovo with the project's Node version. Capture the immutable release before it is pruned, or use a saved catalogue.

```sh
node scripts/audit-amenities.mjs --release current --batch batch.json --only-unknown > amenity-review.json
node scripts/audit-amenities.mjs --catalog baseline.json --compare candidate.json > amenity-diff.json
node scripts/audit-amenities.mjs --catalog baseline.json --conflicts > amenity-conflicts.json
```

A batch is a JSON array of facility IDs or objects with an `id`, optional `amenities` and optional `sources`. Amenity names are the keys in `src/model.ts`. Each source has a public HTTPS `url` and can include a verified document `heading` and a `sectionId`. For a multi-section venue, specify the section ID when supplying a heading. Use PDF page fragments such as `#page=3` for curated documents. Provide candidate URLs found through public search after looking at the registered and linked facility pages. The audit checks up to six source URLs per section, shares downloads and limits concurrent requests to each host. Reuse a saved batch with --only-unknown to skip already resolved filter values. The report includes the result under the actual facility filter plus the section evidence and any fetch error.

Review the original page for the facility, section, public access conditions and season or term. A keyword or candidate match is evidence to review. Record the decision and date in the saved batch report. Use the existing importer and its expiry when promoting a reviewed fact. For unresolved questions, compare the source fingerprints when a page changes, revisit at term or season announcements, or retry after 90 days. Limit public search to two targeted queries per question.

The conflict audit uses the catalogue’s notices and offer dates. It lists amenity matches already excluded by dated evidence and flags unscoped notices for review. Attach `unavailableAmenities` to a parsed notice when the operator confirms which amenities it affects. For reviewed registered-venue closures, `closureUnavailableAmenities` applies only while the normal parser confirms the closure. Check each venue’s independent services before adding an amenity to that list.

Before collector activation, check every changed result in the candidate diff, including lost matches, against the saved catalogue and source. Run the usual tests and build, then follow the [Lenovo collector release guide](../deploy/collector-release/README.md).
