#!/usr/bin/env bash
# Stage public publisher sources into a new directory. Never change modes on
# the checkout, publisher state, browser cache or installed dependencies.
set -euo pipefail
umask 022
source_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)
target=${1:?Provide a new runtime app directory}
mkdir -m 0755 -- "$target"
cd -- "$target"
if [[ -e "$source_dir/.git" ]]; then
  # Only ship tracked files. A private checkout can have 0600 files and
  # 0700 folders. Git tree modes are independent of checkout permissions.
  git -c "safe.directory=$source_dir" -C "$source_dir" archive --format=tar HEAD -- \
    package.json package-lock.json scripts src data public/data/catalog.v1.json \
    'public/pilots/*/catalog.v1.json' public/photos 'deploy/lenovo-refresh/*.mjs' \
    'deploy/lenovo-refresh/*.py' 'deploy/lenovo-refresh/*.sh' \
    | tar --extract --no-same-owner --no-same-permissions
else
  # A trusted exported source tree has no Git metadata.
  cp -- "$source_dir"/package{,-lock}.json ./
  cp -R -- "$source_dir"/{scripts,src,data} ./
  install -D -m 0644 "$source_dir/public/data/catalog.v1.json" ./public/data/catalog.v1.json
  for market in ax no fi dk is; do
    seed="public/pilots/$market/catalog.v1.json"
    install -D -m 0644 "$source_dir/$seed" "./$seed"
  done
  if [[ -d "$source_dir/public/photos" ]]; then
    cp -R -- "$source_dir/public/photos" ./public/photos
  fi
  install -d ./deploy/lenovo-refresh
  cp -- "$source_dir"/deploy/lenovo-refresh/*.{mjs,py,sh} ./deploy/lenovo-refresh/
fi
# Normalize only the fresh copy, before npm adds modules and symlinks.
find . -type d -exec chmod 0755 -- {} +
find . -type f -exec chmod 0644 -- {} +
