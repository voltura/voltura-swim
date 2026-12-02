#!/usr/bin/env bash
set -euo pipefail

if (( EUID != 0 )); then
  printf 'Run this installer with sudo.\n' >&2
  exit 1
fi

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
systemd-analyze verify voltura-swim-refresh.service voltura-swim-refresh.timer

read -r -s -p 'Fine-grained GitHub token for voltura/voltura-swim: ' token </dev/tty
printf '\n'
if [[ ! $token =~ ^github_pat_[[:alnum:]_]+$ ]]; then
  printf 'Expected a fine-grained GitHub token. Nothing was installed.\n' >&2
  exit 1
fi

umask 077
install -d -m 0700 /etc/voltura-swim
credential="$(mktemp /etc/voltura-swim/.github-curl.XXXXXX)"
trap 'rm -f -- "$credential"' EXIT
printf 'header = "Authorization: Bearer %s"\n' "$token" > "$credential"
unset token
mv -T -- "$credential" /etc/voltura-swim/github-curl.conf

install -m 0644 voltura-swim-refresh.service voltura-swim-refresh.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now voltura-swim-refresh.timer
systemctl list-timers voltura-swim-refresh.timer
