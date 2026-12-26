"""Check the recorded measurements against the saved parts and the guides. Needs only NumPy."""

import json
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
TESTS = ("10", "40", "100")


def mean(runs, contrast, key="error"):
    return float(np.mean([run["tests"][contrast][key] for run in runs]))


def main():
    record = json.loads((HERE / "recorded.json").read_text())
    guides = [(HERE.parents[1] / "docs" / language / "labs/heat-operator.md").read_text() for language in ("en", "ko")]
    for library in ("neuralop", "physicsnemo"):
        result = record["full"][library]
        assert (result["cells"], result["samples"], result["epochs"], result["test_parts"]) == (64, 1000, 25, 60)
        narrow, wide = (result["ranges"][name]["runs"] for name in ("narrow", "wide"))
        assert [run["seed"] for run in narrow] == [run["seed"] for run in wide] == [0, 1, 2]
        for contrast in TESTS:
            for runs in (narrow, wide):
                shown = f"{mean(runs, contrast):.1f}%"
                assert all(shown in guide for guide in guides), (library, contrast, shown)
        # The wider range must win on both unfamiliar materials, in every pair of runs.
        for contrast in ("40", "100"):
            assert max(run["tests"][contrast]["error"] for run in wide) < min(run["tests"][contrast]["error"] for run in narrow)
        assert result["solver_error"]["0.1"] < 1 and result["solver_error"]["1e-05"] < 0.01

    with np.load(HERE / "parts.npz") as parts:
        for contrast in TESTS:
            conductivity, heat, solver, narrow, wide = (parts[f"{contrast}/{name}"].astype(float)
                                                        for name in ("conductivity", "heat", "solver", "narrow", "wide"))
            assert solver.shape == (32, 32, 32) and np.isfinite(solver).all() and solver.min() > 0
            assert conductivity.min() >= 1 and conductivity.max() <= int(contrast) * 1.01 and heat.max() > 0
            # Heat leaves only through the bottom, so the lowest layer is the coolest.
            assert solver[0].mean() < solver[-1].mean()
            if contrast != "10":
                assert np.linalg.norm(wide - solver) < np.linalg.norm(narrow - solver)


if __name__ == "__main__":
    main()
    print("Heated part lab: recorded measurements are consistent")
