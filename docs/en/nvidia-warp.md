# NVIDIA Warp

[← Catalog](../../README.md) · [한국어](../ko/nvidia-warp.md)

<p align="center">
  <img src="../../assets/project-marks/warp-simulation.webp" width="400" alt="Warp simulations showing a drone path, ball trajectories, and airflow around a race car"><br>
  <sub><a href="https://github.com/NVIDIA/warp/blob/416577971d0c39e8ea2fbe6d0894229b749125cd/README.md">Representative simulation image from the official NVIDIA Warp repository</a></sub>
</p>

Warp compiles numerical kernels written in Python so they can run in parallel on CPUs or CUDA GPUs. It supplies arrays, geometric operations and automatic differentiation that simulation projects can use to implement their own computations.

## How does Python move thousands of particles on a GPU?

### Dispatch a kernel from Python

Python prepares the arrays and dispatches work. A Warp **kernel** runs the calculations for individual particles in parallel on the GPU. The DEM example searches a spatial grid for neighbors, computes contact forces, and advances position and velocity.

### Read the full array and the viewer sample

The [recorded GPU run](../../labs/warp-particles/recorded.json) computes `65536` particles and displays `16384`. The complete position array has shape `[65536, 3]`, and the viewer selects one of every four rows with `points[::4]`. Keep that distinction when interpreting simulation counts and viewport performance. [Official Warp DEM code](https://github.com/NVIDIA/warp/blob/main/warp/examples/core/example_dem.py) · [Particle lab](labs/warp-particles.md)

## Warp 1.19

**Warp 1.19.0** adds reusable sparse-matrix assembly, new sparse preconditioners, Surface Nets mesh extraction, and experimental gradients for texture sampling. Reusable assembly helps when a finite-element solve repeatedly changes coefficients while keeping the same sparsity pattern. Isaac Lab 3.0 and Isaac Sim 6.2 target Warp 1.17.0. [Warp 1.19.0 release](https://github.com/NVIDIA/warp/releases/tag/v1.19.0) · [Isaac Lab 3.0 release](https://github.com/isaac-sim/IsaacLab/releases/tag/v3.0.0) · [Isaac Sim 6.2 release notes](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/overview/release_notes.html)

## Architecture

| Component | Responsibility and data boundary |
|---|---|
| `@wp.kernel` / `wp.launch` | A kernel defines work for a logical thread. The launch sets the iteration dimensions and passes typed arrays and parameters. |
| Compilation and cache | Warp lowers a Python module’s kernels and functions to native code for the selected target. Its module cache avoids repeating the same compilation. |
| `wp.array` / interop | Host code allocates the arrays and chooses placement. The Warp/PyTorch bridge can share compatible memory, so device placement and synchronization matter when one framework hands off a buffer. |
| `wp.Tape` | Tape records differentiable kernel launches and references to arrays. Backward launches use the required forward values and accumulate gradients in gradient buffers. |

This diagram summarizes the official references listed below.

```mermaid
flowchart LR
    p["Typed Python kernels"]
    c["Module compilation and cache"]
    a["Device arrays"]
    k["Parallel forward launches"]
    loss["Scalar loss"]
    t["Tape and adjoint kernels"]
    g["Input gradients"]
    p --> c
    c --> k
    a --> k
    k --> loss
    k --> t
    loss --> t
    t --> g
```

### Official figures and examples

![Warp’s compiler pipeline shows how kernel declarations become device code. The Python application controls allocation and launch.](https://nvidia.github.io/warp/latest/_images/compiler_pipeline.svg)

Warp’s compiler pipeline shows how kernel declarations become device code. The Python application controls allocation and launch. [Original figure and context](https://nvidia.github.io/warp/latest/user_guide/programming_model.html)

![The Tape diagram distinguishes forward kernel launches and the reverse pass used to propagate gradients.](https://nvidia.github.io/warp/latest/_images/tape.svg)

The Tape diagram distinguishes forward kernel launches and the reverse pass used to propagate gradients. [Original figure and context](https://nvidia.github.io/warp/latest/user_guide/differentiability.html)

## Walkthrough

1. For a spring parameter fit, allocate arrays for initial positions, velocities, and stiffness. Write one kernel to advance the state and another to compare the predicted endpoint with an observed endpoint.
2. Run the launch sequence inside a `wp.Tape`, keep the state values required by backward launches, and call `backward` on the loss. Feed the stiffness gradient to the optimizer.
3. Benchmark steady-state execution after a warmup that includes first-use compilation. For repeated launch graphs, evaluate the graph capture and replay API once data flow and device placement are stable.

## Validation

- Tape references arrays rather than storing every value they held. Keep separate states or use checkpointing when an iterative kernel overwrites values needed for backward computation.
- On a small problem, compare the computed gradient with finite differences before increasing rollout length or using a GPU graph.

## License and scope

Warp uses Apache-2.0. Runtime and GPU requirements depend on the release. [Warp 1.19 LICENSE](https://github.com/NVIDIA/warp/blob/v1.19.0/LICENSE.md)

## Related guides

[Newton](newton.md) · [MuJoCo Warp](mujoco-warp.md)

## Official references

- [Warp source and examples](https://github.com/NVIDIA/warp)
- [Programming model and compiler](https://nvidia.github.io/warp/latest/user_guide/programming_model.html)
- [Differentiation and array lifetimes](https://nvidia.github.io/warp/latest/user_guide/differentiability.html)
