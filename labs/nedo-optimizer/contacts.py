"""Count where a triangle mesh passes through itself. NumPy and SciPy only, no GPU.

An intersection is an edge that crosses a triangle it shares no corner with. The test uses exact
signs of double-precision volumes: touching does not count, crossing does.
"""

import numpy as np


def edges_of(faces):
    pairs = np.sort(np.concatenate((faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]])), axis=1)
    return np.unique(pairs, axis=0)


def _volume(a, b, c, d):
    return np.einsum("ij,ij->i", np.cross(b - a, c - a), d - a)


def _cross(x, edges, faces, e, t):
    """Keep the candidate pairs (edge e, triangle t) that really cross."""
    shared = (edges[e][:, :, None] == faces[t][:, None, :]).any((1, 2))
    e, t = e[~shared], t[~shared]
    p, q = x[edges[e, 0]], x[edges[e, 1]]
    a, b, c = x[faces[t, 0]], x[faces[t, 1]], x[faces[t, 2]]
    through = _volume(a, b, c, p) * _volume(a, b, c, q) < 0
    e, t, p, q, a, b, c = (v[through] for v in (e, t, p, q, a, b, c))
    one, two, three = _volume(p, q, a, b), _volume(p, q, b, c), _volume(p, q, c, a)
    inside = ((one > 0) & (two > 0) & (three > 0)) | ((one < 0) & (two < 0) & (three < 0))
    return np.stack((e[inside], t[inside]), 1)


def crossings(positions, faces, edges=None):
    """Return (edge, triangle) index pairs that cross in one frame of positions [vertices, 3].

    Candidates come from bounding boxes in small batches, so memory stays low even when a few
    triangles, such as a ground plane, are far larger than the rest.
    """
    from scipy.spatial import cKDTree

    x = np.asarray(positions, dtype=np.float64)
    edges = edges_of(faces) if edges is None else edges
    corners, ends = x[faces], x[edges]
    t_low, t_high, e_low, e_high = corners.min(1), corners.max(1), ends.min(1), ends.max(1)
    t_mid, e_mid = (t_low + t_high) / 2, (e_low + e_high) / 2
    t_size, e_size = (t_high - t_low).max(1) / 2, (e_high - e_low).max(1) / 2
    limit = 3 * np.median(t_size)
    small_t, large_t = np.flatnonzero(t_size <= limit), np.flatnonzero(t_size > limit)
    small_e, large_e = np.flatnonzero(e_size <= limit), np.flatnonzero(e_size > limit)
    found = [np.empty((0, 2), dtype=int)]

    def test(e, t):
        near = ((e_low[e] <= t_high[t]) & (t_low[t] <= e_high[e])).all(1)
        found.append(_cross(x, edges, faces, e[near], t[near]))

    if len(small_t) and len(small_e):
        tree = cKDTree(t_mid[small_t])
        reach = t_size[small_t].max() + e_size[small_e].max()
        for start in range(0, len(small_e), 2000):
            part = small_e[start:start + 2000]
            near = tree.query_ball_point(e_mid[part], reach, p=np.inf)
            sizes = np.array([len(n) for n in near])
            if sizes.sum():
                test(np.repeat(part, sizes), small_t[np.concatenate([n for n in near if n]).astype(int)])
    for few, many, triangles_first in ((large_t, np.arange(len(edges)), True), (large_e, small_t, False)):
        for start in range(0, len(few), 8):
            part = few[start:start + 8]
            one, other = np.repeat(part, len(many)), np.tile(many, len(part))
            test(other, one) if triangles_first else test(one, other)
    return np.unique(np.concatenate(found), axis=0)


def self_test():
    """A sheet through another sheet crosses it; two parallel sheets do not."""
    n = 6
    grid = np.linspace(0, 1, n)
    u, v = np.meshgrid(grid, grid, indexing="ij")
    flat = np.stack((u, np.zeros_like(u), v), -1).reshape(-1, 3)
    upright = np.stack((u, v - 0.47, np.full_like(u, 0.43)), -1).reshape(-1, 3)
    a = np.arange(n * n).reshape(n, n)[:-1, :-1].ravel()
    one = np.concatenate((np.stack((a, a + n, a + n + 1), 1), np.stack((a, a + n + 1, a + 1), 1)))
    faces = np.concatenate((one, one + n * n))
    assert len(crossings(np.concatenate((flat, upright)), faces)) >= 2 * (n - 1)
    assert len(crossings(np.concatenate((flat, flat + [0, 0.01, 0])), faces)) == 0
    assert len(crossings(np.concatenate((flat, flat + [0.03, 0.0, 0.02])), faces)) == 0  # touching planes
