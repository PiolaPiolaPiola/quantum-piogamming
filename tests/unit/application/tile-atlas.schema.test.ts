import { describe, expect, it } from 'vitest';
import hubAtlas from '../../../public/assets/tiles/hub_tiles_autumn.json';
import v4Atlas from '../../../public/assets/tiles/hub_tiles_v4.json';
import v5Atlas from '../../../public/assets/tiles/hub_tiles_v5.json';
import v6Atlas from '../../../public/assets/tiles/hub_tiles_v6.json';
import { HUB_SPRITES } from '../../../src/application/hub-map';
import v3Atlas from '../../fixtures/atlases/hub_tiles_v3.json';
import tokens from '../../../design/quantum-piogamming-tokens.json';
import { blockingCellIndexes, findTile, parseTileAtlas } from '../../../src/application/tile-atlas.schema';

const TILE_SIZE = tokens.assets.tileSizePx;

const HUB_TILE_NAMES = [
  'ground_cobble_a',
  'ground_cobble_b',
  'ground_path_dirt',
  'ground_leaves',
  'ground_grass_autumn',
  'wall_brick',
  'wall_timber',
  'roof_slate',
  'door_wood',
  'window_lit',
  'lamp_post',
  'bench_wood',
  'planter',
  'tree_autumn',
  'chalkboard_outdoor',
  'fence_low',
];

function atlasWith(tiles: unknown[], tileSize = TILE_SIZE) {
  return { image: 'sheet.png', tileSize, columns: 8, tiles };
}

const groundTile = { name: 'ground_a', col: 0, row: 0, w: 1, h: 1, x: 0, y: 0, collides: false };
const cellTile = { name: 'crates', col: 0, row: 0, w: 2, h: 2, x: 0, y: 0, blocking_cells: [[0, 0]] };

describe('parseTileAtlas', () => {
  it('parses the hub atlas and lists its 16 tiles', () => {
    const atlas = parseTileAtlas(hubAtlas, TILE_SIZE);
    expect(atlas.tiles.map((tile) => tile.name)).toEqual(HUB_TILE_NAMES);
  });

  it('keeps multi-cell objects with their cell span', () => {
    const atlas = parseTileAtlas(hubAtlas, TILE_SIZE);
    expect(findTile(atlas, 'tree_autumn')).toMatchObject({ w: 2, h: 2 });
    expect(findTile(atlas, 'lamp_post')).toMatchObject({ w: 1, h: 3 });
  });

  it('rejects an atlas with a different tile size', () => {
    expect(() => parseTileAtlas(atlasWith([groundTile], 16), TILE_SIZE)).toThrow(/tile size/);
  });

  it('rejects pixel offsets that do not match col and row', () => {
    expect(() => parseTileAtlas(atlasWith([{ ...groundTile, x: 5 }]), TILE_SIZE)).toThrow(/col\/row/);
  });

  it('rejects duplicate names and tiles outside the sheet', () => {
    expect(() => parseTileAtlas(atlasWith([groundTile, groundTile]), TILE_SIZE)).toThrow(/unique/);
    const wide = { ...groundTile, col: 7, x: 7 * TILE_SIZE, w: 2 };
    expect(() => parseTileAtlas(atlasWith([wide]), TILE_SIZE)).toThrow(/columns/);
  });
});

