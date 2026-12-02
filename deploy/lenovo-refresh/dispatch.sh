#!/usr/bin/env bash
set -euo pipefail

credential=$1
payload="$(/usr/bin/node /usr/local/lib/voltura-swim/source-handoff.mjs)" ||
  payload='{"ref":"main","inputs":{"lenovo_timer":true}}'

printf '%s' "$payload" | /usr/bin/curl --disable --silent --show-error --fail-with-body \
  --connect-timeout 10 --max-time 30 --proto =https --config "$credential" \
  --header "Accept: application/vnd.github+json" --header "X-GitHub-Api-Version: 2026-03-10" \
  --json @- https://api.github.com/repos/voltura/voltura-swim/actions/workflows/refresh-and-deploy.yml/dispatches
