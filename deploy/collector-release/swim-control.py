#!/usr/bin/python3 -IS
"""Root-owned helper. Accept one Swim command on stdin, never a path or a shell command."""
import fcntl
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path("/etc/systemd/system")
HEADER = "# Managed by voltura-swim-control\n[Timer]\nOnCalendar=\n"
ENV = {"PATH": "/usr/sbin:/usr/bin:/sbin:/bin", "LC_ALL": "C"}
PACKAGES = {
    "sqlite": ("sqlite3",),
    "pdf": ("poppler-utils",),
    "ocr": ("tesseract-ocr", "tesseract-ocr-swe", "tesseract-ocr-fin", "tesseract-ocr-dan",
            "tesseract-ocr-nor", "tesseract-ocr-isl"),
    "venv": ("python3.14-venv",),
}


def install(*packages):
    subprocess.run(["/usr/bin/apt-get", "--no-remove", "--no-upgrade", "--no-install-recommends",
                    "-y", "install", *packages], check=True, cwd="/", stdin=subprocess.DEVNULL,
                   env={**ENV, "DEBIAN_FRONTEND": "noninteractive"})


def systemctl(*args):
    subprocess.run(["/usr/bin/systemctl", "--no-pager", "--no-ask-password", *args],
                   check=True, env=ENV, cwd="/", stdin=subprocess.DEVNULL)


def replace(path, text):
    if text is None:
        path.unlink(missing_ok=True)
        return
    with tempfile.NamedTemporaryFile(dir=path.parent, mode="w", delete=False) as tmp:
        tmp.write(text)
    try:
        os.chmod(tmp.name, 0o644)
        os.replace(tmp.name, path)
    finally:
        Path(tmp.name).unlink(missing_ok=True)


def control(line, root=ROOT, run=systemctl, packages=install):
    if line.startswith("install ") and line[8:] in PACKAGES:
        return packages(*PACKAGES[line[8:]])
    match = re.fullmatch(r"(refresh|pause|resume|schedule|reset) (se|ax|dk|fi|is|no)(?: ([0-5][0-9](?:,[0-5][0-9]){0,59}))?", line)
    if not match or (match[1] == "schedule") != bool(match[3]):
        raise SystemExit("Expected refresh/pause/resume/reset MARKET or schedule MARKET MM[,MM] in UTC")
    action, market, minutes = match.groups()
    unit = "voltura-swim-refresh" if market == "se" else "voltura-swim-nordic-refresh@" + market
    timer = unit + ".timer"
    if action == "refresh":
        return run("start", unit + ".service")
    if action in ("pause", "resume"):
        return run("disable" if action == "pause" else "enable", "--now", timer)
    directory = root / (timer + ".d")
    path = directory / "90-swim-schedule.conf"
    for entry in (directory, path):
        if entry.is_symlink() or (entry.exists() and (entry.stat().st_uid != os.geteuid() or entry.stat().st_mode & 0o022)):
            raise SystemExit("Unsafe timer override ownership or mode")
    old = path.read_text() if path.exists() else None
    if old is not None and not old.startswith(HEADER):
        raise SystemExit("Existing override belongs to another administrator")
    new = HEADER + "OnCalendar=*-*-* *:" + minutes + ":00 UTC\n" if minutes else None
    if new == old:
        return
    directory.mkdir(exist_ok=True, mode=0o755)
    replace(path, new)
    try:
        run("daemon-reload")
        run("try-restart", timer)
    except subprocess.CalledProcessError:
        replace(path, old)
        run("daemon-reload")
        run("try-restart", timer)
        raise


if __name__ == "__main__":
    if len(sys.argv) != 1 or os.geteuid() != 0:
        raise SystemExit("Run through the Swim sudo rule without arguments")
    command = sys.stdin.buffer.readline(210).decode("ascii").removesuffix("\n")
    with open(__file__, "rb") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        control(command)
