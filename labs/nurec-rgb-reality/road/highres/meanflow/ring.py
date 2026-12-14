"""KITScenes six-camera RGB replay, frames 45 through 85."""

import json
from pathlib import Path
import time

import cv2
import numpy as np
import torch

from evaluate import infer, load, measure, pixels, read, tensor
from prepare import warp_grid, warp

# Clockwise. Camera indices follow fetch_kit.RING.
RIG = [
    (1, 1841, 1740, 1139),
    (3, 1845, 1749, 1138),
    (5, 1847, 1756, 1148),
    (0, 1845, 1765, 1135),
    (4, 1843, 1769, 1136),
    (2, 1844, 1764, 1131),
]
W, H = 3840, 560
LUT = np.rint(255 * (np.arange(256) / 255) ** 0.72).astype(np.uint8)


def maps():
    # Approximate 60 degree mounting intervals. Blend the narrow overlaps.
    y, x = np.indices((H, 720), dtype=np.float32)
    a = (x - 359.5) * 2 * np.pi / W
    b = (y - (H - 1) * 0.5) * 2 * np.pi / W
    for n, (cam, f, u, v) in enumerate(RIG):
        grid = np.dstack((u + f * np.tan(a), v + f * np.tan(b) / np.cos(a))).astype(
            "float32"
        )
        cols = (np.arange(720) - 360 + W // 2 + 640 * n) % W
        weight = np.clip((359.5 - abs(x - 359.5)) / 80, 0, 1)[:, :, None]
        assert (
            grid.min() >= 0
            and grid[:, :, 1].max() < 2271
            and grid[:, :, 0].max() < 3503
        )
        yield cam, grid, cols, weight


def panorama(i, rig):
    acc = np.zeros((H, W, 3), np.float32)
    for cam, grid, cols, weight in rig:
        image = read(Path("sources") / f"{i:03}-{cam}.jpg")
        assert image.shape[:2] == (2272, 3504)
        # Prefilter before shrinking the native frames.
        view = warp(cv2.GaussianBlur(image, (7, 7), 1.35), grid)
        acc[:, cols] += view * weight
    return cv2.LUT(np.rint(acc).clip(0, 255).astype("uint8"), LUT)


def u8(x):
    return np.rint(x).clip(0, 255).astype(np.uint8)


def refine(low_input, base, previous, raw, memory, net):
    # Wrap the back seam before calculating motion.
    pad = lambda x: cv2.copyMakeBorder(x, 0, 0, 64, 64, cv2.BORDER_WRAP)
    grid = warp_grid(pad(base), pad(previous))[:, 64:-64]
    prior = warp(pad(raw), grid)
    old = warp(pad(previous), grid)
    x = tensor(base)
    prediction = pixels(
        infer(
            net,
            x,
            tensor(old),
            tensor(prior),
            tensor(warp(pad(memory), grid)),
            torch.randn_like(x) * 0.09,
            "mf",
        )
    )
    # Use aligned detail where source and history agree at low frequencies.
    blur = lambda z: cv2.GaussianBlur(z, (0, 0), 1.5)
    a = base.astype("float32")
    p = prior.astype("float32")
    confidence = np.exp(
        -np.square(np.mean(abs(a - old.astype("float32")), axis=2, keepdims=True) / 5)
    )

    def blend(image):
        # Reuse only the detail missing from the previous low-res frame.
        # The model residual is gated separately to limit color drift.
        delta = image.astype("float32") - a
        result = a + confidence * (0.68 * (p - old) + 0.10 * (delta - blur(delta)))
        low = low_input.astype("float32")
        for _ in range(3):
            error = low - cv2.resize(
                result, (W // 2, H // 2), interpolation=cv2.INTER_AREA
            )
            result += cv2.resize(error, (W, H), interpolation=cv2.INTER_CUBIC)
        return u8(result)

    return blend(prediction), blend(base), prediction


@torch.inference_mode()
def main():
    cv2.setNumThreads(6)
    torch.manual_seed(17)
    net = load("mf")
    rig = list(maps())
    rows = []
    Path("ring").mkdir(exist_ok=True)
    for i in range(45, 86):
        target = panorama(i, rig)
        # Controlled reconstruction test. Only the downsampled current frame
        # and previous observations enter the refiner.
        low = cv2.resize(target, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
        base = cv2.resize(low, (W, H), interpolation=cv2.INTER_CUBIC)
        if i == 45:
            previous, memory, raw = base, base, target
            continue
        start = time.perf_counter()
        final, control, memory = refine(low, base, previous, raw, memory, net)
        elapsed = time.perf_counter() - start
        scores = {
            k: measure(v, target)
            for k, v in dict(base=base, control=control, final=final).items()
        }
        rows.append(dict(frame=i, seconds=elapsed, scores=scores))
        for key, image in dict(base=base, final=final, reference=target).items():
            assert cv2.imwrite(
                f"ring/{key}-{i:03}.png", image, [cv2.IMWRITE_PNG_COMPRESSION, 1]
            )
        previous, raw = base, target
        print(i, scores["final"])
    Path("ring/stats.json").write_text(json.dumps(rows))
    for k in scores:
        print(k, np.mean([r["scores"][k] for r in rows], axis=0))
    print("seconds", np.mean([r["seconds"] for r in rows[1:]]))


if __name__ == "__main__":
    main()