describe('parseTileAtlas with blocking_cells (S1.7)', () => {
  const V4_PIECES = ['lamp_iron_lit', 'shop_brick_awning', 'roof_timber_topdown'];

  it('parses the v3 atlas without collides', () => {
    const atlas = parseTileAtlas(v3Atlas, TILE_SIZE);
    expect(atlas.tiles).toHaveLength(34);
    expect(findTile(atlas, 'brick_facade_door').blockingCells).toEqual([[0, 0], [1, 0]]);
    expect(findTile(atlas, 'leaves_pile').blockingCells).toEqual([]);
  });

  it('parses the v4 atlas: v3 tiles plus the three new pieces', () => {
    const atlas = parseTileAtlas(v4Atlas, TILE_SIZE);
    const names = atlas.tiles.map((tile) => tile.name);
    expect(names).toEqual([...parseTileAtlas(v3Atlas, TILE_SIZE).tiles.map((tile) => tile.name), ...V4_PIECES]);
    expect(findTile(atlas, 'lamp_iron_lit')).toMatchObject({ w: 1, h: 3, blockingCells: [[0, 2]] });
    expect(findTile(atlas, 'shop_brick_awning')).toMatchObject({ w: 2, h: 2, blockingCells: [[0, 0], [1, 0], [1, 1]] });
    expect(findTile(atlas, 'roof_timber_topdown')).toMatchObject({ w: 2, h: 2, blockingCells: [[0, 0], [1, 0], [0, 1], [1, 1]] });
  });

  it('parses the v5 atlas: v4 tiles plus the chick and box sprites, 1 x 1 each', () => {
    const atlas = parseTileAtlas(v5Atlas, TILE_SIZE);
    const v4Names = parseTileAtlas(v4Atlas, TILE_SIZE).tiles.map((tile) => tile.name);
    expect(atlas.tiles.map((tile) => tile.name)).toEqual([...v4Names, ...Object.values(HUB_SPRITES)]);
    for (const sprite of Object.values(HUB_SPRITES)) expect(findTile(atlas, sprite)).toMatchObject({ w: 1, h: 1 });
  });

  it('parses the v6 atlas: v5 tiles plus the planter, the bench and the seamless wall', () => {
    const atlas = parseTileAtlas(v6Atlas, TILE_SIZE);
    const v5Names = parseTileAtlas(v5Atlas, TILE_SIZE).tiles.map((tile) => tile.name);
    expect(atlas.tiles.map((tile) => tile.name)).toEqual([...v5Names, 'planter_autumn', 'bench_wood', 'wall_stone_seamless']);
    expect(findTile(atlas, 'planter_autumn')).toMatchObject({ w: 1, h: 1, blockingCells: [[0, 0]] });
    expect(findTile(atlas, 'bench_wood')).toMatchObject({ w: 2, h: 1, blockingCells: [[0, 0], [1, 0]] });
    expect(findTile(atlas, 'wall_stone_seamless')).toMatchObject({ w: 2, h: 2, blockingCells: [[0, 0], [1, 0], [0, 1], [1, 1]] });
  });

  it('reads collides as every cell blocking or none', () => {
    const atlas = parseTileAtlas(hubAtlas, TILE_SIZE);
    expect(findTile(atlas, 'tree_autumn').blockingCells).toEqual([[0, 0], [1, 0], [0, 1], [1, 1]]);
    expect(findTile(atlas, 'fence_low').blockingCells).toEqual([]);
  });

  it('lists the sheet cells that block', () => {
    const atlas = parseTileAtlas(atlasWith([{ ...cellTile, blocking_cells: [[1, 1], [0, 0]] }]), TILE_SIZE);
    expect(blockingCellIndexes(atlas)).toEqual([0, 9]);
  });

  it('rejects a tile with neither collides nor blocking_cells', () => {
    const bare = { name: 'crates', col: 0, row: 0, w: 2, h: 2, x: 0, y: 0 };
    expect(() => parseTileAtlas(atlasWith([bare]), TILE_SIZE)).toThrow();
  });

  it('rejects blocking cells outside the tile or repeated', () => {
    expect(() => parseTileAtlas(atlasWith([{ ...cellTile, blocking_cells: [[2, 0]] }]), TILE_SIZE)).toThrow(/inside the tile/);
    expect(() => parseTileAtlas(atlasWith([{ ...cellTile, blocking_cells: [[0, 0], [0, 0]] }]), TILE_SIZE)).toThrow(/unique/);
  });
});

describe('findTile', () => {
  it('fails for a name that is not in the atlas', () => {
    expect(() => findTile(parseTileAtlas(hubAtlas, TILE_SIZE), 'missing_tile')).toThrow(/missing_tile/);
  });
});
