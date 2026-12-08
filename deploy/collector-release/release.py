#!/usr/bin/python3 -I
"""Activate upstream Swim collectors as the dedicated release user."""

import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.request import ProxyHandler, Request, build_opener

API = "https://api.github.com/repos/voltura/voltura-swim"
RAW = "https://raw.githubusercontent.com/voltura/voltura-swim"
STORE = Path("/opt/voltura-swim/collector-releases")
CONFIG = Path("/usr/local/lib/voltura-swim-release/baseline.json")
SHA = re.compile(r"[0-9a-f]{40}")
POLICY = {f"deploy/collector-release/{name}" for name in ("release.py", "install.sh", "run-active.sh")}
SEED = "public/data/catalog.v1.json"
SCHEMA = "src/catalogue-schema.mjs"
PHOTOS = "src/photos.ts"
MAX_BLOB = 16 * 1024 * 1024
HTTP = build_opener(ProxyHandler({}))


def read_url(url, limit):
    request = Request(url, headers={"User-Agent": "Voltura-Swim-Collector-Release/1"})
    with HTTP.open(request, timeout=30) as response:
        result = response.read(limit + 1)
    if len(result) > limit:
        raise ValueError("Upstream response exceeds release limit")
    return result


def blob_id(data):
    return hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()


def role(path):
    if path in POLICY:
        return "policy"
    if (path in {".node-version", ".npmrc", "package.json", "package-lock.json"}
            or path.startswith("deploy/lenovo-refresh/")):
        return "protected"
    if path in {SEED, SCHEMA, PHOTOS, "src/availability.ts", "src/model.ts", "src/markets.ts", "src/catalogue-schema.d.mts"}:
        return "collector"
    if re.fullmatch(r"public/pilots/(ax|no|fi|dk|is)/catalog\.v1\.json", path):
        return "collector"
    if re.fullmatch(r"data/[a-z0-9-]+\.json", path):
        return "collector"
    if re.fullmatch(r"scripts/[a-z0-9-]+\.mjs", path) and path not in {
        "scripts/publish.mjs", "scripts/theme-assets.mjs", "scripts/catalog-snapshot.mjs",
        "scripts/source-text.mjs",
    }:
        return "collector"
    if path.startswith(("scripts/", "data/")) or path.startswith("src/source-"):
        return "protected"
    return None


def manifest(revision):
    tree = json.loads(read_url(f"{API}/git/trees/{revision}?recursive=1", MAX_BLOB))
    if tree.get("truncated") is not False:
        raise ValueError("Incomplete upstream Git tree")
    entries = {}
    for item in tree["tree"]:
        path = item["path"]
        if item["type"] == "tree" or not role(path):
            continue
        if not SHA.fullmatch(item["sha"]) or (role(path) == "collector" and (
                item["mode"] != "100644" or item["type"] != "blob" or item["size"] > MAX_BLOB)):
            raise ValueError(f"Unsupported Git entry: {path}")
        entries[path] = (item["mode"], item["sha"])
    if not {SEED, SCHEMA, "scripts/import.mjs", "data/registered-venues.json", "package-lock.json"} <= entries.keys():
        raise ValueError("Incomplete Swim runtime manifest")
    return entries


def verify_policy(base, target, policy):
    changes = [p for p in base.keys() | target.keys() if role(p) == "protected" and base.get(p) != target.get(p)]
    changes += [p for p in POLICY if target.get(p, (None, None))[1] != policy[p]]
    if PHOTOS in base and PHOTOS not in target:
        changes.append(PHOTOS)
    if changes:
        raise ValueError("Admin runtime update required for: " + ", ".join(sorted(changes)))


def known_file(path, digest):
    if path.is_file():
        value = path.read_bytes()
        if blob_id(value) == digest:
            return value
        normalized = value.replace(b"\r\n", b"\n")
        if blob_id(normalized) == digest:
            return normalized
    return None


def checked_blob(revision, path, digest, previous):
    cached = known_file(previous / "app" / path, digest)
    if cached is not None:
        return cached
    data = read_url(f"{RAW}/{revision}/{path}", MAX_BLOB)
    if blob_id(data) != digest:
        raise ValueError(f"Git blob mismatch: {path}")
    return data


