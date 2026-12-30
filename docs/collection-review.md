# Collection review and worker handoff

The publisher continues on the existing systemd timers. Dot (Isaac) and Muse (Musse) are independent research workers. This tooling does not enable, disable or reschedule either worker or any publisher job.

## Reading coverage

The headline counts each facility with at least one swimming timetable once, including older and seasonal schedules. Availability is evaluated separately at the report time. A venue with uncertain entry can move to unconfirmed when a session begins or evidence expires. Overdue checks count sections. Filter coverage counts individual answers across sections. A confirmed no counts as known. Unknown can mean the venue never publishes that detail. Select a filter in the market review queue to see its gaps independently of hours. The summary JSON includes yes, no and unknown per filter. When using a previous snapshot, gained and lost count moves between unknown and a known answer, while changed counts reversals. These comparisons use matching section IDs.

Unassigned counts stored swim programmes without a collector or documented review. Manual reviews have a dated reason and remain visible after their deadline. Sections without any programme are a separate gap.

### Admission prices

A section counts as current while it has a published price checked in the last 24 hours. A scheduled check describes what the collector can verify. The timestamp shows what it actually verified. Compare the same market, section and field in `/research.json` before and after a release. Count new and resolved questions separately because older answers can expire during the comparison.

The Nordic collector distributes recurring price checks across 24 half-hour slots and repeats the cycle twice a day. Facilities that share a tariff can use one download. A reviewed price may appear with the exact time of its original check until its first scheduled renewal. A future tariff requires a check after it takes effect. Where an end date is known, the full display period must fit within that tariff.

For a changed Finnish price, review the complete operator article or the official link and its PDF or poster. Match the destination, old ticket, service, prices and conditions before updating the relevant entry in `scripts/fi-ticket-tables.mjs` or `scripts/fi-ticket-documents-reviewed.mjs`. Verify the next scheduled check, an altered price and a failed download. The latter two must leave the previous time intact. The equivalent checks for other markets live in the Norwegian and Icelandic ticket reviews and the Danish operator readers.

For OPPKOK, a normal download of each of the six Periode booking links returned the same empty application page on Lenovo. The reader in `scripts/oppkok-tickets.mjs` opens Chromium only for those exact links and that response. Check the visible service, conditions and prices for each link separately. Nausta has both shared and private bookings. The reader ignores changes to calendar dates, times and remaining capacity and stops if any other text changes.

## Windows dashboard

