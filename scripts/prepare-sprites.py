"""Prepare the Stage 1 sprites (S1.0).

Reads the full-size generated images in design/frames/ and removes the
background from character and prop sprites, writing the cutouts with the same
file names to design/sprites/. Run it again whenever a frame changes:

    python scripts/prepare-sprites.py
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = REPO_ROOT / "design" / "frames"
DEFAULT_OUTPUT = REPO_ROOT / "design" / "sprites"

# Generated backgrounds are a flat colour with a few levels of noise; anything
# further than this from the border colour is part of the sprite.
BACKGROUND_TOLERANCE = 14
# A border with more variation than this is a scene, not a flat backdrop to remove.
FLAT_BORDER_MAX_DEVIATION = 10
ALPHA_THRESHOLD = 128
# Guide marks (dashed baselines, crosshairs) are thin lines; the opening below
# erases features thinner than this many source pixels and keeps the figures.
STRAY_MARK_MAX_THICKNESS = 20
STRAY_MARK_WORK_SCALE = 4


def sprite_kind(name: str) -> str:
    """Classify by the asset naming pattern {scope}_{type}_{name}.png."""
    asset_type = name.split("_")[1]
    if asset_type in ("player", "npc"):
        return "character"
    if asset_type == "prop":
        return "prop"
    return "screen"


def border_pixels(rgb: np.ndarray) -> np.ndarray:
    return np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])


def has_flat_border(image: Image.Image) -> bool:
    border = border_pixels(np.asarray(image.convert("RGB")).astype(int))
    deviation = np.abs(border - np.median(border, axis=0)).max(axis=1)
    return np.percentile(deviation, 99) <= FLAT_BORDER_MAX_DEVIATION


def remove_background(image: Image.Image) -> Image.Image:
    """Return an RGBA copy whose background is fully transparent.

    Only background connected to the border is cleared, so dark outlines and
    clothes inside the figure survive even when they match the backdrop, and
    stray see-through pixels inside a figure are filled back in.
    """
    pixels = np.asarray(image.convert("RGBA")).copy()
    if pixels[..., 3].min() < 255:
        candidates = pixels[..., 3] < ALPHA_THRESHOLD
    else:
        rgb = pixels[..., :3].astype(int)
        background = np.median(border_pixels(rgb), axis=0)
        candidates = np.abs(rgb - background).max(axis=2) <= BACKGROUND_TOLERANCE
    alpha = ~flood_from_border(candidates)
    pixels[..., 3] = np.where(alpha, 255, 0)
    return Image.fromarray(pixels, "RGBA")


def flood_from_border(candidates: np.ndarray) -> np.ndarray:
    """Mark the candidate pixels connected to the image border."""
    # copy() because floodfill does not write into an array-backed image.
    mask = Image.fromarray(np.where(candidates, 255, 0).astype(np.uint8), "L").copy()
    width, height = mask.size
    edge = [(x, y) for x in range(width) for y in (0, height - 1)]
    edge += [(x, y) for y in range(height) for x in (0, width - 1)]
    for point in edge:
        if mask.getpixel(point) == 255:
            ImageDraw.floodfill(mask, point, 128, thresh=0)
    return np.asarray(mask) == 128


def strip_stray_marks(cutout: Image.Image) -> Image.Image:
    """Clear thin guide lines that the generator drew around the figures.

    A morphological opening on a reduced mask removes thin lines; dilating the
    survivors back keeps the figure outlines, which are thin but touch the body.
    """
    alpha = cutout.getchannel("A")
    small = alpha.resize(
        (alpha.width // STRAY_MARK_WORK_SCALE, alpha.height // STRAY_MARK_WORK_SCALE),
        Image.Resampling.NEAREST,
    )
    kernel = STRAY_MARK_MAX_THICKNESS // STRAY_MARK_WORK_SCALE | 1
    bodies = small.filter(ImageFilter.MinFilter(kernel)).filter(ImageFilter.MaxFilter(kernel * 2 + 1))
    keep = np.asarray(bodies.resize(alpha.size, Image.Resampling.NEAREST)) > 0
    pixels = np.asarray(cutout).copy()
    pixels[..., 3] = np.where(keep, pixels[..., 3], 0)
    return Image.fromarray(pixels, "RGBA")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for path in sorted(args.source.glob("*.png")):
        kind = sprite_kind(path.name)
        if kind == "screen":
            continue
        with Image.open(path) as image:
            if kind == "prop" and not has_flat_border(image):
                # A prop drawn as a full scene has no backdrop to cut out.
                continue
            cutout = remove_background(image)
        if kind == "character":
            cutout = strip_stray_marks(cutout)
        cutout.save(args.output / path.name, optimize=True)
        print(f"{path.name}: {kind} background removed")


if __name__ == "__main__":
    main()
