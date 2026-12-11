# Kaskelotti (Ulvila) and Virkku (Kauhajoki)

Reviewed on 11 December 2026 using the municipality's own live HTML,
Ulvila's five currently linked tariff JPEGs, and immutable Finnish release
`20261211T104617579Z`. The update is limited to these two existing venues.
It adds one registry entry (Ulvila) and replaces Virkku's obsolete domain:
the old `virkku.fi` redirects to the current Kauhajoki municipal venue page
across a host boundary, which the collector correctly does not follow.

- **Kaskelotti:** the current facility timetable says 12:00 Wed/Thu but the
  municipal facilities directory says 08:00. Publish the shared noon-onward
  water window, not the disputed mornings. Dec 23–26, Dec 31–Jan 1 and Jan 6
  are explicitly closed; Jan 5 closes at 18:00 with water ending 17:30.
  Adult single ticket €6 (swim and gym); reduced €4. The €25 annual gym key
  deposit does not apply to a single ticket. Verified pool lift reaches both
  main and multipurpose basins, with the accessible family sauna separately
  described. The water slide depends on the multipurpose basin programme.
- **Virkku:** ordinary Wednesday and Friday are split. Dec 17–18 facility
  shutdown is explicitly for service-water pipe renovation. The venue has no
  published Christmas/New Year timetable, so core holiday dates are unknown.
  Adult single swim €5; under 16 free, and 16–17 in the €3 bracket. The city's
  25 m main pool has five physical lanes, not five guaranteed public lanes.
  The lift is in the therapy basin. The municipal pool inventory and
  temperatures are cited in notes without changing the existing LIPAS rows.
  A springboard does not establish a diving tower.

Both venues distinguish pool exit from cashier closure without confirming a
universal arrival cutoff. The snapshot is reviewed through 10 January 2027;
changed subject evidence, a conflicting previous timetable or a distinct
identity does not refresh timestamps. No photos were changed; the official
venue pages are linked for visuals. Ulvila's linked tariff variants are
checked as exact bytes without redirects.

Opt-in test: set `SWIM_ULVILA_VIRKKU_LIVE=1` and run
`node --test tests/ulvila-virkku-pool-hours.test.mjs tests/nordic.test.mjs`.
