# Repository instructions

## Communication

Use English when communicating with the user about this repository, including when their messages are in Swedish.

Ground each proposed product or data change in verified evidence. Point to a specific source, reproducible app behavior, or measurement and explain what it supports before recommending a change. Describe unverified ideas as questions to investigate. For a source failure, give the facility, the exact URL, and the observed result.

## Motion preferences

Keep requested animations and visual effects enabled when the operating system or browser has Reduce Motion enabled. Honor an explicit request for a motion control in the product.

## Working in this repo

- Use `npm ci` with Node.js 26 LTS and `npm run dev` to develop against the checked-in catalogue. Use `npm run lint` and `npm run build` for changes to the site, page generation, or offline assets.
- Venue definitions live in [the registry](data/registered-venues.json) and municipality review status in [the coverage registry](data/coverage.json). Check [the source rules](docs/sweden-rollout.md#discovery-and-publishing) for public access and official evidence.
- Reuse a matching source format in [the registered-venue importer](scripts/registered.mjs). Check parser changes with representative source content and an explicit Stockholm date, as shown in [the fixture tests](tests/swim.test.mjs). Run one case with `node --test --test-name-pattern="dated municipal calendars" tests/swim.test.mjs` and substitute your test name. A full `npm run import` fetches live data and rewrites the checked-in catalogue.
- Brand assets live in [public/operators](public/operators) and [src/assets/operators](src/assets/operators). Register logos and facility aliases in [operator-branding.ts](src/operator-branding.ts).

## Worktrees and subagents

- Create temporary worktrees as subfolders of `C:\Users\joaki\source\repos\voltura-swim-worktrees`. Remove them with `git worktree remove` once the work is integrated and the checkout is clean. Preserve worktrees with local changes or unfinished work.
- Keep agent worktree outputs and any deliberately retained artifacts under that same repos directory. Do not store them in AppData folders.
- Record where each worktree was integrated. Use `git cherry-pick -x` for direct integrations and record the original commit IDs in the commit message when combining changes. Check current code before reapplying earlier work.
- Name subagents after their assignment. Reuse a subagent only for follow-up work on the same assignment.

## Security reviews

- Keep defensive changes proportionate to a public catalogue. Validate external data, bound expensive work, and protect public writes without adding accounts or infrastructure by default.
- Daybreak access was unavailable when checked on December 2, 2026. A local defensive review can still use source inspection, dependency and secret scans, and focused regression tests.