def prepare(folder, baseline, previous, revision, base_tree, target):
    app = folder / "app"
    app.mkdir()
    for path in ["node", "python", "app/node_modules"]:
        (folder / path).symlink_to(baseline / path, target_is_directory=True)
    for name in ["data", "src", "scripts", "deploy"]:
        shutil.copytree(baseline / "app" / name, app / name)
    for name in ["package.json", "package-lock.json"]:
        shutil.copyfile(baseline / "app" / name, app / name)
    (app / SEED).parent.mkdir(parents=True)
    for path in base_tree.keys() - target.keys():
        if role(path) == "collector":
            (app / path).unlink(missing_ok=True)
    for path, (_, digest) in target.items():
        if role(path) != "collector":
            continue
        data = checked_blob(revision, path, digest, previous)
        if path.endswith(".json"):
            json.loads(data)
        file = app / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(data)
        if path.endswith((".mjs", ".ts")) and base_tree.get(path) != target[path]:
            subprocess.run([baseline / "node/bin/node", "--check", app / path], check=True, timeout=20)
    # Check the seed against the schema it will ship with, with no writes or network.
    smoke = (f'import fs from "node:fs"; import {{isCatalogue}} from "./{SCHEMA}";'
             'if(!isCatalogue(JSON.parse(fs.readFileSync(process.argv[1])))) process.exit(1);')
    subprocess.run([baseline / "node/bin/node", "--permission", f"--allow-fs-read={app}",
                    "--input-type=module", "-e", smoke, app / SEED], cwd=app, check=True, timeout=30)


def switch(store, target):
    pending = store / "active.next"
    pending.unlink(missing_ok=True)
    pending.symlink_to(target, target_is_directory=True)
    pending.replace(store / "active")


def request(text):
    match = re.fullmatch(r"(deploy|rollback) ([0-9a-f]{40})\n?", text)
    if not match:
        raise ValueError("Expected deploy or rollback followed by one full Git SHA")
    return match.groups()


def release(store, baseline, base_sha, policy, action, revision):
    active = (store / "active").resolve(strict=True)
    meta = {"sha": base_sha} if active == baseline else json.loads((active / "release.json").read_bytes())
    if action == "rollback":
        if revision != meta["sha"] or "previous" not in meta:
            raise ValueError("Current release differs or has no predecessor")
        previous = Path(meta["previous"]).resolve(strict=True)
        if previous != baseline and previous.parent != store:
            raise ValueError("Unknown preceding runtime")
        switch(store, previous)
        return previous
    head = json.loads(read_url(f"{API}/git/ref/heads/main", 8192))["object"]["sha"]
    if head != revision:
        raise ValueError(f"Requested commit differs from upstream main ({head})")
    if active != baseline and meta["sha"] == revision:
        return active
    base_tree, target = manifest(base_sha), manifest(revision)
    verify_policy(base_tree, target, policy)
    folder = Path(tempfile.mkdtemp(prefix=f"runtime.{revision[:12]}.", dir=store))
    try:
        prepare(folder, baseline, active, revision, base_tree, target)
        (folder / "release.json").write_text(json.dumps({"sha": revision, "previous": str(active)}))
        folder.chmod(0o755)
        switch(store, folder)
    except BaseException:
        if (store / "active").resolve() != folder:
            shutil.rmtree(folder)
        raise
    return folder


def verify_baseline(config):
    baseline, sha = Path(config["runtime"]), config["sha"]
    # The installed runtime may use CRLF.
    for path, (_, digest) in manifest(sha).items():
        if role(path) != "protected":
            continue
        live = baseline / "app" / path
        if path == ".node-version":
            version = subprocess.check_output([baseline / "node/bin/node", "--version"]).removeprefix(b"v")
            if blob_id(version) != digest:
                raise ValueError("Installed Node differs from bootstrap commit")
            continue
        if path.endswith((".service", ".timer")):
            live = Path("/etc/systemd/system") / live.name
        if known_file(live, digest) is None:
            raise ValueError(f"Installed protected file differs from bootstrap commit: {path}")


def main():
    import fcntl
    import pwd
    if os.getuid() != pwd.getpwnam("voltura-swim-release").pw_uid:
        raise ValueError("Use the dedicated Swim release account")
    os.umask(0o022)
    if sys.argv[1:2] == ["--verify-baseline"] and len(sys.argv) <= 3:
        # The administrator can verify a staged baseline while holding the release lock.
        config_path = Path(sys.argv[2]) if len(sys.argv) == 3 else CONFIG
        verify_baseline(json.loads(config_path.read_bytes()))
        return
    if len(sys.argv) != 1:
        raise ValueError("Unexpected arguments")
    action, revision = request(sys.stdin.readline(128))
    with (STORE / "release.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        config = json.loads(CONFIG.read_bytes())
        print(release(STORE, Path(config["runtime"]), config["sha"], config["policy"], action, revision))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        sys.exit(f"Collector release failed: {error}")
