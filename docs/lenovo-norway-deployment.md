# Lenovo deployment guide — consolidated Norway branch (all four Nordic countries)

> This guide is for PR #7 (`norway-data-quality-2026-12-09`), the **only**
> branch that gets merged to `main`. Read it on the Windows 11 PC and
> follow it step by step. Nothing in this branch is merged into `main`
> yet; validate the PR branch first (steps 1–3), then merge, then deploy
> (steps 4–7).
>
> **Who does what.** The code lives in a checkout on the Windows 11 PC.
> The Lenovo is reached only over SSH — there is no development checkout
> on the Lenovo to pull or edit. The Lenovo fetches merged code from
> GitHub itself (step 5). You run the sudo commands on the Lenovo. If a
> step needs files copied to the Lenovo, the agent holding your Lenovo
> SSH key does the copying; you run the sudo commands after.
>
> **Private details are not in this guide.** This file lives in a public
> repository, so it contains no usernames, hostnames, addresses, key
> paths, local Windows paths or credential paths. Where a command needs
> one of those, it says `<your-lenovo-host>` or similar. The actual
> values are in your own git-ignored local note,
> `reports/lenovo-ssh-local.md`, in your local checkout — use that
> whenever this guide points you to it. Do not add those values here.
>
> This guide supersedes `docs/lenovo-denmark-deployment.md` and
> `docs/lenovo-finland-deployment.md` for deployment purposes: both of
> those say their adapters are draft / not wired, which is now false —
> all four countries are wired into this one branch. They remain as
> per-country research records; do not follow their deployment steps.

## 0. What this branch contains

PR #7 is the **only** branch to merge to `main`. The Iceland (#6),
Denmark (#8) and Finland (#3) branches were merged into it in turn,
and are left open only until #7 is merged — then close them. Do not
merge any of #3/#6/#8 themselves.

Wired into `scripts/prepare-nordic-catalogue.mjs`, **142 venues** in
total, all refreshed on the Nordic timer (`:15/:45` UTC) once this
branch is merged and deployed:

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
- No coverage threshold anywhere in the Nordic refresh: a run
  publishes whatever refreshed. A failed venue keeps its prior
  section verbatim (above), so even a partial run improves the
  catalogue — blocking a whole publish would protect nothing. The
  75% guard (`assertNordicCoverage`) was deleted 2026-12-09; no
  percentage check in this branch may stop data reaching the site.

**Merging this branch changes live refresh.** Unlike the earlier
research-only PRs, these 142 venues will be fetched and parsed on
every Nordic timer run once the new code is deployed to the Lenovo.
That is the point — but it is also why steps 1–3 must pass first.

The 5 JavaScript-only Norwegian venues — Jessheimbadet
(`no-jessheimbadet`), Nes (`no-nes-svommehall`), Orklandbadet
(`no-orklandbadet`), Ringeriksbadet (`no-ringeriksbadet`),
Høyangerbadet (`no-hoyangerbadet`) — are wired with a Playwright
browser source, `scripts/norwegian-browser-source.mjs`. Plain fetch
stays the default; the browser renders the page only when the plain
HTML carries no timetable, and the venue's existing strict parser
runs on the rendered DOM. **Rendered-DOM validation: 4 of the 5 are
now confirmed** — Jessheimbadet, Orklandbadet, Ringeriksbadet and
Høyangerbadet were rendered in headless Chromium on the build VM on
2026-12-09 and each parsed to its reviewed week (see the saved DOMs
in `tests/fixtures/js-venues/`). **Nes svømmehall is still unvalidated**:
its site refuses the build VM entirely, so Lenovo live validation is
still required for it (see step 2a). A browser failure on Lenovo fails
the venue closed and keeps last-good hours — it does not publish
anything unverified.

No catalogue seed file is changed in this branch. Pool facts,
contacts and amenities go via the reviewed seed
(`public/pilots/<market>/catalog.v1.json`) in a follow-up, after the
schema decisions are confirmed.

## 0a. Your setup and how publication flows

You work from a **Windows 11 PC on the same wifi as the Lenovo
Ubuntu machine**, with SSH to the Lenovo and `sudo` on it. Use the
Windows PC for everything in this guide: work in your local checkout
there, SSH in from PowerShell or Windows Terminal, and trigger manual
refreshes from the SSH session (step 6). The SSH host, user and key
are in your git-ignored local note, `reports/lenovo-ssh-local.md` —
not in this repo.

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
  `https://voltura.se/swim/data/<market>/current.v1.json` (step 7).
  The Lenovo publisher uploads each release there over SFTP. Thumbnails
  are uploaded to the shared one.com data directory under `thumbs/` as
  part of a refresh publish (step 6).
- **Form email — one.com.** The missing-pool report form in the app
  posts to `https://voltura.se/swim/swim-report.php`, a PHP endpoint
  on one.com that sends the report by the host's mail service.
  Ratings are stored in a private SQLite database on one.com, outside
  the public web directory. Publishing or rolling back a catalogue
  updates the JSON release files and preserves that database.

So the deployment has two halves: merge PR #7 on GitHub (app +
scripts), and deploy the new code to the Lenovo publisher, which
publishes the data to one.com (steps 4–6). Either half alone does not
change what visitors see.

