"""Turn saved positions into a short video, without a screen. Needs PyVista and FFmpeg.

    python render.py --sphere OUT_SPHERE --beams OUT_BEAMS --output nedo.mp4
"""

import argparse
from pathlib import Path
import subprocess

import numpy as np

from limits import limit_memory
from reference import Beam

LAYERS = ("#dda849", "#277da8", "#a061a8", "#409c7d", "#da715e")
SIZE, FPS = (960, 540), 30


def mesh(points, faces):
    import pyvista

    return pyvista.PolyData(points, np.column_stack((np.full(len(faces), 3), faces)).ravel())


def set_shape(part, points, faces):
    """Move a cloth layer and give every vertex the average direction of the triangles around it."""
    across = np.cross(points[faces[:, 1]] - points[faces[:, 0]], points[faces[:, 2]] - points[faces[:, 0]])
    normals = np.stack([np.bincount(faces.ravel(), np.repeat(across[:, axis], 3), len(points)) for axis in range(3)], 1)
    part.points = points
    part.point_data["Normals"] = normals / np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-12)
    part.point_data.active_normals_name = "Normals"


def scene(center, direction, height):
    import pyvista

    plot = pyvista.Plotter(off_screen=True, window_size=SIZE, lighting="none")
    plot.add_light(pyvista.Light(position=(-3, 2.5, 2), intensity=0.85))
    plot.add_light(pyvista.Light(position=(2, 2, 4), intensity=0.45))
    plot.set_background("#f6f8fa")
    plot.camera_position = [np.add(center, direction), center, (0, 1, 0)]
    plot.enable_parallel_projection()
    plot.camera.parallel_scale = height
    plot.enable_anti_aliasing("ssaa")
    return plot


def picture(plot):
    plot.reset_camera_clipping_range()
    plot.render()
    return np.ascontiguousarray(plot.screenshot(return_img=True)[:, :, :3])


def sphere_frames(folder):
    data = np.load(folder / "rollout.npz")
    cloth, body, faces, layer = data["positions"], data["body"], data["faces"], data["components"]
    plot = scene((0, 0.24, 0), (2.0, 1.1, 3.0), 0.46)
    solid = mesh(body[0], data["body_faces"])
    plot.add_mesh(solid, color="#e3e8ec", smooth_shading=False, ambient=0.45, diffuse=0.6)
    parts = []
    for number, color in enumerate(LAYERS):
        ids = np.flatnonzero(layer == number)
        own = faces[layer[faces[:, 0]] == number] - ids[0]
        part = mesh(cloth[0, ids], own)
        set_shape(part, cloth[0, ids], own)
        plot.add_mesh(part, color=color, ambient=0.25, diffuse=0.85, specular=0.1).prop.interpolation = "phong"
        parts.append((part, ids, own))
    for index in range(len(cloth)):
        solid.points = body[index]
        for part, ids, own in parts:
            set_shape(part, cloth[index, ids], own)
        yield picture(plot)
    plot.close()


def beam_frames(folder, counts):
    body = Beam("beam-stiffness-ratio")
    corner = body.tets[:, [[0, 2, 1], [0, 3, 2], [0, 1, 3], [1, 2, 3]]].reshape(-1, 3)
    _, back, seen = np.unique(np.sort(corner, 1), axis=0, return_inverse=True, return_counts=True)
    outside = seen[back.ravel()] == 1
    faces = corner[outside]
    young = np.repeat(body.mu, 4)[outside]
    colors = np.where(young > young.min(), 1, 0)
    exact = np.load(folder / "newton.npz")["positions"]
    runs = [np.load(folder / f"nedo-{count}.npz")["positions"] for count in counts]
    shift = 0.58
    middle = shift * (len(runs) - 1) / 2 + 0.2
    plot = scene((middle, -0.19, 0.02), (0.15, 0.15, 1.5), 0.48)
    drawn = []
    for number, (run, count) in enumerate(zip(runs, counts)):
        offset = np.array([shift * number, 0, 0])
        ghost = mesh(exact[0] + offset, faces)
        plot.add_mesh(ghost, color="#172126", style="wireframe", line_width=1.5, opacity=0.55, lighting=False)
        part = mesh(run[0] + offset, faces)
        part.cell_data["band"] = colors
        plot.add_mesh(part, scalars="band", cmap=["#e68b19", "#277da8"], show_scalar_bar=False, ambient=0.4, diffuse=0.75)
        plot.add_text(str(count), position=(80 + 326 * number, 480), font_size=16, color="#172126")
        drawn.append((ghost, part, run, offset))
    for index in range(len(exact)):
        for ghost, part, run, offset in drawn:
            ghost.points, part.points = exact[index] + offset, run[index] + offset
        image = picture(plot)
        for _ in range(3):  # 30 saved frames a second, shown three times as slowly
            yield image
    for _ in range(FPS):
        yield image
    plot.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--sphere", type=Path)
    parser.add_argument("--beams", type=Path)
    parser.add_argument("--counts", type=int, nargs="+", default=[5, 15, 30])
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    limit_memory()
    encoder = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "{}x{}".format(*SIZE),
         "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", str(args.output)], stdin=subprocess.PIPE)
    count = 0
    for frames in (sphere_frames(args.sphere) if args.sphere else (), beam_frames(args.beams, args.counts) if args.beams else ()):
        for image in frames:
            encoder.stdin.write(image.tobytes())
            count += 1
    encoder.stdin.close()
    if encoder.wait():
        raise SystemExit("FFmpeg failed")
    print(f"{args.output}: {count} frames, {count / FPS:.1f} s")


if __name__ == "__main__":
    main()
