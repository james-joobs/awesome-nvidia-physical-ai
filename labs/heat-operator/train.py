"""Train a neural operator on heated parts, then compare it with the solver."""

import argparse
import json
import math
import os
from pathlib import Path
import platform
import time

os.environ.setdefault("WANDB_MODE", "disabled")  # neuraloperator imports wandb; log nothing

import numpy as np
import torch
import torch.nn.functional as F

from heat import random_parts, solve

RANGES = {"narrow": 10, "wide": (3, 50)}
TESTS = (10, 40, 100)


def build(library, modes, width):
    if library == "neuralop":
        from neuralop.models import FNO
        return FNO(n_modes=(modes,) * 3, hidden_channels=width, in_channels=2, out_channels=1, n_layers=4)
    from physicsnemo.models.fno import FNO  # counts modes on one side only
    return FNO(in_channels=2, out_channels=1, dimension=3, latent_channels=width, num_fno_layers=4,
               num_fno_modes=modes // 2, padding=0, decoder_layers=1, decoder_layer_size=64)


def as_input(conductivity, heat):
    return torch.stack([conductivity.log10(), heat / 40], 1)


def dataset(seed, count, cells, contrast, device):
    inputs, answers = [], []
    for start in range(0, count, 4):
        conductivity, heat = random_parts(seed + start, min(4, count - start), cells, contrast, device)
        inputs.append(as_input(conductivity, heat))
        answers.append(solve(conductivity, heat)[0][:, None])
    return torch.cat(inputs), torch.cat(answers)


def halve(field):
    return F.avg_pool3d(field, 2)


def size(field):
    return field.flatten(1).norm(dim=1)


def error(guess, answer):
    return float((size(guess - answer) / size(answer)).mean()) * 100


def fit(library, seed, inputs, answers, args):
    mean, spread = answers.mean(), answers.std()
    targets = (answers - mean) / spread
    torch.manual_seed(seed)
    network = build(library, args.cells // 4, args.width).to(inputs.device)
    optimizer = torch.optim.AdamW(network.parameters(), 1e-3, weight_decay=1e-4)
    batches = math.ceil(len(inputs) / args.batch)
    total, step = args.epochs * batches, 0
    began = time.time()
    for _ in range(args.epochs):
        for pick in torch.randperm(len(inputs), device=inputs.device).split(args.batch):
            done = step / total
            for group in optimizer.param_groups:
                group["lr"] = 2e-3 * min(1, done / 0.1 + 0.05) * (0.5 + 0.5 * math.cos(math.pi * done))
            target = targets[pick]
            loss = (size(network(inputs[pick]) - target) / size(target + mean / spread)).mean()
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            step += 1
    wait(inputs.device)
    network.eval()
    return network, lambda field: network(field) * spread + mean, time.time() - began


def wait(device):
    if device.type == "cuda":
        torch.cuda.synchronize()


def milliseconds(work, device, repeats=5):
    work()
    wait(device)
    began = time.time()
    for _ in range(repeats):
        work()
    wait(device)
    return (time.time() - began) / repeats * 1000


def time_cases(predict, inputs, device):
    """One part at a time, on the full grid and on the halved grid the network learned from."""
    out = {}
    for field in (inputs[:1], halve(inputs[:1])):
        conductivity, heat = 10 ** field[:, 0], field[:, 1] * 40
        out[str(field.shape[-1])] = {
            "network": milliseconds(lambda: predict(field), device),
            **{f"solver_{tol:g}": milliseconds(lambda: solve(conductivity, heat, tol), device) for tol in (1e-1, 1e-2, 1e-5)},
        }
    return out


@torch.no_grad()
def judge(predict, tests):
    out = {}
    for contrast, (inputs, answers) in tests.items():
        small = halve(answers)
        guess = torch.cat([predict(halve(part)) for part in inputs.split(5)])
        peak, peak_guess = small.amax((1, 2, 3, 4)), guess.amax((1, 2, 3, 4))
        out[str(contrast)] = {
            "error": error(guess, small),
            "peak_error": float(((peak_guess - peak).abs() / peak).mean()) * 100,
            "fine_grid_direct": error(torch.cat([predict(part) for part in inputs.split(5)]), answers),
            "fine_grid_enlarged": error(F.interpolate(guess, scale_factor=2, mode="trilinear"), answers),
        }
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--library", choices=("neuralop", "physicsnemo"), default="neuralop")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--small", action="store_true", help="a quick run that also works without a GPU")
    parser.add_argument("--ranges", nargs="+", choices=RANGES, default=list(RANGES))
    parser.add_argument("--seeds", nargs="+", type=int, default=[0])
    parser.add_argument("--samples", type=int)
    parser.add_argument("--epochs", type=int, default=25)
    parser.add_argument("--gpu-share", type=float, default=0.9, help="largest share of GPU memory to use")
    args = parser.parse_args()
    args.cells, args.width, args.batch, cases = (32, 16, 10, 20) if args.small else (64, 32, 20, 60)
    args.samples = args.samples or (200 if args.small else 1000)
    if args.output.exists():
        parser.error(f"{args.output} already exists; choose a new folder")
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    if device.type == "cpu" and not args.small:
        parser.error("the full run needs an NVIDIA GPU; add --small to run it here")
    if device.type == "cuda":
        torch.cuda.set_per_process_memory_fraction(args.gpu_share)

    tests = {contrast: dataset(10**6 * (i + 1), cases, args.cells, contrast, device) for i, contrast in enumerate(TESTS)}
    conductivity, heat = random_parts(10**6, 4, args.cells, 10, device)
    loose = {f"{tol:g}": error(solve(conductivity, heat, tol)[0], solve(conductivity.double(), heat.double(), 1e-10)[0])
             for tol in (1e-1, 1e-2, 1e-5)}
    record = {
        "library": args.library, "device": torch.cuda.get_device_name() if device.type == "cuda" else platform.machine(),
        "torch": torch.__version__, "cells": args.cells, "samples": args.samples, "epochs": args.epochs,
        "test_parts": cases, "solver_error": loose, "ranges": {},
    }
    volumes = {}
    for contrast, (inputs, answers) in tests.items():
        volumes[f"{contrast}/conductivity"], volumes[f"{contrast}/heat"] = 10 ** halve(inputs[:1])[0, 0], halve(inputs[:1])[0, 1] * 40
        volumes[f"{contrast}/solver"] = halve(answers[:1])[0, 0]
    for name in args.ranges:
        began = time.time()
        inputs, answers = dataset(0, args.samples, args.cells, RANGES[name], device)
        wait(device)
        entry = {"contrast": RANGES[name], "data_seconds": time.time() - began, "runs": []}
        average = halve(answers).mean(0, keepdim=True)
        entry["average_guess"] = {str(c): error(average.expand_as(halve(a)), halve(a)) for c, (_, a) in tests.items()}
        inputs, answers = halve(inputs), halve(answers)
        for seed in args.seeds:
            network, predict, seconds = fit(args.library, seed, inputs, answers, args)
            run = {"seed": seed, "train_seconds": seconds, "tests": judge(predict, tests)}
            entry["runs"].append(run)
            record["parameters"] = sum(p.numel() * (2 if p.is_complex() else 1) for p in network.parameters())
            print(f"{name:6} seed {seed}: " + "  ".join(f"{c}x {run['tests'][str(c)]['error']:.1f}%" for c in TESTS), flush=True)
            if seed == args.seeds[0]:
                with torch.no_grad():
                    for contrast, (fields, _) in tests.items():
                        volumes[f"{contrast}/{name}"] = predict(halve(fields[:1]))[0, 0]
                    if "milliseconds" not in record:
                        record["milliseconds"] = time_cases(predict, tests[10][0], device)
        record["ranges"][name] = entry
    if device.type == "cuda":
        record["gpu_peak_gb"] = torch.cuda.max_memory_allocated() / 1e9

    args.output.mkdir(parents=True)
    (args.output / "result.json").write_text(json.dumps(record, indent=1) + "\n")
    np.savez_compressed(args.output / "parts.npz", **{key: value.cpu().numpy().astype("float16") for key, value in volumes.items()})
    for cells, times in record["milliseconds"].items():
        print(f"{cells} cells per side, ms per part: " + "  ".join(f"{key} {value:.1f}" for key, value in times.items()))
    print("solver error: " + "  ".join(f"{key} {value:.3f}%" for key, value in loose.items()))


if __name__ == "__main__":
    main()
