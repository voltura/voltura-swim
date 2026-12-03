#!/usr/bin/env bash
# Install units only after the staging and seed release have been verified.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
if (( EUID != 0 )); then echo "Run the installer with sudo." >&2; exit 1; fi
if systemctl is-active --quiet voltura-swim-refresh.timer || systemctl is-enabled --quiet voltura-swim-refresh.timer; then
  echo "Disable and stop the old dispatch timer before installing publisher units." >&2
  exit 1
fi
case "$(systemctl show -p ActiveState --value voltura-swim-refresh.service)" in
  inactive|failed) ;;
  *) echo "Wait for the running refresh to finish."; exit 1 ;;
esac
test -r /opt/voltura-swim/current/app/deploy/lenovo-refresh/run-publisher.sh
test -s /etc/voltura-swim/sftp-password
test -s /etc/voltura-swim/host.sha256
systemd-analyze verify voltura-swim-refresh.service voltura-swim-refresh.timer
install -m 0644 voltura-swim-refresh.service voltura-swim-refresh.timer /etc/systemd/system/
sed -e 's|^Description=.*|Description=Republish the previous Voltura Swim snapshot|' \
    -e 's|run-publisher.sh$|run-publisher.sh rollback|' voltura-swim-refresh.service > /etc/systemd/system/voltura-swim-rollback.service
systemctl daemon-reload
echo "Publisher units installed. Start the timer after the PHP and app smoke checks."
