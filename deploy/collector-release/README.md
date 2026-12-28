# Lenovo collector releases

Each 30-minute refresh uses the collector runtime active when the run starts. The timer continues to publish when GitHub is unavailable. The checked-in catalogue remains the offline seed and the publisher keeps its existing snapshots and data rollback.

A failed catalogue build retries once. A transient publication failure retries on a new SFTP connection with the validated candidate. Thumbnail uploads use their own connection. If activation was interrupted, the publisher can recover a pointer that matches its saved journal and verifies over HTTPS. A pointer that differs from both recorded releases still requires investigation.

## Install once

Run this on the Lenovo from a trusted copy of this directory after reviewing the release helper. Supply the full upstream commit corresponding to the installed Swim runtime as BASELINE_SHA and the reviewed current upstream main commit containing the helper as SHA. Run `git rev-parse <revision>` in the development checkout to get the full SHA. Transfer shell and Python files with LF line endings. On the Lenovo, run:

```sh
sudo bash deploy/collector-release/install.sh "$BASELINE_SHA" "$SHA"
```

The installer verifies the Node version, dependency manifests, publisher scripts and refresh units against the public upstream commit. The release account fetches the Git manifest and changed collector files over HTTPS. The installer stages the selected commit, keeps the original runtime, installs a launcher that pins the physical runtime path for refresh and snapshot rollback, and gives `joakim` access to one command as the dedicated release account. This account can write collector releases and has no access to the publisher's state or SFTP credentials. Root retains ownership of the helper, baseline and service definition.

## Publish a collector change

Review the commit, run the project's tests and push to `voltura/voltura-swim` main. From a shell with access to the Lenovo, pass the full commit SHA shown by `git rev-parse HEAD`. Replace `lenovo` with the SSH host or alias used for deployment.

```sh
printf 'deploy %s\n' "$SHA" | ssh lenovo 'sudo -n -u voltura-swim-release /usr/local/bin/voltura-swim-release'
ssh lenovo 'readlink -e /opt/voltura-swim/current; systemctl list-timers voltura-swim-refresh.timer'
```

The helper checks the SHA against the official GitHub main reference. It validates each collector against the immutable commit's Git blob, parses JSON, checks changed collector syntax and validates the catalogue seed against its staged schema. An atomic symlink switch activates the release for the next scheduled run. The ordinary refresh never fetches code. Confirm the new values in the catalogue release referenced by `https://voltura.se/swim/data/current.v1.json` after that run.

Routine releases cover source collection modules, data registries, the catalogue schema, photo selection, availability and facility models, and the offline seed. UI changes are handled by Pages. To update the publisher, dependencies or release policy on an existing installation, run `sudo bash deploy/collector-release/install-thumbnail-runtime.sh "$SHA"` on the Lenovo from a clean checkout of the reviewed upstream commit. The installer verifies the new runtime and updates the collector helper with its baseline.

Add reviewed English catalogue phrases in `data/catalogue-english.json`. The app uses that dictionary for source notes and labels, and ordinary collector releases can carry it without modifying the protected translation modules. [Other reviewed languages](../../data/catalogue-localized/) use a separate directory. Changes in that directory require the protected runtime upgrade described below.

## Verify a protected runtime upgrade

Use a private working directory for the reviewed source. The [staging helper](../lenovo-refresh/stage-runtime-app.sh) takes a new destination directory. It extracts tracked publisher files and sets modes on that copy before installing dependencies. The checkout can retain private permissions. To check a candidate without administrative access, run these commands in the reviewed checkout on Lenovo.

```sh
fresh_directory=$(mktemp -d)
bash deploy/lenovo-refresh/stage-runtime-app.sh "$fresh_directory/app"
find "$fresh_directory/app" \( -type f ! -perm 0644 -o -type d ! -perm 0755 \) -print
cmp deploy/lenovo-refresh/check-medley.mjs "$fresh_directory/app/deploy/lenovo-refresh/check-medley.mjs"
```

The mode check should print no paths. The installer repeats the copy in the new runtime and loads the parser and photo encoder as the publisher account. If it fails, check `readlink -e /opt/voltura-swim/current` before retrying. Keep the previous runtime in service until activation succeeds.

After activation, compare `package-lock.json`, `src/photos.ts` and `data/catalogue-english.json` with the copies under the active runtime’s `app/` directory. Confirm a fresh start and exit status for each affected service. A refresh already under way can complete with the old code. Match the journal’s publication ID to the public `current.v1.json` and verify the catalogue and sorted facility IDs share its timestamp.

Verify thumbnails from the SFTP publisher log alone. Check for upload errors and compare `New uploads` with `Catalogue coverage`. Unchanged photos can reuse existing files, so full coverage with zero new uploads is a successful result. Skip HTTP requests for thumbnails. one.com can rate-limit public downloads after a successful transfer.

## Roll back

Use the full SHA of the currently active collector. The helper verifies it and restores that runtime's immediate predecessor. Existing publisher snapshots follow their normal publication lifecycle.

```sh
printf 'rollback %s\n' "$SHA" | ssh lenovo 'sudo -n -u voltura-swim-release /usr/local/bin/voltura-swim-release'
```

The installed baseline stays on disk. To retain only the active release and its two predecessors, install the cleanup timer from a trusted checkout on Lenovo:

```sh
sudo bash deploy/collector-release/install-retention.sh
```

The installer runs cleanup once and enables a timer that retries every ten minutes. Cleanup uses the release lock and waits for publication and snapshot rollback to be idle. It follows the active release's recorded predecessors, so rollback can reach up to two earlier releases after cleanup.

To retire the helper, an administrator can point `/opt/voltura-swim/current` back to the original physical runtime recorded in `/usr/local/lib/voltura-swim-release/baseline.json` and remove `/etc/sudoers.d/voltura-swim-release`.

## Test locally

On Linux with Node 26 on PATH, run `python3 -B -m unittest discover -s deploy/collector-release`. The tests use temporary directories, fixture GitHub responses, the repository's catalogue and the real Node syntax and schema checks.

## Optional Swim operator access

With the private SSH configuration described in docs/collection-review.md, use PowerShell 7.3 or later and run `./deploy/collector-release/SwimAccess.ps1 -CheckOnly` to test a disposable configuration on Ubuntu. Review the installer and Python helper. Running without switches installs a root-owned helper and a single sudo rule for the SSH login after an interactive sudo prompt. All processes using that login can exercise the grant. Use `-Remove` from the same revision to revoke it. Revocation checks the installed contents and leaves schedules and packages intact.

On the server, supply one line of input. For example, `printf 'refresh fi\n' | sudo -n /usr/local/sbin/voltura-swim-control`. The available commands are

- `refresh se` starts the existing publisher and waits for it. It can publish live data.
- `pause se` disables the timer and `resume se` enables it. A persistent timer may catch up immediately. Active refresh jobs continue.
- `schedule se 08,38` sets UTC minutes each hour. The normal timer jitter still applies. `reset se` removes only the helper's own override. Neither operation enables a paused timer.
- Replace se with ax, dk, fi, is or no for the corresponding Nordic service.
- `install sqlite`, `install pdf`, `install ocr` and `install venv` select fixed Ubuntu package groups. APT can install dependencies system-wide. No arbitrary package names, options or scripts are accepted.

Check the affected service result, journal and published pointer after a refresh. Inspect timer changes with systemctl list-timers --all. The local dashboard has no access to these commands through HTTP.
