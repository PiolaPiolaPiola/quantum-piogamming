import { describe, expect, it } from 'vitest';
import hubAtlas from '../../../public/assets/tiles/hub_tiles_autumn.json';
import tokens from '../../../design/quantum-piogamming-tokens.json';
import { findTile, parseTileAtlas } from '../../../src/application/tile-atlas.schema';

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

describe('findTile', () => {
  it('fails for a name that is not in the atlas', () => {
    expect(() => findTile(parseTileAtlas(hubAtlas, TILE_SIZE), 'missing_tile')).toThrow(/missing_tile/);
  });
});
