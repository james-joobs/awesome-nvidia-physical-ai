"""Build aligned pairs from the browser capture, using past RGB only for guidance."""

import argparse
import concurrent.futures
from pathlib import Path

import cv2
import numpy as np

cv2.setNumThreads(1)


def warp_grid(current, previous):
    h, w = current.shape[:2]

    def gray(x):
        return cv2.resize(cv2.cvtColor(x, cv2.COLOR_BGR2GRAY), (w // 2, h // 2))

    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    motion = dis.calc(gray(current), gray(previous), None)
    return cv2.resize(motion, (w, h)) * 2 + np.indices((h, w), dtype=np.float32)[
        ::-1
    ].transpose(1, 2, 0)


def warp(image, grid):
    return cv2.remap(image, grid, None, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def pair(path):
    name, idx = path.stem.rsplit("-", 1)
    prev = path.with_name(f"{name}-{int(idx) - 1:03}.jpg")
    if (
        not prev.exists()
        or not path.with_suffix(".webp").exists()
        or not prev.with_suffix(".webp").exists()
    ):
        return
    dst = path.parent / "pairs" / path.name
    if dst.with_suffix(".npy").exists():
        return
    base, old, ref, target = [
        cv2.imread(str(f))
        for f in [path, prev, prev.with_suffix(".webp"), path.with_suffix(".webp")]
    ]
    grid = warp_grid(base, old)
    # Keep the visible hood out of supervision. The viewer hides the ego vehicle in camera mode.
    data = np.concatenate([base, warp(old, grid), warp(ref, grid), target], axis=2)[
        :432
    ]
    np.save(dst.with_suffix(".npy"), data)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("routes", type=Path, nargs="+")
    for route in ap.parse_args().routes:
        (route / "pairs").mkdir(exist_ok=True)
        with concurrent.futures.ThreadPoolExecutor(6) as pool:
            list(pool.map(pair, sorted(route.glob("*-???.jpg"))))
        print(route, len(list((route / "pairs").glob("*.npy"))))
