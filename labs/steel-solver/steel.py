"""Compare Newton's rigid-body solvers on scenes with a known answer, then time many worlds.

slope   a box slides (or should stay put) on a slope; the exact distance is a school formula
stack   light boxes carry a heavy one; a perfect solver keeps the stack at full height
worlds  many copies of one humanoid fall and keep moving their joints; counts world-steps per second
"""
import argparse, json, math, time
import numpy as np
import warp as wp
import newton
from newton.solvers import SolverMuJoCo, SolverSteel, SolverXPBD

G = 9.81


@wp.kernel
def wave(clock: wp.array(dtype=wp.int32), per_world: int, middle: wp.array(dtype=float), swing: wp.array(dtype=float),
         target: wp.array(dtype=float)):
    i = wp.tid()
    t = float(clock[0]) / 60.0
    target[i] = middle[i] + swing[i] * wp.sin(6.0 * t + 1.7 * float(i % per_world) + 0.37 * float(i // per_world))


@wp.kernel
def tick(clock: wp.array(dtype=wp.int32)):
    clock[0] = clock[0] + 1


def make_solver(name, model, iterations):
    if name == "xpbd":
        return SolverXPBD(model, iterations=iterations or 8)
    if name == "mujoco":
        return SolverMuJoCo(model, iterations=iterations or 100, ls_iterations=50, use_mujoco_contacts=False,
                            njmax=300, nconmax=100)
    if name == "steel":
        return SolverSteel(model, iterations=iterations or 12, enable_joint_limits=True)
    raise ValueError(name)


class Run:
    def __init__(self, scene, solver, worlds=1, iterations=None, substeps=4, fps=60, gravity=None, move=False):
        builder = newton.ModelBuilder()
        builder.default_shape_cfg.mu = scene.default_shape_cfg.mu
        builder.add_ground_plane()
        builder.replicate(scene, worlds)
        self.model = builder.finalize()
        if gravity is not None:
            self.model.set_gravity(gravity)
        self.worlds, self.substeps, self.dt = worlds, substeps, 1 / fps / substeps
        self.solver = make_solver(solver, self.model, iterations)
        self.pipeline = newton.CollisionPipeline(self.model)
        self.contacts = self.pipeline.contacts()
        self.a, self.b, self.control = self.model.state(), self.model.state(), self.model.control()
        newton.eval_fk(self.model, self.model.joint_q, self.model.joint_qd, self.a)
        if move:
            m, clock = self.model, wp.zeros(1, dtype=wp.int32)
            lo, hi = m.joint_limit_lower.numpy(), m.joint_limit_upper.numpy()
            hinge = m.joint_target_ke.numpy() > 0
            # Targets are stored per coordinate: the free root has 7 of them but only 6 velocities.
            def per_coordinate(values):
                rows = np.where(hinge, values, 0).reshape(worlds, -1)
                return wp.array(np.insert(rows, 6, 0, axis=1).ravel(), dtype=float)
            middle, swing = per_coordinate((lo + hi) / 2), per_coordinate((hi - lo) * 0.4)
            self.keep = (clock, middle, swing)
        with wp.ScopedCapture() as capture:
            if move:
                target = self.control.joint_target_q
                dim = target.shape[0]
                wp.launch(tick, dim=1, inputs=[clock])
                wp.launch(wave, dim=dim, inputs=[clock, dim // worlds, middle, swing], outputs=[target])
            for _ in range(substeps):
                self.a.clear_forces()
                self.pipeline.collide(self.a, self.contacts)
                self.solver.step(self.a, self.b, self.control, self.contacts, self.dt)
                self.a, self.b = self.b, self.a
            if substeps % 2:            # the recorded graph must end in the state it starts from
                self.b.assign(self.a)
                self.a, self.b = self.b, self.a
        self.graph = capture.graph

    def frames(self, n):
        for _ in range(n):
            wp.capture_launch(self.graph)
        wp.synchronize()

    def bodies(self):
        return self.a.body_q.numpy().reshape(self.worlds, -1, 7)


def box_scene(mu, sizes, masses):
    scene = newton.ModelBuilder()
    SolverMuJoCo.register_custom_attributes(scene)
    scene.default_shape_cfg.mu = mu
    z = 0.0
    for h, m in zip(sizes, masses, strict=True):
        body = scene.add_body(xform=wp.transform((0, 0, z + h), wp.quat_identity()))
        cfg = scene.default_shape_cfg.copy()
        cfg.density = m / (2 * h) ** 3
        scene.add_shape_box(body, hx=h, hy=h, hz=h, cfg=cfg)
        z += 2 * h
    return scene


def slope(solver, mu, iterations=None, substeps=4, degrees=20, seconds=2):
    angle = math.radians(degrees)
    run = Run(box_scene(mu, [0.1], [1.0]), solver, 1, iterations, substeps,
              gravity=(G * math.sin(angle), 0, -G * math.cos(angle)))
    run.frames(seconds * 60)
    exact = max(0.0, 0.5 * G * (math.sin(angle) - mu * math.cos(angle)) * seconds ** 2)
    moved = float(run.bodies()[0, 0, 0])
    return dict(solver=solver, mu=mu, iterations=iterations, substeps=substeps, exact_m=round(exact, 4),
                moved_m=round(moved, 4), error_mm=round((moved - exact) * 1000, 2))


def stack(solver, ratio, iterations=None, substeps=4, seconds=5):
    run = Run(box_scene(0.6, [0.1] * 6, [1.0] * 5 + [float(ratio)]), solver, 1, iterations, substeps)
    run.frames(seconds * 60)
    body = run.bodies()[0]
    perfect = 0.1 + 0.2 * np.arange(6)
    return dict(solver=solver, ratio=ratio, iterations=iterations, substeps=substeps,
                top_sink_mm=round(float(perfect[-1] - body[-1, 2]) * 1000, 2),
                sideways_mm=round(float(np.linalg.norm(body[:, :2], axis=1).max()) * 1000, 2),
                standing=bool(np.isfinite(body).all() and abs(perfect[-1] - body[-1, 2]) < 0.05))


def record(path, frames=180, ratio=100):
    """Save every frame of the stack for render.py: (tower, frame, box, xyz + quaternion)."""
    towers = []
    for solver, iterations in (("xpbd", 8), ("mujoco", 100), ("steel", 12), ("steel", 64)):
        run = Run(box_scene(0.6, [0.1] * 6, [1.0] * 5 + [float(ratio)]), solver, 1, iterations)
        poses = [run.bodies()[0]]
        for _ in range(frames):
            run.frames(1)
            poses.append(run.bodies()[0])
        towers.append(poses)
    np.savez_compressed(path, poses=np.array(towers, np.float32), fps=60, ratio=ratio)


def humanoid(move=False):
    scene = newton.ModelBuilder()
    SolverMuJoCo.register_custom_attributes(scene)
    scene.default_shape_cfg.mu = 0.75
    scene.add_mjcf(newton.examples.get_asset("nv_humanoid.xml"), ignore_names=["floor", "ground"],
                   xform=wp.transform((0, 0, 1.5), wp.quat_identity()), enable_self_collisions=False,
                   parse_sites=False)
    rng = np.random.default_rng(0)
    start = scene.joint_qd_start[1]
    for i in range(start, scene.joint_dof_count):
        lo, hi = scene.joint_limit_lower[i], scene.joint_limit_upper[i]
        scene.joint_q[i + 1] = float(np.clip(rng.uniform(-0.2, 0.2), lo, hi))
        if move:
            scene.joint_target_ke[i], scene.joint_target_kd[i] = 60.0, 4.0
            scene.joint_target_mode[i] = int(newton.JointTargetMode.POSITION)
        scene.joint_effort_limit[i] = 120.0
    for i in range(start):              # the file's joint defaults must not tie the free root to the world
        scene.joint_stiffness[i] = scene.joint_damping[i] = scene.joint_armature[i] = 0.0
    return scene


def lowest(run):
    """Deepest point of any capsule or sphere below the floor, in millimetres."""
    m = run.model
    q, kind = run.a.body_q.numpy(), m.shape_type.numpy()
    body, local, size = m.shape_body.numpy(), m.shape_transform.numpy(), m.shape_scale.numpy()
    keep = (body >= 0) & np.isin(kind, [int(newton.GeoType.CAPSULE), int(newton.GeoType.SPHERE)])
    def rotate(r, v):
        return v + 2 * np.cross(r[:, :3], np.cross(r[:, :3], v) + r[:, 3:] * v)
    b, l, s = q[body[keep]], local[keep], size[keep]
    half = np.where(kind[keep] == int(newton.GeoType.CAPSULE), s[:, 1], 0)
    out = np.inf
    for sign in (-1, 1):
        p = l[:, :3] + rotate(l[:, 3:], np.stack([0 * half, 0 * half, sign * half], 1))
        out = min(out, float((b[:, 2] + rotate(b[:, 3:], p)[:, 2] - s[:, 0]).min()))
    return round(-out * 1000, 2)


def worlds(solver, count, iterations=None, substeps=4, repeats=3, move=True):
    run = Run(humanoid(move), solver, count, iterations, substeps, move=move)
    run.frames(60)                      # fall for one second, then time the part with contacts
    times = []
    for _ in range(repeats):
        start = time.perf_counter(); run.frames(60); times.append(time.perf_counter() - start)
    q = run.bodies()
    return dict(solver=solver, worlds=count, iterations=iterations, substeps=substeps,
                moving=move, contacts_per_world=round(float(run.contacts.rigid_contact_count.numpy()[0]) / count, 1),
                speed=round(float(np.abs(run.a.joint_qd.numpy()).mean()), 2),
                steps_per_second=round(count * 60 * substeps / float(np.median(times))),
                seconds=[round(t, 4) for t in times], finite=bool(np.isfinite(q).all()),
                deepest_mm=lowest(run), highest_body_m=round(float(np.nanmax(q[..., 2])), 2),
                bodies=q.shape[1], dofs=run.model.joint_dof_count // count)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("scene", choices=["slope", "stack", "worlds"])
    p.add_argument("--solvers", nargs="+", default=["xpbd", "mujoco", "steel"])
    p.add_argument("--iterations", nargs="+", type=int, default=[0], help="0 keeps each solver's setting")
    p.add_argument("--substeps", nargs="+", type=int, default=[4])
    p.add_argument("--mu", nargs="+", type=float, default=[0.2, 0.5])
    p.add_argument("--ratio", nargs="+", type=float, default=[1, 10, 100])
    p.add_argument("--count", nargs="+", type=int, default=[256, 1024, 4096])
    p.add_argument("--device", default=None, help="cpu or cuda:0")
    p.add_argument("--record", help="with stack: save the motion to this .npz file instead")
    a = p.parse_args()
    import newton.examples
    wp.config.quiet = True
    with wp.ScopedDevice(a.device):
        if a.record:
            raise SystemExit(record(a.record))
        for s in a.solvers:
            for it in a.iterations:
                for sub in a.substeps:
                    cases = {"slope": a.mu, "stack": a.ratio, "worlds": a.count}[a.scene]
                    for c in cases:
                        fn = {"slope": slope, "stack": stack, "worlds": worlds}[a.scene]
                        try:
                            print(json.dumps(fn(s, c, it or None, sub)), flush=True)
                        except Exception as e:
                            print(json.dumps(dict(solver=s, case=c, error=repr(e)[:300])), flush=True)
