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

From the Windows 11 PC, one command over SSH. Run `printf` on the Lenovo,
inside the SSH command — the release helper expects Unix line endings and
rejects PowerShell CRLF input.

```powershell
ssh <your-lenovo-host> 'printf "deploy <full-main-sha>\n" | sudo -n -u voltura-swim-release /usr/local/bin/voltura-swim-release'
```

Replace `<full-main-sha>` with the SHA from step 1. If another commit lands
on `main` first, deploy that newer head instead (it includes this PR).
The sudo for this one command is password-free by design. If it errors,
stop — nothing has switched.

Check the switch:

```powershell
ssh <your-lenovo-host> 'readlink -e /opt/voltura-swim/current; systemctl list-timers voltura-swim-nordic-refresh@* --no-pager'
```

The runtime path should now point at a new
`collector-releases/runtime.<sha…>` directory.

This is a routine collector release: it changes scripts only, no protected
files, so no file copying to the Lenovo is needed — the Lenovo fetches the
changed files from GitHub itself and verifies them against the commit's
Git blob hashes. If the collector-release helper is not installed on the
Lenovo yet, stop here: the one-time install has to happen first
(see `deploy/collector-release/README.md`).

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
