<div align="center">

# Awesome NVIDIA Physical AI

**English** · [한국어](README.ko.md)

<img src="assets/social-preview.jpg" alt="Awesome NVIDIA Physical AI · Simulation, robotics, and world models" width="460">

**Free NVIDIA Physical AI labs for developers**

Watch a robot pick up a cube or explore a reconstructed street in 3D. Each lab shows what goes in and what comes out. Use the code and USD scenes to run experiments in robotics, physics simulation, world models and autonomous driving.

[Robotics](https://james-joobs.github.io/awesome-nvidia-physical-ai/topics/robotics/) · [Physics engines](https://james-joobs.github.io/awesome-nvidia-physical-ai/topics/simulation/) · [3D worlds & world models](https://james-joobs.github.io/awesome-nvidia-physical-ai/topics/world-models/) · [Autonomous driving](https://james-joobs.github.io/awesome-nvidia-physical-ai/topics/autonomous-driving/)

[🧪 **First exercise**](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/gr00t-placement/#first-exercise) · [📖 **Learning paths**](https://james-joobs.github.io/awesome-nvidia-physical-ai/#workflows) · [**How the tools work**](https://james-joobs.github.io/awesome-nvidia-physical-ai/learn/principles/) · [🎬 **Lab gallery by topic**](https://james-joobs.github.io/awesome-nvidia-physical-ai/topics/)

[GitHub Pages](https://james-joobs.github.io/awesome-nvidia-physical-ai/) · [Site tour video (48s)](https://james-joobs.github.io/awesome-nvidia-physical-ai/tour/) · [Lab code](labs/README.md) · [Tool catalog](CATALOG.md) · [Industry cases](https://james-joobs.github.io/awesome-nvidia-physical-ai/industry-cases/)

Built and maintained by [Falcon Eyes](https://falconoon.com/), a Physical AI education and deployment consulting company. This is an independent guide. It is not affiliated with or endorsed by NVIDIA.

</div>

## 16 Isaac Sim scenes

[![Animated preview of 16 scenes recorded in Isaac Sim. GR00T puts the cube in the bowl in the first tile.](assets/showcase/isaac-sim-grid.gif)](https://james-joobs.github.io/awesome-nvidia-physical-ai/showcase/)

`Isaac Sim` · `PhysX` · `GR00T` · `Replicator` · `cuRobo` · `AutoData`

[Watch the full video gallery](https://james-joobs.github.io/awesome-nvidia-physical-ai/showcase/) · [Try the interactive walkthrough](https://james-joobs.github.io/awesome-nvidia-physical-ai/#repo-tour)

## How companies use Physical AI

See how far each of **62 industry projects** has progressed, from trials to deployment. Follow the official sources for [Bosch’s plans for a vehicle computer that supports Level 4 driving](docs/en/industry-cases.md#bosch-hyperion), [Porsche’s driving data flywheel](docs/en/industry-cases.md#porsche-av-data-flywheel), [Siemens’ synthetic PCB inspection data](docs/en/industry-cases.md#siemens-pcb-inspection), or [LG’s GR00T factory trial](docs/en/industry-cases.md#lg-cloid-tennessee).

[Browse on GitHub](docs/en/industry-cases.md) · [Search by company, technology or stage on Pages](https://james-joobs.github.io/awesome-nvidia-physical-ai/industry-cases/#browse)

## From tool concepts to labs

The [step-by-step guides](https://james-joobs.github.io/awesome-nvidia-physical-ai/learn/principles/) explain how each tool works with diagrams and sample data. Choose a field to see what to read first and which lab to try next.

- **[Setup](https://james-joobs.github.io/awesome-nvidia-physical-ai/learn/principles/#setup)** · Set up Linux for your NVIDIA GPU, learn the Isaac Sim GUI and CLI, then [open and play a USD scene](https://james-joobs.github.io/awesome-nvidia-physical-ai/workflows/isaac-sim-first-cube/#open-the-scene).
- **[Physics and simulation](https://james-joobs.github.io/awesome-nvidia-physical-ai/learn/principles/#simulation)** · Drop a cube in Isaac Sim. Learn what PhysX and SimReady contribute to the scene. Read about Newton and Warp, then [compare colliders, friction, and bounce](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/physics/#run).
- **[3D assets and synthetic data](https://james-joobs.github.io/awesome-nvidia-physical-ai/learn/principles/#synthetic-data)** · Follow a CAD scene through OpenUSD, Replicator and RGB-D reconstruction. You can [check a saved camera dataset without a GPU](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/workbench-capstone/#check-recording).
- **[Robotics and control](https://james-joobs.github.io/awesome-nvidia-physical-ai/learn/principles/#robotics)** · Start with Isaac Lab and Arena. See how GR00T uses demonstrations, study motion planning and policy training, then [score a GR00T trial in your browser](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/gr00t-placement/#first-exercise).
- **[Autonomous driving](https://james-joobs.github.io/awesome-nvidia-physical-ai/learn/principles/#autonomous-driving)** · Start with [CARLA’s driver’s-eye view](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/carla-ego/) in four recorded driving scenarios. Inspect the Alpamayo outputs before moving on to AlpaSim, AlpaGym and Cosmos RL.
- **[3D worlds and rendering](https://james-joobs.github.io/awesome-nvidia-physical-ai/learn/principles/#world-models)** · [Generate a 3D world from text or an image](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/worldgen-scenes/) → [drive a robot inside it](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/worldgen-isaac/) → [navigate from sensor scans](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/worldgen-navigation/) → [react to moving obstacles](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/worldgen-dynamic-navigation/) → [explore an fVDB 3DGS plaza](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/spatial-reconstruction/) → [generate a furnished house](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/scene-generation/). Compare [Marble, Lyra and 3D reconstruction tools](https://james-joobs.github.io/awesome-nvidia-physical-ai/tools/spatial-worlds/). The Cosmos example shows how to generate video.

## Human motion and 4D Gaussian reconstruction

**Pause the dance and rotate the 3D model.** Compare the pose with the original video to see which details the camera captured and which the model had to infer. The lab shows how GEM-X estimates body and hand motion, how SOMA maps that motion onto a 3D body, and how generated views, depth and surface normals help refine the reconstruction.

[Open the interactive lab](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/human-4d-gaussian/#explore) · [Implementation and curriculum](docs/en/labs/human-4d-gaussian.md) · [Lab code](labs/human-4d-gaussian/)

## RGB-only NuRec, Harmonizer and Alpamayo

Use COLMAP to estimate camera poses from RGB photos, reconstruct the street with NuRec and compare the views before and after Harmonizer. See which objects the detector picked out in the photos and where Alpamayo predicts the vehicle will go. You can run the pipeline on one RTX 5090.

[Explore the NuRec-trained scene](https://james-joobs.github.io/awesome-nvidia-physical-ai/labs/nurec-rgb-reality/#explore) · [Watch the demo](site/public/showcase/nurec-overview.en.mp4) · [Run the pipeline](docs/en/labs/nurec-rgb-reality.md) · [Standalone 3DGUT comparison](docs/en/labs/rgb-reality-view.md)

The viewer renders a static scene reconstructed from RGB alone. The guide explains the assumptions about scale and camera placement.

## Quick start

Did GR00T get the cube into the bowl? Run this Python script on the included Arena log to see when the robot lifted the cube and where it ended up in each trial. You can check the log without a GPU or Isaac Sim.

```sh
git clone https://github.com/james-joobs/awesome-nvidia-physical-ai.git
cd awesome-nvidia-physical-ai
python3 labs/gr00t-placement/check_result.py labs/gr00t-placement/recorded-24s.jsonl
```

The robot lifts the cube in two of the three trials, but all three print `placed no`. Run the same checker on [the second recording](labs/gr00t-placement/recorded-70s.jsonl). Both trials succeed, with placements at 34.73 and 38.27 seconds. [Lab guide](docs/en/labs/gr00t-placement.md)

## Start with what you want to build

**Setting up your first GPU machine?** [NVIDIA Linux setup](docs/en/onboarding/nvidia-linux.md) · [Isaac Sim GUI and CLI](docs/en/onboarding/isaac-sim-tools.md) · [Workbench capstone with a GPU-free result check](docs/en/labs/workbench-capstone.md)

| Your goal | Where to start | What to check first |
| --- | --- | --- |
| **Learn simulation basics** | [Drop a cube in Isaac Sim](docs/en/workflows/isaac-sim-first-cube.md) | Compare what happens with and without a collider. |
| **Build a scene from CAD** | [Workbench CAD → OpenUSD → Isaac Sim](docs/en/workflows/workbench-cad-to-isaac-sim.md) | Check tabletop dimensions and see whether the cube rests on it. |
| **Render labeled camera data** | [SimReady](docs/en/simready.md) → [Isaac Sim](docs/en/isaac-sim.md) → [Replicator](docs/en/replicator.md) | Export RGB, depth, and a segmentation mask for the same frame. |
| **Evaluate a driving policy** | [AlpaSim closed-loop walkthrough](docs/en/workflows/alpasim-closed-loop.md) | Review driving video, collision metrics, and off-road events. |
| **Test a robot policy** | [Choose and evaluate a robot foundation model](docs/en/robot-foundation-models.md) | Match a checkpoint to a robot or benchmark and record a baseline run. |

**From simulation to a real robot.** Follow the [Microduck guide](docs/en/microduck.md) to train a walking policy with Isaac Lab and Newton. [Try the browser simulator](https://huggingface.co/spaces/pollen-robotics/microduck-simulator).

## Ecosystem at a glance

Follow the workbench from a CAD file to a simulation you can reuse to generate labeled camera data. The other two paths show how to evaluate a driving policy with recorded logs and train a robot from demonstrations.

![Three NVIDIA Physical AI workflows. Build a simulation scene from CAD, evaluate a policy using reconstructed driving data, or train a robot policy from demonstrations.](assets/ecosystem/physical-ai-ecosystem.en.svg)

## Explore the ecosystem

<a name="1-projects-with-confirmed-open-source-code"></a>
<a name="data-and-simulation-assets"></a>
<a name="nemo-and-physical-ai-tooling"></a>
<a name="recent-upstream-releases"></a>
<a name="2-platforms-models-products-standards-and-restricted-code"></a>
<a name="3-external-models-and-tools"></a>
<a name="4-how-the-pieces-fit-together"></a>
<a name="robot-foundation-models-and-vlas"></a>

| Area | Guides to start with | Catalog section |
| --- | --- | --- |
| **Physics, 3D, and simulation** | [OpenUSD](docs/en/openusd.md) · [Isaac Sim](docs/en/isaac-sim.md) · [Newton](docs/en/newton.md) | [Simulation tools](CATALOG.md#physics-3d-and-simulation) |
| **Robot learning and control** | [Isaac Capture](docs/en/isaac-capture.md) · [Isaac Lab](docs/en/isaac-lab.md) | [Robotics tools](CATALOG.md#robot-learning-capture-and-control) |
| **Data and simulation assets** | [SimReady](docs/en/simready.md) · [Video to Data](docs/en/video-to-data.md) · [AutoData](docs/en/autodata.md) | [Datasets and assets](CATALOG.md#data-and-simulation-assets) |
| **Robot foundation models** | [GR00T](docs/en/groot-model.md) · [Physical Intelligence π](docs/en/physical-intelligence-pi.md) | [Robot models and VLAs](CATALOG.md#robot-foundation-models-and-vlas) |
| **Autonomous driving** | [NuRec](docs/en/nurec.md) · [Alpamayo](docs/en/alpamayo.md) · [AlpaSim](docs/en/alpasim.md) | [Driving tools](CATALOG.md#autonomous-driving) |
| **World models and NeMo** | [Cosmos](docs/en/cosmos.md) · [NeMo Curator](docs/en/nemo-curator.md) · [NeMo Switchyard](docs/en/nemo-switchyard.md) | [NeMo and Physical AI tooling](CATALOG.md#nemo-and-physical-ai-tooling) |

Check what you can download and which license applies, then follow the link to the official source. For open-source projects, the catalog also lists the latest commit date.

[📚 Full Markdown catalog](CATALOG.md) · [🔎 Search and filter on Pages](https://james-joobs.github.io/awesome-nvidia-physical-ai/catalog/) · [📰 Upstream releases](CATALOG.md#recent-upstream-releases)

[🤝 Contributing](CONTRIBUTING.md) · [📄 MIT License](LICENSE) · [🖼️ Third-party credits](NOTICE.md) · [🏷️ Latest repository release](https://github.com/james-joobs/awesome-nvidia-physical-ai/releases/latest)
