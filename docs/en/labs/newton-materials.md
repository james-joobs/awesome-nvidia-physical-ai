# Cloth and cables in Newton

## How it works

### A flexible object needs more than one pose

To track a rigid box, you only need its position and rotation. To track cloth as it bends and stretches, you need the positions of many connected vertices. Newton advances those positions under forces and solves constraints such as stretching, bending and contact. XPBD and VBD solve these constraints differently. The official examples also use different materials and substeps, so you can compare the motion but cannot rank the solvers from these runs. [Official cloth example](https://github.com/newton-physics/newton/blob/main/newton/examples/cloth/example_cloth_hanging.py) · [Cable twist example](https://github.com/newton-physics/newton/blob/main/newton/examples/cable/example_cable_twist.py)

![A mesh, material parameters and fixed points become forces, solved particle positions and a USD animation](../../../assets/lessons/newton-materials/pipeline.en.svg)

| Data | Example from this experiment | Meaning |
| --- | --- | --- |
| Cloth grid | `--width 64 --height 32` | Resolution arguments for the official example. |
| Render mesh positions | `points.shape = [2145, 3]` | One XYZ position in meters per rendered vertex. |
| Moving particle positions | `positions.shape = [2112, 3]` | The exported moving-particle array; it does not have the same count as the complete render mesh. |
| Animation | `240` stored samples over `4` seconds | Recorded solver states that the GUI can revisit. |
| Cable center positions | `[192, 3]` | Center-of-mass positions for cable bodies in the exported scene. |

For example, a row `[0.2, 1.3, 0.8]` means a point is 0.2 m along X, 1.3 m along Y and 0.8 m above the Z origin. If the coordinates change in the next frame, that point has moved. These numbers are coordinates. They carry no color or robot action data. The row is illustrative. For actual measurements, see [recorded.json](../../../labs/newton-materials/recorded.json).

### What does the video show?

Newton computes the cloth and cable motion on the GPU and saves it as OpenUSD. Isaac Sim replays these states in the order XPBD cloth, VBD cloth and cable twist.

## Run it

### Read the recorded run without a GPU

Without a GPU, open [recorded.json](../../../labs/newton-materials/recorded.json). For each of the three cases it keeps the command, whether the official example's tests passed, the animated array shapes, their maximum displacement and the scene bounds. `labs/verify.py` checks the recorded evidence of every lab and needs only NumPy and Pillow. For this lab, it confirms three cases with passing official tests, the solver-to-USD replay mode and three GUI takes:

```sh
python3 -m venv .venv-lab-checks
.venv-lab-checks/bin/python -m pip install -r labs/requirements-check.txt
.venv-lab-checks/bin/python labs/verify.py
```

### Prepare the Python environment

Use Linux with an NVIDIA GPU and a Newton environment that includes its examples, NumPy and `usd-core`. These runs used Newton `1.9.0.dev0` and Warp `1.17.0`. The API of a different Newton version can change; check `python -m newton.examples cloth_hanging --help` first. [Newton examples](https://newton-physics.github.io/newton/latest/guide/examples.html)

Open a terminal in this repository. Replace the Python path below with the Python inside your Newton environment. The first command checks the environment. The second computes all three cases and saves them to a new folder.

```sh
python3 labs/cli.py --json doctor newton-materials --python /path/to/newton-env/bin/python
python3 labs/cli.py --json run newton-materials \
  --python /path/to/newton-env/bin/python --output ./runs/newton-materials-001
python3 labs/cli.py --json verify ./runs/newton-materials-001
```

### Watch the motion in Isaac Sim

In **File → Open**, open a `*-review.usda` file from your output folder and choose **FilmCamera** in the viewport. Keep the referenced `.usd` next to it. Drag the timeline to inspect the deformation. Use the script below to record the actual application window on an X11 desktop. Here `python` must belong to your Isaac Lab environment; it can be a different environment from Newton.

```sh
python labs/physics/capture_gui.py ./runs/newton-materials-001 ./runs/newton-gui-001 \
  /path/to/ffmpeg --plan ./runs/newton-materials-001/takes.json --viz kit
```

We launched Isaac Sim `6.1.0.0` through Isaac Lab to record the GUI. [GUI setup](../onboarding/isaac-sim-tools.md) · [CLI reference](../../../labs/cli/README.md)

## Check the result

Look at how cloth stretches, folds and settles, then compare the cable stiffness settings. Run `verify` to check the animated points and saved files. Open `capture.json` for details of the GUI recording.

[Run details](../../../labs/newton-materials/recorded.json) · [Physics and contact experiments](physics.md) · [Try a learned solver](nedo-optimizer.md) · [Newton principles](../newton.md)
