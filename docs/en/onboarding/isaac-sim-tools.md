# First steps in Isaac Sim, from the GUI to the terminal

Open the USD scene in Isaac Sim 6.2 and find the workbench and cube in the Stage panel. Once you know where each object sits, run the script to recreate the scene, save the output and repeat the checks.

## Choose an installation for the job

| You want to | Start here |
| --- | --- |
| Inspect a scene, edit physics, and use the viewport | The [Workstation package](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/installation/install_workstation.html) on a supported RTX desktop. |
| Launch from a project Python environment | The [Isaac Sim 6.2 Python package](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/installation/install_python.html) in a Python 3.12 environment. |
| Generate data on a remote GPU | A supported installation in headless mode or the [Isaac Sim container](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/installation/install_container.html). For remote interactive use, follow NVIDIA's WebRTC setup. |
| Check a recorded dataset | The [CPU portion of the workbench lab](../labs/workbench-capstone.md), which uses Python and OpenUSD. |

Check [your driver and GPU](nvidia-linux.md) before downloading. For Linux x86-64, download the 6.2 Workstation ZIP from the [release download page](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/installation/download.html). In a desktop terminal, run the following after saving the ZIP in `~/Downloads`.

```sh
mkdir -p "$HOME/isaacsim-6.2.0"
unzip "$HOME/Downloads/isaac-sim-standalone-6.2.0-linux-x86_64.zip" -d "$HOME/isaacsim-6.2.0"
cd "$HOME/isaacsim-6.2.0"
./post_install.sh
./isaac-sim.compatibility_check.sh
./isaac-sim.sh
```

Review the license prompts and give the first launch time to populate its shader cache. The compatibility app checks hardware, driver and display. If a dependency check fails, fix that layer and repeat it before changing project code. Use a different download on `aarch64`, and check the release notes for that platform.

![Isaac Sim Compatibility Checker on an RTX 5090, showing the GPU, driver, VRAM and display checks](../../../assets/lessons/workbench/compatibility.webp)

This check ran in the Isaac Sim 6.2 container with a display attached. The OS field describes the container. The NVIDIA GPU and driver fields describe the hardware and driver it could access.

For pip, use the official install command in a separate environment. The two methods have different entry points. Choose the one you will use for the course.

```sh
python3.12 -m venv .venv-isaacsim
source .venv-isaacsim/bin/activate
python -m pip install 'isaacsim[all,extscache]==6.2.0.0' --extra-index-url https://pypi.nvidia.com
isaacsim
```

### Reproduce in a script what you inspected in the GUI

**Stage** displays the USD prim hierarchy and **Property** shows the selected prim's properties. **Play** lets physics advance the scene state. A script can open the same scene, select a camera or collider, and save images and reports.

Headless capture runs without opening a window and still uses RTX to render the camera. The CPU check reads saved arrays and needs no rendering. You can confirm the USD and camera path in the viewport, run the capture headlessly, then copy the results to another computer for inspection. [Isaac Sim Python installation](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/installation/install_python.html)

## Open and inspect the workbench in the GUI

1. Use **File → Open** and select [`workbench_scene.usda`](../../../labs/scene-to-data/workbench_scene.usda) from your checkout.
2. In the **Stage** panel, expand `/World`. Select **Workbench → Tabletop** to inspect the mesh and its collider in **Property**. **TestPart** is the rigid body. Its **Geometry** child has the cube mesh and collider.
3. In the **Viewport** camera selector, choose **InspectionCamera** to see the angle used for the data. Use the **Play** control to drop the cube and **Stop** to return to the authored starting state. If you want to experiment with deleting a collider, first save a new copy with **File → Save As**.
4. Use the **Console** to inspect warnings, and **Window → Script Editor** to query the current stage with Python. Press **Run** in the editor with this code.

```python
import omni.usd
from pxr import UsdGeom, UsdPhysics

stage = omni.usd.get_context().get_stage()
tabletop = stage.GetPrimAtPath("/World/Workbench/Tabletop")
print("Meters per unit:", UsdGeom.GetStageMetersPerUnit(stage))
print("Tabletop collider:", tabletop.HasAPI(UsdPhysics.CollisionAPI))
```

Expect `1.0` for meters per unit and `True` for the collider. The editor uses the running Kit session and its current stage. [GUI reference](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/gui/index.html) · [Script Editor](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/development_tools/omniverse_script_editor.html)

![Isaac Sim workbench viewport, scene tree and properties](../../../assets/lessons/workbench/workbench-viewport.webp)

## Run and check the same pipeline from the CLI

In the [workbench project](../labs/workbench-capstone.md), CadQuery makes the STEP mesh input and `workbench_final_take.py` creates a fresh simulation stage. The Workstation launcher `python.sh` sets up Kit and Isaac Sim's Python paths. In a pip install, run the capture with the active Isaac Sim environment instead.

```sh
# From the repository root, after the CAD step:
"$HOME/isaacsim-6.2.0/python.sh" labs/scene-to-data/workbench_final_take.py \
  runs/workbench-live/cad_meshes.json runs/workbench-live

# Back in the CPU check environment:
.venv-workbench/bin/python labs/scene-to-data/check_workbench.py runs/workbench-live
```

Add `--headless` to the capture command if you only need the output files. Run the capture on the GPU host. You can open `check/report.json` on any machine. Keep each run in its own directory. In Bash, append `2>&1 | tee capture.log` to save the simulator log. Enable `set -o pipefail` so a simulator failure also causes the pipeline to fail.

![Ubuntu terminal creating the Python environment, installing check dependencies and verifying archived frames without a GPU](../../../assets/lessons/workbench/setup-terminal.webp)

## Know which tool to open next

| Task | Tool |
| --- | --- |
| Inspect one camera, collider, rigid body, or joint | Isaac Sim GUI. Use **Stage**, **Property**, **Viewport**, and **Play**. |
| Query or modify the open stage with a few lines | Isaac Sim **Script Editor**. Use standalone Python when you want the script to create its own app and run repeatedly. |
| Author or inspect a scene independently of Isaac Sim | OpenUSD Python API. A full OpenUSD tools install also supplies [`usdview`, `usdcat`, and `usdchecker`](https://openusd.org/release/toolset.html). The CPU lab only needs the `usd-core` Python wheel and has no `usdview` requirement. |
| Produce camera data with known labels | Replicator. Attach RGB, depth and semantic annotators to the same camera render product. [Replicator examples](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/replicator_tutorials/tutorial_replicator_getting_started.html) |
| Train a policy across many copies of a task | Isaac Lab. Match the Isaac Lab release and physics backend to your [Isaac Sim compatibility matrix](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/installation/compatibility.html). [Microduck training lab](../labs/microduck.md) |

If the GUI scene opens and the CLI fails, check which Python is active and whether the standalone script starts `SimulationApp` before loading Kit modules. If the scene works but outputs are missing, inspect the render product, semantic labels, output path and simulator log before changing the driver. [Official standalone examples](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/introduction/quickstart_isaacsim_robot.html)
