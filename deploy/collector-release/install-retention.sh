#!/usr/bin/env bash
# Install from a trusted copy of this directory on the Lenovo.
set -euo pipefail
[[ $EUID == 0 ]] || { echo "Run the installer with sudo." >&2; exit 1; }
src=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
lib=/usr/local/lib/voltura-swim-release
unit=voltura-swim-collector-prune
[[ -r "$lib/baseline.json" && -L /opt/voltura-swim/collector-releases/active ]]
id voltura-swim-release >/dev/null
install -o root -g root -m 0644 "$src/prune-releases.py" "$lib/prune-releases.py"
install -o root -g root -m 0644 "$src/$unit.service" "$src/$unit.timer" /etc/systemd/system/
systemd-analyze verify "/etc/systemd/system/$unit.service" "/etc/systemd/system/$unit.timer"
systemctl daemon-reload
systemctl enable --now "$unit.timer"
systemctl start "$unit.service"
