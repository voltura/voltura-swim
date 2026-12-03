"""Build a release in a new directory from the last confirmed snapshot."""
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LOCALES = "en da de es fi fr is it ja nb nl pl pt-BR pt-PT zh-TW".split()


def build(candidate, previous, baseline):
    started = time.monotonic()
    candidate.mkdir(mode=0o700, exist_ok=False)
    shutil.copyfile(previous / "catalog.v1.json", candidate / "catalog.v1.json")
    env = dict(os.environ, SWIM_DATA_DIR=str(candidate), SWIM_BASELINE_CATALOG=str(baseline),
               SWIM_PREVIOUS_TRANSLATIONS="", SWIM_PREVIOUS_CATALOG="", SWIM_PREFER_PUBLISHED="0")
    subprocess.run(["node", ROOT / "scripts/import.mjs"], env=env, check=True, timeout=900)
    subprocess.run(["node", ROOT / "deploy/lenovo-refresh/facility-index.mjs", candidate], check=True)
    output = candidate / "source-text"
    output.mkdir()
    for locale in LOCALES:
        filename = f"{locale}.v1.json"
        seed = previous / "source-text" / filename
        if seed.is_file():
            shutil.copyfile(seed, output / filename)
    translator = [sys.executable, ROOT / "scripts/translate-source.py"]
    # Strip stale and unreviewed entries before running any model. Only the
    # following pass may keep seed files if interrupted, after this one succeeds.
    try:
        subprocess.run(translator, env=env | {"SWIM_TRANSLATIONS_REUSE_ONLY": "1"}, check=True, timeout=60)
    except (subprocess.SubprocessError, OSError) as exc:
        print(f"Translation validation failed, publishing Swedish sources: {exc}", flush=True)
        shutil.rmtree(output)
        return
    budget = min(360, int(1380 - (time.monotonic() - started)))
    if budget > 0:
        try:
            subprocess.run(translator, env=env | {"SWIM_TRANSLATIONS_REUSE_ONLY": "0"}, check=True, timeout=budget)
        except (subprocess.SubprocessError, OSError) as exc:
            print(f"Translation incomplete, retaining validated matches: {exc}", flush=True)
    else:
        print("Translation budget exhausted, retaining validated matches", flush=True)
    for path in output.iterdir():
        if path.suffix == ".tmp":
            path.unlink()
            continue
        data = json.loads(path.read_bytes())
        if (path.name != f"{data.get('locale')}.v1.json" or data.get("locale") not in LOCALES
                or data.get("version") != 1 or not isinstance(data.get("texts"), dict)
                or not all(isinstance(v, str) and v for v in data["texts"].values())):
            raise ValueError(f"Invalid generated dictionary: {path.name}")
    print(f"Release assembled in {time.monotonic() - started:.1f}s", flush=True)


if __name__ == "__main__":
    build(*(Path(arg).resolve() for arg in sys.argv[1:]))
