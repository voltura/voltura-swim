import fcntl
import importlib.util
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import patch


spec = importlib.util.spec_from_file_location("retention", Path(__file__).with_name("prune-releases.py"))
retention = importlib.util.module_from_spec(spec)
spec.loader.exec_module(retention)


class CollectorRetention(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name).resolve()
        self.store = root / "collector-releases"
        self.store.mkdir()
        self.baseline = root / "installed"
        self.baseline.mkdir()
        self.config = root / "baseline.json"
        self.config.write_text(json.dumps({"runtime": str(self.baseline)}))
        self.old = self.release("1", self.baseline)
        self.second = self.release("2", self.old)
        self.first = self.release("3", self.second)
        self.active = self.release("4", self.first)
        (self.store / "active").symlink_to(self.active)

    def release(self, digit, previous):
        path = self.store / f"runtime.{digit * 12}.abcdefgh"
        path.mkdir()
        (path / "release.json").write_text(json.dumps({"sha": digit * 40, "previous": str(previous)}))
        return path

    def test_idle_cleanup_follows_active_predecessors(self):
        unrelated = self.release("5", self.first)
        alias = self.store / "runtime.666666666666.abcdefgh"
        alias.symlink_to(self.baseline)
        with patch.object(retention, "publisher_idle", return_value=True):
            retention.prune(self.store, self.config)
        self.assertTrue(all(path.exists() for path in [self.baseline, self.active, self.first, self.second, alias]))
        self.assertFalse(self.old.exists())
        self.assertFalse(unrelated.exists())
        self.assertEqual(self.active, (self.store / "active").resolve(strict=True))

        # A rollback can leave a retained release whose older predecessor was already pruned.
        (self.store / "active").unlink()
        (self.store / "active").symlink_to(self.first)
        self.assertEqual(retention.retained_releases(self.store, self.baseline), {self.first, self.second, self.baseline})

    def test_cleanup_defers_during_publication_or_deployment(self):
        with patch.object(retention, "publisher_idle", return_value=False):
            retention.prune(self.store, self.config)
        with (self.store / "release.lock").open("a") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            with patch.object(retention, "publisher_idle", side_effect=AssertionError):
                retention.prune(self.store, self.config)
        self.assertTrue(self.old.exists())

    def test_nordic_refresh_counts_as_active_publication(self):
        with patch.object(retention.subprocess, "run",
                          return_value=SimpleNamespace(stdout="inactive inactive inactive active inactive inactive inactive")) as command:
            self.assertFalse(retention.publisher_idle())
        (args,), _ = command.call_args
        for market in ("ax", "dk", "fi", "is", "no"):
            self.assertIn(f"voltura-swim-nordic-refresh@{market}.service", args)

    def test_admin_runtime_switch_keeps_previous_active_runtime(self):
        new_baseline = self.baseline.parent / "updated"
        new_baseline.mkdir()
        (self.store / "active").unlink()
        (self.store / "active").symlink_to(new_baseline)
        self.config.write_text(json.dumps({"runtime": str(new_baseline), "previousRuntime": str(self.active)}))
        with patch.object(retention, "publisher_idle", return_value=True):
            retention.prune(self.store, self.config)
        self.assertTrue(self.active.is_dir())
        self.assertTrue(new_baseline.is_dir())
        self.assertFalse(self.first.exists())

    def test_invalid_predecessor_leaves_all_releases_intact(self):
        (self.active / "release.json").write_text(json.dumps({"sha": "4" * 40, "previous": str(self.baseline.parent)}))
        with patch.object(retention, "publisher_idle", return_value=True):
            with self.assertRaisesRegex(ValueError, "Invalid previous runtime"):
                retention.prune(self.store, self.config)
        self.assertTrue(self.old.exists())
