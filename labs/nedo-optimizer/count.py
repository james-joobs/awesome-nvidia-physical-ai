"""Count intersections in the saved frames of a sphere run. One process, no GPU.

    python count.py OUT --every 3

Writes contacts.json next to rollout.npz. An edge that crosses a triangle counts as
  neighbors       same layer, and a mesh edge links the two: a tight fold
  same layer      same layer, further apart
  between layers  two different cloth layers
  cloth and body  cloth against the sphere or the ground
"""

import argparse
import json
from pathlib import Path

import numpy as np

from contacts import crossings, edges_of, self_test
from limits import limit_memory

KINDS = ("neighbors", "same layer", "between layers", "cloth and body")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--every", type=int, default=1, help="Look at every n-th saved frame")
    args = parser.parse_args()
    limit_memory()
    self_test()
    data = np.load(args.folder / "rollout.npz")
    cloth, body, layer = data["positions"], data["body"], data["components"]
    n = cloth.shape[1]
    assert (layer[data["faces"]] == layer[data["faces"][:, :1]]).all(), "layer labels do not match the triangles"
    faces = np.concatenate((data["faces"], data["body_faces"] + n))
    owner = np.concatenate((layer, np.full(body.shape[1], -1)))
    edges = edges_of(faces)
    total_vertices = len(owner)
    links = np.unique(np.concatenate((edges @ [total_vertices, 1], edges[:, ::-1] @ [total_vertices, 1])))
    rows, steps = [], []
    for index in range(0, len(cloth), args.every):
        pairs = crossings(np.concatenate((cloth[index], body[index])), faces, edges)
        e, t = edges[pairs[:, 0]], faces[pairs[:, 1]]
        one, two = owner[e[:, 0]], owner[t[:, 0]]
        linked = np.isin(e[:, :, None] * total_vertices + t[:, None, :], links).any((1, 2))
        solid = (one < 0) != (two < 0)
        same = one == two
        rows.append([int((same & linked).sum()), int((same & ~linked).sum()), int((~same & ~solid).sum()), int(solid.sum())])
        steps.append(int(data["steps"][index]))
    total = np.sum(rows, axis=0).tolist()
    (args.folder / "contacts.json").write_text(json.dumps({"kinds": KINDS, "steps": steps, "frames": rows, "total": total}))
    print(json.dumps({"frames": len(rows), **dict(zip(KINDS, total))}))


if __name__ == "__main__":
    main()
