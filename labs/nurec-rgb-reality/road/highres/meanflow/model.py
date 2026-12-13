"""Small conditional velocity network and MeanFlow identity loss, t=0 is clean."""

import torch
from torch import nn


class Refiner(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(14, 32, 3, padding=1),
            nn.SiLU(),
            nn.Conv2d(32, 32, 3, padding=1),
            nn.SiLU(),
            nn.Conv2d(32, 32, 3, padding=1),
            nn.SiLU(),
            nn.Conv2d(32, 32, 3, padding=1),
            nn.SiLU(),
            nn.Conv2d(32, 3, 3, padding=1),
        )

    def forward(self, z, r, t, cond):
        ones = torch.ones_like(z[:, :1])
        return z - self.net(torch.cat([z, cond, ones * r, ones * t], 1))


def condition(base, old, ref):
    # A prior observation can disagree with the current render at occlusions.
    return torch.cat([base - 0.5, 5 * (old - base), 5 * (ref - old)], 1)


def loss(net, batch, method):
    base, old, ref, gt = batch.chunk(4, dim=1)
    shape = (base.shape[0], 1, 1, 1)
    rand = lambda: torch.rand(shape, device=base.device)
    # Drop the RGB hint in some training examples for off-axis views.
    ref = torch.where(rand() < 0.32, old, ref)
    cond = condition(base, old, ref)
    clean = 5 * (gt - base)
    prior = 5 * (old - base) + (ref - old) * 5 * rand() + torch.randn_like(base) * 0.09
    a, b = rand(), rand()
    t, r = torch.maximum(a, b), torch.minimum(a, b)
    diag = rand() < 0.5
    t = torch.where(diag, a, t)
    r = torch.where(diag, a, r)
    v = prior - clean
    z = clean + t * v
    if method == "fm":
        u = net(z, t, t, cond)
        target = v
    else:

        def field(x, start, end):
            return net(x, start, end, cond)

        u, du = torch.func.jvp(
            field, (z, r, t), (v, torch.zeros_like(r), torch.ones_like(t))
        )
        target = (v - (t - r) * du).detach()
    # Explicit endpoint supervision constrains accumulated errors in long rollouts.
    one = torch.ones_like(t)
    estimate = prior - net(prior, one if method == "fm" else one * 0, one, cond)
    return ((u - target).square() + 1e-5).sqrt().mean() + 2 * (
        estimate - clean
    ).abs().mean()
