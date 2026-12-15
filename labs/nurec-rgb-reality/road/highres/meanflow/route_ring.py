"""Build a synchronized panorama sequence for a fetch_kit route."""
import argparse
import json
from pathlib import Path

import cv2
import torch

from ring import W, H, load, maps, panorama, refine


@torch.inference_mode()
def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    frames = json.loads(Path("input.json").read_text())["frames"]
    stride = frames[1] - frames[0]
    assert frames == list(range(frames[0], frames[-1] + 1, stride))
    args.output.mkdir(exist_ok=True, parents=True)
    torch.manual_seed(17)
    cv2.setNumThreads(6)
    net = load("mf")
    rig = list(maps())
    for index, frame in enumerate(frames):
        image = panorama(frame, rig)
        low = cv2.resize(image, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
        base = cv2.resize(low, (W, H), interpolation=cv2.INTER_CUBIC)
        if index == 0:
            memory = base
            refined = image
        else:
            refined, _, memory = refine(low, base, previous, raw, memory, net)
        previous, raw = base, image
        if not cv2.imwrite(str(args.output / f"{index:03}.jpg"), refined,
                           [cv2.IMWRITE_JPEG_QUALITY, 96]):
            raise IOError("Failed to save panorama")
        print(index, frame, flush=True)
    print(f"Encode at 10/{stride} fps")


if __name__ == "__main__":
    main()
