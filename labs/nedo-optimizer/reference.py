"""Solve the two beams again with Newton's method, in double precision, on a CPU.

    python reference.py --scene beam-stiffness-ratio --output reference-stiffness.npz

Same mesh, energy, time step and damping as the NeDO beam scenes, but no neural network: each step
is solved until the leftover force is about a billionth of a newton. Needs NumPy and SciPy.
"""

import argparse
import json
from pathlib import Path
import time

import numpy as np

from limits import limit_memory

CELLS, SIZE, BANDS = (16, 2, 2), 0.025, 8
DT, GRAVITY, DAMPING, STEPS, STRIDE = 1 / 120, 9.81, 8.0, 240, 4
SCENES = {
    "beam-stiffness-ratio": {"young": (1e4, 1e6), "density": (1000.0, 1000.0), "vertical": False},
    "beam-mass-ratio": {"young": (1e5, 1e5), "density": (10.0, 1000.0), "vertical": True},
}


def beam(vertical):
    """A box of small cubes, six tetrahedra each, in the vertex order NeDO uses."""
    nx, ny, nz = CELLS
    ids = np.arange((nx + 1) * (ny + 1) * (nz + 1)).reshape(nx + 1, ny + 1, nz + 1)
    grid = np.meshgrid(*(np.arange(n + 1) for n in CELLS), indexing="ij")
    rest = np.stack(grid, -1).reshape(-1, 3).astype(float) * SIZE
    cells = np.stack(np.meshgrid(*(np.arange(n) for n in CELLS), indexing="ij"), -1).reshape(-1, 3)
    tets = []
    for order in ((0, 1, 2), (0, 2, 1), (1, 0, 2), (1, 2, 0), (2, 0, 1), (2, 1, 0)):
        corners = [cells]
        for axis in order:
            corners.append(corners[-1] + np.eye(3, dtype=int)[axis])
        tets.append(np.stack([ids[tuple(c.T)] for c in corners], 1))
    tets = np.concatenate(tets)
    along = rest[:, 0].copy()
    band = np.floor(along[tets].mean(1) / (nx * SIZE / BANDS)).astype(int) % 2
    if vertical:
        rest = rest[:, [1, 0, 2]] * [1, -1, 1]
    flip = np.linalg.det(rest[tets[:, 1:]] - rest[tets[:, :1]]) < 0
    tets[flip] = tets[flip][:, [0, 2, 1, 3]]
    return rest, tets, band, along < 1e-8


def cross_matrix(v):
    zero = np.zeros(len(v))
    return np.stack((zero, -v[:, 2], v[:, 1], v[:, 2], zero, -v[:, 0], -v[:, 1], v[:, 0], zero), 1).reshape(-1, 3, 3)


