#!/usr/bin/python3 -I
"""Retain the active collector, two rollback targets, and the installed baseline."""

import fcntl
import json
from pathlib import Path
import re
import shutil
import subprocess


STORE = Path("/opt/voltura-swim/collector-releases")
CONFIG = Path("/usr/local/lib/voltura-swim-release/baseline.json")
RUNTIME_NAME = re.compile(r"runtime\.([0-9a-f]{12})\.[a-z0-9_]{8}")
PUBLISHER_UNITS = ("voltura-swim-refresh.service", "voltura-swim-rollback.service", *(
    f"voltura-swim-nordic-refresh@{market}.service" for market in ("ax", "dk", "fi", "is", "no")
))


def managed_path(store, path):
    return path.parent == store and RUNTIME_NAME.fullmatch(path.name) and not path.is_symlink()


def read_release(path):
    metadata = json.loads((path / "release.json").read_bytes())
    prefix = RUNTIME_NAME.fullmatch(path.name)[1]
    revision = metadata.get("sha", "")
    if not re.fullmatch(r"[0-9a-f]{40}", revision) or not revision.startswith(prefix):
        raise ValueError(f"Invalid release metadata: {path}")
    return Path(metadata["previous"])


def retained_releases(store, baseline):
    active = (store / "active").resolve(strict=True)
    if active != baseline and not managed_path(store, active):
        raise ValueError(f"Active runtime is outside the managed releases: {active}")
    retained = {baseline, active}
    runtime = active
    for distance in range(3):
        if runtime == baseline:
            break
        previous = read_release(runtime)
        if distance == 2 or previous == baseline:
            break
        if not managed_path(store, previous) or previous in retained:
            raise ValueError(f"Invalid previous runtime: {previous}")
        if not previous.exists():
            # A rollback can reach the end of the chain left by a previous prune.
            break
        if not previous.is_dir():
            raise ValueError(f"Previous runtime is not a directory: {previous}")
        retained.add(previous)
        runtime = previous
    return retained


def publisher_idle():
    result = subprocess.run(
        ["systemctl", "show", "--property=ActiveState", "--value", *PUBLISHER_UNITS],
        check=True, capture_output=True, text=True, timeout=10,
    )
    states = result.stdout.split()
    return len(states) == len(PUBLISHER_UNITS) and all(state in {"inactive", "failed"} for state in states)


def prune(store, config):
    with (store / "release.lock").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print("Collector deployment is in progress. Cleanup will retry on the next timer run.")
            return
        installed = json.loads(config.read_bytes())
        baseline = Path(installed["runtime"]).resolve(strict=True)
        # With activation locked, any new publisher run can only start on the retained active runtime.
        if not publisher_idle():
            print("Catalogue publication is in progress. Cleanup will retry on the next timer run.")
            return
        retained = retained_releases(store, baseline)
        if previous_runtime := installed.get("previousRuntime"):
            previous = Path(previous_runtime)
            # Backups after a dependency update point to the formerly active runtime.
            # The previous baseline may be outside the store and is never pruned here.
            if managed_path(store, previous) and previous.is_dir():
                retained.add(previous)
        removed = 0
        for path in store.iterdir():
            if path in retained or not managed_path(store, path) or not path.is_dir():
                continue
            shutil.rmtree(path)
            removed += 1
        print(f"Removed {removed} old collector releases.")


if __name__ == "__main__":
    prune(STORE, CONFIG)
