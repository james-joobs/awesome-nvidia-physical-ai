# WorldLatent → Reality View integration preparation

[한국어](README.ko.md) · [Official project](https://worldlatent.github.io/) · [Paper](https://arxiv.org/html/2611.31209v1) · [Official repository](https://github.com/WorldLatent/WorldLatent)

**Status2026-11-25: input/geometry integration only. No WorldLatent inference has run.** The official code repository is empty; the trained14B and WorldVAE checkpoint downloads and their licenses have not been identified. The existing published Reality View is preserved.

The required chain is real RGB17 frames → trained WorldVAE partial condition → trained WorldLatent14B perception → fused latent → trained RGB/depth/ray-direction/ray-moment decoders → temporal point clouds/cameras → ego-frame renderer. The paper's batch-free latent shape is `[5,64,64,32]` for17 frames at512×512. A base Wan RGB latent or concatenated RGB/depth does not implement the learned fusion. The official site's viewer loads precomputed point clouds, not released learned latents.

`availability.py` records official repository/release/Hugging Face status without treating search matches as verified inference artifacts. `prepare.py` makes a provisional512-square input, transforms intrinsics for every resize/crop, preserves existing nominal frame times and records source hashes. `--images` selects the preserved full-resolution RGB folder; public camera thumbnails remain usable with their explicit resize transform. Reference cameras are existing RGB/SfM estimates, not model output or measured ground truth.

`plucker.py` and `bridge.py` consume **already decoded**, shared-world-frame tensors. They do not decode a neural latent or run a model. The bridge recovers pinhole cameras from `m = center × direction`, distinguishes camera-Z from ray distance and anchors the first camera to X forward/Y left/Z up. The official adapter must undo its actual normalization before calling this bridge.

```bash
uv run --no-project --python 3.12 --with numpy==2.4.6 --with scipy==1.17.1 --with pillow==13.0.0 python -m unittest discover -s labs/nurec-rgb-reality/worldlatent -p 'test_*.py'
python3 labs/nurec-rgb-reality/worldlatent/availability.py --out runs/worldlatent-check/availability.json
python3 labs/nurec-rgb-reality/worldlatent/prepare.py --scene site/public/showcase/nurec-rgb-reality --out runs/worldlatent-check/input
```

Input preparation needs NumPy, Pillow and FFmpeg. Outputs refuse existing folders. The current17-frame road input is sampled every0.3s; nominal times are not relabeled as8Hz model output. Official preprocessing is still pending.

Decoded-array contract for `bridge.py`:

| Array | Shape / meaning |
| --- | --- |
| `rgb` | `uint8[T,H,W,3]`, actual decoded RGB |
| `depth` | `float[T,H,W]`, explicitly `camera_z` or `ray_distance` |
| `ray_d`, `ray_m` | `float[T,H,W,3]`, common-world Plücker direction and moment |
| `times` | `float[T]`, strictly increasing clip times |
| `intrinsics` | Optional `float[T,3,3]`; otherwise recovered from ray directions |

A separate JSON records `producer`, `model_inference_performed`, `depth_kind`, `units` and, for a WorldLatent inference claim, **both** trained checkpoint hashes. Synthetic geometry tests explicitly report no model inference. Pixel/pose tests establish bridge correctness, not real-scene reconstruction quality or a reproduced paper result.

Once official artifacts are available, verify their provenance/licenses, adapt official preprocessing/normalization, run the same real input on the GPU and benchmark geometry, motion/occlusion consistency, memory, latency and rendering separately. The paper reports8 denoising steps for perception; practical feasibility on one RTX5090 remains unmeasured. No provisional model result is added to Pages or registered as a completed lab.
