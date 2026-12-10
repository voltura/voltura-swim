#!/usr/bin/env bash
# Run with sudo from a clean checkout of the reviewed upstream commit.
set -euo pipefail
[[ $EUID -eq 0 && $# -eq 1 && $1 =~ ^[0-9a-f]{40}$ ]] || {
  echo "Usage: sudo bash $0 FULL_REVIEWED_SHA" >&2
  exit 2
}
sha=$1
src=$(cd -- "$(dirname -- "$0")/../.." && pwd -P)
git_here=(git -c "safe.directory=$src" -C "$src")
[[ $("${git_here[@]}" rev-parse HEAD) == "$sha" && -z $("${git_here[@]}" status --porcelain --untracked-files=no) ]]
upstream=$(git ls-remote https://github.com/voltura/voltura-swim.git refs/heads/main | cut -f 1)
[[ $upstream == "$sha" ]] || "${git_here[@]}" merge-base --is-ancestor "$sha" "$upstream"
base=/opt/voltura-swim
store=$base/collector-releases
lib=/usr/local/lib/voltura-swim-release
account=voltura-swim-release
helper=/usr/local/bin/voltura-swim-release
launcher=$lib/run-active
config=$lib/baseline.json
[[ $(readlink -- "$base/current") == "$store/active" && -x "$helper" && -x "$launcher" && -f "$config" ]]

log=$(mktemp)
trap 'rm -f -- "$log"' EXIT
bash "$src/deploy/lenovo-refresh/prepare-runtime.sh" --use-installed-system-deps | tee "$log"
runtime=$(sed -n 's/^Verified publisher runtime //p' "$log" | tail -n 1)
[[ $(dirname -- "$runtime") == "$base" && $(basename -- "$runtime") =~ ^runtime\.[[:alnum:]._-]+$ && -x "$runtime/node/bin/node" ]]

runuser -u "$account" -- touch "$store/release.lock"
exec 9<>"$store/release.lock"
flock -w 60 9
previous=$(readlink -e -- "$store/active")
backup=$(mktemp "$lib/baseline-before-thumbnails.XXXXXXXX")
install -m 0644 "$config" "$backup"
install -m 0700 "$helper" "$backup.helper"
install -m 0700 "$launcher" "$backup.launcher"
printf '%s\n' "$previous" > "$backup.runtime"
next=$(mktemp "$lib/baseline-next.XXXXXXXX")
next_helper=$(mktemp "$(dirname -- "$helper")/.voltura-swim-release-next.XXXXXXXX")
next_launcher=$(mktemp "$lib/run-active-next.XXXXXXXX")
next_pruner=
prune_timer=voltura-swim-collector-prune.timer
prune_timer_was_active=0
armed=0
cleanup() {
  result=$?
  if (( armed )) && [[ $(readlink -e -- "$store/active") != "$runtime" ]]; then
    install -m 0644 "$backup" "$next"
    install -m 0755 "$backup.helper" "$next_helper"
    install -m 0755 "$backup.launcher" "$next_launcher"
    mv -Tf -- "$next_helper" "$helper"
    mv -Tf -- "$next_launcher" "$launcher"
    mv -Tf -- "$next" "$config"
  fi
  rm -f -- "$log" "$next" "$next_helper" "$next_launcher"
  if [[ -n "$next_pruner" ]]; then rm -f -- "$next_pruner"; fi
  if (( prune_timer_was_active )) && ! systemctl start "$prune_timer"; then
    echo "Unable to restart collector retention timer" >&2
    result=1
  fi
  exit "$result"
}
trap cleanup EXIT
python3 -I - "$runtime" "$sha" "$src/deploy/collector-release" "$previous" > "$next" <<'PY'
import hashlib
import json
import sys
from pathlib import Path
runtime, sha, folder, previous = sys.argv[1:]
policy = {}
for name in ("release.py", "install.sh", "run-active.sh"):
    data = (Path(folder) / name).read_bytes()
    policy[f"deploy/collector-release/{name}"] = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
print(json.dumps({"runtime": runtime, "sha": sha, "policy": policy, "previousRuntime": previous}))
PY
chmod 0644 "$next"
install -m 0755 "$src/deploy/collector-release/release.py" "$next_helper"
install -m 0755 "$src/deploy/collector-release/run-active.sh" "$next_launcher"
runuser -u "$account" -- "$next_helper" --verify-baseline "$next"
# Quiesce an installed timer and its service before switching. A process
# that loaded the old pruner before this update must not run against the
# new baseline after we release the lock. The new pruner also accepts
# the old configuration if activation fails.
if [[ -f "$lib/prune-releases.py" ]]; then
  if systemctl is-active --quiet "$prune_timer"; then prune_timer_was_active=1; fi
  systemctl stop "$prune_timer" voltura-swim-collector-prune.service
  next_pruner=$(mktemp "$lib/.prune-releases-next.XXXXXXXX")
  install -m 0644 "$src/deploy/collector-release/prune-releases.py" "$next_pruner"
  mv -Tf -- "$next_pruner" "$lib/prune-releases.py"
fi
armed=1
mv -Tf -- "$next_helper" "$helper"
mv -Tf -- "$next_launcher" "$launcher"
mv -Tf -- "$next" "$config"
runuser -u "$account" -- ln -sfnT -- "$runtime" "$store/active.next"
runuser -u "$account" -- mv -Tf -- "$store/active.next" "$store/active"
[[ $(readlink -e -- "$base/current") == "$runtime" ]]
armed=0
printf 'Activated %s from %s. Previous runtime: %s\n' "$runtime" "$sha" "$previous"
printf 'Prior baseline configuration: %s\n' "$backup"
systemctl start --no-block voltura-swim-refresh.service
