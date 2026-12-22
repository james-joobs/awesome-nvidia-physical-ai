"""Run the learned optimizer on a beam with NumPy, on any computer. No NVIDIA GPU needed.

    python laptop.py --weights WORK/nedo_clean_v1.pt --scene beam-stiffness-ratio --iterations 5 10 15 30

The beams touch nothing, so the contact code of NeDO is not needed: what remains is the energy in
reference.py and a small network. PyTorch is used only to open the weights file. Each run is
compared with Newton's method, which solves the same steps almost exactly.
"""

import argparse
import json
import math
from pathlib import Path
import time

import numpy as np

from limits import limit_memory
from prepare import SHA256, digest
from reference import DAMPING, DT, GRAVITY, SCENES, STEPS, STRIDE, Beam

TINY = float(np.finfo(np.float32).tiny)


def load(path):
    if digest(path) != SHA256:
        raise SystemExit(f"{path} does not match the expected SHA-256.")
    import torch

    saved = torch.load(path, map_location="cpu", weights_only=True)["network"]
    return {name: value.numpy() for name, value in saved.items()}


def linear(w, name, x):
    return x @ w[name + ".weight"].T + w[name + ".bias"]


def normalize(w, name, x):
    x = x - x.mean(-1, keepdims=True)
    return x / np.sqrt((x * x).mean(-1, keepdims=True) + 1e-5) * w[name + ".weight"] + w[name + ".bias"]


def silu(x):
    return x / (1 + np.exp(-x))


def gelu(x):
    from scipy.special import erf

    return 0.5 * x * (1 + erf(x / math.sqrt(2)))


class Optimizer:
    """Reads the current force, the previous force and the previous move; returns the next move."""

    def __init__(self, weights, body):
        self.w, self.fixed = weights, body.fixed
        n = len(body.rest)
        link = np.eye(n, dtype=np.float32)
        for a in range(4):
            for b in range(4):
                link[body.tets[:, a], body.tets[:, b]] = 1
        self.average = link / link.sum(1, keepdims=True)
        self.last_gradient = np.zeros((n, 3), np.float32)
        self.last_move = np.zeros((n, 3), np.float32)
        self.log_scale = np.full(3, math.log(1e-4), np.float32)

    def move(self, gradient):
        w = self.w
        gradient = np.where(self.fixed[:, None], 0, gradient).astype(np.float32)
        size = max(float(np.sqrt((gradient.astype(float) ** 2).sum() / (3 * (~self.fixed).sum()))), TINY)
        inputs = np.concatenate((gradient / size, self.last_gradient / size,
                                 np.where(self.fixed[:, None], 0, self.last_move) / np.exp(self.log_scale)), 1)
        x = linear(w, "input_encoder.2", silu(linear(w, "input_encoder.0", 10 * np.tanh(inputs / 10))))
        x = x + linear(w, "blocks.0.projection", self.average @ normalize(w, "blocks.0.norm1", x))
        x = x + linear(w, "blocks.0.mlp.2", gelu(linear(w, "blocks.0.mlp.0", normalize(w, "blocks.0.norm2", x))))
        x = normalize(w, "output_norm", x)
        direction = np.tanh(linear(w, "direction_head.2", silu(linear(w, "direction_head.0", x))))
        control = linear(w, "scale_head.2", silu(linear(w, "scale_head.0", x.mean(0))))
        self.log_scale = np.maximum(self.log_scale + 2 * np.tanh(control / 2) - 1, -20)
        self.last_gradient = gradient
        return np.exp(self.log_scale) * direction


def simulate(weights, scene, iterations, contrast=None):
    body = Beam(scene, contrast)
    optimizer = Optimizer(weights, body)
    x = body.rest.copy()
    velocity = previous = np.zeros_like(x)
    frames = [x.copy()]
    for number in range(1, STEPS + 1):
        target = x + DT * math.exp(-DAMPING * DT) * velocity
        guess = target.copy()
        guess[:, 1] -= np.clip((previous - velocity)[:, 1] * DT, 0, GRAVITY * DT * DT)
        for points in (target, guess):
            points[body.fixed] = body.rest[body.fixed]
        for _ in range(iterations):
            new = guess + optimizer.move(body.gradient(guess, target))
            new[body.fixed] = body.rest[body.fixed]
            optimizer.last_move = (new - guess).astype(np.float32)
            guess = new
        previous, velocity, x = velocity, (guess - x) / DT, guess
        if not np.isfinite(x).all():
            raise SystemExit(f"{iterations} iterations: the simulation broke down at step {number}")
        if number % STRIDE == 0:
            frames.append(x.copy())
    return np.stack(frames)


def distance_mm(frames, reference):
    """Average distance between matching vertices, in millimeters, for every saved frame."""
    return np.linalg.norm(frames - reference, axis=2).mean(1) * 1000


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--weights", type=Path, required=True)
    parser.add_argument("--scene", choices=SCENES, default="beam-stiffness-ratio")
    parser.add_argument("--iterations", type=int, nargs="+", default=[5, 10, 15, 30])
    parser.add_argument("--contrast", type=float, help="How many times stiffer the stiff bands are than the soft ones")
    parser.add_argument("--output", type=Path, help="Folder for the positions of every run")
    args = parser.parse_args()
    limit_memory()
    weights = load(args.weights)
    reference, _ = Beam(args.scene, args.contrast).solve()
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)
        np.savez_compressed(args.output / "newton.npz", positions=reference)
    for count in args.iterations:
        started = time.perf_counter()
        frames = simulate(weights, args.scene, count, args.contrast)
        error = distance_mm(frames, reference)
        print(json.dumps({"scene": args.scene, "contrast": args.contrast, "iterations": count, "error_mm_at_end": round(float(error[-1]), 3),
                          "largest_error_mm": round(float(error.max()), 3), "seconds": round(time.perf_counter() - started, 1)}), flush=True)
        if args.output:
            np.savez_compressed(args.output / f"nedo-{count}.npz", positions=frames)


if __name__ == "__main__":
    main()
