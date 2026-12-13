"""Compare a confidence-weighted detail pass with unmodified one-step outputs."""

import json
from pathlib import Path

import cv2
import numpy as np

from evaluate import measure, read
from prepare import warp, warp_grid


def blur(x, r):
    return cv2.GaussianBlur(x, (0, 0), r)


def fuse(base, net, prior=None):
    # Preserve the rendered geometry where a reference camera is unavailable.
    if prior is None:
        x = base + 0.62 * blur(net - base, 3)
        return x + 0.34 * (base - blur(base, 1.35)) + 0.18 * (base - blur(base, 5))
    diff = np.mean(abs(net - prior), axis=2)
    confidence = np.exp(-np.square(blur(diff, 3) / 19))[:, :, None]
    return net + 0.58 * confidence * (prior - net) + 0.28 * (base - blur(base, 1.2))


def u8(x):
    return np.clip(x + 0.5, 0, 255).astype(np.uint8)


def main():
    for route in ("tram", "bridge", "novel"):
        out = Path("detail") / route
        out.mkdir(exist_ok=True, parents=True)
        stats = []
        prev = None
        for path in sorted((Path("results") / route).glob("*.png")):
            net = read(path).astype("float32")
            raw = read(Path(route) / (path.stem + ".jpg"))[: net.shape[0]]
            if route == "novel":
                hq = read(Path("hq") / (path.stem + ".jpg"))
                hq = cv2.resize(
                    hq, (raw.shape[1], raw.shape[0]), interpolation=cv2.INTER_AREA
                )
                final = u8(fuse(hq.astype("float32"), net))
                methods = {"raw": raw, "mf": u8(net), "hq": hq, "final": final}
                if prev is not None:
                    grid = warp_grid(raw, prev["raw"])

                    # Suppress shimmer only where the warped history still agrees.
                    history = warp(prev["final"], grid).astype("float32")
                    change = np.mean(abs(history - final), axis=2, keepdims=True)
                    weight = 0.61 * np.exp(-((change / 19) ** 2))
                    final = u8(final + weight * (history - final))
                    methods["final"] = final

                    def temporal(x, y, grid=grid):
                        diff = cv2.absdiff(x, warp(y, grid))
                        return float(diff.mean())

                    stats.append({k: temporal(x, prev[k]) for k, x in methods.items()})
            else:
                prior = None
                if prev is not None:
                    prior = warp(prev["rgb"], warp_grid(raw, prev["raw"])).astype(
                        "float32"
                    )
                final = (
                    u8(fuse(raw.astype("float32"), net, prior))
                    if prior is not None
                    else raw
                )
                gt = read(Path(route) / (path.stem + ".webp"))[: net.shape[0]]
                methods = {"raw": raw, "rgb": gt}
                if prev is not None:
                    stats.append(
                        {
                            k: measure(x, gt)
                            for k, x in {
                                "base": raw,
                                "mf": u8(net),
                                "final": final,
                            }.items()
                        }
                    )
            prev = methods
            cv2.imwrite(str(out / path.name), final)
        (out.parent / (route + ".json")).write_text(json.dumps(stats))
        for k in stats[0]:
            print(route, k, np.mean([row[k] for row in stats], axis=0))


if __name__ == "__main__":
    main()
