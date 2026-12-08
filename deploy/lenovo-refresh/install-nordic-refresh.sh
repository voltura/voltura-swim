#!/usr/bin/env bash
# Publish the first releases if requested, then enable Nordic refreshes.
set -euo pipefail
(( EUID == 0 )) || { echo "Run the installer with sudo." >&2; exit 1; }
case "$#:${1:-}" in
  0:|1:--publish-first|2:--publish-first) ;;
  *) echo "Usage: sudo bash $0 [--publish-first [FULL_REVIEWED_SHA]]" >&2; exit 2 ;;
esac
here=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
runtime=$(readlink -e -- /opt/voltura-swim/current)
export VITE_SWIM_PUBLISHED_MARKETS=ax,dk,fi,is,no
if [[ $# -eq 2 ]]; then
  [[ $2 =~ ^[0-9a-f]{40}$ ]] || { echo "Expected a full reviewed commit SHA." >&2; exit 2; }
  "$runtime/node/bin/node" "$here/../../scripts/check-nordic-publication.mjs" --staging
  bash "$here/../collector-release/install-thumbnail-runtime.sh" "$2"
  runtime=$(readlink -e -- /opt/voltura-swim/current)
fi
app="$runtime/app"
markets=(ax dk fi is no)
timers=()
for market in "${markets[@]}"; do
  timers+=("voltura-swim-nordic-refresh@$market.timer")
done

test -x /usr/local/lib/voltura-swim-release/run-active
verify=("$runtime/node/bin/node" "$app/scripts/check-nordic-publication.mjs")
if [[ ${1:-} == --publish-first ]]; then
  "${verify[@]}" --staging
else
  "${verify[@]}"
fi
systemd-analyze verify "$here/voltura-swim-nordic-refresh@.service" "$here/voltura-swim-nordic-refresh@.timer"
install -m 0644 "$here/voltura-swim-nordic-refresh@.service" "$here/voltura-swim-nordic-refresh@.timer" /etc/systemd/system/
systemctl daemon-reload
if [[ ${1:-} == --publish-first ]]; then
  for market in "${markets[@]}"; do
    systemctl start "voltura-swim-nordic-refresh@$market.service"
  done
  "${verify[@]}"
fi
systemctl enable --now "${timers[@]}"
systemctl list-timers "${timers[@]}" --no-pager
