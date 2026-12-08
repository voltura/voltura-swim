"""Run on Linux: python3 -B -m unittest discover -s deploy/collector-release."""

import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import patch

import release as updater


class CollectorRelease(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        root = Path(self.temp.name)
        repo = Path(__file__).resolve().parents[2]
        self.baseline, self.store = root / "installed", root / "releases"
        self.store.mkdir()
        self.a, self.b = "a" * 40, "b" * 40
        app = self.baseline / "app"
        for directory in ["data", "scripts", "src", "deploy", "public/data", "node_modules"]:
            (app / directory).mkdir(parents=True)
        for directory in ["node/bin", "python"]:
            (self.baseline / directory).mkdir(parents=True)
        node = shutil.which("node")
        if not node:
            self.fail("Tests require Node on PATH")
        (self.baseline / "node/bin/node").symlink_to(node)
        self.files = {
            "scripts/import.mjs": b"export const version = 1;\n",
            "data/registered-venues.json": b"[]",
            "package.json": b'{"type":"module"}',
            "package-lock.json": b"{}",
            updater.SEED: (repo / updater.SEED).read_bytes(),
            "src/catalogue-schema.mjs": (repo / "src/catalogue-schema.mjs").read_bytes(),
            updater.PHOTOS: b"export const photoVersion = 1;\n",
        }
        self.policy = {p: updater.blob_id((repo / p).read_bytes()) for p in updater.POLICY}
        for path, content in self.files.items():
            (app / path).write_bytes(content)
        for path in updater.POLICY:
            self.files[path] = (repo / path).read_bytes()
        self.next = dict(self.files)
        self.next["scripts/import.mjs"] = b"export const version = 2;\n"
        self.next["scripts/example.mjs"] = b"export const pool = 25;\n"
        self.next[updater.PHOTOS] = b"export const photoVersion = 2;\n"
        self.next["public/pilots/ax/catalog.v1.json"] = (repo / "public/pilots/ax/catalog.v1.json").read_bytes()
        updater.switch(self.store, self.baseline)
        self.responses = patch.object(updater, "read_url", side_effect=self.response)
        self.responses.start()
        self.addCleanup(self.responses.stop)

    def response(self, url, limit):
        if url == updater.API + "/git/ref/heads/main":
            return json.dumps({"object": {"sha": self.b}}).encode()
        for sha, files in [(self.a, self.files), (self.b, self.next)]:
            if url == f"{updater.API}/git/trees/{sha}?recursive=1":
                rows = [{"type": "blob", "mode": "100644", "sha": updater.blob_id(v), "path": k, "size": len(v)}
                        for k, v in files.items()]
                return json.dumps({"truncated": False, "tree": rows}).encode()
            if url.startswith(f"{updater.RAW}/{sha}/"):
                return files[url.removeprefix(f"{updater.RAW}/{sha}/")]
        self.fail(f"Unexpected URL: {url}")

    def activate(self, command, sha):
        return updater.release(self.store, self.baseline, self.a, self.policy, command, sha)

    def test_pinned_deploy_validates_seed_and_preserves_inflight_runtime(self):
        old = (self.store / "active").resolve()
        (old / "app/data/registered-venues.json").write_text('["legacy drift"]')
        new = self.activate("deploy", self.b)
        self.assertEqual(self.next["scripts/import.mjs"], (new / "app/scripts/import.mjs").read_bytes())
        self.assertEqual(self.next[updater.PHOTOS], (new / "app" / updater.PHOTOS).read_bytes())
        self.assertEqual(self.next["data/registered-venues.json"], (new / "app/data/registered-venues.json").read_bytes())
        self.assertEqual(self.next["public/pilots/ax/catalog.v1.json"], (new / "app/public/pilots/ax/catalog.v1.json").read_bytes())
        self.assertEqual(self.files["scripts/import.mjs"], (old / "app/scripts/import.mjs").read_bytes())
        self.assertEqual(new, self.activate("deploy", self.b))
        with self.assertRaises(ValueError):
            self.activate("rollback", self.a)
        self.assertEqual(old, self.activate("rollback", self.b))
        self.assertEqual(old, (self.store / "active").resolve())

    def test_invalid_ref_and_sensitive_changes_leave_runtime_untouched(self):
        for command in ["deploy main", "deploy ../main", "deploy " + self.b + " --force", "uninstall " + self.a]:
            with self.assertRaises(ValueError):
                updater.request(command)
        self.assertEqual(("deploy", self.b), updater.request("deploy " + self.b + "\n"))
        with self.assertRaisesRegex(ValueError, "upstream main"):
            self.activate("deploy", self.a)
        for path in ["package-lock.json", "deploy/lenovo-refresh/publish-release.mjs", "scripts/translation-requirements.txt", "deploy/collector-release/release.py"]:
            self.next[path] = b"changed"
            with self.assertRaisesRegex(ValueError, "Admin runtime update"):
                self.activate("deploy", self.b)
            self.next = dict(self.files)
        self.assertEqual(self.baseline, (self.store / "active").resolve())

    def test_malformed_stage_and_digest_mismatch_keep_last_good_release(self):
        self.next[updater.SEED] = b"{}"
        with self.assertRaises(subprocess.CalledProcessError):
            self.activate("deploy", self.b)
        self.next[updater.SEED] = self.files[updater.SEED]
        self.next["scripts/import.mjs"] = b"export ???"
        with self.assertRaises(subprocess.CalledProcessError):
            self.activate("deploy", self.b)
        with patch.object(updater, "read_url", return_value=b"other upstream blob"):
            with self.assertRaisesRegex(ValueError, "Git blob mismatch"):
                updater.checked_blob(self.b, "scripts/new.mjs", self.b, self.baseline)
        self.assertEqual([self.store / "active"], list(self.store.iterdir()))

    def test_seed_and_schema_can_change_together(self):
        self.next[updater.SCHEMA] = b'export const isCatalogue = data => data.testMarker === true;\n'
        with self.assertRaises(subprocess.CalledProcessError):
            self.activate("deploy", self.b)
        self.next[updater.SEED] = b'{"testMarker":true}'
        new = self.activate("deploy", self.b)
        self.assertEqual(self.next[updater.SCHEMA], (new / "app" / updater.SCHEMA).read_bytes())
        self.assertEqual(self.next[updater.SEED], (new / "app" / updater.SEED).read_bytes())

    def test_routine_release_reads_the_baseline_after_locking(self):
        config = self.store / "baseline.json"
        updated = self.store / "updated-baseline"
        config.write_text(json.dumps({"runtime": str(self.baseline), "sha": self.a, "policy": self.policy}))

        def finish_admin_update(_file, _operation):
            config.write_text(json.dumps({"runtime": str(updated), "sha": self.b, "policy": self.policy}))

        with (patch.object(updater, "CONFIG", config), patch.object(updater, "STORE", self.store),
              patch("pwd.getpwnam", return_value=SimpleNamespace(pw_uid=os.getuid())),
              patch("fcntl.flock", side_effect=finish_admin_update),
              patch("sys.argv", ["voltura-swim-release"]), patch("sys.stdin.readline", return_value=f"deploy {self.b}\n"),
              patch.object(updater, "release", return_value=updated) as release, patch("builtins.print")):
            updater.main()
        release.assert_called_once_with(self.store, updated, self.b, self.policy, "deploy", self.b)

    def test_historical_baseline_without_photos_can_still_deploy(self):
        del self.files[updater.PHOTOS]
        (self.baseline / "app" / updater.PHOTOS).unlink()
        new = self.activate("deploy", self.b)
        self.assertEqual(self.next[updater.PHOTOS], (new / "app" / updater.PHOTOS).read_bytes())


if __name__ == "__main__":
    unittest.main()
