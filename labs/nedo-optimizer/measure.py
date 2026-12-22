"""Run NeDO on scenes that its repository builds in code, and measure residual, contact and time.

    python measure.py --work WORK --scene sphere --iterations 15 --output OUT
    python measure.py --work WORK --scene beam-stiffness-ratio --iterations 5 --output OUT

WORK is the folder that prepare.py filled. Needs an NVIDIA GPU.
"""

import argparse
import copy
from dataclasses import replace
import json
import math
from pathlib import Path
import platform
import resource
import subprocess
import sys
import time

from limits import limit_memory

SCENES = ("sphere", "beam-mass-ratio", "beam-stiffness-ratio")


def build(work, scene_name, iterations, truncation, graph):
    """The same setup as infer.py in the repository, with a few settings changed."""
    import numpy as np
    import torch
    from examples.scenes import generated_scene
    from infer import reorder_scene
    from nedo.config import TetMaterial, load_config
    from nedo.model import ModelBuilder, TetModelBuilder
    from nedo.nn.network import LearnedOptimizer
    from nedo.solver.solver import Solver
    from nedo.state import State
    import yaml

    device = torch.device("cuda")
    path = work / "src/examples/configs" / f"{scene_name}.yaml"
    plan = yaml.safe_load(path.read_text())
    config = load_config(path.parent / plan["base_config"])
    config = replace(
        config,
        physics=replace(config.physics, **(plan.get("physics") or {})),
        solver=replace(config.solver, **(plan.get("solver") or {})),
    )
    settings = {"iterations": iterations, "cuda_graph": graph}
    if truncation is not None:
        settings["dat"] = truncation
    config = replace(config, solver=replace(config.solver, **settings))
    scene = generated_scene(plan, path.parent, config.physics.dt, device)

    saved = torch.load(work / "nedo_clean_v1.pt", map_location="cpu", weights_only=True)
    state_dict = saved["network"] if "network" in saved else saved
    network = LearnedOptimizer(width=config.network.width, depth=config.network.depth).to(device).eval()
    network.load_state_dict({key: value.float() for key, value in state_dict.items()})

    layers = np.asarray(scene.components).copy()
    _, inverse = reorder_scene(scene)
    scene.components = layers  # the saved positions go back to this order as well
    if scene.tets is None:
        config = replace(config, material=replace(config.material, **plan["material"]))
        model = ModelBuilder(scene.rest, scene.faces, pinned=scene.pin_mask,
                             stitches=(scene.stitch_indices, scene.stitch_ratios),
                             ).build(config.material, config.physics, filter_rings=config.solver.filter_rings)
    else:
        model = TetModelBuilder(scene.rest, scene.tets, pinned=scene.pin_mask, tet_density=scene.tet_density,
                                tet_stiffness_scale=scene.tet_stiffness_scale,
                                ).build(TetMaterial(**plan["material"]), config.physics, filter_rings=config.solver.filter_rings)
    solver = Solver(model, network, scene.body_faces, config=config.solver, prescribe_pins=scene.prescribe_before_step)
    state = State(scene.positions.clone(), scene.velocity.clone())
    steps = int(math.floor(float(scene.times[-1] - scene.times[0]) / config.physics.dt + 1e-7))
    return scene, model, solver, state, steps, inverse, config


def controls(scene, solver, dt, first, last):
    from nedo.state import Control

    result, previous = [], scene.body_at((first - 1) * dt)
    for frame in range(first, last + 1):
        body = scene.body_at(frame * dt)
        pins = scene.pins_at(frame * dt).to(body.device) if solver.has_pins else None
        result.append(Control(previous, body, pins, None))
        previous = body
    return result


def force(solver, state):
    """Length of the energy gradient over all free vertices, in newtons. Zero at the exact solution."""
    gradient = solver.energy.gradient(
        state.candidate, state.inertial, state.positions, state.body_contact,
        cloth_pairs=state.collision_snapshot.contacts, reference=state.collision_snapshot.reference)
    return float(gradient[~solver.model.pinned].double().norm())


def measured_step(solver, state, control, iterations):
    """One time step written out, with the residual before the first and after every iteration."""
    solver.prepare(state, control)
    values = [force(solver, state)]
    for _ in range(iterations):
        result = solver.iterate(state, control, compute_energy=False)
        solver.accept(state, result)
        values.append(force(solver, state))
    return values


def body_depth(solver, positions, body):
    query = solver.body_query
    planes = query.allocate_planes(len(positions), positions.device)
    query.query_into(positions, body, body, planes, max_dist=1e8, cull_radius=1e-3 if query.all_closed else 0.0,
                     prev_faces=None, refit=True)
    gap = ((positions[:, None] - planes.collision_points) * planes.collision_normals).sum(-1)
    return float((-gap).clamp_min(0).max()) * 1000


