#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."
runtime=$(cd .. && pwd)
export PATH="$runtime/node/bin:/usr/bin:/bin"
export PLAYWRIGHT_BROWSERS_PATH=/var/lib/voltura-swim-publisher/chromium
export SWIM_TRANSLATOR_CACHE=/var/lib/voltura-swim-publisher/models
: "${STATE_DIRECTORY:?Set STATE_DIRECTORY to the publication storage directory}"
market=${SWIM_MARKET:-se}
case "$market" in se|ax|no|fi|dk|is) ;; *) echo "Unknown Swim market" >&2; exit 1 ;; esac
export SWIM_MARKET="$market"
state="$STATE_DIRECTORY"
if [[ "$market" != se ]]; then
  state="$state/$market"
  mkdir -p -- "$state"
fi
exec 9>"$state/publisher.lock"
flock -n 9 || { echo "A publication or rollback is already running"; exit 1; }
ledger="$state/publication.json"
mode=${1:-refresh}
case "$mode" in
  refresh|rollback) ;;
  reseed) [[ "$market" != se ]] || { echo "Reseed is for Nordic catalogues" >&2; exit 1; } ;;
  *) echo "Expected refresh, rollback, or reseed" >&2; exit 1 ;;
esac
snapshot=$(node --input-type=module - "$ledger" "$mode" <<'JS'
import { readFile } from "node:fs/promises";
let ledger = {};
try { ledger = JSON.parse(await readFile(process.argv[2], "utf8")); }
catch (error) { if (error.code !== "ENOENT") throw error; }
const rollback = process.argv[3] === "rollback";
if (rollback && ledger.pending) throw new Error("Unconfirmed activation " + ledger.pending.release);
const record = rollback ? ledger.previous : ledger.active;
if (!record && rollback) throw new Error("No previous snapshot to roll back to");
if (record && !/^\d{8}T\d{9}Z$/u.test(record.release)) throw new Error("Invalid local release ID");
console.log(record?.release ?? "");
JS
)
seed=${SWIM_SEED_DIRECTORY:-"$PWD/public/data"}
if [[ "$market" != se ]]; then seed="$PWD/public/pilots/$market"; fi
if [[ -n "$snapshot" && "$mode" != reseed ]]; then seed="$state/snapshots/$snapshot"; fi
workspace=$(mktemp -d "$state/run.XXXXXXXX")
trap 'result=$?; rm -rf -- "$workspace"; echo "Publisher exit=$result"; if [[ -s "$ledger" ]]; then node --input-type=module -e '\''import fs from "node:fs"; console.log("Last confirmed publication:", JSON.parse(fs.readFileSync(process.argv[1])).active?.publishedAt ?? "none")'\'' "$ledger"; fi' EXIT
candidate="$workspace/candidate"
if [[ "$mode" == rollback ]]; then
  cp -R -- "$seed" "$candidate"
elif [[ "$market" != se ]]; then
  node scripts/prepare-nordic-catalogue.mjs "$seed/catalog.v1.json" "$candidate" "$state/nordic-refresh-cursor"
else
  if ! "$runtime/python/bin/python" deploy/lenovo-refresh/build-candidate.py "$candidate" "$seed" "$PWD/public/data/catalog.v1.json"; then
    echo "Catalogue build failed; retrying in 15s"
    sleep 15
    candidate="$workspace/retry"
    "$runtime/python/bin/python" deploy/lenovo-refresh/build-candidate.py "$candidate" "$seed" "$PWD/public/data/catalog.v1.json"
  fi
fi
if [[ "$mode" == refresh ]]; then
  thumbnailCutoff=960
  if [[ "$market" == se ]]; then thumbnailCutoff=1500; fi
  export SWIM_THUMBNAIL_PYTHON="$runtime/python/bin/python"
  # Reserve time for catalogue publication before systemd stops the service.
  export SWIM_THUMBNAIL_DEADLINE_MS=$(((EPOCHSECONDS + thumbnailCutoff - SECONDS) * 1000))
fi
node deploy/lenovo-refresh/publish-release.mjs "$candidate" "$mode"
