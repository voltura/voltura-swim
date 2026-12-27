#!/usr/bin/env bash
# Install an isolated publisher runtime and check a live timetable. Run from a
# trusted source tree. No systemd units or SFTP credentials are installed here.
set -euo pipefail
if (( EUID != 0 )); then
  echo "Run the runtime preparation with sudo." >&2
  exit 1
fi
case "$#:${1:-}" in
  0:|1:--use-installed-system-deps) ;;
  *) echo "Usage: $0 [--use-installed-system-deps]" >&2; exit 2 ;;
esac
source_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)
account=voltura-swim-publisher
state=/var/lib/voltura-swim-publisher
base=/opt/voltura-swim
node_version=v$(tr -d '[:space:]' < "$source_dir/.node-version")
[[ "$node_version" =~ ^v26\.[0-9]+\.[0-9]+$ ]]
case "$(dpkg --print-architecture)" in
  amd64) arch=x64 ;;
  arm64) arch=arm64 ;;
  *) echo "Unsupported Node architecture" >&2; exit 1 ;;
esac
umask 022
install -d -m 0755 "$base"
runtime=$(mktemp -d "$base/runtime.XXXXXXXX")
echo "Preparing $runtime"
cd -- "$runtime"
archive="node-$node_version-linux-$arch.tar.xz"
origin="https://nodejs.org/dist/$node_version"
curl -fsSLo "$archive" "$origin/$archive"
curl -fsSLo SHASUMS256.txt "$origin/SHASUMS256.txt"
awk -v file="$archive" '$2 == file { print; found++ } END { exit found != 1 }' SHASUMS256.txt > node.sha256
sha256sum --check node.sha256
mkdir node
tar xf "$archive" -C node --strip-components=1
rm -- "$archive"
export PATH="$runtime/node/bin:/usr/sbin:/usr/bin:/sbin:/bin"
manager=$(node -p "require(process.argv[1]).packageManager" "$source_dir/package.json")
npm install --global --prefix "$runtime/node" --ignore-scripts --no-fund "$manager"
node --version
npm --version
bash "$source_dir/deploy/lenovo-refresh/stage-runtime-app.sh" "$runtime/app"
cd app
npm ci --ignore-scripts --include=dev --no-fund
npm audit --audit-level=low
node --input-type=module -e 'import sharp from "sharp"; import { load } from "cheerio"; if (!sharp.format.webp.output.buffer || load("<p>pool</p>")("p").text() !== "pool") process.exit(1)'
if [[ ${1:-} != --use-installed-system-deps ]]; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update
  apt-get install -y --no-install-recommends python3.14-venv
  node node_modules/playwright/cli.js install-deps chromium
fi
python3.14 -m venv "$runtime/python"
"$runtime/python/bin/python" -m pip install --only-binary=:all: --upgrade 'pip==26.3.1'
"$runtime/python/bin/pip" install --only-binary=:all: -r scripts/translation-requirements.txt
"$runtime/python/bin/python" -m pip check
"$runtime/python/bin/python" -c 'import ctranslate2, sentencepiece; from opencc import OpenCC; assert OpenCC("s2twp").convert("游泳课程") == "游泳課程"'
if ! id "$account" >/dev/null 2>&1; then
  useradd --system --user-group --home-dir "$state" --no-create-home --shell /usr/sbin/nologin "$account"
fi
install -d -o "$account" -g "$account" -m 0700 "$state" "$state/chromium" "$state/models" "$state/snapshots"
chmod 0755 "$runtime"
as_publisher=(runuser -u "$account" -- env "HOME=$state" "PATH=$PATH" "PLAYWRIGHT_BROWSERS_PATH=$state/chromium" "SWIM_TRANSLATOR_CACHE=$state/models")
"${as_publisher[@]}" node --input-type=module -e '
  import { accessSync, constants } from "node:fs";
  for (const file of ["package.json", "deploy/lenovo-refresh/check-medley.mjs", "scripts/import.mjs",
    "src/photos.ts", "data/catalogue-english.json", "public/data/catalog.v1.json"]) accessSync(file, constants.R_OK);
  await import("sharp");
  await import("cheerio");
'
"${as_publisher[@]}" node node_modules/playwright/cli.js install chromium
"${as_publisher[@]}" node deploy/lenovo-refresh/check-medley.mjs
printf 'Verified publisher runtime %s\n' "$runtime"
