#!/bin/sh
set -eu
runtime=$(readlink -e /opt/voltura-swim/current)
exec /bin/bash "$runtime/app/deploy/lenovo-refresh/run-publisher.sh" "$@"
