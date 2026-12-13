"""Causal replay. Targets are never supplied as current-frame guidance."""

import json
import time
from pathlib import Path

import cv2
import numpy as np
import torch

from model import Refiner, condition
from prepare import warp, warp_grid


def read(p):
    x = cv2.imread(str(p))
    if x is None:
        raise FileNotFoundError(p)
    return x


def tensor(x):
    return (
        torch.from_numpy(np.ascontiguousarray(x)).cuda().permute(2, 0, 1)[None].float()
        / 255
    )


def pixels(x):
    return (x[0].permute(1, 2, 0).clamp(0, 1) * 255).round().byte().cpu().numpy()


def measure(x, y):
    a, b = [cv2.cvtColor(z, cv2.COLOR_BGR2GRAY).astype("float32") for z in (x, y)]
    blur = lambda z: cv2.GaussianBlur(z, (11, 11), 1.5)
    m, n = blur(a), blur(b)
    ssim = ((2 * m * n + 6.5025) * (2 * (blur(a * b) - m * n) + 58.5225)) / (
        (m * m + n * n + 6.5025) * (blur(a * a) + blur(b * b) - m * m - n * n + 58.5225)
    )
    return [float(cv2.PSNR(x, y)), float(ssim.mean()), float(cv2.absdiff(x, y).mean())]


def load(method):
    net = Refiner()
    ck = torch.load(method + ".pt", map_location="cpu", weights_only=True)
    assert ck["route"] == "avenue"
    net.load_state_dict(ck["weights"])
    return net.cuda().to(memory_format=torch.channels_last).eval()


@torch.no_grad()
def infer(net, base, old, hint, prev, noise, method):
    c = condition(base, old, hint)
    z = 5 * (old - base + 0.5 * (hint - old) + 0.08 * (prev - old)) + noise
    t = torch.ones_like(z[:, :1])
    pred = (z - net(z, t if method == "fm" else 0 * t, t, c)).clamp(-0.65, 0.65)
    return (base + pred / 5).clamp(0, 1)


def replay(route, nets, limit=None):
    novel = route == "novel"
    out = Path("results") / route
    out.mkdir(exist_ok=True, parents=True)
    rows = []
    for direction in (
        [""]
        if novel
        else ["front", "rear", "front_left", "front_right", "rear_left", "rear_right"]
    ):
        paths = sorted(
            Path(route).glob(direction + ("???.jpg" if novel else "-???.jpg"))
        )
        prev = None
        for i, path in enumerate(paths[:limit]):
            raw = read(path)
            if not novel:
                raw = raw[:432]
            if prev is None:
                prev = raw
                memory = {m: raw for m in nets}
            grid = warp_grid(raw, prev)
            aligned = warp(prev, grid)
            past = (
                aligned
                if novel or i == 0
                else warp(read(paths[i - 1].with_suffix(".webp"))[:432], grid)
            )
            base, old, hint = map(tensor, (raw, aligned, past))
            noise = torch.randn_like(base) * 0.09
            outputs = {"base": raw, "warp": past}
            times = {}
            for method, net in nets.items():
                src = tensor(warp(memory[method], grid))
                torch.cuda.synchronize()
                ts = time.perf_counter()
                result = infer(net, base, old, hint, src, noise, method)
                torch.cuda.synchronize()
                times[method] = 1000 * (time.perf_counter() - ts)
                outputs[method] = memory[method] = pixels(result)
            prev = raw
            if novel or direction == "front":
                cv2.imwrite(str(out / (path.stem + ".png")), outputs["mf"])
            if not novel and i:
                gt = read(path.with_suffix(".webp"))[:432]
                rows.append(
                    {
                        "frame": path.name,
                        "ms": times,
                        "metrics": {k: measure(x, gt) for k, x in outputs.items()},
                    }
                )
            else:
                rows.append({"frame": path.name, "ms": times})
        print(route, direction, len(rows), flush=True)
    Path("results", route + ".json").write_text(json.dumps(rows))
    for k in outputs:
        values = [row["metrics"][k] for row in rows if "metrics" in row]
        if values:
            print(k, len(values), np.mean(values, axis=0))
    for k in nets:
        print(k, "model ms median", np.median([row["ms"][k] for row in rows[5:]]))


if __name__ == "__main__":
    torch.manual_seed(104)
    nets = {m: load(m) for m in ["mf", "fm"]}
    for route in ["tram", "bridge", "novel"]:
        replay(route, nets)
