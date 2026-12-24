import { z } from 'zod';

// Shape of a tile atlas in public/assets/tiles/. Multi-cell objects span w x h cells from
// (col, row), and x/y repeat that origin in pixels, so both must agree.
const atlasTileSchema = z.object({
  name: z.string().regex(/^[a-z0-9]+(_[a-z0-9]+)*$/),
  col: z.number().int().nonnegative(),
  row: z.number().int().nonnegative(),
  w: z.number().int().positive(),
  h: z.number().int().positive(),
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
  collides: z.boolean(),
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
