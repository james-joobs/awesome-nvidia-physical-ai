"""Train on one route only. Use a separate drive for evaluation."""

import argparse
import time
from pathlib import Path

import numpy as np
import torch

from model import Refiner, loss

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("route", type=Path)
    parser.add_argument("--steps", type=int, default=1800)
    parser.add_argument("--method", choices=["mf", "fm"], default="mf")
    args = parser.parse_args()
    torch.manual_seed(29)
    torch.backends.cudnn.allow_tf32 = True
    rng = np.random.default_rng(29)
    patches = []
    paths = sorted((args.route / "pairs").glob("*.npy"))
    for path in paths:
        arr = np.load(path)
        for i in range(24):
            y, x = rng.integers([0, 0], [arr.shape[0] - 64, arr.shape[1] - 64])
            patches.append(arr[y : y + 64, x : x + 64].copy())
    print("pairs", len(paths), "patches", len(patches))
    data = torch.from_numpy(np.stack(patches)).cuda()
    net = Refiner().cuda().to(memory_format=torch.channels_last)
    opt = torch.optim.AdamW(net.parameters(), lr=0.0015, fused=True)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, args.steps, eta_min=0.00006)
    start = time.time()
    for step in range(1, args.steps + 1):
        x = (
            data[torch.randint(len(data), (24,), device="cuda")]
            .permute(0, 3, 1, 2)
            .float()
            / 255
        )
        opt.zero_grad(set_to_none=True)
        value = loss(net, x, args.method)
        value.backward()
        torch.nn.utils.clip_grad_norm_(net.parameters(), 1.0)
        opt.step()
        sched.step()
        if step % 200 == 0 or step in [1, args.steps]:
            print(step, round(value.item(), 5), round(time.time() - start, 2))
            torch.save(
                {
                    "weights": net.state_dict(),
                    "method": args.method,
                    "steps": step,
                    "route": args.route.name,
                    "train_pairs": [p.name for p in paths],
                },
                args.method + ".pt",
            )
