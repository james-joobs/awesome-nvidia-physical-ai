"""Heated parts made of two materials, and a solver for their temperature.

A part is a cube. Its bottom face is held at temperature 0 and the other faces let no
heat out. Three box-shaped heaters sit inside. Temperatures have no unit: the errors
in this lab are percentages, so the size of the part does not matter.
"""

import math

import torch


def between_cells(conductivity):
    """How easily heat crosses from each cell to the next one, along z, y and x."""
    out = []
    for axis in (1, 2, 3):
        count = conductivity.shape[axis] - 1
        a, b = conductivity.narrow(axis, 0, count), conductivity.narrow(axis, 1, count)
        out.append(2 * a * b / (a + b))
    return out


def solve(conductivity, heat, tolerance=1e-5, max_iterations=3000):
    """Temperature of a batch of parts, by conjugate gradients. Returns it and the iterations."""
    n = conductivity.shape[1]
    links = between_cells(conductivity)
    floor = torch.zeros_like(conductivity)
    floor[:, 0] = 2 * conductivity[:, 0]
    diagonal = floor.clone()
    for axis, link in zip((1, 2, 3), links):
        diagonal.narrow(axis, 0, n - 1).add_(link)
        diagonal.narrow(axis, 1, n - 1).add_(link)

    def heat_out(t):
        out = floor * t
        for axis, link in zip((1, 2, 3), links):
            flow = link * (t.narrow(axis, 1, n - 1) - t.narrow(axis, 0, n - 1))
            out.narrow(axis, 0, n - 1).sub_(flow)
            out.narrow(axis, 1, n - 1).add_(flow)
        return out

    def dot(a, b):
        return (a * b).sum((1, 2, 3), keepdim=True)

    source = heat / n**2
    t = torch.zeros_like(source)
    left = source.clone()
    z = left / diagonal
    step = z.clone()
    rz, start = dot(left, z), dot(source, source)
    for iteration in range(1, max_iterations + 1):
        moved = heat_out(step)
        size = rz / dot(step, moved).clamp_min(1e-30)
        t += size * step
        left -= size * moved
        if iteration % 20 == 0 and (dot(left, left) / start).max().sqrt() < tolerance:
            break
        z = left / diagonal
        rz_next = dot(left, z)
        step = z + rz_next / rz.clamp_min(1e-30) * step
        rz = rz_next
    return t, iteration


def random_parts(seed, count, cells, contrast, device):
    """Conductivity and heat of random parts.

    The second material conducts `contrast` times better than the first. A pair such as
    (3, 50) draws a different contrast for every part.
    """
    random = torch.Generator(device).manual_seed(seed)
    noise = torch.randn(count, cells, cells, cells, device=device, generator=random)
    waves = torch.fft.fftfreq(cells, device=device) * cells
    half = torch.fft.rfftfreq(cells, device=device) * cells
    squared = waves[:, None, None] ** 2 + waves[None, :, None] ** 2 + half[None, None] ** 2
    blobs = torch.fft.irfftn(torch.fft.rfftn(noise, dim=(1, 2, 3)) * torch.exp(-squared / 18), dim=(1, 2, 3))
    if isinstance(contrast, tuple):
        low, high = contrast
        ratio = low * (high / low) ** torch.rand(count, 1, 1, 1, device=device, generator=random)
    else:
        ratio = torch.full((count, 1, 1, 1), float(contrast), device=device)
    conductivity = torch.where(blobs > 0, ratio, torch.ones_like(ratio))

    heat = torch.zeros_like(conductivity)
    centers = (torch.arange(cells, device=device) + 0.5) / cells
    for _ in range(3):
        pick = torch.rand(count, 5, device=device, generator=random)
        inside = 1
        for axis in range(3):
            shape = [1, 1, 1, 1]
            shape[axis + 1] = cells
            middle = (0.2 + 0.6 * pick[:, axis]).view(-1, 1, 1, 1)
            inside = inside * ((centers.view(shape) - middle).abs() < (0.06 + 0.08 * pick[:, 3]).view(-1, 1, 1, 1))
        heat += inside * (20 + 40 * pick[:, 4]).view(-1, 1, 1, 1)
    return conductivity, heat


def self_test():
    """One material heated evenly has a known answer: T = heat * (z - z*z/2) / conductivity."""
    n = 32
    t, _ = solve(torch.full((1, n, n, n), 5.0), torch.full((1, n, n, n), 10.0), 1e-6)
    z = (torch.arange(n) + 0.5) / n
    exact = 10 * (z - z * z / 2) / 5
    error = float((t[0].mean((1, 2)) - exact).abs().max() / exact.max())
    assert error < 1e-3 and math.isfinite(error), error
    return error


if __name__ == "__main__":
    print(f"solver differs from the formula by {self_test() * 100:.3f}%")
