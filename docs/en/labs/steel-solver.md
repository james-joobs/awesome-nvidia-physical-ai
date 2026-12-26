# Is the Steel solver really faster? Measure it in Newton

## How it works

### What changes when you swap the solver?

When a box rests on the floor, a physics engine splits time into small pieces and works out the next position for each one. One piece is a **step**. In every step, the **solver** looks for the forces that keep the box from sinking through the floor. It starts with a guess and corrects it several times. Each correction is an **iteration**.

Newton lets you keep a scene and change only its solver. Skild AI built Steel with NVIDIA, and Newton has included it as an experimental feature since version 1.8. Its developers report that it ran 3.8 times faster than PhysX on average across 20 robot tasks. PhysX is not part of this lab, which compares three solvers inside Newton. [Launch post](https://www.skild.ai/blogs/steel) · [Steel repository](https://github.com/skild-ai/steel) · [Newton](https://github.com/newton-physics/newton)

| Solver | Iterations in this lab | How it handles contact |
| --- | --- | --- |
| XPBD | 8 | Pushes overlapping bodies apart directly. |
| MuJoCo Warp | Up to 100; stops early once it is close | Treats a contact like a spring that gives a little. |
| Steel | 12 (its default) | Corrects the impulse at each contact in turn. |

### Make a prediction

Stack five 1 kg boxes and put a 100 kg box on top. A real stack like this would stay up, but solvers struggle when light objects hold up a heavy one.

**Write down your answer before you watch the video.** Which tower falls: XPBD with 8 iterations, MuJoCo, Steel with 12, or Steel with 64?

### What the video shows

Four towers play at a third of real speed. The red box weighs 100 kg. Within three seconds the tower solved by Steel with 12 iterations leans and falls. It stays up with 64, so the default setting doesn't suit every scene. The XPBD tower stands for the whole clip but keeps squashing and bouncing back.

## Run it yourself

### Stack the tower without a GPU

We checked this with Python 3.12. Open a terminal in this repository. The first run takes longer because it compiles code. On the CPU of an Arm Linux machine, each command took less than a minute.

```sh
python3 -m venv .venv-steel
.venv-steel/bin/python -m pip install -r labs/steel-solver/requirements.txt
.venv-steel/bin/python labs/steel-solver/steel.py stack --device cpu
.venv-steel/bin/python labs/steel-solver/steel.py stack --device cpu --solvers steel --ratio 100 --iterations 16 32 64 128
```

`top_sink_mm` is how far the top box has dropped below its starting height after five seconds. `standing` says whether the tower is still up.

### Check a problem with a known answer

A box sits on a 20-degree slope. A physics formula gives the distance it slides, so you can read each solver's error directly. With a friction coefficient of 0.5, the box should not move.

```sh
.venv-steel/bin/python labs/steel-solver/steel.py slope --device cpu
.venv-steel/bin/python labs/steel-solver/steel.py slope --device cpu --solvers steel --mu 0.2 --substeps 1 2 8 16
```

`--substeps` sets how many steps make up one frame, which lasts 1/60 of a second.

### Run 4,096 humanoids on an NVIDIA GPU

You need Linux and an NVIDIA GPU. The humanoids fall to the floor and keep moving their joints.

```sh
.venv-steel/bin/python labs/steel-solver/steel.py worlds --count 4096 --solvers mujoco steel --substeps 1 4
.venv-steel/bin/python labs/steel-solver/steel.py worlds --count 4096 --solvers steel --iterations 2 --substeps 1 4
```

### Try the developers' own benchmark

The Steel repository has examples tuned for each solver and a tool that times them. It installs a development version of Newton, so give it a separate environment.

```sh
git clone https://github.com/skild-ai/steel.git runs/steel
git -C runs/steel checkout 6386f2a0fb0006b2998a05e890b7140f75b079de
python3 -m venv .venv-shelf
.venv-shelf/bin/python -m pip install -e runs/steel/examples
cd runs/steel/examples
../../../.venv-shelf/bin/python -m shelf bench robot_g1 --solver steel --world-count 4096 --frames 200
../../../.venv-shelf/bin/python -m shelf bench robot_g1 --solver mujoco --world-count 4096 --frames 200
```

## Check the results

### How much faster is it?

We ran the developers' tool with their settings four times on an NVIDIA GB10, with 4,096 robots at once. The table shows medians.

| Robot, solver | Steps per frame | Time for one frame | Time for one step |
| --- | ---: | ---: | ---: |
| Unitree G1, Steel | 1 | 4.2 ms | 4.2 ms |
| Unitree G1, MuJoCo | 6 | 32.8 ms | 5.5 ms |
| ANYmal D, Steel | 1 | 1.4 ms | 1.4 ms |
| ANYmal D, MuJoCo | 4 | 5.7 ms | 1.4 ms |

![How many times faster Steel is for one step and for one frame, on the G1 and ANYmal D](../../../assets/lessons/steel-solver/speed.en.svg)

Per frame, Steel is 7.8 times faster on the G1 and 4.0 times faster on ANYmal D. Per step, the ratios are 1.3 and 1.0. The Steel settings finish a frame in one step, while the MuJoCo settings split it into four or six. Most of the speedup comes from that difference, so check whether the results hold up with such large steps.

### Can you use larger steps?

We ran the same 4,096 humanoids three times on the GB10. Depth is the farthest any body part was below the floor at the last moment. The table shows the median of the three runs.

| Solver | Steps per frame | Time to compute 1 second | Depth |
| --- | ---: | ---: | ---: |
| MuJoCo | 1 | 0.15 s | 96.2 mm |
| MuJoCo | 4 | 0.52 s | 39.6 mm |
| Steel, 12 iterations | 1 | 0.41 s | 6.1 mm |
| Steel, 12 iterations | 4 | 1.62 s | 0.5 mm |
| Steel, 2 iterations | 1 | 0.24 s | 8.9 mm |
| Steel, 2 iterations | 4 | 0.96 s | 2.9 mm |

At the same number of steps, MuJoCo is about three times faster than Steel's default in this scene. Steel sinks far less, even with a single step. One Steel step with 2 iterations is about twice as fast as four MuJoCo steps, and it sinks less than a quarter as far.

MuJoCo's depth also depends on the model file. Its contacts are designed to give a little, and the file sets how much. Stiffer contacts would change the result.

### How accurate are they on the slope?

These are the distances from the correct position after two seconds, with four steps per frame.

| Solver | Sliding box (correct answer: 3.023 m) | Box that should stay put |
| --- | ---: | ---: |
| XPBD | 6.3 mm | 13.9 mm |
| MuJoCo | 6.5 mm | 3.7 mm |
| Steel | 6.3 mm | 0.0 mm |

For the sliding box, the step size sets the error more than the solver does. With 1, 2, 4, 8 and 16 steps per frame, Steel's error is 25.2, 12.6, 6.3, 3.1 and 1.5 mm, halving each time. The box that should stay put shows the difference between solvers: only Steel held it still.

### When does the tower fall?

This is how far the top box dropped after five seconds.

| Top box | XPBD, 8 | MuJoCo | Steel, 12 | Steel, 64 |
| --- | ---: | ---: | ---: | ---: |
| 1 kg | 6.4 mm | 0.9 mm | 1.0 mm | not measured |
| 10 kg | 16.0 mm | 2.5 mm | 4.6 mm | not measured |
| 100 kg | 155.8 mm | 12.3 mm | fell | 7.3 mm |

With 100 kg on top, Steel's tower fell at 16 iterations and stood from 32 up. It falls a little differently in every run, and in some runs the XPBD tower also fell within five seconds. If your scene has objects with very different weights, try more iterations first.

### Check your understanding

- When a post says "four times faster", why should you ask whether that is per step or per frame?
- If a robot hand has to lift a heavy tool, which result from this lab should you think of first?

[Recorded measurements](../../../labs/steel-solver/recorded.json) · [Scripts and credits](../../../labs/steel-solver/README.md) · [Newton guide](../newton.md) · [NeDO lab: a learned solver](nedo-optimizer.md)
