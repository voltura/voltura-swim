# Lenovo deployment guide — Denmark data-quality PR

> **SUPERSEDED — do not follow this guide.** The Denmark adapters described
> below as draft / not wired are now wired into the live Nordic refresh as
> part of the consolidated Norway branch (PR #7). The up-to-date deployment
> guide for all four wired countries is
> [`docs/lenovo-norway-deployment.md`](lenovo-norway-deployment.md). This
> file is kept only as a record of the pre-wiring state.


> Read this on the Lenovo publisher machine. Every command below is copied
> from the repo as found at commit `41bc0b69` (2026-12-08). Steps marked
> **[CHECK ON MACHINE]** are not stated in the repo — verify them on the
> machine before running. Do not run a command you have not understood.
> Nothing in this PR is merged into `main` yet; this guide is for validating
> the PR branch on Lenovo first.

## 0. What this PR contains

- `scripts/danish-municipal-pool-hours.mjs` — **DRAFT** adapters for
  Sønderborg Humlehøj, Esbjerg Svømmestadion Danmark, Hjørring Vandhuset
  and Viborg Svømmehal. **Not wired** into
  `scripts/prepare-nordic-catalogue.mjs` yet. Their HTML selectors are
  derived from rendered text, not raw HTML, and must be verified with
  Playwright on Lenovo before wiring (see step 5).
- `tests/danish-municipal-pool-hours.test.mjs` — fixture tests for the draft
  parsers (edition window, weekday ranges, Christmas exceptions, fail-closed).
- `docs/denmark-research-2026-12-09.md` — the Denmark research synthesis
  (baseline recount, cross-check, catalogue corrections, school triage,
  adapter re-review).
- `docs/denmark-*-2026-12-09.md` — the 7 regional research files.
- This guide.

No catalogue seed file is changed in this PR. Pool facts, contacts and
amenities gathered in the research go via the reviewed seed
(`public/pilots/dk/catalog.v1.json`) in a follow-up PR, after the schema
decisions in the data report are confirmed. The existing Aarhus adapter in
`scripts/nordic-public-hours.mjs` is **not** changed in this PR — its next
edition is drafted in step 5, for a follow-up.

## 1. SSH in

**[CHECK ON MACHINE]** — the repo does not state the Lenovo host, SSH user,
nor SSH key. Use the host/user/key you normally use for the publisher, e.g.:

```sh
ssh <your-lenovo-user>@<your-lenovo-host>
```

Confirm you are on the publisher (the machine that runs the Swim timers):

```sh
hostname
systemctl list-timers 'voltura-swim-*' --no-pager
ls -l /opt/voltura-swim/current
```

## 2. Find the working checkout and the installed release

From the repo, the installed release is:

- Runtime: `/opt/voltura-swim/current` (a symlink; `readlink -e /opt/voltura-swim/current`)
- App inside it: `/opt/voltura-swim/current/app`
- Publisher entry point: `/usr/local/lib/voltura-swim-release/run-active`
- Publisher user: `voltura-swim-publisher`
- State directory: `/var/lib/voltura-swim-publisher` (`StateDirectory=voltura-swim-publisher`, mode 0700)
- Chromium: `PLAYWRIGHT_BROWSERS_PATH=/var/lib/voltura-swim-publisher/chromium`
- Translation cache: `SWIM_TRANSLATOR_CACHE=/var/lib/voltura-swim-publisher/models`

**[CHECK ON MACHINE]** — the repo does not state where a development/PR
checkout of `voltura-swim` lives on Lenovo (the installed release above is
not a git checkout to edit). Find or create your checkout, e.g.:

```sh
# [CHECK ON MACHINE] — use your existing checkout path if you have one.
# The commands below assume ~/voltura-swim; adjust to your real path.
cd ~/voltura-swim
git status
git log --oneline -3
```

If there is no checkout, clone the repo (public) into a work directory —
**do not clone over the installed release**:

```sh
git clone https://github.com/voltura/voltura-swim.git ~/voltura-swim
cd ~/voltura-swim
```

## 3. Pull / check out the PR branch

Branch for this PR: `denmark-data-quality-2026-12-09` (exact name is in the
PR header; if it differs, use the PR's branch name).

```sh
cd ~/voltura-swim
git fetch origin
git checkout denmark-data-quality-2026-12-09
git log --oneline -5
git status --short
```

Confirm the new files are present:

```sh
ls -l scripts/danish-municipal-pool-hours.mjs tests/danish-municipal-pool-hours.test.mjs docs/lenovo-denmark-deployment.md docs/denmark-research-2026-12-09.md
```

## 4. Lint and test the PR branch (no publisher involved)

From the repo root, using the project's own commands (`package.json`):

```sh
cd ~/voltura-swim
npm ci
npm run lint
npm test
```

`npm run lint` is `oxlint -D correctness src scripts deploy/lenovo-refresh tests vite.config.ts`.
`npm test` is `node --test tests/*.test.mjs`.

For a site/build check (only if you changed app code — this PR does not):

```sh
npm run build
```

Browser smoke tests, only if needed (`docs/verification.md`):

```sh
npx playwright install --only-shell chromium
npm run test:browser
```

If `npm test` fails on the new test file, stop — do not wire the adapters
or run a refresh. Report the failure in the PR.

## 5. Verify the draft adapters and the existing adapters against live HTML (the critical step)

This is the step the PR cannot do for you. The draft parsers were written
from rendered text, not raw HTML. On Lenovo, run each parser against live
HTML fetched through the repo's own source path
(`scripts/source-response.mjs` / Playwright), not plain `fetch` — many
operator pages return 403/429/SSL errors to plain fetch and only load in
headless Chromium.

### 5a. Draft adapters (this PR)

Suggested check, per city:

1. Fetch the live page with the publisher's Playwright/Chromium path
   (the same path `scripts/import.mjs` / the publisher uses).
   **[CHECK ON MACHINE]** — the exact one-off fetch command is not in the
   repo; use the publisher's existing Playwright setup, or run a small
   Node script that imports `fetchSourceResponse` from
   `scripts/source-response.mjs` and prints the HTML to a file.
2. Run the matching parser from
   `scripts/danish-municipal-pool-hours.mjs` against that HTML, e.g.
   `parseSonderborgPool(html, { url, checkedAt }, "dk-humlehoej-svoemmehal")`.
3. Confirm it returns hours (not a throw) and that the hours match the
   live page you see in a browser, including:
   - Sønderborg: Monday closed; Tue 06–07:45 + 14–20; closed 24 Dec–1 Jan.
   - Esbjerg: Mon–Thu 06–21, Fri 06–18, Sat/Sun/holidays 09–18.
   - Hjørring: **full weekday timetable was not captured in the research**
     — record the live timetable from the page first, then check the parser
     against it (morning swim Mon–Thu 06–08, Fri 06–10, Sat 07–09; Thu
     20–22 adult evening 16+).
   - Viborg: Mon 10–20, Tue–Thu 06–21, Fri 10–18, Sat/Sun/holidays 09–17;
     closed 24, 25, 31 Dec + 1 Jan.
4. If the page shape changed, fix the parser's selector — do not loosen
   the strict throws. The strict throws are the validation: a changed
   page must fail closed, never publish wrong hours.
5. Only after all four cities pass on live HTML should the wiring change
   (below) be made, in a follow-up commit/PR.

Wiring change (for the follow-up, not in this PR) — in
`scripts/prepare-nordic-catalogue.mjs`, following the existing
Copenhagen/Odense pattern:

- Import the URL helpers and parsers from
  `./danish-municipal-pool-hours.mjs` alongside the existing
  `copenhagen-pool.mjs` / `odense-pool.mjs` imports (lines 8–9).
- In `refreshNordicCatalogue`'s per-facility loop, add market-gated
  detection (`snapshot.market === "dk" && sonderborgPoolUrl(facility.id)`,
  etc.), extend the `if (!shared && …) continue;` guard, extend the URL
  selection, and add a dispatch branch inside the existing
  `try { … } catch (error) { report(…) }` — a failed parse logs a warning
  and keeps the previous hours and `sources.hours.checkedAt`.

### 5b. Existing adapters — raw-HTML checks before any refresh runs

Do these **before** the next Denmark refresh, even though this PR does not
change them. All three are time-critical or at risk:

1. **KAI** (`scripts/copenhagen-pool.mjs`, `parseKaiPool`): fetch the raw
   HTML of the hours page (`kai.kk.dk/vand`). Does the sentence
   "KAI holder åbnet hver dag kl. …" exist in raw HTML, and is there an
   "Ændrede åbningstider over julen" section? If not, `parseKaiPool`
   throws "Missing KAI regular public swim timetable" on the next refresh.
   Do not loosen the regex until you have seen the raw HTML. The status
   page (`kaiStatusUrl`) matched exactly on 2026-12-08.
2. **Odense** (`scripts/odense-pool.mjs`, `parseOdensePool`): fetch the raw
   HTML of the Bolbro page. Is the `#openinghour #week-carousel`
   Bootstrap carousel still there, or has it become week sections
   ("Uge: 49/50/51/52/53/1/2/3")? If the carousel is gone, the parser
   needs a rewrite to week-section format (see the data report § Draft
   adapter notes). The live data verified 2026-12-08: Bolbro 06:30–19:30,
   Klosterbakken 06:30–20:00, Højme closed Tuesdays, Universitetet
   06:00–08:00, closed 21 Dec–3 Jan.
3. **Copenhagen / SvømKBH** (`parseCopenhagenPool`): fetch one individual
   pool page (e.g. Bellahøj — the 2026-12-08 fetch failed with 429) and
   confirm the overview table shape still matches. Cross-check against
   the per-hall pool data in `docs/denmark-capital-region-2026-12-09.md`.

### 5c. Aarhus next edition (draft change, NOT in this PR)

The Aarhus adapter (`scripts/nordic-public-hours.mjs`, `parseAarhusPool`)
is verified and still matches, but its edition ends **2027-01-03**.
Do not let it expire silently. In a follow-up change:

- Replace `startDate = "2026-12-07"; endDate = "2027-01-03"` with
  `startDate = "2027-01-04"` and set `endDate` only when the site
  publishes the next window — **do not invent an end date**.
- Replace the hardcoded Christmas parser with a generic "Ændringer"-list
  parser producing dated exceptions. Known post-edition changes:
  Stadion closed 10 Jan 2027 (Midt Øst Cup), short course 15–16 Jan 2027.
- Keep the 45-min/20-min ticket rule and the Spanien Tue/Thu-18:00
  adult-evening check; re-verify Spanien + Gellerupbadet live first
  (they were not re-verified on 2026-12-08 — rate-limited).

## 6. Staging refresh / dry run for Denmark

**[CHECK ON MACHINE]** — the repo does not give a one-command staging
refresh for a PR branch. The publisher's normal flow, from
`deploy/lenovo-refresh/run-publisher.sh`, is:

```sh
# run-publisher.sh is run by systemd as voltura-swim-publisher, with
# STATE_DIRECTORY set, from the repo root. Do NOT run it by hand as root
# against production state without reading it first:
#   deploy/lenovo-refresh/run-publisher.sh [refresh|rollback|reseed]
#   SWIM_MARKET=dk   (se|ax|no|fi|dk|is)
#   STATE_DIRECTORY=<publication storage directory>
```

Key facts from that script (read it before running anything):

- `market=${SWIM_MARKET:-se}`; non-`se` markets use state `$STATE_DIRECTORY/$market`.
- It takes an exclusive lock (`flock` on `$state/publisher.lock`) — a
  second run exits with "A publication or rollback is already running".
- Mode is the first argument: `refresh` (default), `rollback`, or `reseed`
  (Nordic only; `reseed` is rejected for `se`).
- For non-`se` markets it runs:
  `node scripts/prepare-nordic-catalogue.mjs "$seed/catalog.v1.json" "$candidate"`
  where the seed is `$PWD/public/pilots/$market` (or the last confirmed
  snapshot in state, unless `reseed`).
- It then runs `node deploy/lenovo-refresh/publish-release.mjs "$candidate" "$mode"`.
- `SWIM_SEED_DIRECTORY` can override the seed directory.

Recommended safe order on Lenovo:

1. **Stop / pause the Denmark timer first**, so a scheduled run does not
   race your test (see step 8 for the timer name).
2. Run the candidate build by hand in a staging workspace, using the
   PR-branch scripts, and inspect the candidate before publishing:
   **[CHECK ON MACHINE]** — the exact staging workspace / staging
   pointer path is not stated in the repo; `scripts/check-nordic-publication.mjs`
   accepts `--staging` and checks `https://voltura.se/swim/staging/data/<market>/`.
   Use your existing staging setup if you have one; otherwise do the
   candidate build only (step 6.3) and do not publish.
3. Candidate build only (no publish):
   ```sh
   cd ~/voltura-swim
   node scripts/prepare-nordic-catalogue.mjs public/pilots/dk/catalog.v1.json /tmp/dk-candidate
   ls -l /tmp/dk-candidate
   ```
   This writes `catalog.v1.json` and `facility-ids.v1.json` into the
   output directory (it uses flag `"wx"` — the directory must not
   already exist). Inspect the diff / counts before publishing anything.
4. Only if the candidate looks right, publish via the publisher flow
   (systemd service or `run-publisher.sh` as the publisher user), never
   by copying files by hand into the live data directory.

## 7. Run the Denmark refresh (after the PR is merged / installed)

Once the adapters are wired and merged, and the updated scripts are
installed in the release (see step 9), the normal Denmark refresh is
the Nordic timer (step 8). To trigger one manually, use the systemd
service — **not** `run-publisher.sh` directly, unless you are the
publisher user with `STATE_DIRECTORY` set:

```sh
sudo systemctl start voltura-swim-nordic-refresh@dk.service
```

Modes (from `run-publisher.sh`):

- `refresh` — normal: start from the last confirmed snapshot, re-parse
  live-adapter hours, merge the reviewed seed, publish a new release.
- `reseed` — Nordic only: start from the checked-in pilot
  (`public/pilots/dk/catalog.v1.json`) instead of the last snapshot.
  Use this only when venue/section/municipality identities changed —
  `prepare-nordic-catalogue.mjs` throws "Changes to existing Nordic venue
  identities or sections require a reseed" in that case. (Note: the Aars
  replacement and any new missing venues in this PR's data report are
  identity changes — they need a reseed, not a refresh, when the seed is
  applied.)
- `rollback` — republish the previous snapshot (see step 10).

## 8. Timers and logs

Nordic timer (all five Nordic markets, same unit template):

```sh
sudo systemctl list-timers 'voltura-swim-nordic-refresh@*' --no-pager
sudo systemctl status voltura-swim-nordic-refresh@dk.timer --no-pager
sudo systemctl status voltura-swim-nordic-refresh@dk.service --no-pager
```

- Nordic timer: `OnCalendar=*-*-* *:15,45:00 UTC` (twice an hour).
- Sweden timer: `OnCalendar=*-*-* *:08,38:00 UTC`.
- Nordic service timeout: `TimeoutStartSec=20min`, user
  `voltura-swim-publisher`.

Logs (journald, as the publisher service runs):

```sh
sudo journalctl -u voltura-swim-nordic-refresh@dk.service -n 100 --no-pager
sudo journalctl -u voltura-swim-nordic-refresh@dk.service --since "1 hour ago" --no-pager
```

**[CHECK ON MACHINE]** — the exact log / ledger path on your machine:
the ledger is `$STATE_DIRECTORY/dk/publication.json` (see
`run-publisher.sh`: `ledger="$state/publication.json"`). Check it with:

```sh
# [CHECK ON MACHINE] — STATE_DIRECTORY is set by the systemd unit;
# find your real state directory first (e.g. /var/lib/voltura-swim-publisher/dk).
cat /var/lib/voltura-swim-publisher/dk/publication.json
```

## 9. Install / overwrite the scripts in the release

**[CHECK ON MACHINE]** — the repo does not state how a PR branch's
scripts get into the installed release at `/opt/voltura-swim/current`.
Do not copy files by hand into `/opt/voltura-swim/current` without
checking your existing release process first.

What the repo does state:

- `deploy/lenovo-refresh/install-nordic-refresh.sh` (run with `sudo`)
  installs the Nordic systemd units and enables the timers:
  ```sh
  sudo bash deploy/lenovo-refresh/install-nordic-refresh.sh
  # or, to publish first releases: sudo bash deploy/lenovo-refresh/install-nordic-refresh.sh --publish-first [FULL_REVIEWED_SHA]
  ```
  It sets `VITE_SWIM_PUBLISHED_MARKETS=ax,dk,fi,is,no`, runs
  `systemd-analyze verify` on the units, installs them to
  `/etc/systemd/system/`, runs `systemctl daemon-reload`, verifies with
  `node <runtime>/app/scripts/check-nordic-publication.mjs`, and runs
  `systemctl enable --now voltura-swim-nordic-refresh@{ax,dk,fi,is,no}.timer`.
  It requires `EUID == 0` ("Run the installer with sudo").
- `deploy/lenovo-refresh/install.sh` (Sweden units only, also `sudo`)
  requires the old dispatch timer to be disabled first and checks
  `test -r /opt/voltura-swim/current/app/deploy/lenovo-refresh/run-publisher.sh`,
  `test -s /etc/voltura-swim/sftp-password`, and
  `test -s /etc/voltura-swim/host.sha256` before installing units.
- The collector-release installer is referenced as
  `deploy/../collector-release/install-thumbnail-runtime.sh` — **[CHECK
  ON MACHINE]** for its exact path/arguments on your machine.

Safe order:

1. Merge the PR on GitHub (do not merge from Lenovo).
2. Update the installed release through your normal release process
   (the one that creates a new `/opt/voltura-swim/current`).
3. Verify the new scripts are in the release:
   ```sh
   ls -l /opt/voltura-swim/current/app/scripts/danish-municipal-pool-hours.mjs
   grep -n "danish-municipal" /opt/voltura-swim/current/app/scripts/prepare-nordic-catalogue.mjs || echo "not wired yet — expected for this PR"
   ```
4. Run `systemctl daemon-reload` only if you installed/changed units.
5. Re-run the publication check (step 11).

## 10. Roll back if a refresh fails

If a refresh publishes bad data, roll back to the previous snapshot.
From `run-publisher.sh`, `rollback` republishes `ledger.previous`:

```sh
sudo systemctl start voltura-swim-rollback.service
# Sweden rollback unit is generated by install.sh from the refresh service;
# for Nordic, use the publisher flow with mode rollback — [CHECK ON MACHINE]
# for the exact Nordic rollback service name on your machine.
```

Or, via the publisher script directly (publisher user, `STATE_DIRECTORY` set):

```sh
# [CHECK ON MACHINE] — set STATE_DIRECTORY to your real state directory first.
SWIM_MARKET=dk STATE_DIRECTORY=<state-dir> bash deploy/lenovo-refresh/run-publisher.sh rollback
```

The publisher retains the current and previous validated snapshots for
rollback, and rolling back publishes a new release ID while preserving
the previous catalogue's original data timestamps
(`docs/architecture.md`). If the publisher cannot confirm which release
became active, it pauses further writes and cleanup for reconciliation
— do not force another refresh in that state.

Check the rollback worked with step 11, then inspect the failed
candidate's report lines in the journal (step 8) before retrying.

## 11. Verify publication

From the repo root (any machine with Node, or on Lenovo):

```sh
cd ~/voltura-swim
node scripts/check-nordic-publication.mjs
node scripts/check-nordic-publication.mjs --staging
```

This checks, per market in `VITE_SWIM_PUBLISHED_MARKETS`
(`ax,dk,fi,is,no`):

- Pointer `https://voltura.se/swim/data/<market>/current.v1.json`
  (or `…/staging/data/<market>/current.v1.json` with `--staging`)
  is valid JSON, version 1, with a release ID matching
  `^\d{8}T\d{9}Z$`, and dated `generatedAt`/`publishedAt`.
- Release catalogue `…/releases/<release>/catalog.v1.json` and
  `facility-ids.v1.json` agree with the pointer (same `generatedAt`,
  same venue IDs, same count).
- Hosted inventory digest matches the checked-in pilot seed
  (`public/pilots/<market>/catalog.v1.json`).

It prints e.g. `dk: <release>, <count> venues verified` per market, and
exits non-zero on any mismatch.

Also check the live site and pointer directly:

```sh
curl -s https://voltura.se/swim/data/dk/current.v1.json
curl -s https://swim.voltura.se/ | head -c 500
```

## 12. What is still a guess (do not skip these checks)

- Lenovo host, SSH user/key, and the PR checkout path.
- The exact staging refresh command / staging workspace on Lenovo.
- How a PR branch's scripts get into `/opt/voltura-swim/current`.
- The exact Nordic rollback service name.
- The real `STATE_DIRECTORY` path on Lenovo.
- Whether the Nordic timers are currently enabled on Lenovo
  (check with `systemctl list-timers` in step 1).
- Live-publisher state: last successful run per market, and what
  `publication.json` says — only checkable on Lenovo.
- The Hjørring full weekday timetable (not captured in the research).
- Whether the Aarhus site has published the next edition window after
  2027-01-03 yet.

If any of these differ on your machine, update this guide in the PR
before merging, so the next person does not have to guess.
