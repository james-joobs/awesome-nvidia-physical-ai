"""Get the solver code and the community weights, both at fixed versions, and check them.

The solver authors allow research use only for their own checkpoints and example data, so neither is
fetched here. The weights below were trained by another team on data that permits commercial use.
"""

import argparse
import hashlib
from pathlib import Path
import subprocess
from urllib.request import urlopen

SOURCE = "https://github.com/zhojyu/nedo"
COMMIT = "7fdfb8c"
WEIGHTS = "https://huggingface.co/felidai-studio/nedo-clean-v1/resolve/9586a057971b1b2594931be0509a3d40e2ba093a/nedo_clean_v1.pt"
SHA256 = "b4497ebcc6c008e9c31f425d564d230242517cb347135ac15c231cd9a4c0c7ff"


def git(folder, *words):
    return subprocess.run(["git", "-C", str(folder), *words], check=True, capture_output=True, text=True).stdout.strip()


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("folder", type=Path, help="Where to put src/ and nedo_clean_v1.pt")
    parser.add_argument("--weights-only", action="store_true", help="Skip the solver code; laptop.py does not need it")
    args = parser.parse_args()
    folder = args.folder.resolve()
    folder.mkdir(parents=True, exist_ok=True)
    source, weights = folder / "src", folder / "nedo_clean_v1.pt"
    if not args.weights_only and not source.exists():
        subprocess.run(["git", "clone", "--quiet", "--no-checkout", "--filter=blob:none", SOURCE, str(source)], check=True)
        git(source, "sparse-checkout", "set", "--no-cone", "/*", "!/checkpoints/", "!/assets/")
        git(source, "checkout", "--quiet", COMMIT)
    if not args.weights_only and not git(source, "rev-parse", "HEAD").startswith(COMMIT):
        raise SystemExit(f"{source} is not at commit {COMMIT}")
    if not weights.exists():
        with urlopen(WEIGHTS) as reply:
            data = reply.read()
        if hashlib.sha256(data).hexdigest() != SHA256:
            raise SystemExit("The downloaded weights do not match the expected SHA-256.")
        weights.write_bytes(data)
    if digest(weights) != SHA256:
        raise SystemExit(f"{weights} does not match the expected SHA-256.")
    print(f"Ready in {folder}: weights {SHA256[:12]}" + ("" if args.weights_only else f", solver {COMMIT}"))


if __name__ == "__main__":
    main()