def residual_run(args, work):
    """Follow the whole scene, keep positions and the residual of every step."""
    import numpy as np
    import torch

    scene, model, solver, state, steps, inverse, config = build(work, args.scene, args.iterations, args.truncation, graph=False)
    dt, stride = config.physics.dt, 10 if scene.tets is None else 4
    restore = (lambda x: x) if inverse is None else (lambda x: x[inverse])
    frames, bodies, saved, first, last, depth, curves = [restore(state.positions).cpu().numpy()], [], [0], [], [], [], {}
    failure = None
    for step in range(1, steps + 1):
        control = controls(scene, solver, dt, step, step)[0]
        if step in args.curve:
            probe = copy.deepcopy(state)
            curves[step] = measured_step(solver, probe, control, args.curve_iterations)
        values = measured_step(solver, state, control, args.iterations)
        solver.finish(state)
        first.append(values[0])
        last.append(values[-1])
        if step % stride == 0 or step == steps:
            if not bool(torch.isfinite(state.positions).all()):
                failure = f"positions stopped being finite by step {step}"
                break
            frames.append(restore(state.positions).cpu().numpy())
            saved.append(step)
            if solver.body_query is not None:
                depth.append(body_depth(solver, state.positions, control.body_next))
    faces = scene.faces if scene.tets is None else model.faces
    if inverse is not None:
        original = torch.empty_like(inverse)
        original[inverse] = torch.arange(len(inverse), device=inverse.device)
        faces = original[faces]
    np.savez_compressed(args.output / "rollout.npz", positions=np.stack(frames), faces=faces.cpu().numpy().astype(np.int32),
                        steps=np.array(saved), dt=dt, components=np.asarray(scene.components),
                        body=np.stack([scene.body_at(s * dt).cpu().numpy() for s in saved]).astype(np.float32),
                        body_faces=scene.body_faces.cpu().numpy())
    ratio = np.array(last) / np.array(first)
    return {
        "steps": len(first), "planned_steps": steps, "dt": dt, "failure": failure,
        "vertices": len(model.rest), "elements": len(scene.faces) if scene.tets is None else len(scene.tets),
        "first_residual_n": first, "last_residual_n": last,
        "relative_residual": {"median": float(np.median(ratio)), "p95": float(np.quantile(ratio, 0.95)), "max": float(ratio.max())},
        "body_depth_mm": {"max": max(depth), "last": depth[-1]} if depth else None,
        "curves": curves,
    }


def timing_run(args, work, repeat):
    """Time the solver's own fast path: GPU graph, no measurements inside the loop."""
    import numpy as np
    import torch

    scene, _, solver, state, steps, inverse, config = build(work, args.scene, args.iterations, args.truncation, graph=True)
    dt = config.physics.dt
    warm = args.warmup
    all_controls = controls(scene, solver, dt, 1, steps)
    solver.step_many(state, all_controls[:warm])
    torch.cuda.synchronize()
    started = time.perf_counter()
    for start in range(warm, steps, 10):
        solver.step_many(state, all_controls[start:start + 10])
    torch.cuda.synchronize()
    seconds = time.perf_counter() - started
    if repeat == 0:
        final = state.positions if inverse is None else state.positions[inverse]
        np.save(args.output / "timed-final.npy", final.cpu().numpy())
    return {"steps": steps - warm, "warmup_steps": warm, "seconds": seconds, "ms_per_step": 1000 * seconds / (steps - warm),
            "seconds_per_simulated_second": seconds / ((steps - warm) * dt), "finite": bool(torch.isfinite(state.positions).all())}


def environment(work):
    import numpy
    import torch
    import warp

    def smi(*query):
        out = subprocess.run(["nvidia-smi", *query, "--format=csv,noheader"], capture_output=True, text=True)
        return [line.strip() for line in out.stdout.splitlines() if line.strip()]
    commit = subprocess.run(["git", "-C", str(work / "src"), "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    return {
        "gpu": torch.cuda.get_device_name(0), "driver": smi("--query-gpu=driver_version")[0], "python": platform.python_version(),
        "torch": torch.__version__, "cuda": torch.version.cuda, "warp": warp.__version__, "numpy": numpy.__version__, "commit": commit,
        "gpu_load_percent": int(smi("--query-gpu=utilization.gpu")[0].split()[0]),
        "gpu_memory_used_mib": int(smi("--query-gpu=memory.used")[0].split()[0]),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--scene", choices=SCENES, required=True)
    parser.add_argument("--iterations", type=int, required=True)
    parser.add_argument("--truncation", action=argparse.BooleanOptionalAction, default=None,
                        help="Turn the safety step that stops cloth passing through cloth on or off")
    parser.add_argument("--curve", type=int, nargs="*", default=[], help="Steps at which to record the residual after every iteration")
    parser.add_argument("--curve-iterations", type=int, default=60)
    parser.add_argument("--timing", type=int, default=3, help="How many timed runs")
    parser.add_argument("--warmup", type=int, default=60, help="Steps before the clock starts")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    limit_memory()
    work = args.work.resolve()
    args.output.mkdir(parents=True, exist_ok=False)
    sys.path.insert(0, str(work / "src"))
    import torch

    torch.manual_seed(0)
    torch.cuda.set_per_process_memory_fraction(min(1.0, 8 * 2**30 / torch.cuda.get_device_properties(0).total_memory))
    report = {"scene": args.scene, "iterations": args.iterations, "truncation": args.truncation, "environment": environment(work)}
    with torch.no_grad():
        report["residual"] = residual_run(args, work)
        report["peak_gpu_memory_mib"] = round(torch.cuda.max_memory_allocated() / 2**20)
        report["timing"] = [timing_run(args, work, repeat) for repeat in range(args.timing)]
    report["peak_memory_mib"] = round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024)
    (args.output / "result.json").write_text(json.dumps(report, indent=1))
    short = {k: report["residual"][k] for k in ("steps", "failure", "relative_residual", "body_depth_mm")}
    print(json.dumps({**short, "ms_per_step": [round(t["ms_per_step"], 3) for t in report["timing"]]}))


if __name__ == "__main__":
    main()
