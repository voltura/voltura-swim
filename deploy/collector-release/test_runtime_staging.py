"""Installation must work even when Git checks out files under umask 077."""
import shutil
import stat
import subprocess
import tempfile
import unittest
from pathlib import Path


class PublisherStaging(unittest.TestCase):
    def test_private_export_produces_readable_public_sources(self):
        helper = Path(__file__).resolve().parents[1] / "lenovo-refresh/stage-runtime-app.sh"
        with tempfile.TemporaryDirectory() as work:
            source = Path(work) / "checkout"
            target = Path(work) / "app"
            stage = source / "deploy/lenovo-refresh/stage-runtime-app.sh"
            stage.parent.mkdir(parents=True)
            shutil.copyfile(helper, stage)
            paths = ["package.json", "package-lock.json", "scripts/import.mjs", "src/photos.ts",
                     "data/catalogue-english.json", "public/data/catalog.v1.json", "public/photos/test.jpg",
                     "deploy/lenovo-refresh/check-medley.mjs", "deploy/lenovo-refresh/build-candidate.py"]
            paths.extend(f"public/pilots/{market}/catalog.v1.json" for market in ("ax", "dk", "fi", "is", "no"))
            for name in paths:
                file = source / name
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_text("test data")
            for item in source.rglob("*"):
                item.chmod(0o700 if item.is_dir() else 0o600)
            command = ["bash", stage, target]
            subprocess.run(command, check=True, umask=0o077)
            for name in paths:
                self.assertEqual(stat.S_IMODE((target / name).stat().st_mode), 0o644)
                self.assertEqual(stat.S_IMODE((source / name).stat().st_mode), 0o600)
                self.assertEqual((target / name).read_bytes(), (source / name).read_bytes())
            for folder in [target, *target.rglob("*")]:
                if folder.is_dir():
                    self.assertEqual(stat.S_IMODE(folder.stat().st_mode), 0o755)
            # Never reuse a directory that could contain an active installation.
            self.assertNotEqual(subprocess.run(command, capture_output=True).returncode, 0)
