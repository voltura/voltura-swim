#!/usr/bin/env bash
# Run once from a trusted copy of this directory after verifying the installed runtime.
set -euo pipefail
[[ $EUID == 0 && $# == 2 && $1 =~ ^[0-9a-f]{40}$ && $2 =~ ^[0-9a-f]{40}$ ]] || {
  echo "Usage: sudo bash install.sh FULL_INSTALLED_BASELINE_SHA FULL_UPSTREAM_MAIN_SHA" >&2; exit 1;
}
sha=$1
target=$2
base=/opt/voltura-swim
store=$base/collector-releases
lib=/usr/local/lib/voltura-swim-release
account=voltura-swim-release
src=$(cd -- "$(dirname -- "$0")" && pwd -P)
runtime=$(readlink -e -- "$base/current")
[[ $(readlink -- "$base/current") != "$store/active" && $(dirname -- "$runtime") == "$base" &&
   $(basename -- "$runtime") =~ ^runtime\.[[:alnum:]._-]+$ && -x "$runtime/node/bin/node" ]]
id joakim >/dev/null
if ! id "$account" >/dev/null 2>&1; then
  useradd --system --user-group --home-dir /nonexistent --no-create-home --shell /usr/sbin/nologin "$account"
fi
install -d -o "$account" -g "$account" -m 0755 "$store"
install -d -m 0755 "$lib"
install -m 0755 "$src/release.py" /usr/local/bin/voltura-swim-release
install -m 0755 "$src/run-active.sh" "$lib/run-active"
python3 -I - "$runtime" "$sha" "$src" > "$lib/baseline.json" <<'PY'
import hashlib, json, pathlib, sys
runtime, sha, folder = sys.argv[1:]
policy = {}
for name in ("release.py", "install.sh", "run-active.sh"):
    data = (pathlib.Path(folder) / name).read_bytes()
    policy[f"deploy/collector-release/{name}"] = hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
print(json.dumps({"runtime": runtime, "sha": sha, "policy": policy}))
PY
chmod 0644 "$lib/baseline.json"
runuser -u "$account" -- /usr/local/bin/voltura-swim-release --verify-baseline
runuser -u "$account" -- ln -sfnT -- "$runtime" "$store/active"
printf 'deploy %s\n' "$target" | runuser -u "$account" -- /usr/local/bin/voltura-swim-release
rule=$(mktemp)
trap 'rm -f -- "$rule"' EXIT
printf 'joakim ALL=(%s) NOPASSWD: NOSETENV: /usr/local/bin/voltura-swim-release ""\n' "$account" > "$rule"
visudo -cf "$rule"
for mode in refresh rollback; do
  dropin=/etc/systemd/system/voltura-swim-$mode.service.d
  install -d -m 0755 "$dropin"
  printf '[Service]\nExecStart=\nExecStart=/usr/local/lib/voltura-swim-release/run-active %s\n' "$mode" > "$dropin/collector-runtime.conf"
done
systemctl daemon-reload
exec 9</var/lib/voltura-swim-publisher/publisher.lock
flock -w 180 9
[[ $(readlink -e -- "$base/current") == "$runtime" ]]
install -m 0440 "$rule" /etc/sudoers.d/voltura-swim-release
ln -sfnT -- "$store/active" "$base/current.collector-next"
mv -T -- "$base/current.collector-next" "$base/current"
printf 'Collector releases enabled. Baseline retained at %s\n' "$runtime"
