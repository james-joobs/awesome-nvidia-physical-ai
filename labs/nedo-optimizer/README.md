# NeDO lab: scripts and credits

[Lab guide](../../docs/en/labs/nedo-optimizer.md) · [한국어](README.ko.md)

| File | What it does | Needs |
| --- | --- | --- |
| `prepare.py` | Downloads the solver code and the weights at fixed versions and checks them. | Git |
| `laptop.py` | Runs the learned optimizer on a beam and compares it with Newton's method. | NumPy, SciPy, PyTorch |
| `reference.py` | Solves the same beams with Newton's method in double precision. | NumPy |
| `measure.py` | Runs the cloth and beam scenes on the GPU, then records residuals and times. | Linux, NVIDIA GPU |
| `count.py`, `contacts.py` | Count where edges cross triangles in a saved cloth run. | NumPy, SciPy |
| `render.py` | Turns saved positions into the lab video. | PyVista, FFmpeg |
| `limits.py` | Stops a run at 8 GB of system memory. | |
| `check.py` | Checks `recorded.json` against the saved beam positions. | NumPy |

`recorded.json` holds the versions, the residual curves, the contact count of every frame and the errors of every beam run. The cloth was run twice and timed four times. Each beam setting was timed once.

## Credits

- Solver: [NeDO](https://github.com/zhojyu/nedo) by Jingyu Zhou, Chenyang Zhou, Junjie Cao, Miles Macklin and Anka He Chen (Dalian University of Technology and NVIDIA), Apache-2.0. [Paper](https://zhoujingyu.com/nedo.pdf). The beam in `reference.py` and the network in `laptop.py` follow this code.
- Weights: [nedo-clean-v1](https://huggingface.co/felidai-studio/nedo-clean-v1) by felidai-studio, a community model, Apache-2.0. Its training used motion data obtained from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). That database was created with funding from NSF EIA-0196217.
- The authors ask that their own checkpoints and example data be used for research only, so this lab does not include or download them. [Their answer](https://github.com/zhojyu/nedo/issues/3)
