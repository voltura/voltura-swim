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
config=$lib/baseline.json
[[ $(readlink -- "$base/current") == "$store/active" && -x "$helper" && -f "$config" ]]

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
printf '%s\n' "$previous" > "$backup.runtime"
next=$(mktemp "$lib/baseline-next.XXXXXXXX")
armed=0
cleanup() {
  result=$?
  if (( armed )) && [[ $(readlink -e -- "$store/active") != "$runtime" ]]; then
    install -m 0644 "$backup" "$next"
    mv -Tf -- "$next" "$config"
  fi
  rm -f -- "$log" "$next"
  exit "$result"
}
trap cleanup EXIT
python3 -I - "$config" "$runtime" "$sha" > "$next" <<'PY'
import json
import sys
from pathlib import Path
current = json.loads(Path(sys.argv[1]).read_bytes())
current.update(runtime=sys.argv[2], sha=sys.argv[3])
print(json.dumps(current))
PY
chmod 0644 "$next"
armed=1
mv -Tf -- "$next" "$config"
runuser -u "$account" -- "$helper" --verify-baseline
runuser -u "$account" -- ln -sfnT -- "$runtime" "$store/active.next"
runuser -u "$account" -- mv -Tf -- "$store/active.next" "$store/active"
[[ $(readlink -e -- "$base/current") == "$runtime" ]]
armed=0
printf 'Activated %s from %s. Previous runtime: %s\n' "$runtime" "$sha" "$previous"
printf 'Prior baseline configuration: %s\n' "$backup"
systemctl start --no-block voltura-swim-refresh.service
