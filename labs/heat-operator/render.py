"""Turn the saved parts into the lab video: a cut moves through each part from front to back.

Columns: the part, the solver, the network trained on 10x only, the network trained on 3-50x.
The lower row shows how far each network is from the solver.
"""

import argparse
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SIZE, PANEL, FPS = (960, 540), 210, 30
LEFT = [24 + 234 * i for i in range(4)]
TOP, LOW = 66, 314
INK, SOFT = "#172126", "#52606b"
WARM = ["#10183a", "#4a1f74", "#a02c6b", "#e2583e", "#f9a63a", "#fcf3b0"]
MISS = ["#ffffff", "#f7c9b8", "#e2583e", "#8c1d18"]


def ramp(colors):
    stops = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in colors], float)
    at = np.linspace(0, len(colors) - 1, 256)
    return np.stack([np.interp(at, range(len(colors)), stops[:, i]) for i in range(3)], 1).astype(np.uint8)


def panel(values, colors, top, smooth=True):
    """One cut, seen from the front with the cooled face at the bottom."""
    shade = np.clip(values[::-1] / top * 255, 0, 255).astype(np.float32)
    big = Image.fromarray(shade).resize((PANEL, PANEL), Image.BILINEAR if smooth else Image.NEAREST)
    return Image.fromarray(ramp(colors)[np.asarray(big).round().astype(int)])


def between(volume, depth):
    low = min(int(depth), volume.shape[1] - 2)
    return volume[:, low] * (low + 1 - depth) + volume[:, low + 1] * (depth - low)


def frames(parts, contrast, font, big):
    get = lambda name: parts[f"{contrast}/{name}"].astype(float)
    conductivity, heat, solver = get("conductivity"), get("heat"), get("solver")
    top = solver.max()
    guesses = [get("narrow"), get("wide")]
    errors = [np.linalg.norm(g - solver) / np.linalg.norm(solver) * 100 for g in guesses]
    base = Image.new("RGB", SIZE, "#f6f8fa")
    draw = ImageDraw.Draw(base)
    for x, label in zip(LEFT, (f"part: {contrast}x", "solver", "AI: 10x only", "AI: 3-50x")):
        draw.text((x, 24), label, INK, big)
    for x, name in zip(LEFT[2:], errors):
        draw.text((x, LOW - 28), f"error {name:.0f}%", INK, font)
    for y, colors, low, high in ((LOW + 40, WARM, "cool", "hot"), (LOW + 120, MISS, "same", "off")):
        base.paste(Image.fromarray(np.repeat(ramp(colors)[None], 18, 0)).resize((300, 18)), (LEFT[0], y))
        draw.text((LEFT[0], y + 24), low, SOFT, font)
        draw.text((LEFT[0] + 300, y + 24), high, SOFT, font, anchor="ra")
    last = solver.shape[1] - 1
    for depth in np.linspace(0, last, 4 * FPS):
        image = base.copy()
        cell = round(depth)
        kind = np.where(conductivity[:, cell] > 1.5, 1.0, 0.0)
        material = np.array([[214, 220, 225], [96, 144, 176]], np.uint8)[kind[::-1].astype(int)]
        material[heat[::-1, cell] > 0] = [230, 139, 25]
        image.paste(Image.fromarray(material).resize((PANEL, PANEL), Image.NEAREST), (LEFT[0], TOP))
        truth = between(solver, depth)
        image.paste(panel(truth, WARM, top), (LEFT[1], TOP))
        for x, guess in zip(LEFT[2:], guesses):
            cut = between(guess, depth)
            image.paste(panel(cut, WARM, top), (x, TOP))
            image.paste(panel(np.abs(cut - truth), MISS, top / 2), (x, LOW))
        yield image


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--parts", type=Path, default=HERE / "parts.npz")
    parser.add_argument("--contrasts", type=int, nargs="+", default=[10, 40, 100])
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--poster", type=Path)
    args = parser.parse_args()
    font, big = ImageFont.load_default(17), ImageFont.load_default(22)
    encoder = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "{}x{}".format(*SIZE),
         "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", str(args.output)], stdin=subprocess.PIPE)
    count = 0
    with np.load(args.parts) as parts:
        for contrast in args.contrasts:
            for number, image in enumerate(frames(parts, contrast, font, big)):
                encoder.stdin.write(image.tobytes())
                count += 1
                if args.poster and contrast == args.contrasts[-1] and number == 2 * FPS:
                    image.save(args.poster, quality=88)
    encoder.stdin.close()
    if encoder.wait():
        raise SystemExit("FFmpeg failed")
    print(f"{args.output}: {count} frames, {count / FPS:.1f} s")


if __name__ == "__main__":
    main()
