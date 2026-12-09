# Lenovo deployment guide — consolidated Norway branch (all four Nordic countries)

> Read this on the Lenovo publisher machine. Every command below is copied
> from the repo as found on branch `norway-data-quality-2026-12-09`
> (PR #7). Steps marked
> **[CHECK ON MACHINE]** are not stated in the repo — verify them on the
> machine before running. Do not run a command you have not understood.
> Nothing in this branch is merged into `main` yet; this guide is for
> validating the PR branch on Lenovo first, then deploying it after Joakim
> merges PR #7.
>
> This guide supersedes `docs/lenovo-denmark-deployment.md` and
> `docs/lenovo-finland-deployment.md` for deployment purposes: both of
> those say their adapters are draft / not wired, which is now false —
> all four countries are wired into this one branch. They remain as
> per-country research records; do not follow their wiring steps.

## 0. What this branch contains
PR #7 (`norway-data-quality-2026-12-09`) is the **only** branch Joakim
merges to `main`. The Iceland (#6), Denmark (#8) and Finland (#3)
branches were merged into it in turn, and are left open only until #7
is merged — then close them. Do not merge any of #3/#6/#8 themselves.

Wired into `scripts/prepare-nordic-catalogue.mjs`, **142 venues** in
total, all refreshed on the Nordic timer (`:15/:45` UTC) once this
branch is merged and installed:

| Market | Wired | Registry |
| --- | --- | --- |
| Norway (`no`) | 29 | `scripts/norwegian-municipal-pool-hours.mjs` (`norwegianPools`) |
| Iceland (`is`) | 55 | `scripts/iceland-pool-hours-registry.mjs` (`icelandPools`) |
| Denmark (`dk`) | 15 | `scripts/danish-pool-hours-registry.mjs` (`danishPools`) |
| Finland (`fi`) | 43 | `scripts/finnish-pool-hours-registry.mjs` (`finnishPools`) |

How the wiring works (same pattern in all four countries):

- Per-country registry `{ id, url, parse }` (plus `extraUrl` where a
  venue needs a second page, and `browser: true` for the 5 Norwegian
  JS venues below).
- `scripts/prepare-nordic-catalogue.mjs` refreshes each registry entry
  with `fetchNordicSource` (16 s timeout, retries honouring
  Retry-After) inside `tryNordicSource` per-venue isolation: one
  venue's failed fetch or throwing parser logs, counts as failed, and
  keeps the prior section verbatim — it never stops the batch or wipes
  last-good hours. `checkedAt` is stamped on success only.
- A shared resilience module, `scripts/nordic-source-resilience.mjs`,
  unified across the four branches (they had drifted into three
  incompatible `tryNordicSource` shapes; the unified module accepts
  all three call shapes and both fetch-option spellings).
- A 75% coverage guard per country (`assertNordicCoverage`): if any
  venue failed and fewer than 75% of the wired venues refreshed, the
  run refuses to publish and the last deployed catalogue stays live.

**Merging this branch changes live refresh.** Unlike the earlier
research-only PRs, these 142 venues will be fetched and parsed on
every Nordic timer run once `main` is pulled on Lenovo. That is the
point — but it is also why steps 5 and 6 below must pass first.

The 5 JavaScript-only Norwegian venues — Jessheimbadet
(`no-jessheimbadet`), Nes (`no-nes-svommehall`), Orklandbadet
(`no-orklandbadet`), Ringeriksbadet (`no-ringeriksbadet`),
Høyangerbadet (`no-hoyangerbadet`) — are wired with a Playwright
browser source, `scripts/norwegian-browser-source.mjs`. Plain fetch
stays the default; the browser renders the page only when the plain
HTML carries no timetable, and the venue's existing strict parser
runs on the rendered DOM. **Rendered-DOM validation on Lenovo is
still outstanding for all five** (see step 5): on the build VM,
headless Chromium cannot reach their hosts
(`net::ERR_TUNNEL_CONNECTION_FAILED` through the VM egress proxy,
while `curl` returns HTTP 200 for the same URLs), so no rendered
page has been confirmed yet. A browser failure on Lenovo fails the
venue closed and keeps last-good hours — it does not publish
anything unverified.

No catalogue seed file is changed in this branch. Pool facts,
contacts and amenities go via the reviewed seed
(`public/pilots/<market>/catalog.v1.json`) in a follow-up, after the
schema decisions are confirmed. The PR descriptions of #3/#6/#7/#8
still say "research only — no code, no wiring" — that is stale now;
the PR #7 description is updated as part of this wording fix (2026-12-09).

## 0a. Your setup and how publication flows

You work from a **Windows 11 PC on the same wifi as the Lenovo
Ubuntu machine**, with SSH to the Lenovo and `sudo` on it. Use the
Windows PC for everything in this guide: SSH in from PowerShell or
Windows Terminal (step 1), transfer files with `scp`/`sftp` from
PowerShell when needed, and trigger manual refreshes from the SSH
session (step 7). No hostname, IP address, username or local path is
stated in the repo — those stay **[CHECK ON MACHINE]** (your existing
SSH setup, not something this guide invents).

Where things live (from `docs/architecture.md` and
`deploy/lenovo-refresh/publish-release.mjs`):

- **Web app — GitHub Pages.** Opening
  [swim.voltura.se](https://swim.voltura.se/) downloads the app from
  GitHub Pages. A push to `main` (or a manual deployment) builds it
  from the public repository. Merging PR #7 is what puts the new
  scripts into the app's next build — but the live venue data does
  not come from GitHub Pages.
- **Venue data — one.com.** The browser asks one.com for the current
  pool catalogue: the release pointer and data files live at
  `https://voltura.se/swim/data/<market>/current.v1.json` (step 11).
  The Lenovo publisher uploads each release there over SFTP
  (`ssh.voltura.se`, user `voltura.se`, credentials in
  `/etc/voltura-swim/sftp-password` and `/etc/voltura-swim/host.sha256`
  on Lenovo — see step 9). Thumbnails are uploaded to the shared
  one.com data directory under `thumbs/` as part of a refresh
  publish (step 7).
- **Form email — one.com.** The missing-pool report form in the app
  posts to `https://voltura.se/swim/swim-report.php`, a PHP endpoint
  on one.com that sends the report by the host's mail service.
  Ratings are stored in a private SQLite database on one.com, outside
  the public web directory. Publishing or rolling back a catalogue
  updates the JSON release files and preserves that database.

So the deployment has two halves: merge PR #7 on GitHub (app +
scripts), and let the Lenovo publisher publish the data to one.com
(steps 6–8). Either half alone does not change what visitors see.

## 1. SSH in from the Windows PC

**[CHECK ON MACHINE]** — the repo does not state the Lenovo host,
SSH user, or SSH key, and `reports/lenovo-ssh-local.md` (named in the
repo's `AGENTS.md`) is not in this branch. Use the SSH setup you
already use from the Windows PC — same wifi, so the Lenovo's local
address works. From PowerShell or Windows Terminal:

```powershell
ssh <your-lenovo-user>@<your-lenovo-host>
```

Confirm you are on the publisher (the machine that runs the Swim timers):

```sh
hostname
systemctl list-timers 'voltura-swim-*' --no-pager
ls -l /opt/voltura-swim/current
```

Transferring files from the Windows PC (for example a patch file, or
a candidate catalogue to inspect locally) uses the same SSH setup,
from PowerShell:

```powershell
# [CHECK ON MACHINE] — host/user and paths are your existing ones.
scp <your-lenovo-user>@<your-lenovo-host>:/tmp/no-candidate/catalog.v1.json $env:TEMP\no-candidate.json
scp .\local-file.txt <your-lenovo-user>@<your-lenovo-host>:~/
```

Do not copy files by hand into `/opt/voltura-swim/current` or into
the live data directory on one.com — releases go through the
publisher flow in steps 6–9.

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

Branch for this PR: `norway-data-quality-2026-12-09` (exact name is in
the PR header; if it differs, use the PR's branch name).

```sh
cd ~/voltura-swim
git fetch origin
git checkout norway-data-quality-2026-12-09
git log --oneline -5
git status --short
```

Confirm the wiring files are present:

```sh
ls -l scripts/norwegian-municipal-pool-hours.mjs scripts/norwegian-browser-source.mjs scripts/nordic-source-resilience.mjs scripts/prepare-nordic-catalogue.mjs
ls -l scripts/iceland-pool-hours-registry.mjs scripts/danish-pool-hours-registry.mjs scripts/finnish-pool-hours-registry.mjs
ls -l docs/lenovo-norway-deployment.md
grep -c "browser: true" scripts/norwegian-municipal-pool-hours.mjs
```

The last command must print `5` (the five JS venues). If it prints
anything else, you are on an older head — fetch again and check the
head against the PR page.

## 4. Lint and test the PR branch (no publisher involved)

From the repo root, using the project's own commands (`package.json`).
Node.js 26 LTS is the repo's stated version; the build VM that wrote
this branch has only Node 24.22.1, and the full suite passes there —
but run these on Lenovo's Node 26 as the final check:

```sh
cd ~/voltura-swim
npm ci
npm run lint
npm test
```

`npm run lint` is `oxlint -D correctness src scripts deploy/lenovo-refresh tests vite.config.ts`.
`npm test` is `node --test tests/*.test.mjs`.

For a site/build check (only if you changed app code — this branch does not):

```sh
npm run build
```

Browser smoke tests, only if needed (`docs/verification.md`):

```sh
npx playwright install --only-shell chromium
npm run test:browser
```

If `npm test` fails, stop — do not run a refresh. Report the failure
in the PR. Known history: the recurring
`tests/nordic-source-resilience.test.mjs` Tromsø failure (stale
paragraph fixture vs the real table fixture) is fixed in this branch
in all four countries — if you see it again, the branch you checked
out is stale.

## 5. Verify the adapters against live HTML (the critical step)

This is the step the PR cannot do for you. Most parsers were written
from rendered text and then corrected against raw HTML fetched on the
build VM — but the build VM is not Lenovo, and the JS venues were
never rendered anywhere. On Lenovo, run each parser against live HTML
fetched through the repo's own source path
(`scripts/source-response.mjs` / Playwright), not plain `fetch` — many
operator pages return 403/429/SSL errors to plain fetch and only load
in headless Chromium.

### 5a. The 5 JavaScript-only Norwegian venues (Playwright — must pass)

For each venue, render its page in headless Chromium on Lenovo
(using the publisher's Chromium at
`PLAYWRIGHT_BROWSERS_PATH=/var/lib/voltura-swim-publisher/chromium`),
then run its parser from
`scripts/norwegian-municipal-pool-hours.mjs` on the rendered HTML.
Confirm it returns hours (not a throw) and that the hours match the
live page you see in a browser. The reviewed weeks to check against
(researched 2026-12-08, **not** live-confirmed — the live page wins
if it differs, and then the parser must be fixed, not loosened):

- **Jessheimbadet** (`https://www.jessheimbadet.no/apningstider/`,
  `parseJessheimbadetPool`, id `no-jessheimbadet`): Mon–Wed & Fri
  06:00–20:30, Thu 10:00–21:30, Sat–Sun 09:00–16:30. Christmas:
  24–26 Dec closed, 27–31 Dec 09:00–17:00, 1 Jan closed.
- **Nes** (`https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/`,
  `parseNesPool`, id `no-nes-svommehall`): Mon/Wed 06:00–21:00,
  Tue/Thu 09:00–21:00, Fri 06:00–19:00, Sat–Sun 09:00–17:00.
- **Orklandbadet** (`https://www.orklandbadet.no/`,
  `parseOrklandbadetPool`, id `no-orklandbadet`): Mon–Fri
  11:00–20:00, Tue/Thu morning swim 06:30–08:00, Sat–Sun
  09:00–17:00.
- **Ringeriksbadet** (`https://ringeriksbadet.no/`,
  `parseRingeriksbadetPool`, id `no-ringeriksbadet`): Mon
  06:00–21:00, Tue 08:30–21:00, Wed 07:00–21:00, Thu
  12:00–21:00, Fri 06:00–20:00, Sat–Sun 10:00–17:00. Christmas:
  closed 14–20 Dec.
- **Høyangerbadet** (`https://www.hoyanger.kommune.no/hoyangerbadet/`,
  `parseHoyangerbadetPool`, id `no-hoyangerbadet`): Tue–Fri
  17:00–21:00, Sat 10:30–16:30, Sun 12:00–18:00, Mon closed.
  Christmas closures published: 24, 25, 26, 31 Dec closed. 1 Jan is
  NOT published — do not invent it.

If the rendered page shape differs from what the parser expects, fix
the parser's selector — do not loosen the strict throws. The strict
throws are the validation: a changed page must fail closed, never
publish wrong hours. If a venue's render cannot be confirmed on
Lenovo, leave it to fail closed (last-good hours stay) and note it
in the PR — do not wire around it.

A quick way to exercise the exact production path for one venue is
the staging refresh in step 6 for market `no`, then checking that
venue's `checkedAt` in the candidate: a fresh `checkedAt` means the
render + parse succeeded; an unchanged one means it failed closed.

### 5b. The other wired venues — spot-check live HTML

The 24 plain-fetch Norwegian, 55 Icelandic, 15 Danish and 43
Finnish venues were validated against raw HTML on the build VM, but
not on Lenovo. Spot-check a few per country with a live fetch on
Lenovo (plain fetch first; Playwright where the page needs it),
especially the time-critical ones in step 12. If a page shape
changed, fix the parser — do not loosen the throws.

### 5c. Still unwired — do not expect these in the refresh

These were deliberately left out of the registries; the refresh will
keep their last-good hours and they do not count toward the 75%
coverage guard:

- Norway: Oslo/Grottebadet/Austevollbadet/Polarbadet (JS, no parsers
  in this branch), plus the 5 above if their render is unconfirmed.
- Iceland: Siglufjörður, Ólafsfjörður (Christmas-hours image unread),
  Laugarvatn + gym (PDF layout unvalidated), Grímsey (winter hours
  need a phone check), Borgarnes-outdoor (covered by the indoor entry).
- Denmark: Hvide Sande (403), Sorø (provisional id, no catalogue
  entry), Ørestad (date-gated — re-wire on/after 14 Dec 2026),
  Erritsø (temperature conflict on the operator's own site),
  Helsingør (status-only + character-encoding risk), Lyngby
  (status-only, closes 14 Dec 2026), Sjørring/Hasle/Borup (no
  catalogue id/seed entry).
- Finland: Kitee (JS shell — a browser source,
  `scripts/finnish-kitee-browser-source.mjs`, exists but is **not
  wired**; it needs a content check, not only a fetch-error trigger,
  because a plain fetch of the page returns 200 with a shell),
  Katariina + Karhula (kotka.fi unreachable from the build VM),
  Luumäki (catalogue id now confirmed as
  `fi-luumaen-palvelukeskuksen-allasosasto` — wireable in a
  follow-up, not in this branch), Kuhmo + Ikaalinen (round-5 parsers
  return dated-record arrays, not `{ hours, exceptions }` — wiring
  needs a conversion layer), Valkeala rantasauna (kind "sauna", no
  section).

## 6. Staging refresh / dry run, one market at a time

**[CHECK ON MACHINE]** — the repo does not give a one-command staging
refresh for a PR branch. The publisher's normal flow, from
`deploy/lenovo-refresh/run-publisher.sh`, is:

```sh
# run-publisher.sh is run by systemd as voltura-swim-publisher, with
# STATE_DIRECTORY set, from the repo root. Do NOT run it by hand as root
# against production state without reading it first:
#   deploy/lenovo-refresh/run-publisher.sh [refresh|rollback|reseed]
#   SWIM_MARKET=no   (se|ax|no|fi|dk|is)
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

1. **Stop / pause the Nordic timers first**, so a scheduled run does
   not race your test (see step 8 for the timer names).
2. Run the candidate build by hand in a staging workspace, using the
   PR-branch scripts, and inspect the candidate before publishing:
   **[CHECK ON MACHINE]** — the exact staging workspace / staging
   pointer path is not stated in the repo;
   `scripts/check-nordic-publication.mjs` accepts `--staging` and
   checks `https://voltura.se/swim/staging/data/<market>/`. Use your
   existing staging setup if you have one; otherwise do the
   candidate build only (step 6.3) and do not publish.
3. Candidate build only (no publish), one market at a time:
   ```sh
   cd ~/voltura-swim
   node scripts/prepare-nordic-catalogue.mjs public/pilots/no/catalog.v1.json /tmp/no-candidate
   node scripts/prepare-nordic-catalogue.mjs public/pilots/is/catalog.v1.json /tmp/is-candidate
   node scripts/prepare-nordic-catalogue.mjs public/pilots/dk/catalog.v1.json /tmp/dk-candidate
   node scripts/prepare-nordic-catalogue.mjs public/pilots/fi/catalog.v1.json /tmp/fi-candidate
   ls -l /tmp/no-candidate /tmp/is-candidate /tmp/dk-candidate /tmp/fi-candidate
   ```
   Each writes `catalog.v1.json` and `facility-ids.v1.json` into the
   output directory (it uses flag `"wx"` — the directory must not
   already exist). Inspect before publishing anything.
4. Candidate checks — for each market, compare the candidate against
   the seed and confirm:
   - Wired venues that refreshed have a fresh `sources.hours.checkedAt`
     (today, within the run) and hours matching the live page.
   - Venues that failed kept their prior section verbatim, with the
     old `checkedAt` — no hours wiped to unknown.
   - The 5 JS Norwegian venues: a fresh `checkedAt` proves the
     render + parse worked on Lenovo; an unchanged one means the
     render failed closed (see step 5a — do not rely on it).
   - No venue count dropped: `facility-ids.v1.json` still lists the
     same ids as the seed.
   - The run did not throw the 75% coverage guard. If it did, read
     the failure lines in the output, fix the failing venues, and
     re-run — do not publish a mostly-stale candidate.
5. Only if every candidate looks right, publish via the publisher
   flow (systemd service or `run-publisher.sh` as the publisher
   user), never by copying files by hand into the live data
   directory.

## 7. Run the refresh (after the PR is merged / installed)

Once the branch is merged and the updated scripts are installed in
the release (see step 9), the normal refresh for all four markets is
the Nordic timer (step 8). To trigger one market manually, use the
systemd service — **not** `run-publisher.sh` directly, unless you are
the publisher user with `STATE_DIRECTORY` set:

```sh
sudo systemctl start voltura-swim-nordic-refresh@no.service
sudo systemctl start voltura-swim-nordic-refresh@is.service
sudo systemctl start voltura-swim-nordic-refresh@dk.service
sudo systemctl start voltura-swim-nordic-refresh@fi.service
```

**Thumbnails:** there is no separate thumbnail command in the repo.
Card thumbnails (400 px WebP per directory-card photo) are generated
and uploaded to the shared one.com `thumbs/` directory as part of a
`refresh` publish (`deploy/lenovo-refresh/publish-release.mjs`),
within the service's time budget — so triggering a manual refresh
above is also how you trigger thumbnail generation. If a publish
warns "Publishing catalogue without updated thumbnails", the
catalogue still publishes; the thumbnails catch up on the next
refresh.

Modes (from `run-publisher.sh`):

- `refresh` — normal: start from the last confirmed snapshot, re-parse
  live-adapter hours, merge the reviewed seed, publish a new release.
- `reseed` — Nordic only: start from the checked-in pilot
  (`public/pilots/<market>/catalog.v1.json`) instead of the last
  snapshot. Use this only when venue/section/municipality identities
  changed — `prepare-nordic-catalogue.mjs` throws "Changes to existing
  Nordic venue identities or sections require a reseed" in that case.
- `rollback` — republish the previous snapshot (see step 10).

## 8. Timers and logs

Nordic timer (all five Nordic markets, same unit template):

```sh
sudo systemctl list-timers 'voltura-swim-nordic-refresh@*' --no-pager
sudo systemctl status voltura-swim-nordic-refresh@no.timer --no-pager
sudo systemctl status voltura-swim-nordic-refresh@no.service --no-pager
```

- Nordic timer: `OnCalendar=*-*-* *:15,45:00 UTC` (twice an hour).
- Sweden timer: `OnCalendar=*-*-* *:08,38:00 UTC`.
- Nordic service timeout: `TimeoutStartSec=20min`, user
  `voltura-swim-publisher`.

Logs (journald, as the publisher service runs), one market at a time:

```sh
sudo journalctl -u voltura-swim-nordic-refresh@no.service -n 100 --no-pager
sudo journalctl -u voltura-swim-nordic-refresh@is.service --since "1 hour ago" --no-pager
sudo journalctl -u voltura-swim-nordic-refresh@dk.service --since "1 hour ago" --no-pager
sudo journalctl -u voltura-swim-nordic-refresh@fi.service --since "1 hour ago" --no-pager
```

**[CHECK ON MACHINE]** — the exact log / ledger path on your machine:
the ledger is `$STATE_DIRECTORY/<market>/publication.json` (see
`run-publisher.sh`: `ledger="$state/publication.json"`). Check it with:

```sh
# [CHECK ON MACHINE] — STATE_DIRECTORY is set by the systemd unit;
# find your real state directory first (e.g. /var/lib/voltura-swim-publisher/no).
cat /var/lib/voltura-swim-publisher/no/publication.json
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

1. Merge PR #7 on GitHub (do not merge from Lenovo). Then close
   PRs #3, #6 and #8 on GitHub — their content is in this branch.
2. Update the installed release through your normal release process
   (the one that creates a new `/opt/voltura-swim/current`).
3. Verify the new scripts are in the release:
   ```sh
   ls -l /opt/voltura-swim/current/app/scripts/norwegian-browser-source.mjs
   ls -l /opt/voltura-swim/current/app/scripts/nordic-source-resilience.mjs
   grep -n "norwegianPools" /opt/voltura-swim/current/app/scripts/prepare-nordic-catalogue.mjs
   grep -c "browser: true" /opt/voltura-swim/current/app/scripts/norwegian-municipal-pool-hours.mjs
   ```
   The last command must print `5`.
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
SWIM_MARKET=no STATE_DIRECTORY=<state-dir> bash deploy/lenovo-refresh/run-publisher.sh rollback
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

It prints e.g. `no: <release>, <count> venues verified` per market, and
exits non-zero on any mismatch.

Also check the live site and pointers directly:

```sh
curl -s https://voltura.se/swim/data/no/current.v1.json
curl -s https://voltura.se/swim/data/is/current.v1.json
curl -s https://voltura.se/swim/data/dk/current.v1.json
curl -s https://voltura.se/swim/data/fi/current.v1.json
curl -s https://swim.voltura.se/ | head -c 500
```

## 12. Time-critical expiries — do not let these pass silently

- **Bergen adapter expires 2026-12-22** (`scripts/nordic-public-hours.mjs`,
  `parseBergenPool`). Time-critical: after that date the Bergen
  venues fail closed and keep last-good hours until the adapter is
  renewed.
- **Aarhus adapter edition ends 2027-01-03**
  (`parseAarhusPool`). The next edition is drafted in
  `docs/lenovo-denmark-deployment.md` §5c — start 2027-01-04, set
  the end date only when the site publishes the next window, and do
  not invent one. Known post-edition changes: Stadion closed
  10 Jan 2027 (Midt Øst Cup), short course 15–16 Jan 2027. Aarhus
  hours after 2027-01-16 are unpublished.
- **Finnish/Icelandic live adapters expire 2027-01-06/07** (their
  edition windows end then; the parsers throw past the window).
- **Ørestad Svømmehal** (Denmark): re-validate on/after
  2026-12-14 — opening day. It is not wired until then.
- **Lyngby Svømmehal** (Denmark): closes 2026-12-14–2027-09-01.
- **Christmas re-sweep ~2026-12-19–22** for venues whose Christmas
  hours were unpublished at research time.
- **Hvide Sande** (Denmark): verify after ~2026-12-27.
- **Bjórböðin / Reykholtslaug** (Iceland) closure records carry
  `reviewBy: "2027-01-31"` — the validator throws past that date.

## 13. What is still a guess (do not skip these checks)

- Lenovo host, SSH user/key, and the PR checkout path — your
  existing SSH setup from the Windows PC; not stated in the repo.
- `reports/lenovo-ssh-local.md` is named in the repo's `AGENTS.md`
  but is not in this branch — find it on Lenovo or recreate it.
- The exact staging refresh command / staging workspace on Lenovo.
- How a PR branch's scripts get into `/opt/voltura-swim/current`.
- The exact Nordic rollback service name.
- The real `STATE_DIRECTORY` path on Lenovo.
- Whether the Nordic timers are currently enabled on Lenovo
  (check with `systemctl list-timers` in step 1).
- Live-publisher state: last successful run per market, and what
  `publication.json` says — only checkable on Lenovo.
- Rendered-DOM validation for the 5 JS Norwegian venues (step 5a) —
  the one validation this branch could not do anywhere else.
- The Kitee browser source is unwired, and the Luumäki / Kuhmo /
  Ikaalinen follow-ups in step 5c are not in this branch.

If any of these differ on your machine, update this guide in the PR
before merging, so the next person does not have to guess.
