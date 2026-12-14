# Audit Nordic schedule gaps by likely source owner

This report is read-only. It never fetches individual operator pages, refreshes the
catalogue, changes a verification timestamp, or publishes data. A cohort is a
research lead, not proof of operator identity, a common timetable, or an instruction
to reuse hours between facilities.

Use Node and the repository's normal dependencies. Pick an explicit UTC audit
instant and one market (`ax`, `dk`, `fi`, `is`, `no`). Supply a local captured
catalogue or an immutable release ID. The command never follows a mutable
current pointer itself. Run once per desired market and direct stdout outside
the application and deploy tree:

```powershell
node scripts/audit-nordic-cohorts.mjs --market dk --at 2026-12-10T23:00:00Z --snapshot C:/audit/dk/catalog.v1.json --format json > C:/audit/dk-report.json
node scripts/audit-nordic-cohorts.mjs --market dk --at 2026-12-10T23:00:00Z --release 20261210T224703634Z --format csv > C:/audit/dk-cohorts.csv
node scripts/audit-nordic-cohorts.mjs --market dk --at 2026-12-10T23:00:00Z --snapshot C:/audit/dk/catalog.v1.json --format rows-csv > C:/audit/dk-sections.csv
```

The report records the market, snapshot SHA-256, audit instant and local date.
Use a saved local snapshot for permanent repeatability: the server can prune
immutable releases. Keep the audit timestamp consistent when comparing snapshots;
it determines whether the app considers a source fresh (normally three hours).
Optional `--days 1–31` controls the local-date lookahead (default seven).

- **Section rows** distinguish an in-edition timetable whose check is stale from
  no public programme, an expired/future weekly programme, dated-only or bounded
  unknown coverage, an unconfirmed arrival window, a status prerequisite that
  blocks availability, restricted sessions, a booking-only section, or an
  explicitly verified closure. They include the real app's current availability.
- **Evidence flags** identify dates left unknown, missing prerequisites, and
  multi-basin scope worth reviewing. The 30-minute indicator uses the app's
  scoped windows over the lookahead, separate from the current availability
  and freshness checks; it is not a consumer itinerary or a guarantee of
  a dedicated lane.
- **Cohorts** group candidates by likely source hostname, not a guessed parent
  company. Known national catalogues/social sites are retained as discovery
  links but not grouped as owners. A named external booking tenant remains a
  lead; check ownership. Without a likely source, the unresolved lead is
  grouped by municipality and ranked separately. Counts deduplicate facilities
  within each cohort and each category; a multi-section venue can belong to
  more than one category or cohort. Rank repair leads before refresh leads,
  then scope-review leads. Share examples with the reviewer, not as verified
  progress counts.

Regression tests: `node --test tests/nordic-cohort-audit.test.mjs`.
