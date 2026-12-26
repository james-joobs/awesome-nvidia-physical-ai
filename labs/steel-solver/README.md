# Steel solver lab: scripts and credits

[Lab guide](../../docs/en/labs/steel-solver.md) · [한국어](README.ko.md)

| File | What it does | Needs |
| --- | --- | --- |
| `steel.py` | Runs the slope, tower and humanoid scenes with each solver. The slope and the tower work without a GPU. | Newton 1.9 |
| `render.py` | Turns `towers.npz` into the lab video. | NumPy, Pillow, FFmpeg |
| `check.py` | Compares `recorded.json`, `towers.npz` and the tables in the guides. | NumPy |

In `recorded.json`, `slope`, `stack` and `worlds` come from `steel.py`, and `presets` comes from the benchmark tool in the Steel repository. Everything was measured on an NVIDIA GB10. `towers.npz` holds the box positions of the four towers in the video, frame by frame.

## Credits

- [Newton](https://github.com/newton-physics/newton) 1.9.0, Apache-2.0. The humanoid model is an example file included with Newton.
- [Steel](https://github.com/skild-ai/steel), Apache-2.0. Skild AI built it with NVIDIA.
- The slope and tower scenes and the measuring code were written for this lab.
