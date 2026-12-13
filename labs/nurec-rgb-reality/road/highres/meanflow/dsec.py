"""Replay rectified DSEC pairs with the frozen Frankfurt refiners."""

import json
from pathlib import Path

import cv2
import numpy as np
import torch

from evaluate import infer, load, measure, pixels, read, tensor
from prepare import warp, warp_grid


def photo(eye, index):
    # Same display curve on every camera, including the evaluation target.
    lut = np.rint(255 * (np.arange(256) / 255) ** 0.68).astype(np.uint8)
    return cv2.LUT(read(Path(eye) / f"{index:06}.png"), lut)


def project(left, right, current):
    y, x = np.indices(left.shape[:2], dtype=np.float32)
    disparity = (x - warp_grid(left, right)[:, :, 0]).clip(0, 120)
    motion = warp_grid(current, right)
    disparity = warp(disparity, motion)
    return warp(current, np.dstack((x - disparity, y)))


def crop(image):
    return image[180:900, 80:1360]


@torch.inference_mode()
def main():
    torch.manual_seed(17)
    cv2.setNumThreads(4)
    nets = {m: load(m) for m in ("mf", "fm")}
    ids = sorted(
        int(p.stem)
        for p in Path("left").glob("??????.png")
        if (Path("right") / p.name).exists()
    )
    out = Path("stereo")
    out.mkdir(exist_ok=True)
    rows = []
    for i in ids:
        if i == ids[0] or i != last + 1:
            left, right = photo("left", i), photo("right", i)
            old = project(left, right, right)
            memory = {m: old for m in nets}
            last = i
            continue
        current = photo("right", i)
        base = project(left, right, current)
        grid = warp_grid(base, old)
        hint = warp(left, grid)
        args = tensor(base), tensor(warp(old, grid)), tensor(hint)
        noise = torch.randn_like(args[0]) * 0.09
        for m, net in nets.items():
            prev = tensor(warp(memory[m], grid))
            memory[m] = pixels(infer(net, *args, prev, noise, m))

        # Restore low-frequency color from the aligned prior. Keep both
        # plain blending and the prior alone as controls.
        def fuse(image):
            residual = image.astype(np.float32) - hint
            detail = residual - cv2.GaussianBlur(residual, (0, 0), 5)
            return np.clip(np.rint(hint + 0.30 * detail), 0, 255).astype(np.uint8)

        combined = fuse(memory["mf"])
        control = fuse(base)
        # The hidden frame becomes available only after both predictions.
        left = photo("left", i)
        images = dict(
            base=base, hint=hint, control=control, combined=combined, **memory
        )
        scores = {k: measure(crop(v), crop(left)) for k, v in images.items()}
        rows.append(dict(frame=i, scores=scores))
        for key, image in dict(
            base=base, combined=combined, target=left, mf=memory["mf"]
        ).items():
            cv2.imwrite(
                str(out / f"{i:06}-{key}.png"),
                crop(image),
                [cv2.IMWRITE_PNG_COMPRESSION, 1],
            )
        old, right, last = base, current, i
        if len(rows) % 20 == 0:
            print(i, scores)
    if not rows:
        raise ValueError("Need consecutive stereo pairs")
    (out / "metrics.json").write_text(json.dumps(rows))
    for k in rows[0]["scores"]:
        print(k, np.mean([r["scores"][k] for r in rows], axis=0))


if __name__ == "__main__":
    main()
