"""Check the recorded measurements against the formulas and the guides. Needs only NumPy."""

import json
from pathlib import Path
from statistics import median

import numpy as np

HERE = Path(__file__).resolve().parent


def pick(rows, **wanted):
    found = [row for row in rows if all(row[key] == value for key, value in wanted.items())]
    assert found, wanted
    return found


def main():
    record = json.loads((HERE / "recorded.json").read_text())
    guides = [(HERE.parents[1] / "docs" / language / "labs/steel-solver.md").read_text() for language in ("en", "ko")]
    flat = [guide.replace(" mm", "mm").replace(" ms", "ms").replace(" s |", "s |").replace("초 |", "s |") for guide in guides]

    def shown(text):
        assert all(text in guide for guide in flat), text

    slope = record["slope"]
    for solver in ("xpbd", "mujoco", "steel"):
        for mu in (0.2, 0.5):
            row = pick(slope, solver=solver, mu=mu, substeps=4)[0]
            angle = np.radians(20)
            exact = max(0, 0.5 * 9.81 * (np.sin(angle) - mu * np.cos(angle)) * 4)
            assert abs(row["exact_m"] - exact) < 1e-3
            shown(f"{abs(row['error_mm']):.1f}mm")
    errors = [pick(slope, solver="steel", mu=0.2, substeps=n)[0]["error_mm"] for n in (1, 2, 4, 8, 16)]
    assert all(1.9 < a / b < 2.15 for a, b in zip(errors, errors[1:]))

    stack = record["stack"]
    for solver in ("xpbd", "mujoco", "steel"):
        for ratio in (1, 10, 100):
            row = pick(stack, solver=solver, ratio=ratio, iterations=None)[0]
            if (solver, ratio) == ("steel", 100):
                assert row["top_sink_mm"] > 900
            else:
                shown(f"{row['top_sink_mm']:.1f}mm")
    assert [pick(stack, solver="steel", ratio=100, iterations=n)[0]["standing"] for n in (16, 32, 64, 128)] == [False, True, True, True]
    shown(f"{pick(stack, solver='steel', ratio=100, iterations=64)[0]['top_sink_mm']:.1f}mm")

    for solver, iterations in (("mujoco", None), ("steel", None), ("steel", 2)):
        for substeps in (1, 4):
            rows = pick(record["worlds"], solver=solver, iterations=iterations, substeps=substeps)
            assert len(rows) == 3 and all(row["finite"] and row["worlds"] == 4096 for row in rows)
            seconds = median(median(row["seconds"]) for row in rows)
            shown(f"{seconds:.2f}s | {median(row['deepest_mm'] for row in rows):.1f}mm")

    ratios = {"robot_g1": ("7.8", "1.3"), "robot_anymal_d": ("4.0", "1.0")}
    for robot, expected in ratios.items():
        frame, step = {}, {}
        for solver in ("steel", "mujoco"):
            rows = pick(record["presets"]["runs"], example=robot, preset=solver)
            assert len(rows) == 4 and all(row["healthy"] for row in rows)
            frame[solver] = median(row["frame_ms_median"] for row in rows)
            step[solver] = frame[solver] / rows[0]["substeps"]
            shown(f"{frame[solver]:.1f}ms | {step[solver]:.1f}ms")
        assert tuple(f"{time['mujoco'] / time['steel']:.1f}" for time in (frame, step)) == expected
        assert all(value in guide for value in expected for guide in guides)

    with np.load(HERE / "towers.npz") as saved:
        poses = saved["poses"]
        assert poses.shape == (4, 181, 6, 7) and np.isfinite(poses).all()
        top = poses[:, -1, 5, 2]
        assert top[1] > 1.05 and top[3] > 1.05 and top[2] < 0.3      # MuJoCo and Steel with 64 stand; Steel with 12 fell


if __name__ == "__main__":
    main()
    print("Steel solver lab: recorded measurements are consistent")
