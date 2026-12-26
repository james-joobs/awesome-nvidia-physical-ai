# Can AI replace a solver? Check it on a heated part

## How it works

### How does an AI model differ from a solver?

To find the temperature inside a part, a program usually cuts it into small cells and repeats a calculation until the heat entering and leaving every cell balances. That program is a **solver**. Its answer is accurate, but every design change means calculating again from the start.

A **neural operator** learns from answers that were calculated earlier. It reads the whole layout of materials and heaters and returns the temperature of every cell in one go. This lab uses the best-known type, the Fourier Neural Operator (FNO). An FNO splits its input into waves of different sizes, so a single layer can account for effects from far away. [FNO paper](https://arxiv.org/abs/2010.08895) · [neuraloperator](https://github.com/neuraloperator/neuraloperator) · [PhysicsNeMo](https://github.com/NVIDIA/physicsnemo)

| Data | In this lab | Meaning |
| --- | --- | --- |
| Part | A cube with 64 cells per side | Two materials are mixed in random blobs. Only the bottom is kept cool. |
| Heaters | 3 boxes | Their position, size and strength differ from part to part. |
| Material difference | 10x, or 3x to 50x | How many times better the second material conducts heat than the first. |
| Training data | 1,000 parts | Solved with 64 cells per side, then reduced to 32 for training. |
| Test data | 60 parts per condition | None of them were used in training. |

### Predict first

The first model learned from 1,000 parts whose materials all differ by 10x. On new 10x parts its average error is 8.7%. Now we change the material difference to 40x and make the heaters and shapes the same way as before.

**Before you scroll, write down your guess.** How large is the error now: about 10%, about 30%, or more than 100%?

![Average error of the two models on parts with a material difference of 10x, 40x and 100x](../../../assets/lessons/heat-operator/error.en.svg)

At 40x the model that saw only 10x is off by 125.7%. With the same number of parts and training rounds, but materials that differ by 3x to 50x, the error drops to 18.2%. The reason is that 40x now lies inside the range it learned from. At 100x, outside that range, this model is still off by 31.5%.

### What does the video show?

The video cuts through three parts from front to back, with a material difference of 10x, 40x and 100x. From left to right you see the part, the solver's answer, the model that learned only 10x and the model that learned 3x to 50x. In the part, gray and blue are the two materials and orange marks the heaters. The lower row shows the difference from the solver, and darker red means a larger error. Each part is the first one in its test set.

## Run it

### Check the saved results without a GPU

Open a terminal in this repository. You only need Python and NumPy. The script checks that the three saved parts, the measurements and the table on this page agree.

```sh
python3 -m venv .venv-heat
.venv-heat/bin/python -m pip install numpy
.venv-heat/bin/python labs/heat-operator/check.py
```

### Try a small model first

You need Python 3.10 or newer. The first line installs PyTorch and neuraloperator, and the second compares the solver with a formula. The third trains on 200 parts with 32 cells per side. It works without a GPU: it took about 5 minutes on the CPU of an Arm Linux machine and about 10 seconds on an NVIDIA GB10.

```sh
.venv-heat/bin/python -m pip install -r labs/heat-operator/requirements.txt
.venv-heat/bin/python labs/heat-operator/heat.py
.venv-heat/bin/python labs/heat-operator/train.py --small --output runs/heat-small
```

The small model has little data and makes large errors. Use it only to learn the steps.

### Run the full experiment on an NVIDIA GPU

You need Linux and an NVIDIA GPU. On a GB10 it used up to 7 GB of GPU memory and took about 11 minutes to make the data and train both models once.

```sh
.venv-heat/bin/python labs/heat-operator/train.py --output runs/heat-full
.venv-heat/bin/python -m json.tool runs/heat-full/result.json
```

To use the FNO from PhysicsNeMo, install one more package and change `--library`. Add `--seeds 0 1 2` to train three times, as in the table.

```sh
.venv-heat/bin/python -m pip install nvidia-physicsnemo==2.3.0
.venv-heat/bin/python labs/heat-operator/train.py --library physicsnemo --seeds 0 1 2 --output runs/heat-physicsnemo
```

### Change the range yourself

In `RANGES` in `train.py`, change `"wide": (3, 50)` to `(3, 150)` so that 100x falls inside the training range. Guess what happens to the error before you run it, and check the 10x parts too.

## Check the results

### How wrong is the model outside its training range?

Average error of the temperature on 60 new parts. Each setting was trained three times and averaged. The column titles give the material difference of the test parts.

| Library, training range | 10x | 40x | 100x |
| --- | ---: | ---: | ---: |
| neuraloperator, 10x only | 8.7% | 125.7% | 308.3% |
| neuraloperator, 3x to 50x | 9.1% | 18.2% | 31.5% |
| PhysicsNeMo, 10x only | 8.2% | 140.9% | 377.8% |
| PhysicsNeMo, 3x to 50x | 8.6% | 19.1% | 43.1% |

The model that saw only 10x keeps answering near the temperatures it learned, even though the material has changed. For the 100x part in the video, its average temperature was 4.4 times the solver's. That pushes the error past 100%. The model gives no warning, so solve a few cases again whenever the conditions change.

Both libraries had the same training data and number of rounds, but the model sizes and some settings differ slightly. This table cannot tell you which library is better.

### Is it really faster?

Time for one part on an NVIDIA GB10. The model is the neuraloperator one, and the solver ran on the GPU too. The tolerance decides how early it stops.

| Method | 32 cells | 64 cells | Difference from a precise answer, 64 cells |
| --- | ---: | ---: | ---: |
| AI model | 3.3 ms | 32.0 ms | 10.1% |
| Solver, tolerance 0.1 | 13.0 ms | 27.1 ms | 0.86% |
| Solver, tolerance 0.01 | 17.2 ms | 35.8 ms | 0.09% |
| Solver, tolerance 0.00001 | 27.8 ms | 60.4 ms | under 0.01% |

At 64 cells, a solver that stops early needs about as long as the model and is far more accurate. At 32 cells the model is faster, with an error of about 9%. The model also needs 1,000 solved parts and time to train before it can answer anything. For this problem, keep the solver.

The balance may change when one case takes minutes or hours and you need to compare thousands of similar designs. This lab did not test such a problem.

### Does it work on a finer grid right away?

An FNO that learned on 32 cells per side also accepts 64. Here that brought no benefit. For 10x parts and the neuraloperator model trained on 3x to 50x, predicting 64 cells directly gave an error of 10.1%, and simply enlarging the 32-cell prediction gave 8.9%.

### Check your understanding

- Did the error on 40x parts fall because the model grew or because the training data covered a wider range?
- When someone reports that a model beats a solver on speed, why ask which solver settings they used?

[Measurements](../../../labs/heat-operator/recorded.json) · [Scripts and credits](../../../labs/heat-operator/README.md) · [Choosing between PhysicsNeMo and neuraloperator](../physicsnemo.md) · [Learned optimizer lab](nedo-optimizer.md)
