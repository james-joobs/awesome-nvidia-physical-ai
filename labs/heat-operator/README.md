# Heated part lab: scripts and credits

[Lab guide](../../docs/en/labs/heat-operator.md) · [한국어](README.ko.md)

| File | What it does | Needs |
| --- | --- | --- |
| `heat.py` | Makes parts from two materials and solves their temperature. Run on its own, it compares the solver with a formula. | PyTorch |
| `train.py` | Trains an FNO and compares its error and run time with the solver. `--small` works without a GPU. | PyTorch, neuraloperator or PhysicsNeMo |
| `render.py` | Turns `parts.npz` into the lab video. | NumPy, Pillow, FFmpeg |
| `check.py` | Compares `recorded.json`, `parts.npz` and the table in the guides. | NumPy |

`recorded.json` holds three trainings for each library and training range, plus the small runs. `parts.npz` holds the first test part of each condition: its materials, heaters, solver answer and the predictions of both models. The predictions come from the first neuraloperator training. Temperatures have no unit.

## Credits

- Model: Zongyi Li et al., [Fourier Neural Operator for Parametric Partial Differential Equations](https://arxiv.org/abs/2010.08895).
- [neuraloperator](https://github.com/neuraloperator/neuraloperator) 2.0.0, MIT. It is a separate open-source project, not an NVIDIA product.
- [NVIDIA PhysicsNeMo](https://github.com/NVIDIA/physicsnemo) 2.3.0, Apache-2.0.
- The parts, the solver and the training code were written for this lab. It uses no external data.
