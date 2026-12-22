"""Prepare the Stage 1 sprites (S1.0).

Reads the full-size generated images in design/frames/, removes the background
from character and prop sprites, downscales everything to the 32 px pixel grid
with nearest-neighbour resampling and writes the results with the same file
names to design/sprites/, plus design/sprites/contact-sheet.png to review them
all in one image. Run it again whenever a frame changes:

    python scripts/prepare-sprites.py
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = REPO_ROOT / "design" / "frames"
DEFAULT_OUTPUT = REPO_ROOT / "design" / "sprites"

TILE_PX = 32
CHARACTER_FRAME = (32, 48)
# Screens (backgrounds, UI panels) are 16:9, so 512x288 keeps the ratio on the 32 px grid.
SCREEN_LONG_SIDE = 512
PROP_LONG_SIDE = 96

# Generated backgrounds are a flat colour with a few levels of noise; anything
# further than this from the border colour is part of the sprite.
BACKGROUND_TOLERANCE = 14
# A border with more variation than this is a scene, not a flat backdrop to remove.
FLAT_BORDER_MAX_DEVIATION = 10
ALPHA_THRESHOLD = 128
# Specks smaller than this share of the biggest figure are leftovers, not frames.
MIN_FIGURE_SHARE = 0.05
# Guide marks (dashed baselines, crosshairs) are thin lines; the opening below
# erases features thinner than this many source pixels and keeps the figures.
STRAY_MARK_MAX_THICKNESS = 20
STRAY_MARK_WORK_SCALE = 4

CONTACT_SHEET_NAME = "contact-sheet.png"
CONTACT_SHEET_WIDTH = 1600
# Zoom small sprites up to about this height so they are easy to inspect.
CONTACT_SHEET_ROW_PX = 192
CHECKER_PX = 8
CHECKER_COLORS = ((200, 200, 200, 255), (150, 150, 150, 255))
SHEET_BACKGROUND = (32, 32, 40, 255)
LABEL_COLOR = (235, 235, 235, 255)
LABEL_HEIGHT = 18
GAP = 12


@dataclass
class Sprite:
    name: str
    kind: str
    image: Image.Image
    note: str = ""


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


def split_figures(cutout: Image.Image) -> list[Image.Image]:
    """Split a cutout into the figures it holds, left to right.

    Walk cycles and two-frame sheets come as several poses in one image,
    separated by fully transparent columns.
    """
    alpha = np.asarray(cutout.getchannel("A")) > 0
    filled_columns = alpha.any(axis=0)
    runs, start = [], None
    for x, filled in enumerate(list(filled_columns) + [False]):
        if filled and start is None:
            start = x
        elif not filled and start is not None:
            runs.append((start, x))
            start = None
    areas = [alpha[:, a:b].sum() for a, b in runs]
    largest = max(areas)
    figures = []
    for (a, b), area in zip(runs, areas):
        if area >= largest * MIN_FIGURE_SHARE:
            figure = cutout.crop((a, 0, b, cutout.height))
            figures.append(figure.crop(figure.getbbox()))
    return figures


def fit(image: Image.Image, box: tuple[int, int]) -> Image.Image:
    """Scale uniformly with nearest neighbour so the image fits inside box."""
    scale = min(box[0] / image.width, box[1] / image.height)
    size = (max(1, round(image.width * scale)), max(1, round(image.height * scale)))
    return image.resize(size, Image.Resampling.NEAREST)


def round_up_to_tile(value: int) -> int:
    return -(-value // TILE_PX) * TILE_PX


def place_bottom_center(image: Image.Image, size: tuple[int, int]) -> Image.Image:
    canvas = Image.new("RGBA", size, (0, 0, 0, 0))
    canvas.paste(image, ((size[0] - image.width) // 2, size[1] - image.height))
    return canvas


def prepare_character(image: Image.Image) -> tuple[Image.Image, str]:
    """Return a horizontal strip of 32x48 frames, one per pose in the source."""
    figures = split_figures(strip_stray_marks(remove_background(image)))
    # One scale for every pose keeps the character the same size across frames.
    widest = max(f.width for f in figures)
    tallest = max(f.height for f in figures)
    scale = min(CHARACTER_FRAME[0] / widest, CHARACTER_FRAME[1] / tallest)
    strip = Image.new("RGBA", (CHARACTER_FRAME[0] * len(figures), CHARACTER_FRAME[1]))
    for index, figure in enumerate(figures):
        size = (max(1, round(figure.width * scale)), max(1, round(figure.height * scale)))
        frame = place_bottom_center(figure.resize(size, Image.Resampling.NEAREST), CHARACTER_FRAME)
        strip.paste(frame, (index * CHARACTER_FRAME[0], 0))
    note = f"{len(figures)} frames" if len(figures) > 1 else ""
    return strip, note


def prepare_prop(image: Image.Image) -> tuple[Image.Image, str]:
    if not has_flat_border(image):
        # A prop drawn as a full scene has no backdrop to cut out.
        return prepare_screen(image)[0], "kept opaque: no flat background"
    cutout = remove_background(image)
    cutout = cutout.crop(cutout.getbbox())
    scaled = fit(cutout, (PROP_LONG_SIDE, PROP_LONG_SIDE))
    canvas = (round_up_to_tile(scaled.width), round_up_to_tile(scaled.height))
    return place_bottom_center(scaled, canvas), ""


def prepare_screen(image: Image.Image) -> tuple[Image.Image, str]:
    scaled = fit(image.convert("RGBA"), (SCREEN_LONG_SIDE, SCREEN_LONG_SIDE))
    canvas = (round_up_to_tile(scaled.width), round_up_to_tile(scaled.height))
    if canvas == scaled.size:
        return scaled, ""
    framed = Image.new("RGBA", canvas, (0, 0, 0, 0))
    framed.paste(scaled, ((canvas[0] - scaled.width) // 2, (canvas[1] - scaled.height) // 2))
    return framed, "padded to the 32 px grid"


PREPARERS = {"character": prepare_character, "prop": prepare_prop, "screen": prepare_screen}


def prepare_all(source: Path, output: Path) -> list[Sprite]:
    output.mkdir(parents=True, exist_ok=True)
    sprites = []
    for path in sorted(source.glob("*.png")):
        kind = sprite_kind(path.name)
        with Image.open(path) as image:
            result, note = PREPARERS[kind](image)
        result.save(output / path.name, optimize=True)
        sprites.append(Sprite(path.name, kind, result, note))
        print(f"{path.name}: {kind} {result.width}x{result.height} {note}".rstrip())
    return sprites


def checkerboard(size: tuple[int, int]) -> Image.Image:
    """Grey checks behind each sprite make its transparency visible."""
    board = Image.new("RGBA", size, CHECKER_COLORS[0])
    draw = ImageDraw.Draw(board)
    for y in range(0, size[1], CHECKER_PX):
        for x in range(0, size[0], CHECKER_PX):
            if (x // CHECKER_PX + y // CHECKER_PX) % 2:
                draw.rectangle((x, y, x + CHECKER_PX - 1, y + CHECKER_PX - 1), CHECKER_COLORS[1])
    return board


def build_contact_sheet(sprites: list[Sprite]) -> Image.Image:
    """Lay every sprite out in reading order, zoomed so pixels stay crisp."""
    font = ImageFont.load_default(size=12)
    tiles = []
    for sprite in sprites:
        zoom = max(1, CONTACT_SHEET_ROW_PX // sprite.image.height)
        zoomed = sprite.image.resize(
            (sprite.image.width * zoom, sprite.image.height * zoom), Image.Resampling.NEAREST
        )
        label = f"{sprite.name} {sprite.image.width}x{sprite.image.height}"
        if sprite.note:
            label += f" ({sprite.note})"
        width = max(zoomed.width, round(font.getlength(label)))
        tile = Image.new("RGBA", (width, zoomed.height + LABEL_HEIGHT), SHEET_BACKGROUND)
        ImageDraw.Draw(tile).text((0, 2), label, font=font, fill=LABEL_COLOR)
        backdrop = checkerboard(zoomed.size)
        backdrop.alpha_composite(zoomed)
        tile.paste(backdrop, (0, LABEL_HEIGHT))
        tiles.append(tile)

    positions, x, y, row_height = [], GAP, GAP, 0
    for tile in tiles:
        if x > GAP and x + tile.width + GAP > CONTACT_SHEET_WIDTH:
            x, y, row_height = GAP, y + row_height + GAP, 0
        positions.append((x, y))
        x += tile.width + GAP
        row_height = max(row_height, tile.height)
    sheet = Image.new("RGBA", (CONTACT_SHEET_WIDTH, y + row_height + GAP), SHEET_BACKGROUND)
    for tile, position in zip(tiles, positions):
        sheet.paste(tile, position)
    return sheet


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    sprites = prepare_all(args.source, args.output)
    build_contact_sheet(sprites).save(args.output / CONTACT_SHEET_NAME, optimize=True)


if __name__ == "__main__":
    main()
