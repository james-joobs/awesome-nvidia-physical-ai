# NVIDIA PhysicsNeMo

[← Catalog](../../README.md) · [한국어](../ko/physicsnemo.md)

Use PhysicsNeMo to build and evaluate models that learn how physical systems behave. Its CFD recipes illustrate how a trained surrogate predicts quantities such as pressure or velocity for a new geometry from prior simulations.

## What does the model learn from a solver?

### It sees problems paired with answers

A solver first calculates many designs. The model receives shapes and conditions as the problem and fields such as pressure, velocity or temperature as the answer, and learns how the two are related. A model that imitates a solver this way is called a **surrogate**. Once trained, it predicts the result for a new design in one go.

### Stay inside the range it learned

Unlike a solver, the model does not work through the balance of forces or heat again. It can return a plausible answer even for conditions that were missing from its training data. In the [heated part lab](labs/heat-operator.md), a model that had seen only one pair of materials was off by more than 100% on another pair.

## Architecture

| Component | Responsibility and data boundary |
|---|---|
| Training data and datapipe | The DoMINO external aerodynamics recipe ingests geometry, surface fields and volumetric fields. It preprocesses and samples points and can include conditions such as inlet velocity. |
| Geometry representation and local queries | DoMINO constructs a multiscale representation from the geometry and uses local neighborhoods and query coordinates to predict fields at surface or volume points. |
| Training, checkpoint and inference | The model learns from simulation fields. Inference reuses the checkpoint and normalization data with the target STL and conditions, returning surface or volume predictions for analysis. |
| Analysis and solver comparison | Point-wise fields and integrated quantities such as drag offer complementary evaluations. The recipe also includes parallel execution options for large point sets. |

This diagram summarizes the official references listed below.

```mermaid
flowchart LR
    cfd["CFD reference fields and STL"]
    data["Point sampling and normalization"]
    model["DoMINO geometry encoding and field heads"]
    stl["New geometry and flow conditions"]
    out["Surface and volume predictions"]
    eval["Error maps and integrated drag"]
    cfd --> data
    data --> model
    stl --> model
    model --> out
    out --> eval
```

### Official figures and examples

![The official DoMINO result visualizes predicted fields from the reference aerodynamics workflow. Inspect local field behavior alongside any aggregate score.](https://archive.docs.nvidia.com/physicsnemo/26.03/_images/domino_result_rtwt.jpg)

The official DoMINO result visualizes predicted fields from the reference aerodynamics workflow. Inspect local field behavior alongside any aggregate score. [Original figure and context](https://archive.docs.nvidia.com/physicsnemo/26.03/physicsnemo/examples/cfd/external_aerodynamics/domino/README.html)

![The drag comparison pairs surrogate predictions with CFD-derived values for the reference experiment.](https://archive.docs.nvidia.com/physicsnemo/26.03/_images/drag-r2.jpg)

The drag comparison pairs surrogate predictions with CFD-derived values for the reference experiment. [Original figure and context](https://archive.docs.nvidia.com/physicsnemo/26.03/physicsnemo/examples/cfd/external_aerodynamics/domino/README.html)

## How does it compare with neuraloperator?

[neuraloperator](https://github.com/neuraloperator/neuraloperator) is a PyTorch library of neural operators. A neural operator reads a whole field, such as where the materials and heaters are, and returns a whole field, such as temperature or pressure. PhysicsNeMo has the best-known one, FNO, as well. neuraloperator is a separate open-source project and not an NVIDIA product.

| What you want to do | Where to look first, and why |
|---|---|
| Train a first FNO on grid data | **neuraloperator**: A small library that concentrates on models and training. It also has variants such as TFNO, UNO and GINO. |
| Predict flow around complex shapes such as cars | **PhysicsNeMo**: Its recipes cover specific fields. DoMINO, for example, works with STL files and points. |
| Train on large data with several GPUs | **PhysicsNeMo**: It comes with data pipes and tools for distributed training. |

We solved the same problem with the FNO of each library. The [heated part lab](labs/heat-operator.md) compares their errors and run times with a conventional solver.

## Walkthrough

1. Build train and test splits by vehicle geometry. Preprocess CFD samples into geometry points and surface or volume target arrays. Keep the same units, reference velocity and normalization at inference.
2. Train the DoMINO recipe and run the checkpoint on a held-out STL with a specified inlet velocity. Visualize pressure on the body and a velocity slice through the wake.
3. Compare the estimated drag and high-error flow regions with a reference CFD run before using the surrogate to rank design variants.

## Validation

- Integrated drag agreement can conceal local errors. Compare surface pressure, the wake and force estimates separately.
- Track the geometry family and flow-condition range in training. Validate accuracy again if the mesh density or input conditions change.

## License and scope

Framework code is Apache-2.0. Checkpoint and dataset terms depend on the distribution.

## Related guides

[Warp](nvidia-warp.md) · [OSMO](osmo.md) · [Heated part lab: AI against a solver](labs/heat-operator.md)

## Official references

- [PhysicsNeMo repository](https://github.com/NVIDIA/physicsnemo)
- [Framework overview](https://docs.nvidia.com/physicsnemo/latest/overview.html)
- [DoMINO training and evaluation recipe](https://archive.docs.nvidia.com/physicsnemo/26.03/physicsnemo/examples/cfd/external_aerodynamics/domino/README.html)
- [neuraloperator repository](https://github.com/neuraloperator/neuraloperator)
