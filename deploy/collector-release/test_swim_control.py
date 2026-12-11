import runpy
import subprocess
import tempfile
from pathlib import Path
from unittest import TestCase, main

control = runpy.run_path(str(Path(__file__).with_name("swim-control.py")))["control"]


class SwimControl(TestCase):
    def test_scoped(self):
        calls = []
        def run(*args):
            calls.append(args)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for bad in ["refresh fi.service", "refresh all", "schedule se 60", "schedule dk 30\nUser=x",
                        "reset ax 00", "pause ../x", "schedule se", "start se", "install fi"]:
                with self.assertRaises(SystemExit):
                    control(bad, root, run, run)
            self.assertEqual(calls, [])
            control("install pdf", root, run, run)
            self.assertEqual(calls.pop(), ("poppler-utils",))
            control("refresh se", root, run)
            control("pause fi", root, run)
            control("resume fi", root, run)
            timer = "voltura-swim-nordic-refresh@fi.timer"
            self.assertEqual(calls, [("start", "voltura-swim-refresh.service"),
                                     ("disable", "--now", timer), ("enable", "--now", timer)])
            control("schedule fi 01,31", root, run)
            self.assertEqual(calls[-2:], [("daemon-reload",), ("try-restart", timer)])
            path, = root.glob("*.timer.d/*.conf")
            self.assertTrue(path.read_text().endswith("OnCalendar=\nOnCalendar=*-*-* *:01,31:00 UTC\n"))
            old = path.read_text()
            def fail(*args):
                raise subprocess.CalledProcessError(1, args)
            with self.assertRaises(subprocess.CalledProcessError):
                control("schedule fi 15", root, fail)
            self.assertEqual(path.read_text(), old)
            control("reset fi", root, run)
            self.assertFalse(path.exists())
            path.write_text("custom")
            with self.assertRaises(SystemExit):
                control("reset fi", root, run)
            self.assertEqual(path.read_text(), "custom")


if __name__ == "__main__":
    main()
