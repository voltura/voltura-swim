# Update the Voltura Swim collector on the Lenovo

GitHub Pages updates the **website** after a merge. The Lenovo runs the
**data collector** and needs a separate update. Do not copy individual
scripts into the active runtime.

## This release: install the updated runtime once

PR #9 changes the dependency lockfile, so the normal script-only release
command will reject it. Wait for the PR checks to pass, merge the changes
you want, and copy the full SHA of the reviewed commit on GitHub `main`.

**On your Windows 11 PC:** open PowerShell and connect using the SSH
destination you already use. Replace the placeholder with your own SSH
alias or destination (do not put it in this repository).

```powershell
ssh YOUR_LENOVO_SSH_DESTINATION
```

**After SSH connects:** these commands run on the **Lenovo**, not in
PowerShell. Replace the SHA placeholder before running the block.

```bash
SHA='PASTE_THE_FULL_REVIEWED_MAIN_COMMIT_SHA'
before=$(readlink -e /opt/voltura-swim/current)
printf 'Active runtime before update: %s\n' "$before"

checkout=$(mktemp -d "$HOME/voltura-swim-deploy.XXXXXX")
git clone --single-branch --branch main https://github.com/voltura/voltura-swim.git "$checkout" &&
  cd "$checkout" &&
  git merge-base --is-ancestor "$SHA" origin/main &&
  git switch --detach "$SHA" &&
  sudo bash deploy/collector-release/install-thumbnail-runtime.sh "$SHA"
```

The installer builds and verifies a new runtime before it switches the
active one. Keep its final output, including the previous runtime and
backup path. This assumes the collector release helper is already installed
and you have administrator sudo rights. It needs network access to
download and verify the runtime. No file transfer from Windows is needed.

## Check the result

Still in SSH:

```bash
readlink -e /opt/voltura-swim/current
systemctl list-timers 'voltura-swim-nordic-refresh@*' --no-pager
```

The first command should show a **different path** from the one recorded
before the update. Let the next Nordic run finish (the timers fire at
:15 and :45 UTC). Then check Norway's service log and the public catalogues
from the same checkout:

```bash
sudo journalctl -u voltura-swim-nordic-refresh@no.service -n 80 --no-pager
runtime=$(readlink -e /opt/voltura-swim/current)
VITE_SWIM_PUBLISHED_MARKETS=ax,dk,fi,is,no \
  "$runtime/node/bin/node" scripts/check-nordic-publication.mjs
```

Use `@dk`, `@fi`, `@is` and `@ax` in the log command for the other
markets. An individual source warning is not a failed release: its last
known timetable is retained with the original check time. If the
installer or service fails, check the active path and log before retrying.
An error is not proof that the switch did not happen.

## Future script-only updates

After the dependency update above, use the normal release helper for a
reviewed upstream `main` change that does not alter protected runtime files.
Run this **inside SSH** with the correct full merged SHA:

```bash
printf 'deploy %s\n' "$SHA" | sudo -n -u voltura-swim-release /usr/local/bin/voltura-swim-release
```

For a **routine** rollback, the helper takes the currently active release's
SHA (not the previous SHA):

```bash
printf 'rollback %s\n' "$ACTIVE_SHA" | sudo -n -u voltura-swim-release /usr/local/bin/voltura-swim-release
```

That command does not undo an administrator runtime update. If this
one-time update needs to be reversed, keep the installer output and the
previous baseline backup and treat it as an administrator recovery. Do
not manually copy files over the active runtime. See
[collector operations](../deploy/collector-release/README.md) for the
release and data rollback details.

Do not put SSH addresses, private aliases, credentials or keys in GitHub.
