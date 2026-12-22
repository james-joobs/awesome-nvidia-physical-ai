# Solve cloth and soft bodies with a learned optimizer

## How it works

### What does a physics engine solve in one step?

Cloth and rubber are simulated as many connected points. In each time step the solver looks for the positions where inertia, gravity, stretching and contact balance out. At that point the leftover force, called the **residual**, is zero. No formula gives those positions directly, so a solver starts from a guess and improves it in small rounds called **iterations**.

NeDO (Neural Deformable Optimizer) is an iterative solver whose update rule was learned. In every iteration a small network reads the current force on each point, the previous force and the previous move, and suggests the next move. The physics stays outside the network. That is why the same weights, trained on clothing, can also be tried on a solid beam. [Paper](https://zhoujingyu.com/nedo.pdf) · [Source code](https://github.com/zhojyu/nedo)

| Data | In this lab | Meaning |
| --- | --- | --- |
| Input per point | 9 numbers | Current force, previous force and previous move, three axes each. |
| Output per iteration | 3 numbers per point | How far that point should move. |
| Network size | 113,574 parameters | The weights file is under 0.5 MB. |
| Beam | 153 points, 384 tetrahedra | Eight bands that alternate between soft and stiff. |
| Cloth | 13,005 points, 25,000 triangles | Five square sheets that fall on a ball. The ball then turns once. |

### Predict first

The soft bands of the beam have a stiffness of 10 kPa and the stiff ones 1 MPa, a ratio of 100 to 1. One end is fixed and the beam swings down for two seconds. We keep the weights and change only the number of iterations per step: 5, 15, 30 and 100.

**Before you scroll, write down your guess.** At 15 iterations, how far are the points from the exact answer on average: less than 1 mm, about 1 cm, or several centimeters?

![Average distance to the exact solution over two seconds for 5, 15, 30 and 100 iterations per step](../../../assets/lessons/nedo-optimizer/error.en.svg)

At 15 iterations the average distance is still 44 mm after two seconds. At 30 it is 6 mm and at 100 it is 0.2 mm. The solver moves toward the right answer, but this beam needs more rounds than the example's default of 15.

### What does the video show?

First, five sheets of cloth fall on a ball that then turns, computed with 15 iterations per step. Then you see three beams with 5, 15 and 30 iterations, slowed down three times. The thin wireframe is the exact answer.

## Run it

### Try the beam on your own computer

This part runs without an NVIDIA GPU, on Linux, macOS or Windows with WSL. You need Python 3.12 or newer. Open a terminal in this repository. The commands install three packages, download the weights, check their SHA-256 and compare four iteration counts with Newton's method. On an Apple silicon Mac the last command took about half a minute.

```sh
python3 -m venv .venv-nedo
.venv-nedo/bin/python -m pip install -r labs/nedo-optimizer/requirements.txt
.venv-nedo/bin/python labs/nedo-optimizer/prepare.py runs/nedo --weights-only
.venv-nedo/bin/python labs/nedo-optimizer/laptop.py --weights runs/nedo/nedo_clean_v1.pt \
  --scene beam-stiffness-ratio --iterations 5 10 15 30
```

Each line of output is one run. `error_mm_at_end` is the average distance to the exact answer at two seconds, and `largest_error_mm` is the worst moment on the way there.

### Find out what makes the beam hard

Change the stiffness ratio and keep everything else. Predict which setting reaches the exact answer within 15 iterations.

```sh
.venv-nedo/bin/python labs/nedo-optimizer/laptop.py --weights runs/nedo/nedo_clean_v1.pt --contrast 1 --iterations 5 15 30
.venv-nedo/bin/python labs/nedo-optimizer/laptop.py --weights runs/nedo/nedo_clean_v1.pt --contrast 10 --iterations 5 15 30
```

### Run the cloth scene on an NVIDIA GPU

Use Linux, an NVIDIA GPU and Git. `prepare.py` downloads the solver code at a fixed commit. `measure.py` runs the scene, records the residual of every step and times three separate runs. `count.py` then looks for places where the cloth passes through itself. It needs no GPU and takes several minutes.

```sh
.venv-nedo/bin/python labs/nedo-optimizer/prepare.py runs/nedo
.venv-nedo/bin/python labs/nedo-optimizer/measure.py --work runs/nedo --scene sphere --iterations 15 --output runs/nedo-sphere
.venv-nedo/bin/python labs/nedo-optimizer/count.py runs/nedo-sphere --every 3
```

Every script stops by itself at 8 GB of system memory. Change `--iterations` to compare 5, 10 and 30, and use a new output folder each time.

### Which weights can you use?

The code is Apache-2.0. The authors ask that their own weights and example data be used for [research only](https://github.com/zhojyu/nedo/issues/3). This lab uses [nedo-clean-v1](https://huggingface.co/felidai-studio/nedo-clean-v1) instead, a community model under Apache-2.0. Its publisher states that it was trained without the restricted data. Its behavior can differ from the authors' model.

## Check the result

### How the beam error falls with iterations

| Iterations | Average distance at 2 s | Largest average distance | GPU time per simulated second |
| ---: | ---: | ---: | ---: |
| 5 | 154.9 mm | 226.7 mm | 0.03 s |
| 10 | 84.2 mm | 184.8 mm | 0.05 s |
| 15 | 44.3 mm | 154.5 mm | 0.08 s |
| 30 | 6.4 mm | 97.5 mm | 0.16 s |
| 100 | 0.2 mm | 21.1 mm | 0.51 s |
| 400 | 0.1 mm | 0.5 mm | 2.02 s |

The times come from one run per row on an RTX 5090, after 60 warm-up steps. The laptop script gave the same distances to within 1 mm. The [paper](https://zhoujingyu.com/nedo.pdf) reports an error within 1.0 mm for a beam with 10 kPa and 1 MPa segments at 15 iterations with the authors' weights, so check the accuracy of the weights you actually use.

### The stiffness ratio is what makes it hard

Average distance in millimeters at two seconds, from the laptop script, with 5, 15 and 30 iterations per step:

| Stiff bands compared with soft ones | 5 | 15 | 30 |
| --- | ---: | ---: | ---: |
| Same stiffness | 0.03 | 0.00 | 0.00 |
| 10 times stiffer | 1.37 | 0.03 | 0.00 |
| 100 times stiffer | 155.5 | 44.3 | 6.3 |

A second beam, whose bands differ 100 to 1 in density, was easy: 0.02 mm after only 5 iterations.

### What does "no penetration" mean for cloth?

We ran the scene twice, and the five sheets completed all 1,800 steps at 15 iterations both times. In half of the steps, the residual fell to about 3% of its starting value or less in the first run and to about 4% in the second. It ended higher than it began in 9 and 8 steps. One simulated second took 0.70 to 0.72 s on the RTX 5090 in four timed runs.

Your folds will not match ours exactly. The first step of our two runs was almost identical, but tiny differences grew as the cloth folded. After six seconds, the same point was 55 mm away on average. GPU programs that add numbers in parallel often behave this way.

We then tested every edge against every nearby triangle in the 181 saved frames of each run:

| Where an edge crosses a triangle | First run | Second run |
| --- | ---: | ---: |
| Between two sheets | 0 | 0 |
| Between the cloth and the ball or floor | 0 | 0 |
| Within one sheet, between parts that are not neighbors | 0 | 0 |
| Within one sheet, between direct neighbors in a tight fold | 8,120 | 12,533 |

Each number is the sum over all frames. A single frame had at most 118 crossings in the first run and 139 in the second.

The solver leaves direct neighbors out of its contact check, because they always touch. Very tight folds can therefore cross themselves by one triangle. When someone reports zero penetration, ask which pairs were tested.

### Check your understanding

- Which would you change first if a soft body with very different materials looks too stiff: the weights or the iteration count?
- Why is a small residual alone weaker evidence than a comparison with an exact solution?

[Recorded measurements](../../../labs/nedo-optimizer/recorded.json) · [Scripts and credits](../../../labs/nedo-optimizer/README.md) · [Cloth with XPBD and VBD](newton-materials.md) · [Contact and friction](physics.md)
