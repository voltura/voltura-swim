# Lenovo deployment — PR #9 (Nordic wiring)

What this PR does: wires 142 Nordic venues into the live refresh
(Norway 29, Iceland 55, Denmark 15, Finland 43). No coverage threshold:
whatever refreshes is published, failed venues keep their last-good hours.

SSH details (host, user, key) are not in this repo. See the local
git-ignored note `reports/lenovo-ssh-local.md` in your own checkout.

## 1. Merge PR #9 on GitHub

Merge the PR, then copy the full 40-character SHA of the new `main` head.
The deploy below only accepts a SHA that is already on `main`.

## 2. Deploy to the Lenovo

This PR changes the dependency lockfile as well as the collector. The
routine release command intentionally rejects protected dependency changes.
After merge, use the administrator runtime-update path documented in
[Lenovo collector releases](../deploy/collector-release/README.md#publish-a-collector-change)
from a clean, reviewed upstream checkout on the Lenovo. Future script-only
releases can use the routine release command once that runtime is active.

Verify the active runtime and Nordic timers after the update:

```sh
readlink -e /opt/voltura-swim/current
systemctl list-timers 'voltura-swim-nordic-refresh@*' --no-pager
```

## 3. Verify publication

Wait for the next Nordic timer run (:15/:45 UTC), or trigger one market
manually and watch its log:

```sh
sudo systemctl start voltura-swim-nordic-refresh@no.service
sudo journalctl -u voltura-swim-nordic-refresh@no.service -n 100 --no-pager
```

Repeat for `@is`, `@dk`, `@fi` as needed. A manual refresh also
generates thumbnails; there is no separate thumbnail command.

Then check the published data and the site:

```sh
node scripts/check-nordic-publication.mjs
curl -s https://voltura.se/swim/data/no/current.v1.json
```

Also check `swim.voltura.se` in a browser.

## 4. Roll back if wrong

Roll back the runtime to the previous SHA:

```powershell
ssh <your-lenovo-host> 'printf "rollback <previous-sha>\n" | sudo -n -u voltura-swim-release /usr/local/bin/voltura-swim-release'
```

Or roll back the catalogue via the publisher's rollback flow
(`run-publisher.sh rollback`). Do not force another refresh while a
rollback is unconfirmed.

## Notes

- **JS venues:** 5 Norwegian venues use the Playwright browser source.
  4 are validated against live rendered pages (Jessheimbadet,
  Orklandbadet, Ringeriksbadet, Høyangerbadet). Only **Nes** is
  unvalidated — it fails closed and keeps last-good hours.
- **Bergen adapter expires 22 Dec 2026.** Re-review before then.
