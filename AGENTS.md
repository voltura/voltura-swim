# Repository instructions

## Communication

Use English when communicating with the user about this repository, including when their messages are in Swedish.

Ground each proposed product or data change in verified evidence. Point to a specific source, reproducible app behavior, or measurement and explain what it supports before recommending a change. Describe unverified ideas as questions to investigate. For a source failure, give the facility, the exact URL, and the observed result.

## Motion preferences

Keep requested animations and visual effects enabled when the operating system or browser has Reduce Motion enabled. Honor an explicit request for a motion control in the product.

## Working in this repo

- Use `npm ci` with Node.js 26 LTS and `npm run dev` to develop against the checked-in catalogue. Use `npm run lint` and `npm run build` for changes to the site, page generation, or offline assets.
- When handing off a site change for local review before a push, start or reuse a preview of the current checkout. Prefer `npm run dev -- --port 5173 --strictPort` and use a free port if another project is listening there. Verify the preview loads, leave it running, and include the clickable local URL so the user can test it in their own browser.
- Choose the smallest relevant checks in the [verification guide](docs/verification.md). Use headless browsers with disposable profiles by default. When verification requires visible desktop interaction, announce the action and why beforehand and report when the disruption ends.
- Venue definitions live in [the registry](data/registered-venues.json) and municipality review status in [the coverage registry](data/coverage.json). Check [the source rules](docs/sweden-rollout.md#discovery-and-publishing) for public access and official evidence.
- Reuse a matching source format in [the registered-venue importer](scripts/registered.mjs). Check parser changes with representative source content and an explicit Stockholm date, as shown in [the fixture tests](tests/swim.test.mjs). Run one case with `node --test --test-name-pattern="dated municipal calendars" tests/swim.test.mjs` and substitute your test name. A full `npm run import` fetches live data and rewrites the checked-in catalogue.
- Brand assets live in [public/operators](public/operators) and [src/assets/operators](src/assets/operators). Register logos and facility aliases in [operator-branding.ts](src/operator-branding.ts).

## Source safety and secret material

- Never commit, push or publish API keys, access tokens, private keys or other credentials, including values embedded in public operator pages, downloaded HTML, source maps, scripts, fixtures and test recordings. Publicly visible does not mean permitted to redistribute.
- Prefer minimal source fixtures: retain only the necessary visible evidence and identity, strip unrelated scripts/attributes and provider credentials, and verify sanitization does not change the parser proof. A secret-like match must be reviewed and removed before publication; do not print the value.
- Enable the versioned Git hooks in every checkout with `git config core.hooksPath .githooks` and never bypass them. Run `node scripts/check-secret-material.mjs --staged` before pushing; the pre-push hook checks every outgoing commit, including secrets removed by a later commit.

## WSL filesystem

- Run Git, dependency installs, builds, and tests in WSL's native Linux filesystem (for example, in the existing Linux checkout or a separate Linux worktree). Never run those tools against a checkout or Git bundle under /mnt/c or another Windows-mounted drive.
- Fetch published commits directly into the Linux checkout. For Windows-only commits, copy a Git bundle to the Linux filesystem first, then import it from that Linux path. Keep the Windows checkout for native Windows tools.

### Keep Windows and Ubuntu in sync

- Check both checkouts against GitHub's `main` before starting and after each push. Ubuntu and Windows have separate Git histories and working files. Testing in Ubuntu does not update Windows.
- Inspect a copy of the Windows checkout, including its Git metadata, on the native Linux filesystem. Match the Windows line-ending settings. Check for staged, unstaged and untracked work before fast-forwarding the copy. Preserve any unique work and stop on conflicting edits.
- Bring the Windows checkout up to the reviewed commit, including the Git index and refs. Recheck for concurrent edits before copying changes back. Preserve local settings, credentials and ignored files. Verify the actual Windows files and index, the Ubuntu checkout and the GitHub commit match before reporting completion. Report any remaining differences.
- Run builds and verification locally. For an authorized release of this public repository, run GitHub Actions to deploy Pages and verify the workflow and live site. For other pushes, include `[skip actions]` unless the user explicitly requests Actions. A skipped push does not deploy Pages.

## Lenovo SSH

Before asking the user to run a command on Lenovo, read `reports/lenovo-ssh-local.md` and try the documented SSH connection. If the user still needs to act, explain why their SSH session or interactive `sudo` is required.

For a protected publisher runtime change, stage a clean checkout of the reviewed upstream commit on Lenovo. Keep the staging root private. Before handing over `sudo`, run `bash deploy/lenovo-refresh/stage-runtime-app.sh "$fresh_directory/app"` in a disposable directory and check that the copied directories have mode `0755` and the public source files `0644`, even when the checkout uses `umask 077`. The publisher and release accounts must be able to traverse the runtime and read `check-medley.mjs`, the manifests, scripts, registries and sources. Never relax permissions on credentials, service state or the private checkout. The installer checks access as the actual publisher before activation.

After activation, confirm the active runtime and file hashes, the service results, and the public one.com release pointers and facility indexes for the affected markets. A running job can still be using the previous runtime.

For thumbnails, use only the publisher’s SFTP results. Check for transfer errors, the number of new uploads and coverage including reused files. Zero uploads is valid when every selected cover has a stored thumbnail. Do not fetch public thumbnail URLs to validate a release. one.com can return HTTP 429 even after a successful SFTP transfer.

## Browser fallback for public sources

- If a public operator page loads in Chrome but the collector fails, reproduce the ordinary download failure on Lenovo and test the exact URL with Playwright's headless Chromium there. Verify the final HTTPS URL, response status, and the fields produced by the real importer. Chrome-style headers can help with an HTTP rejection, as in [Ersbodabadet](scripts/ersbodabadet.mjs). Sala's issuer error persisted with those same headers. [The Sala fallback](scripts/sala-browser-source.mjs) uses Chromium with certificate validation enabled for the three reviewed pages.
- Keep ordinary downloads as the default. Limit browser fallbacks to verified public pages and the observed failure mode. If both clients fail, preserve any valid previous data with its original check timestamp and record the facility, URL, and error.

## Worktrees and subagents

- Create temporary worktrees as subfolders of `C:\Users\joaki\source\repos\voltura-swim-worktrees`. Remove them with `git worktree remove` once the work is integrated and the checkout is clean. Preserve worktrees with local changes or unfinished work.
- Keep agent worktree outputs and any deliberately retained artifacts under that same repos directory. Do not store them in AppData folders.
- Record where each worktree was integrated. Use `git cherry-pick -x` for direct integrations and record the original commit IDs in the commit message when combining changes. Check current code before reapplying earlier work.
- Keep `main` as the only local branch when work is complete. After verifying the intended changes are on `origin/main`, remove temporary worktrees and delete their branches, including branches integrated by cherry-pick or squash. Check `git branch --list` before reporting completion. If a branch still contains unintegrated work, preserve it and report what is pending.
- Name subagents after their assignment. Reuse a subagent only for follow-up work on the same assignment.

## Security reviews

- Keep defensive changes proportionate to a public catalogue. Validate external data, bound expensive work, and protect public writes without adding accounts or infrastructure by default.
- Daybreak access was unavailable when checked on December 2, 2026. A local defensive review can still use source inspection, dependency and secret scans, and focused regression tests.