Start `node scripts/collection-dashboard.mjs` from the repository root with Node 26 and open [the local report](http://127.0.0.1:5187/). Only the computer running the server can connect directly. Keep the report out of public hosting and tunnels. Any local process with access to this port can read it. The server never starts jobs or writes to the publisher.

The button rechecks the published catalogues and reads recent receipts. Concurrent requests share a refresh. A 30-second cooldown limits downloads. Opening a report older than five minutes requests a fresh one. A failed release check retains the last complete report in memory and marks the response with X-Swim-Stale. Check the evaluation time. The server writes its own files in reports/collection-dashboard. Static audits have separate directories.

The optional git-ignored reports/collection-ssh.json contains ssh (executable path), key (identity file path only) and destination (user and host). Configure the SSH known host separately. Without this file or a connection, the published data is still available. Journal reads are limited to recent Swim refresh messages. The server correlates diagnostics by service invocation and URL path, discards the raw messages, and exposes categories for review. Shared paths and different query strings may match several sections. The queue is a starting point for reproducing failures. Transport success does not prove a parser worked.

The JSON endpoints are /summary.json, /registry.json, /queue.json and /history.json. History shows up to 48 SQLite receipts per market in the last day, bounded by 8,000 journal lines. A receipt follows a committed database write. A matching generation timestamp and facility count suggests the corresponding snapshot was published. Use the actual public release to verify fields. A newer candidate can still be awaiting upload. Counts of gains and losses on receipts compare two catalogues at the same instant. Static comparisons require --previous.

## Maintaining a source

The **Next 30 days** panel and the upcoming array in summary.json show the final published swim programme end date or an earlier recorded review date, in the market's calendar. Check the source before that date. Rolling timetables may extend on their own. An undated swim programme suppresses the end-date warning. A source may still have a review date. The list is advisory and does not change public availability.

Find the venue in the review queue. Expand the extra links or open **Find other sources**. The labels show fields and collector names where known. Search for the section ID, collector name or exact source in the repository. Check the original response and any redirects before changing parsing code.

| What changed | Start here | Keep the change small |
|---|---|---|
| A Swedish venue moved a page | data/registered-venues.json | Check hoursUrl, factsUrl and exceptionsUrl independently. Reuse an existing format. |
| A price or accessibility page changed | data/admission-sources.json or data/accessibility-sources.json | Check which field the page proves and keep unrelated timestamps intact. |
| Several venues use the same markup | scripts/registered.mjs or scripts/nordic-routes.mjs | Extend the matching format once. Scope it by venue and add a sibling regression test. |
| A Swedish timetable or exception rule changed | scripts/swedish-timetable.mjs and scripts/municipal-exceptions.mjs | Verify dates and public admission. Keep source-specific exceptions in their own module. |
| A Nordic filter or timetable is missing | scripts/nordic-filters.mjs or scripts/nordic-routes.mjs | Check the actual dispatch and the offline plan. Adding a reviewed seed alone does not schedule collection. |
| Only a dated notice can be verified | data/collection-reviews.json | Record a review date and reason. Keep temporary media URLs out of durable rules. |

For example, the Aquarena format has separate timetable, pool and admission pages. Locate the owning code and exercise the parser and transport without fetching a complete catalogue.

```sh
git grep -n -e solleftea-aquarena -e sollefteaAquarena -- data/registered-venues.json data/admission-sources.json scripts tests
node --test --test-name-pattern="Sollefteå" tests/batch-a.test.mjs tests/source-response.test.mjs
node scripts/audit-collection.mjs --market=se
```

For new formats, keep the parser close to a representative fixture, separate network access from extraction, and reuse the publisher's existing retry, validation and last-good logic. Add a changed-page test and check actual published evidence after deployment.

## Source discovery and follow-ups

Open **Find other sources** within a market, or read [discovery.json](http://127.0.0.1:5187/discovery.json) by market and section. The report lists known pages, the number of facilities using each URL, possible parent paths and other venues with the same nonempty operator name. It excludes direct fbcdn.net and cdninstagram.com media URLs from discovery. Check each lead independently. An operator name can be ambiguous, a parent path can be missing and a directory record can be the only known page. These leads do not change app data.

On the dashboard host, use an id from queue.json to defer a specific investigated issue. Example syntax follows.

```sh
node scripts/collection-followup.mjs TASK_ID YYYY-MM-DD "Pages checked, observed result and next step"
node scripts/collection-followup.mjs TASK_ID resume "New evidence available"
```

The private notes stay in reports/collection-followups.jsonl on that host. Refresh the report after the cooldown. Deferred tasks remain in JSON with deferredUntil and can be shown with Include deferred. A change to the task key, including recorded proof time, source URL, diagnostic category or HTTP status, reopens it. An unobserved page change cannot be detected this way. Set a meaningful future UTC review date. The publisher keeps checking scheduled sources regardless of deferrals.

See [the two agent prompts](collection-agents.md) for the next authorized research runs.

## Get the current work queue

For a batch of repairs, start with `node scripts/audit-collection.mjs --live --capture`. It saves a complete set of validated catalogues and release identifiers in a new private reports/collection-snapshots directory. Copy the printed --previous argument into the next live audit after publication to compare both versions at the same clock. A market-specific capture only supports that market. Check section changes separately when a facility has several pools. The Unassigned hours panel lists the sections behind each count, including those with a currently known status.

Use Node 26 from the repository root. Read published releases with the first command. The second command examines the repository seeds offline and is useful when checking a branch.

```sh
node scripts/audit-collection.mjs --live
node scripts/audit-collection.mjs --market=fi --at=2026-12-11T20:00:00Z
```

Open the reported index.html in a browser. Each market has a searchable queue, priority filter, source links and field counts. The same directory contains summary.json, registry.json and queue.json. Files stay under the ignored reports directory. Add --market=se or --market=fi to restrict a live audit. The release pointer and catalogue must agree. Live downloads are sequential and retry HTTP 429 and 503. If a download fails, the command exits before writing the dashboard. Check its evaluation time before using a previous report.

For before and after comparisons pass --previous=directory with a file named se.json, fi.json or the corresponding code for every requested market. Use catalogues from the same source and evaluate both at one instant. The pull request check does this with the base commit and repository seeds. Most repository timestamps expire between commits. Use published releases to measure actual availability. A CI warning for a new unassigned programme is advisory and does not block a partial refresh.

## How to read the results

- The status totals count facilities. The queue, evidence fields and maintenance categories count sections. A known status can be a future opening, booking requirement, admission uncertainty or closure. None alone promises walk-in access.
- Hours with a matching direct handler are scheduled. A venue-handler identifies a broader route, including Swedish registered formats and some Norwegian collectors. This does not guarantee every field is fetched. Unclassified means that the planner has no direct mapping. Check sibling sections, shared authorities, expiry and official evidence before adding a parser.
- The planner follows the current Nordic dispatcher without network calls. Swedish registry entries identify the venue handler and configured amenity pages. A source URL can be shared by multiple sections. Reuse an existing collector when possible. A recorded true or false is known filter evidence. Unknown values stay unknown.
- For manual or seasonal evidence, record the exact market, section, field, source URL, mode, reviewBy date and reason in data/collection-reviews.json. This annotates the work queue only. It never changes availability, timestamps or public facts. The first example is the previously documented Bramming seed edition.
- A queue reason is the first applicable diagnostic. Verify each case. An outdoor pool outside its season, a booking-only spa and a public lap pool need different evidence. Do not treat every unknown as an error.
- The browser and native app deliberately differ on public booking. Both tests read tests/fixtures/booking-parity.json. The native case must remain unconfirmed until the native product implements booking support.

## Worker instructions for the next authorized run

1. Isaac owns Sweden and Musse owns Finland. Start from the latest main and run the live audit for the assigned market. Check open work and the previous run before editing. Group related sections by source and choose one independently testable repair.
2. Prioritize a broken existing route, then a stored timetable without a mapped route, then missing programmes or ambiguous admission. Review seasonal and reservation-only evidence separately. Research prices, dimensions, temperatures, visitor information and each filter using official sources. Check missing facilities against the municipality registry and the public-access rules in docs/sweden-rollout.md.
3. Reproduce the failure on the real importer. Record the facility, exact URL, response or parser error, previous verification and affected sections. For unchanged pages that still fail, avoid repeating a failed approach. Keep the prior valid data and original verification times.
4. Keep each source family in its own flat scripts/*.mjs module. The installed release helper supports that path. Reuse swedish-timetable.mjs and municipal-exceptions.mjs for the matching formats. Avoid simultaneous unrelated edits to shared registries. Verify venue identity, access, date ranges, special holidays, negative cases and a changed page. Filter changes need independent proof even when hours fail.
5. Replay the prior catalogue with a fixed date and the candidate code. Compare the affected sections and verify sibling records. Run focused fixtures, lint and the relevant suites in docs/verification.md. Record programme changes, newly recurring routes, affected fields, holds and regressions separately. Never advance proof times to improve a metric.
6. Follow the user's existing branch and publication instructions. For Musse, follow the Finland 24-hour cycle in docs/collection-agents.md. Keep hourly edits local and check main before the batch commit. Keep a repair open until the collector revision and a subsequent published release verify it. A Pages deployment alone cannot activate a collector.

## Private history

The normal publisher process records a candidate after successful import when STATE_DIRECTORY and SWIM_MARKET are set. Sweden uses collection.sqlite inside the private state directory. Nordic markets use the corresponding market subdirectory. Reading the history requires authorized access to that private state. Do not copy the database into a public upload directory.

```sh
node scripts/audit-collection.mjs --history=/path/to/private/collection.sqlite
```

The SQLite database retains the latest registry and queue, 30 days of candidate summaries, section status transitions and deduplicated diagnostics. The dashboard shows up to 48 recent candidates. The shared HTTP client records the last transport outcome per origin and path per run. It strips queries and fragments. Download streaks count consecutive observed runs for a path, including a reset on a successful response. Browser-only requests and clients outside the shared HTTP helper may have only parser diagnostics. No response bodies are stored. A successful request can still fail parsing. Candidate history is not proof of publication. A failed monitoring write logs a warning and leaves the validated candidate usable.

The Nordic cursor remains private. The collector saves the proposed next position together with the original start, release ID and candidate digest. On the next run the publisher supplies the confirmed snapshot. A different release with matching content accepts the proposal. The same release retries the original start. A different digest restarts the scan safely. Thumbnail metadata is excluded because publication can add it after collection.

## Automation and research

Open [Automation and research](http://127.0.0.1:5187/#research) or [research.json](http://127.0.0.1:5187/research.json). The original queue is still available. Research adds imminent programme reviews and missing credited covers, then combines tasks by facility, explicit operator and shared task URL within one market. Other directory links stay contextual. Larger families break ties after urgency and changes. See the [worker instructions](collection-agents.md) for claiming work.

The publisher observes completed successful query-free GETs through its shared source reader. It hashes selected lines for hours, admission, amenities, documents and photographs. Unrelated menu changes are ignored. Fingerprints, exact public leads and change records stay in private SQLite for up to 30 days. A first observation establishes a baseline. No HTML is retained. Browser-only clients can be absent. Monitoring never refreshes proof or suppresses an ordinary import.

The dashboard reads a bounded 24-hour sample of opaque path identifiers from the journal. Counts are signals, not totals of broken pages. A relevant change after a deferral can bring a task back into the active list. For full private inspection use the history command above. Dashboard comparisons cover successive distinct observed public releases. Counts represent portfolio outcomes, not individual authorship. Confirmed no is known. Compare filters and structured swimming hours on matching sections, covers on matching facilities, and count added and removed facilities separately.

Enable local rotating research by setting SWIM_RESEARCH=1 in the dashboard process environment. While running it refreshes hourly and visits one market per hour. This is separate from publication timers. Rotation, registry caches, compact baselines, sibling pages and document reports are in ignored reports/research. A manual pass after refreshing the dashboard uses node scripts/research-cycle.mjs. A market waits six hours before its next pass. At most four query-free public HTTPS pages are sampled per pass with one per host. Successful pages cool down for seven days and failures for a day. Last usable leads retain their check dates. The local [inventory check](registry-discovery.md) also caches its sources. All external records require review.

Where the existing dashboard SSH connection is configured, the workstation sends only public document leads over stdin to the unprivileged Lenovo account. [Local document processing](document-review.md) checks at most two eligible documents or photos. Results stay under ~/.local/state/voltura-swim-docs on Lenovo and the private dashboard. No credentials enter commands or reports. Missing tools, network failures or discovery errors never change publication. Dashboard output reflects new background work on its next refresh. Stop the optional rotation by restarting the dashboard without SWIM_RESEARCH. The separate GitHub Actions sample is read-only and its warnings require independent confirmation.
