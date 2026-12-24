import { describe, expect, it } from 'vitest';
import hubMap from '../../../public/maps/hub.json';
import hubAtlas from '../../../public/assets/tiles/hub_tiles_autumn.json';
import { buildHubMap, formatMap } from '../../../scripts/build-hub-map';
import { HUB_LAYERS, HUB_OBJECTS } from '../../../src/application/hub-map';
import { atlasCellIndex, parseTileAtlas } from '../../../src/application/tile-atlas.schema';

// Spec v1 (2026-12-24) from docs/briefs/stage-1-devin.md, in tiles.
const WIDTH = 48;
const HEIGHT = 32;
const TILE = 32;
const inArch = (col: number, row: number) => col >= 30 && col <= 31 && row >= 13 && row <= 15;
const isBlocked = (col: number, row: number) => (row <= 15 && !inArch(col, row)) || row >= 30;

const atlas = parseTileAtlas(hubAtlas, TILE);
const firstGid = hubMap.tilesets[0]?.firstgid ?? 1;

// gid of every sheet cell that belongs to a named atlas tile.
const tileByGid = new Map(
  atlas.tiles.flatMap((tile) =>
    Array.from({ length: tile.w * tile.h }, (_, i) => [
      firstGid + atlasCellIndex(atlas, tile, i % tile.w, Math.floor(i / tile.w)),
      tile,
    ] as const),
  ),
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
    expect(formatMap(buildHubMap(hubAtlas))).toBe(formatMap(hubMap));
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
    expect(ground.every((gid) => tileByGid.has(gid))).toBe(true);
    expect(layerData(HUB_LAYERS.walls).every((gid) => gid === 0 || tileByGid.has(gid))).toBe(true);
  });

  it('blocks the edge, the building band and the bottom wall, but not the arch or the plaza', () => {
    const walls = layerData(HUB_LAYERS.walls);
    for (let row = 0; row < HEIGHT; row++) {
      for (let col = 0; col < WIDTH; col++) {
        const tile = tileByGid.get(walls[row * WIDTH + col] ?? 0);
        expect({ col, row, collides: tile?.collides ?? false }).toEqual({ col, row, collides: isBlocked(col, row) });
      }
    }
  });

  it('marks every colliding sheet cell with the collides property', () => {
    const marked = new Set(hubMap.tilesets[0]?.tiles.map((tile) => tile.id + firstGid));
    const colliding = [...tileByGid].filter(([, tile]) => tile.collides).map(([gid]) => gid);
    expect([...marked].sort()).toEqual(colliding.sort());
  });

  it('places the player start, the box and the portal on their spec tiles', () => {
    expect(objectTile(HUB_OBJECTS.playerStart)).toEqual([24, 22]);
    expect(objectTile(HUB_OBJECTS.schrodingerBox)).toEqual([32, 21]);
    expect(objectTile(HUB_OBJECTS.gatePortal)).toEqual([30, 13]);
  });
});
