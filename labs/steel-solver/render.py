"""Turn towers.npz into the lab video. Each tower: five 1 kg boxes under one 100 kg box, three times slower."""

import argparse
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SIZE, FPS, SLOW, DRAW = (960, 540), 30, 3, 2      # drawn at twice the size, then reduced
LABELS = [("XPBD", "8 iterations"), ("MuJoCo", "up to 100"), ("Steel", "12 iterations"), ("Steel", "64 iterations")]
INK, SOFT, PAPER, FLOOR = "#172126", "#52606b", "#f6f8fa", "#dfe4e8"
LIGHT, HEAVY = np.array([109, 167, 236]), np.array([226, 88, 62])
CORNERS = np.array([[x, y, z] for x in (-.1, .1) for y in (-.1, .1) for z in (-.1, .1)])
FACES = [((0, 1, 3, 2), (-1, 0, 0)), ((4, 6, 7, 5), (1, 0, 0)), ((0, 4, 5, 1), (0, -1, 0)),
         ((2, 3, 7, 6), (0, 1, 0)), ((0, 2, 6, 4), (0, 0, -1)), ((1, 5, 7, 3), (0, 0, 1))]
YAW, PITCH, SCALE = np.radians(28), np.radians(12), 265
RIGHT = np.array([np.cos(YAW), np.sin(YAW), 0])
BACK = np.array([-np.sin(YAW) * np.cos(PITCH), np.cos(YAW) * np.cos(PITCH), -np.sin(PITCH)])
UP = np.cross(RIGHT, BACK)
SUN = np.array([-0.35, -0.65, 0.68])


def rotate(q, v):
    return v + 2 * np.cross(q[:3], np.cross(q[:3], v) + q[3] * v)


def draw_tower(draw, boxes, center):
    """Paint the faces that point at the viewer, farthest first."""
    faces = []
    for index, pose in boxes:
        corners = rotate(pose[3:], CORNERS) + pose[:3]
        for corner, normal in FACES:
            normal = rotate(pose[3:], np.array(normal, float))
            if normal @ BACK < 0:
                spots = corners[list(corner)]
                shade = 0.62 + 0.38 * max(0.0, float(normal @ SUN))
                color = tuple(int(c) for c in (HEAVY if index == 5 else LIGHT) * shade)
                faces.append((float((spots @ BACK).mean()), [((center + p @ RIGHT * SCALE) * DRAW,
                              (432 - p @ UP * SCALE) * DRAW) for p in spots], color))
    for _, outline, color in sorted(faces, key=lambda face: -face[0]):
        draw.polygon(outline, fill=color, outline=PAPER, width=2)


def frame(poses, step, fonts):
    image = Image.new("RGB", (SIZE[0] * DRAW, SIZE[1] * DRAW), PAPER)
    for number in range(len(LABELS)):
        left = 240 * number
        tile = Image.new("RGB", (232 * DRAW, 400 * DRAW), "white")
        image.paste(tile, ((left + 4) * DRAW, 80 * DRAW))
    draw = ImageDraw.Draw(image)
    for number, (name, note) in enumerate(LABELS):
        left, center = 240 * number, 240 * number + 120
        draw.rectangle([(left + 4) * DRAW, 432 * DRAW, (left + 236) * DRAW, 480 * DRAW], fill=FLOOR)
        # A box that has rolled out of its own column is left out.
        draw_tower(draw, [(i, p) for i, p in enumerate(poses[number, step]) if abs(p[:3] @ RIGHT) < 0.3], center)
        draw.text((center * DRAW, 18 * DRAW), name, INK, fonts[1], anchor="ma")
        draw.text((center * DRAW, 48 * DRAW), note, SOFT, fonts[0], anchor="ma")
    draw.text((24 * DRAW, 498 * DRAW), f"{step / 60:.1f} s   red box: 100 kg   blue boxes: 1 kg each", SOFT, fonts[0])
    return image.resize(SIZE, Image.LANCZOS)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--poster", type=Path)
    parser.add_argument("--seconds", type=float, default=3.0, help="simulated time to show")
    args = parser.parse_args()
    poses = np.load(HERE / "towers.npz")["poses"].astype(float)
    fonts = ImageFont.load_default(17 * DRAW), ImageFont.load_default(24 * DRAW)
    encoder = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "{}x{}".format(*SIZE),
         "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "22", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", str(args.output)], stdin=subprocess.PIPE)
    count = int(args.seconds * FPS * SLOW)
    for number in range(count + 2 * FPS):                       # hold the last frame for two seconds
        step = min(round(number * 60 / FPS / SLOW), poses.shape[1] - 1, int(args.seconds * 60))
        image = frame(poses, step, fonts)
        encoder.stdin.write(image.tobytes())
        if args.poster and number == round(2.0 * FPS * SLOW):
            image.save(args.poster, quality=88)
    encoder.stdin.close()
    if encoder.wait():
        raise SystemExit("FFmpeg failed")


if __name__ == "__main__":
    main()