How code reaches the Lenovo (from `deploy/collector-release/README.md`):

- **Routine updates — no file copying.** After a merge to `main`, the
  Lenovo fetches the changed files from GitHub itself, verifies each
  one against the commit's Git blob hash, and atomically switches the
  active runtime. You trigger that with one command from the Windows
  PC (step 5). PR #7 is a routine update: it changes scripts, docs,
  tests and reports only — no protected files (see step 5).
- **Installs and protected updates — file copying.** A trusted copy of
  the checkout is transferred to the Lenovo, and you run the sudo
  install commands there. That is the one-time helper install and any
  future change to protected files (`deploy/lenovo-refresh/*`,
  `package.json`, `.node-version`, and similar). The agent holding
  your Lenovo SSH key does the copying; you run the sudo commands.
  Do not copy files by hand into the installed release or into the
  live data directory on one.com.

## 1. Validate the PR branch on the Windows 11 PC (before merging)

Do all of this in your local checkout on the Windows PC — **not** on
the Lenovo. There is no development checkout on the Lenovo.

```powershell
# In your local checkout on the Windows PC:
git fetch origin
git checkout norway-data-quality-2026-12-09
git log --oneline -5
git status --short
```

Confirm the wiring files are present:

```powershell
ls scripts/norwegian-municipal-pool-hours.mjs, scripts/norwegian-browser-source.mjs, scripts/nordic-source-resilience.mjs, scripts/prepare-nordic-catalogue.mjs
ls scripts/iceland-pool-hours-registry.mjs, scripts/danish-pool-hours-registry.mjs, scripts/finnish-pool-hours-registry.mjs
```

Lint and test the PR branch, using the project's own commands
(`package.json`). Node.js 26 LTS is the repo's stated version:

```powershell
npm ci
npm run lint
npm test
```

`npm run lint` is `oxlint -D correctness src scripts deploy/lenovo-refresh tests vite.config.ts`.
`npm test` is `node --test tests/*.test.mjs`.

If `npm test` fails, stop — do not merge, do not deploy. Report the
failure in the PR. Known history: the recurring
`tests/nordic-source-resilience.test.mjs` Tromsø failure (stale
paragraph fixture vs the real table fixture) is fixed in this branch
in all four countries — if you see it again, the branch you checked
out is stale.

### 1a. Staging refresh / dry run, one market at a time (no publish)

Build a candidate catalogue from the PR-branch scripts, using the
checked-in pilot seed, and inspect it before anything is published.
Run this on the Windows PC, in your local checkout. Each command
writes `catalog.v1.json` and `facility-ids.v1.json` into the output
directory (it uses flag `"wx"` — the output directory must not
already exist). Use a fresh empty output folder per market:

