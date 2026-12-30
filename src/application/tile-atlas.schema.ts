import { z } from 'zod';

// Shape of a tile atlas in public/assets/tiles/. Multi-cell objects span w x h cells from
// (col, row), and x/y repeat that origin in pixels, so both must agree.
const tileFields = {
  name: z.string().regex(/^[a-z0-9]+(_[a-z0-9]+)*$/),
  col: z.number().int().nonnegative(),
  row: z.number().int().nonnegative(),
  w: z.number().int().positive(),
  h: z.number().int().positive(),
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
};

// [dx, dy] inside the tile, as the atlas lists blocking_cells.
const cellSchema = z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]);
export type TileCell = z.infer<typeof cellSchema>;

function allCells(tile: { w: number; h: number }): TileCell[] {
  return Array.from({ length: tile.w * tile.h }, (_, i): TileCell => [i % tile.w, Math.floor(i / tile.w)]);
}

// v3 and later list the blocking cells of each tile.
const cellTileSchema = z
  .object({ ...tileFields, blocking_cells: z.array(cellSchema) })
  .transform(({ blocking_cells, ...tile }) => ({ ...tile, blockingCells: blocking_cells }));

// hub_tiles_autumn flags whole tiles with collides; it reads as every cell blocking or none.
const collidesTileSchema = z
  .object({ ...tileFields, collides: z.boolean() })
  .transform(({ collides, ...tile }) => ({ ...tile, blockingCells: collides ? allCells(tile) : [] }));

const atlasTileSchema = z
  .union([cellTileSchema, collidesTileSchema])
  .refine((tile) => tile.blockingCells.every(([dx, dy]) => dx < tile.w && dy < tile.h), {
    message: 'Blocking cells must lie inside the tile',
  })
  .refine((tile) => new Set(tile.blockingCells.map(([dx, dy]) => `${dx},${dy}`)).size === tile.blockingCells.length, {
    message: 'Blocking cells must be unique',
  });

const tileAtlasSchema = z
  .object({
    image: z.string().min(1),
    tileSize: z.number().int().positive(),
    columns: z.number().int().positive(),
    tiles: z.array(atlasTileSchema).min(1),
  })
  .refine((atlas) => new Set(atlas.tiles.map((tile) => tile.name)).size === atlas.tiles.length, {
    message: 'Tile names must be unique',
  })
  .refine(
    (atlas) =>
      atlas.tiles.every((tile) => tile.x === tile.col * atlas.tileSize && tile.y === tile.row * atlas.tileSize),
    { message: 'Tile x/y must equal col/row times tileSize' },
  )
  .refine((atlas) => atlas.tiles.every((tile) => tile.col + tile.w <= atlas.columns), {
    message: 'Tiles must fit inside the sheet columns',
  });

export type TileAtlas = z.infer<typeof tileAtlasSchema>;
export type AtlasTile = TileAtlas['tiles'][number];

export function parseTileAtlas(data: unknown, expectedTileSize: number): TileAtlas {
  const atlas = tileAtlasSchema.parse(data);
  if (atlas.tileSize !== expectedTileSize) {
    throw new Error(`Atlas tile size is ${atlas.tileSize} px, expected ${expectedTileSize} px`);
  }
  return atlas;
}

// Sheet cell of one part of a multi-cell tile, counted row by row as Tiled counts tile ids.
export function atlasCellIndex(atlas: TileAtlas, tile: AtlasTile, dx: number, dy: number): number {
  return (tile.row + dy) * atlas.columns + tile.col + dx;
}

export function atlasRowCount(atlas: TileAtlas): number {
  return Math.max(...atlas.tiles.map((tile) => tile.row + tile.h));
}

export function findTile(atlas: TileAtlas, name: string): AtlasTile {
  const tile = atlas.tiles.find((candidate) => candidate.name === name);
  if (!tile) throw new Error(`Tile "${name}" is not in the atlas`);
  return tile;
}

// Sheet cells that block the player, for the collides property of the Tiled tileset.
export function blockingCellIndexes(atlas: TileAtlas): number[] {
  return atlas.tiles
    .flatMap((tile) => tile.blockingCells.map(([dx, dy]) => atlasCellIndex(atlas, tile, dx, dy)))
    .sort((a, b) => a - b);
}
