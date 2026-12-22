"""Check the recorded measurements. Needs only NumPy and takes about a second."""

import json
from pathlib import Path
import runpy
import sys

import numpy as np

HERE = Path(__file__).resolve().parent
SCENES = ("beam-stiffness-ratio", "beam-mass-ratio")


def main():
    record = json.loads((HERE / "recorded.json").read_text())
    ends = np.load(HERE / "beam-ends.npz")
    for scene in SCENES:
        exact = ends[f"{scene}/newton"].astype(float)
        for run in record["beams"]["runs"][scene]:
            gap = np.linalg.norm(ends[f"{scene}/{run['iterations']}"] - exact, axis=1).mean() * 1000
            assert abs(gap - run["error_mm_at_end"]) < 0.002, (scene, run["iterations"], gap)
            if "laptop_error_mm_at_end" in run:
                assert abs(run["laptop_error_mm_at_end"] - run["error_mm_at_end"]) < 1
    stiff = [run["error_mm_at_end"] for run in record["beams"]["runs"][SCENES[0]]]
    assert stiff == sorted(stiff, reverse=True) and stiff[2] > 40 and stiff[-1] < 0.1

    sphere = record["sphere"]
    contacts = sphere["contacts"]
    assert sphere["steps"] == sphere["planned_steps"] == 1800 and sphere["failure"] is None
    assert np.sum(contacts["per_frame"], axis=0).tolist() == contacts["total"] and contacts["frames"] == 181
    assert contacts["total"][0] > 0 and contacts["total"][1:] == [0, 0, 0]
    again = sphere["second_run"]
    assert again["steps"] == 1800 and again["failure"] is None
    assert again["contacts"]["total"][0] > 0 and again["contacts"]["total"][1:] == [0, 0, 0]
    assert record["weights"]["license"] == record["solver"]["license"] == "Apache-2.0"

    sys.path.insert(0, str(HERE))
    try:
        runpy.run_path(str(HERE / "reference.py"))["self_test"]()
    finally:
        sys.path.remove(str(HERE))


if __name__ == "__main__":
    main()
    print("NeDO lab: recorded measurements are consistent")