```powershell
node scripts/prepare-nordic-catalogue.mjs public/pilots/no/catalog.v1.json <temp-dir>\no-candidate
node scripts/prepare-nordic-catalogue.mjs public/pilots/is/catalog.v1.json <temp-dir>\is-candidate
node scripts/prepare-nordic-catalogue.mjs public/pilots/dk/catalog.v1.json <temp-dir>\dk-candidate
node scripts/prepare-nordic-catalogue.mjs public/pilots/fi/catalog.v1.json <temp-dir>\fi-candidate
```

Candidate checks — for each market, compare the candidate against
the seed and confirm:

- Wired venues that refreshed have a fresh `sources.hours.checkedAt`
  (today, within the run) and hours matching the live page.
- Venues that failed kept their prior section verbatim, with the
  old `checkedAt` — no hours wiped to unknown.
- The 5 JS Norwegian venues: a fresh `checkedAt` proves the
  render + parse worked; an unchanged one means the render failed
  closed (see step 2 — do not rely on it).
- No venue count dropped: `facility-ids.v1.json` still lists the
  same ids as the seed.
- Any failed venues kept their prior sections verbatim (see the
  failure lines in the output) — that is expected, not a reason to
  hold the publish; fix the failing venues and they refresh on the
  next run.

**[CHECK ON MACHINE]** — the exact staging workspace / staging
pointer path is not stated in the repo;
`scripts/check-nordic-publication.mjs` accepts `--staging` and
checks `https://voltura.se/swim/staging/data/<market>/`. Use your
existing staging setup if you have one; otherwise do the
candidate build above and do not publish from it.

## 2. Verify the adapters against live HTML (the critical step)

This is the step the PR cannot do for you. Most parsers were written
from rendered text and then corrected against raw HTML fetched on the
build machine — but that machine is not Lenovo. The 4 JS venues in
step 2a were rendered and validated on the build VM on 2026-12-09;
Nes was not (its site refuses that machine), so it still needs this
step on Lenovo. On Lenovo, run each parser against live HTML
fetched through the repo's own source path
(`scripts/source-response.mjs` / Playwright), not plain `fetch` — many
operator pages return 403/429/SSL errors to plain fetch and only load
in headless Chromium.

### 2a. The 5 JavaScript-only Norwegian venues (Playwright — must pass)