class Beam:
    """Stable Neo-Hookean elasticity, inertia and gravity: the energy that one time step minimizes."""

    def __init__(self, name, contrast=None):
        setting = dict(SCENES[name])
        if contrast:
            setting["young"] = (1e4, 1e4 * contrast)
        self.rest, self.tets, band, self.fixed = beam(setting["vertical"])
        edges = np.swapaxes(self.rest[self.tets[:, 1:]] - self.rest[self.tets[:, :1]], 1, 2)
        self.volume = np.linalg.det(edges) / 6
        inverse = np.linalg.inv(edges)
        # G maps the 12 corner coordinates of a tetrahedron to its 3x3 deformation matrix, column by column.
        weights = np.concatenate((-inverse.sum(1, keepdims=True), inverse), 1)
        self.G = np.einsum("tcj,ab->tjacb", weights, np.eye(3)).reshape(len(self.tets), 9, 12)
        young, poisson = np.array(setting["young"])[band], 0.3
        self.mu = young / (2 * (1 + poisson))
        self.lam = young * poisson / ((1 + poisson) * (1 - 2 * poisson))
        self.mass = np.bincount(self.tets.ravel(), np.repeat(self.volume * np.array(setting["density"])[band] / 4, 4))
        self.dofs = (self.tets[:, :, None] * 3 + np.arange(3)).reshape(len(self.tets), 12)
        self.free = np.repeat(~self.fixed, 3)

    def parts(self, x):
        F = np.einsum("tij,tj->ti", self.G, x[self.tets].reshape(-1, 12))
        f = F.reshape(-1, 3, 3)
        area = np.stack((np.cross(f[:, 1], f[:, 2]), np.cross(f[:, 2], f[:, 0]), np.cross(f[:, 0], f[:, 1])), 1)
        return F, f, area.reshape(-1, 9), np.einsum("ti,ti->t", f[:, 0], area[:, 0]) - 1 - self.mu / self.lam

    def energy(self, x, target):
        F, _, _, s = self.parts(x)
        elastic = self.volume * (0.5 * self.mu * ((F * F).sum(1) - 3) + 0.5 * self.lam * s * s)
        moved = x - target
        return elastic.sum() + (self.mass * ((moved * moved).sum(1) / (2 * DT * DT) + GRAVITY * x[:, 1])).sum()

    def gradient(self, x, target):
        F, _, area, s = self.parts(x)
        stress = self.mu[:, None] * F + (self.lam * s)[:, None] * area
        local = np.einsum("tij,ti->tj", self.G, stress) * self.volume[:, None]
        result = np.bincount(self.dofs.ravel(), local.ravel(), x.size).reshape(-1, 3)
        result += self.mass[:, None] * (x - target) / DT**2
        result[:, 1] += GRAVITY * self.mass
        return result

    def hessian(self, x, safe):
        _, f, area, s = self.parts(x)
        second = np.zeros((len(f), 9, 9))
        for i, j, k, sign in ((0, 1, 2, -1), (0, 2, 1, 1), (1, 2, 0, -1)):
            block = sign * cross_matrix(f[:, k])
            second[:, 3 * i:3 * i + 3, 3 * j:3 * j + 3] = block
            second[:, 3 * j:3 * j + 3, 3 * i:3 * i + 3] = np.swapaxes(block, 1, 2)
        local = (self.mu[:, None, None] * np.eye(9) + self.lam[:, None, None] * area[:, :, None] * area[:, None, :]
                 + (self.lam * s)[:, None, None] * second)
        if safe:
            values, vectors = np.linalg.eigh(local)
            local = np.einsum("tij,tj,tkj->tik", vectors, np.maximum(values, 0), vectors)
        local = np.einsum("tia,tij,tjb->tab", self.G, local, self.G) * self.volume[:, None, None]
        size = x.size
        rows, columns = np.repeat(self.dofs, 12, 1).ravel(), np.tile(self.dofs, 12).ravel()
        total = np.bincount(rows * size + columns, local.ravel(), size * size).reshape(size, size)
        total[np.diag_indices(size)] += np.repeat(self.mass, 3) / DT**2
        return total

    def step(self, x, target, tolerance):
        x, free = x.copy(), self.free
        for _ in range(200):
            gradient = self.gradient(x, target).ravel()
            size = np.linalg.norm(gradient[free])
            if size < tolerance:
                return x, size
            for safe in (False, True):
                move = np.zeros(x.size)
                move[free] = -np.linalg.solve(self.hessian(x, safe)[np.ix_(free, free)], gradient[free])
                if move @ gradient < 0:
                    break
            start, scale = self.energy(x, target), 1.0
            while self.energy(x + scale * move.reshape(-1, 3), target) > start + 1e-4 * scale * (move @ gradient) + 1e-14:
                scale /= 2
                if scale < 1e-10:
                    raise RuntimeError("the line search found no lower energy")
            x += scale * move.reshape(-1, 3)
        raise RuntimeError(f"no convergence: {size:.1e} N left")

    def solve(self, tolerance=1e-8):
        x, velocity = self.rest.copy(), np.zeros_like(self.rest)
        frames, worst = [x.copy()], 0.0
        for number in range(1, STEPS + 1):
            target = x + DT * np.exp(-DAMPING * DT) * velocity
            target[self.fixed] = self.rest[self.fixed]
            new, left = self.step(x, target, tolerance)
            velocity, x, worst = (new - x) / DT, new, max(worst, left)
            if number % STRIDE == 0:
                frames.append(x.copy())
        return np.stack(frames), worst


def self_test():
    """The hand-written derivatives agree with finite differences."""
    for name in SCENES:
        body = Beam(name)
        rng = np.random.default_rng(1)
        x = body.rest + rng.normal(0, 0.001, body.rest.shape)
        move = rng.normal(0, 1, x.shape)
        h = 1e-7
        slope = (body.energy(x + h * move, body.rest) - body.energy(x - h * move, body.rest)) / (2 * h)
        exact = (body.gradient(x, body.rest) * move).sum()
        assert abs(slope - exact) < 1e-5 * abs(exact)
        change = (body.gradient(x + h * move, body.rest) - body.gradient(x - h * move, body.rest)).ravel() / (2 * h)
        curved = body.hessian(x, False) @ move.ravel()
        assert np.linalg.norm(change - curved) < 1e-5 * np.linalg.norm(curved)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--scene", choices=SCENES, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    limit_memory()
    self_test()
    started = time.perf_counter()
    frames, worst = Beam(args.scene).solve()
    np.savez_compressed(args.output, positions=frames)
    print(json.dumps({"scene": args.scene, "frames": len(frames), "largest_force_left_n": worst,
                      "seconds": round(time.perf_counter() - started, 1)}))


if __name__ == "__main__":
    main()
