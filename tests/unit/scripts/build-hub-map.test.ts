import { describe, expect, it } from 'vitest';
import hubMap from '../../../public/maps/hub.json';
import hubAtlas from '../../../public/assets/tiles/hub_tiles_autumn.json';
import v4Atlas from '../../../public/assets/tiles/hub_tiles_v4.json';
import { buildHubMap, formatMap } from '../../../scripts/build-hub-map';
import { HUB_LAYERS, HUB_OBJECTS, HUB_TILESETS } from '../../../src/application/hub-map';
import { atlasCellIndex, parseTileAtlas, type TileAtlas } from '../../../src/application/tile-atlas.schema';

// Spec v1 (2026-12-24) from docs/briefs/stage-1-devin.md, in tiles.
const WIDTH = 48;
const HEIGHT = 32;
const TILE = 32;
const inArch = (col: number, row: number) => col >= 30 && col <= 31 && row >= 13 && row <= 15;
// S1.7 v4 pieces: top-left tile and the map cells their blocking_cells cover.
const V4_PIECES = [
  { name: 'roof_timber_topdown', at: [16, 10], blocks: [[16, 10], [17, 10], [16, 11], [17, 11]] },
  { name: 'shop_brick_awning', at: [10, 16], blocks: [[10, 16], [11, 16], [11, 17]] },
  { name: 'lamp_iron_lit', at: [28, 16], blocks: [[28, 18]] },
];
const pieceBlocks = new Set(V4_PIECES.flatMap((piece) => piece.blocks.map(([col, row]) => `${col},${row}`)));
const isBlocked = (col: number, row: number) =>
  (row <= 15 && !inArch(col, row)) || row >= 30 || pieceBlocks.has(`${col},${row}`);

const atlases = new Map<string, TileAtlas>([
  [HUB_TILESETS.base, parseTileAtlas(hubAtlas, TILE)],
  [HUB_TILESETS.props, parseTileAtlas(v4Atlas, TILE)],
]);

interface CellInfo {
  name: string;
  blocks: boolean;
}

// gid of every sheet cell that belongs to a named atlas tile, in every tileset of the map.
const cellByGid = new Map<number, CellInfo>(
  hubMap.tilesets.flatMap((tileset) => {
    const atlas = atlases.get(tileset.name);
    if (!atlas) throw new Error(`Unknown tileset ${tileset.name}`);
    return atlas.tiles.flatMap((tile) =>
      Array.from({ length: tile.w * tile.h }, (_, i): [number, CellInfo] => {
        const [dx, dy] = [i % tile.w, Math.floor(i / tile.w)];
        const blocks = tile.blockingCells.some(([bx, by]) => bx === dx && by === dy);
        return [tileset.firstgid + atlasCellIndex(atlas, tile, dx, dy), { name: tile.name, blocks }];
      }),
    );
  }),
);

function layerData(name: string): number[] {
  const layer = hubMap.layers.find((candidate) => candidate.name === name);
  if (!layer || !('data' in layer)) throw new Error(`No tile layer ${name}`);
  return layer.data;
}

function objectTile(name: string) {
  const objects = hubMap.layers.find((layer) => layer.name === HUB_LAYERS.objects);
  const object = objects && 'objects' in objects ? objects.objects.find((o) => o.name === name) : undefined;
  if (!object) throw new Error(`No object ${name}`);
  return [Math.floor(object.x / TILE), Math.floor(object.y / TILE)];
}

describe('public/maps/hub.json', () => {
  it('matches npm run maps:build output', () => {
    expect(formatMap(buildHubMap(hubAtlas, v4Atlas))).toBe(formatMap(hubMap));
  });

  it('is 48 x 32 tiles of 32 px with ground, walls and objects layers', () => {
    expect([hubMap.width, hubMap.height, hubMap.tilewidth, hubMap.tileheight]).toEqual([WIDTH, HEIGHT, TILE, TILE]);
    expect(hubMap.layers.map((layer) => [layer.name, layer.type])).toEqual([
      [HUB_LAYERS.ground, 'tilelayer'],
      [HUB_LAYERS.walls, 'tilelayer'],
      [HUB_LAYERS.objects, 'objectgroup'],
    ]);
  });

  it('uses only atlas tiles and fills the whole ground layer', () => {
    const ground = layerData(HUB_LAYERS.ground);
    expect(ground).toHaveLength(WIDTH * HEIGHT);
    expect(ground.every((gid) => cellByGid.has(gid))).toBe(true);
    expect(layerData(HUB_LAYERS.walls).every((gid) => gid === 0 || cellByGid.has(gid))).toBe(true);
  });

  it('blocks the edge, the building band, the bottom wall and the v4 blocking cells only', () => {
    const walls = layerData(HUB_LAYERS.walls);
    for (let row = 0; row < HEIGHT; row++) {
      for (let col = 0; col < WIDTH; col++) {
        const cell = cellByGid.get(walls[row * WIDTH + col] ?? 0);
        expect({ col, row, collides: cell?.blocks ?? false }).toEqual({ col, row, collides: isBlocked(col, row) });
      }
    }
  });

  it('marks every blocking sheet cell with the collides property, in both tilesets', () => {
    expect(hubMap.tilesets.map((tileset) => tileset.name)).toEqual([HUB_TILESETS.base, HUB_TILESETS.props]);
    const marked = hubMap.tilesets.flatMap((tileset) => tileset.tiles.map((tile) => tile.id + tileset.firstgid));
    const blocking = [...cellByGid].filter(([, cell]) => cell.blocks).map(([gid]) => gid);
    expect(marked.sort((a, b) => a - b)).toEqual(blocking.sort((a, b) => a - b));
  });

  it('places the three v4 pieces whole on the walls layer', () => {
    const walls = layerData(HUB_LAYERS.walls);
    for (const { name, at } of V4_PIECES) {
      const tile = atlases.get(HUB_TILESETS.props)?.tiles.find((candidate) => candidate.name === name);
      if (!tile) throw new Error(`No v4 tile ${name}`);
      for (let dy = 0; dy < tile.h; dy++) {
        for (let dx = 0; dx < tile.w; dx++) {
          const gid = walls[((at[1] ?? 0) + dy) * WIDTH + (at[0] ?? 0) + dx] ?? 0;
          expect(cellByGid.get(gid)?.name).toBe(name);
        }
      }
    }
  });

  it('places the player start, the box and the portal on their spec tiles', () => {
    expect(objectTile(HUB_OBJECTS.playerStart)).toEqual([24, 22]);
    expect(objectTile(HUB_OBJECTS.schrodingerBox)).toEqual([32, 21]);
    expect(objectTile(HUB_OBJECTS.gatePortal)).toEqual([30, 13]);
  });
});