For each venue, render its page in headless Chromium on Lenovo
(using the publisher's Chromium), then run its parser from
`scripts/norwegian-municipal-pool-hours.mjs` on the rendered HTML.
Confirm it returns hours (not a throw) and that the hours match the
live page you see in a browser. Four of the five were already
confirmed this way on the build VM on 2026-12-09 (see section 0) —
Nes is the one that still needs this step. The reviewed weeks to
check against (researched 2026-12-08 — the live page wins if it
differs, and then the parser must be fixed, not loosened):

- **Jessheimbadet** (`https://www.jessheimbadet.no/apningstider/`,
  `parseJessheimbadetPool`, id `no-jessheimbadet`): Mon–Wed & Fri
  06:00–20:30, Thu 10:00–21:30, Sat–Sun 09:00–16:30. Christmas:
  24–26 Dec closed, 27–31 Dec 09:00–17:00, 1 Jan closed.
- **Nes** (`https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/`,
  `parseNesPool`, id `no-nes-svommehall`): Mon/Wed 06:00–21:00,
  Tue/Thu 09:00–21:00, Fri 06:00–19:00, Sat–Sun 09:00–17:00.
- **Orklandbadet** (`https://www.orklandbadet.no/apningstider`,
  `parseOrklandbadetPool`, id `no-orklandbadet`): Mon–Fri
  11:00–20:00, Tue/Thu morning swim 06:30–08:00, Sat–Sun
  09:00–17:00.
- **Ringeriksbadet** (`https://ringeriksbadet.no/`,
  `parseRingeriksbadetPool`, id `no-ringeriksbadet`): Mon
  06:00–21:00, Tue 08:30–21:00, Wed 07:00–21:00, Thu
  12:00–21:00, Fri 06:00–20:00, Sat–Sun 10:00–17:00. Christmas:
  closed 14–20 Dec.
- **Høyangerbadet** (`https://www.hoyanger.kommune.no/hoyangerbadet/opningstider/`,
  `parseHoyangerbadetPool`, id `no-hoyangerbadet`): Tue–Fri
  17:00–21:00, Sat 10:30–16:30, Sun 12:00–18:00, Mon closed.
  Christmas closures published: 24, 25, 26, 31 Dec closed, plus
  1 Jan (listed on the sub-page's fixed closed-dates line).

If the rendered page shape differs from what the parser expects, fix
the parser's selector — do not loosen the strict throws. The strict
throws are the validation: a changed page must fail closed, never
publish wrong hours. If a venue's render cannot be confirmed on
Lenovo, leave it to fail closed (last-good hours stay) and note it
in the PR — do not wire around it.

A quick way to exercise the exact production path for one venue is
the staging refresh in step 1a for market `no`, then checking that
venue's `checkedAt` in the candidate: a fresh `checkedAt` means the
render + parse succeeded; an unchanged one means it failed closed.

**[CHECK ON MACHINE]** — running these parsers on Lenovo needs the
PR-branch scripts on the Lenovo. There is no development checkout
there, so the agent holding your Lenovo SSH key copies a clean
checkout of the PR branch over first (the trusted-copy step in
section 0a); you run the validation commands over SSH after. Do not
copy files into the installed release — use a separate work
directory on the Lenovo.

### 2b. The other wired venues — spot-check live HTML

The 24 plain-fetch Norwegian, 55 Icelandic, 15 Danish and 43
Finnish venues were validated against raw HTML on the build machine,
but not on Lenovo. Spot-check a few per country with a live fetch on
Lenovo (plain fetch first; Playwright where the page needs it),
especially the time-critical ones in step 9. If a page shape
changed, fix the parser — do not loosen the throws.

### 2c. Still unwired — do not expect these in the refresh

These were deliberately left out of the registries; the refresh will
keep their last-good hours (there is no coverage threshold in the
live refresh, so unwired venues simply never refresh):

- Norway: Oslo/Grottebadet/Austevollbadet/Polarbadet (JS, no parsers
  in this branch), plus Nes if its render is unconfirmed (the other
  four JS venues are validated — see section 0).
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
  Katariina + Karhula (kotka.fi unreachable from the build machine),
  Luumäki (catalogue id now confirmed as
  `fi-luumaen-palvelukeskuksen-allasosasto` — wireable in a
  follow-up, not in this branch), Kuhmo + Ikaalinen (round-5 parsers
  return dated-record arrays, not `{ hours, exceptions }` — wiring
  needs a conversion layer), Valkeala rantasauna (kind "sauna", no
  section).

## 3. SSH in from the Windows PC

Use the SSH setup in your git-ignored local note,
`reports/lenovo-ssh-local.md` — it is the verified record (checked
from Windows, 4 Dec 2026). From PowerShell or Windows Terminal:

```powershell
ssh <your-lenovo-host>
```

Confirm you are on the publisher (the machine that runs the Swim timers):

```sh
hostname
systemctl list-timers 'voltura-swim-*' --no-pager
ls -l /opt/voltura-swim/current
```

The installed release is `/opt/voltura-swim/current` (a symlink;
`readlink -e /opt/voltura-swim/current` shows where it points).
The publisher entry point is
`/usr/local/lib/voltura-swim-release/run-active`, and the publisher
runs as its own service account.

## 4. Merge PR #7, then close the other PRs

On GitHub, from the Windows PC:

1. Merge PR #7 to `main`. Do not merge from Lenovo. Note the new
   main commit SHA — you need the **full** SHA for step 5
   (`git rev-parse HEAD` in your local checkout after pulling, or
   the merge commit on GitHub).
2. Close PRs #3, #6 and #8 on GitHub — their content is in #7.
3. In your local checkout: `git pull`, then re-run `npm run lint`
   and `npm test` on the merged main as a sanity check.
4. Confirm the GitHub Pages workflow
   (`.github/workflows/refresh-and-deploy.yml`) is green on the merge
   commit — the app rebuilds itself; nothing to do on the PC for this.

## 5. Deploy the new code to the Lenovo (one command)

PR #7 is a routine collector release: it changes scripts, docs,
tests and reports only. All changed scripts are "collector" files
(`deploy/collector-release/release.py`, `role()`), and it touches no
protected file (`deploy/lenovo-refresh/*`, `package.json`,
`.node-version`, and similar). So no file copying is needed — the
Lenovo fetches the changed files from GitHub itself, verifies each
against the commit's Git blob hash, validates them, and atomically
switches the active runtime. The next timer run then uses the new code.

**[CHECK ON MACHINE]** — first confirm the collector-release helper
is installed on this Lenovo. Over SSH:

```sh
readlink -e /opt/voltura-swim/current
ls -l /usr/local/bin/voltura-swim-release
```

If the helper is not installed, stop here: the one-time install has
to happen first (trusted copy transferred by the agent holding your
Lenovo SSH key, then you run
`sudo bash deploy/collector-release/install.sh <baseline-sha> <sha>`
on the Lenovo — see `deploy/collector-release/README.md`).

Deploy the merged main commit — one command from the Windows PC.
**Run the `printf` on the Lenovo, inside the SSH command**: the
release helper expects Unix line endings and rejects PowerShell's
native CRLF input. From PowerShell:

```powershell
ssh <your-lenovo-host> 'printf "deploy <full-main-sha>\n" | sudo -n -u voltura-swim-release /usr/local/bin/voltura-swim-release'
```

Replace `<full-main-sha>` with the full 40-character SHA from step 4.
The helper checks the SHA against the live GitHub main ref — it must
already be merged to `main`; deploying a PR branch head is refused.
If another commit lands on `main` first, deploy the newer head
instead (it will include PR #7). The sudo for exactly this one
command is password-free by design; if it errors, do not proceed —
the deploy is refused before anything switches.

Verify the switch:

```powershell
ssh <your-lenovo-host> 'readlink -e /opt/voltura-swim/current; systemctl list-timers voltura-swim-refresh.timer --no-pager'
```

The runtime path should now point at a new
`collector-releases/runtime.<sha…>` directory. Then confirm the new
scripts are in the active release:

```sh
ls -l /opt/voltura-swim/current/app/scripts/norwegian-browser-source.mjs
ls -l /opt/voltura-swim/current/app/scripts/nordic-source-resilience.mjs
grep -n "norwegianPools" /opt/voltura-swim/current/app/scripts/prepare-nordic-catalogue.mjs
grep -c "browser: true" /opt/voltura-swim/current/app/scripts/norwegian-municipal-pool-hours.mjs
```

The last command must print `5` (the five JS venues).

**If a future change touches a protected file**, this one-command
deploy will refuse it. That is the case for a file copy: the agent
holding your Lenovo SSH key copies a clean checkout of the reviewed
upstream commit to the Lenovo, and you run
`sudo bash deploy/collector-release/install-thumbnail-runtime.sh <sha>`
there (see `deploy/collector-release/README.md`). PR #7 does not
need this.

**[CHECK ON MACHINE]** — if the Nordic timers are not already
installed and enabled, install them from a clean checkout on the
Lenovo (copy by the agent holding your SSH key, then you run, with
sudo, `bash deploy/lenovo-refresh/install-nordic-refresh.sh` — without
`--publish-first` if the releases are already published). It sets
the published markets, installs the units, runs
`systemctl daemon-reload`, and enables the timers. If the timers
already run at :15/:45, skip this.

## 6. Run the refresh, check the timers and logs

Once the new code is deployed, the normal refresh for all four
markets is the Nordic timer (below). To trigger one market manually,
use the systemd service — **not** `run-publisher.sh` directly, unless
you are the publisher user with `STATE_DIRECTORY` set. Run these over
SSH:

```sh
sudo systemctl start voltura-swim-nordic-refresh@no.service
sudo systemctl start voltura-swim-nordic-refresh@is.service
sudo systemctl start voltura-swim-nordic-refresh@dk.service
sudo systemctl start voltura-swim-nordic-refresh@fi.service
```

A manual systemd start can require interactive administrator
authentication even when sudo lists the command — if it asks for a
password, run it in an interactive SSH session instead of a
one-shot command. The normal timer remains available either way.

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
- `rollback` — republish the previous snapshot (see step 8).

Timers and logs (over SSH):

```sh
sudo systemctl list-timers 'voltura-swim-nordic-refresh@*' --no-pager
sudo systemctl status voltura-swim-nordic-refresh@no.timer --no-pager
sudo systemctl status voltura-swim-nordic-refresh@no.service --no-pager
```

- Nordic timer: `OnCalendar=*-*-* *:15,45:00 UTC` (twice an hour).
- Sweden timer: `OnCalendar=*-*-* *:08,38:00 UTC`.
- Nordic service timeout: `TimeoutStartSec=20min`.

```sh
sudo journalctl -u voltura-swim-nordic-refresh@no.service -n 100 --no-pager
sudo journalctl -u voltura-swim-nordic-refresh@is.service --since "1 hour ago" --no-pager
sudo journalctl -u voltura-swim-nordic-refresh@dk.service --since "1 hour ago" --no-pager
sudo journalctl -u voltura-swim-nordic-refresh@fi.service --since "1 hour ago" --no-pager
```

**[CHECK ON MACHINE]** — the exact state directory on your machine:
the ledger is `$STATE_DIRECTORY/<market>/publication.json` (see
`run-publisher.sh`). `STATE_DIRECTORY` is set by the systemd unit;
find your real state directory first, then check it, e.g.
`cat <state-directory>/no/publication.json`.

## 7. Verify publication

From your local checkout on the Windows PC (any machine with Node):

```powershell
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

## 8. Roll back if a refresh fails

If a refresh publishes bad data, roll back. There are two different
rollbacks — do not confuse them:

**Roll back the deployed code** (collector runtime) to its immediate
predecessor, using the full SHA of the currently active collector.
From the Windows PC, again running the `printf` on the Lenovo:

```powershell
ssh <your-lenovo-host> 'printf "rollback <full-active-sha>\n" | sudo -n -u voltura-swim-release /usr/local/bin/voltura-swim-release'
```

**Roll back the published catalogue** to the previous snapshot.
From `run-publisher.sh`, `rollback` republishes `ledger.previous`:

```sh
sudo systemctl start voltura-swim-rollback.service
```

**[CHECK ON MACHINE]** — the exact Nordic rollback service name on
your machine; the Sweden rollback unit is generated by the install
script from the refresh service. Or, via the publisher script directly
(as the publisher user, with `STATE_DIRECTORY` set):

```sh
SWIM_MARKET=no STATE_DIRECTORY=<state-dir> bash deploy/lenovo-refresh/run-publisher.sh rollback
```

The publisher retains the current and previous validated snapshots for
rollback, and rolling back publishes a new release ID while preserving
the previous catalogue's original data timestamps
(`docs/architecture.md`). If the publisher cannot confirm which release
became active, it pauses further writes and cleanup for reconciliation
— do not force another refresh in that state.

Check the rollback worked with step 7, then inspect the failed
candidate's report lines in the journal (step 6) before retrying.

## 9. Time-critical expiries — do not let these pass silently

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

## 10. What is still a guess (do not skip these checks)

- Whether the collector-release helper is already installed on this
  Lenovo (step 5 check) — if it was never installed, the routine
  deploy path does not exist yet and the one-time install has to
  happen first.
- Whether the Nordic timers are currently enabled on Lenovo
  (check with `systemctl list-timers` in step 3).
- The exact staging refresh command / staging workspace on Lenovo.
- The exact Nordic rollback service name.
- The real `STATE_DIRECTORY` path on Lenovo.
- Live-publisher state: last successful run per market, and what
  `publication.json` says — only checkable on Lenovo.
- Rendered-DOM validation for the 5 JS Norwegian venues (step 2a) —
  the one validation this branch could not do anywhere else.
- The Kitee browser source is unwired, and the Luumäki / Kuhmo /
  Ikaalinen follow-ups in step 2c are not in this branch.

If any of these differ on your machine, update this guide in the PR
before merging, so the next person does not have to guess.
