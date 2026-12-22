"""Keep a run inside 8 GB of memory, so that it stops by itself before the computer slows down."""

import os
import resource
import shutil
import subprocess
import sys
import threading

GIGABYTES = 8
MARK = "NEDO_LAB_LIMITED"


def used_bytes():
    try:
        with open("/proc/self/statm") as handle:
            return int(handle.read().split()[1]) * resource.getpagesize()
    except OSError:  # macOS has no /proc; use the largest amount so far
        return resource.getrusage(resource.RUSAGE_SELF).ru_maxrss


def _watch(stop):
    while not stop.wait(0.2):
        if used_bytes() > GIGABYTES * 2**30:
            os.write(2, f"\nStopped: this run used more than {GIGABYTES} GB of memory.\n".encode())
            os._exit(70)


def limit_memory():
    """Call once at the start. On Linux with systemd the kernel enforces the limit, swap included."""
    if sys.platform == "linux" and MARK not in os.environ and shutil.which("systemd-run"):
        scope = ["systemd-run", "--user", "--scope", "--quiet", "-p", f"MemoryMax={GIGABYTES}G", "-p", "MemorySwapMax=0"]
        if subprocess.run([*scope, "true"], capture_output=True).returncode == 0:
            os.environ[MARK] = "1"
            os.execvp(scope[0], [*scope, sys.executable, *sys.argv])
    threading.Thread(target=_watch, args=(threading.Event(),), daemon=True).start()
