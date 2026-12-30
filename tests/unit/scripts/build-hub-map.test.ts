import { describe, expect, it } from 'vitest';
import hubMap from '../../../public/maps/hub.json';
import v6Atlas from '../../../public/assets/tiles/hub_tiles_v6.json';
import { buildHubMap, formatMap } from '../../../scripts/build-hub-map';
import { HUB_LAYERS, HUB_OBJECTS, HUB_TILESETS } from '../../../src/application/hub-map';
import { atlasCellIndex, findTile, parseTileAtlas } from '../../../src/application/tile-atlas.schema';

// Layout v2 (2026-12-30) from docs/briefs/hub-layout-v2.md, cut to three floors on
// 2026-12-31: facades end at row 11, the sidewalk is rows 12-13 and the street 14-27.
const WIDTH = 48;
const HEIGHT = 32;
const TILE = 32;
const BUILDING_BAND_LAST_ROW = 11;
const STREET_ROWS = { first: 14, last: 27 };
// Above the sidewalk only the open door cells and the top of the arch passage are reachable.
const REACHABLE_ABOVE_SIDEWALK = ['0,11', '12,11', '13,11', '22,11', '23,11', '37,11'];
const ARCH_PASSAGE = ['37,11', '37,12'];
// Pieces that stand whole on the walls layer, with their top-left tile.
const PIECES: [string, number, number][] = [
  ['tree_autumn_large', 38, 0],
  ['tree_autumn_large', 43, 0],
  ['chimney_brick', 3, 2],
  ['chimney_brick', 11, 2],
  ['chimney_brick', 24, 2],
  ['shop_brick_awning', 0, 10],
  ['mid_brick_door', 12, 10],
  ['timber_facade_door', 22, 10],
  ['gate_stone_arch', 36, 10],
  ['crates_stack', 29, 12],
  ['crate_wood', 31, 13],
  ['barrel_wood', 28, 13],
  ['crates_stack', 42, 12],
  ['crate_wood', 44, 13],
  ['lamp_iron_lit', 4, 12],
  ['lamp_iron_lit', 45, 12],
  ['sign_board_blank', 9, 12],
  ['bench_wood', 14, 13],
  ['planter_autumn', 17, 13],
  ['bush_autumn', 0, 26],
  ['bush_autumn', 44, 26],
];

const atlas = parseTileAtlas(v6Atlas, TILE);
const [tileset] = hubMap.tilesets;
if (!tileset) throw new Error('hub.json has no tileset');

interface CellInfo {
  name: string;
  blocks: boolean;
}

// gid of every sheet cell that belongs to a named atlas tile.
const cellByGid = new Map<number, CellInfo>(
  atlas.tiles.flatMap((tile) =>
    Array.from({ length: tile.w * tile.h }, (_, i): [number, CellInfo] => {
      const [dx, dy] = [i % tile.w, Math.floor(i / tile.w)];
      const blocks = tile.blockingCells.some(([bx, by]) => bx === dx && by === dy);
      return [tileset.firstgid + atlasCellIndex(atlas, tile, dx, dy), { name: tile.name, blocks }];
    }),
  ),
);

function layerData(name: string): number[] {
  const layer = hubMap.layers.find((candidate) => candidate.name === name);
  if (!layer || !('data' in layer)) throw new Error(`No tile layer ${name}`);
  return layer.data;
}

const walls = layerData(HUB_LAYERS.walls);
const wallCell = (col: number, row: number) => cellByGid.get(walls[row * WIDTH + col] ?? 0);
const isBlocked = (col: number, row: number) => wallCell(col, row)?.blocks ?? false;

function mapObject(name: string) {
  const objects = hubMap.layers.find((layer) => layer.name === HUB_LAYERS.objects);
  const object = objects && 'objects' in objects ? objects.objects.find((o) => o.name === name) : undefined;
  if (!object) throw new Error(`No object ${name}`);
  return object;
}

function objectTile(name: string): [number, number] {
  const object = mapObject(name);
  return [Math.floor(object.x / TILE), Math.floor(object.y / TILE)];
}

// Every tile a placeholder block covers, as "col,row".
function objectCells(name: string): string[] {
  const { x, y, width, height } = mapObject(name);
  const cells: string[] = [];
  for (let row = y / TILE; row < (y + height) / TILE; row++) {
    for (let col = x / TILE; col < (x + width) / TILE; col++) cells.push(`${col},${row}`);
  }
  return cells;
}

// Cells Piola can walk to from the start, four directions, inside the map.
function reachableFrom([startCol, startRow]: [number, number]): Set<string> {
  const seen = new Set<string>([`${startCol},${startRow}`]);
  const queue: [number, number][] = [[startCol, startRow]];
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [col, row] = next;
    for (const [c, r] of [[col + 1, row], [col - 1, row], [col, row + 1], [col, row - 1]] as const) {
      const key = `${c},${r}`;
      if (c < 0 || r < 0 || c >= WIDTH || r >= HEIGHT || seen.has(key) || isBlocked(c, r)) continue;
      seen.add(key);
      queue.push([c, r]);
    }
  }
  return seen;
}

describe('public/maps/hub.json', () => {
  it('matches npm run maps:build output', () => {
    expect(formatMap(buildHubMap(v6Atlas))).toBe(formatMap(hubMap));
  });

  it('is 48 x 32 tiles of 32 px with ground, walls and objects layers', () => {
    expect([hubMap.width, hubMap.height, hubMap.tilewidth, hubMap.tileheight]).toEqual([WIDTH, HEIGHT, TILE, TILE]);
    expect(hubMap.layers.map((layer) => [layer.name, layer.type])).toEqual([
      [HUB_LAYERS.ground, 'tilelayer'],
      [HUB_LAYERS.walls, 'tilelayer'],
      [HUB_LAYERS.objects, 'objectgroup'],
    ]);
  });

  it('uses only atlas v6 tiles and fills the whole ground layer', () => {
    expect(hubMap.tilesets.map(({ name }) => name)).toEqual([HUB_TILESETS.town]);
    const ground = layerData(HUB_LAYERS.ground);
    expect(ground).toHaveLength(WIDTH * HEIGHT);
    expect(ground.every((gid) => cellByGid.has(gid))).toBe(true);
    expect(walls.every((gid) => gid === 0 || cellByGid.has(gid))).toBe(true);
  });

  it('marks exactly the atlas blocking cells with the collides property', () => {
    const marked = tileset.tiles.map((tile) => tile.id + tileset.firstgid);
    const blocking = [...cellByGid].filter(([, cell]) => cell.blocks).map(([gid]) => gid);
    expect(marked.sort((a, b) => a - b)).toEqual(blocking.sort((a, b) => a - b));
  });

  it('places every listed piece whole at its tile', () => {
    for (const [name, col, row] of PIECES) {
      const tile = findTile(atlas, name);
      for (let dy = 0; dy < tile.h; dy++) {
        for (let dx = 0; dx < tile.w; dx++) {
          const expected = tileset.firstgid + atlasCellIndex(atlas, tile, dx, dy);
          expect([name, col + dx, row + dy, walls[(row + dy) * WIDTH + col + dx]]).toEqual([name, col + dx, row + dy, expected]);
        }
      }
    }
  });

  it('builds the back and right walls from wall_stone_seamless in its 2 x 2 pattern', () => {
    const wall = findTile(atlas, 'wall_stone_seamless');
    const wallAreas = [
      { firstCol: 28, lastCol: 46, firstRow: 6, lastRow: 11 },
      { firstCol: 47, lastCol: 47, firstRow: 4, lastRow: 27 },
    ];
    for (const { firstCol, lastCol, firstRow, lastRow } of wallAreas) {
      for (let row = firstRow; row <= lastRow; row++) {
        for (let col = firstCol; col <= lastCol; col++) {
          if (wallCell(col, row)?.name === 'gate_stone_arch') continue;
          const expected = tileset.firstgid + atlasCellIndex(atlas, wall, col % 2, row % 2);
          expect({ col, row, gid: walls[row * WIDTH + col] }).toEqual({ col, row, gid: expected });
        }
      }
    }
    expect(walls.some((gid) => cellByGid.get(gid)?.name === 'wall_stone')).toBe(false);
  });

  it('blocks the right wall column and the hedge row', () => {
    for (let row = 4; row <= STREET_ROWS.last; row++) expect({ row, blocked: isBlocked(WIDTH - 1, row) }).toEqual({ row, blocked: true });
    for (let col = 0; col < WIDTH; col++) expect({ col, blocked: isBlocked(col, HEIGHT - 1) }).toEqual({ col, blocked: true });
  });

  it('keeps the street open except the blocking cells of its props', () => {
    for (let row = STREET_ROWS.first; row <= STREET_ROWS.last; row++) {
      for (let col = 0; col < WIDTH - 1; col++) {
        const cell = wallCell(col, row);
        if (cell?.blocks) expect(['lamp_iron_lit', 'bush_autumn']).toContain(cell.name);
      }
    }
  });

  it('lets Piola reach the building band only through the arch passage', () => {
    const reachable = reachableFrom(objectTile(HUB_OBJECTS.playerStart));
    const intoBuildings = [...reachable].filter((key) => Number(key.split(',')[1]) <= BUILDING_BAND_LAST_ROW);
    expect(intoBuildings.sort()).toEqual(REACHABLE_ABOVE_SIDEWALK);
    expect(reachable.has(objectTile(HUB_OBJECTS.schrodingerBox).join(','))).toBe(true);
    expect(reachable.has(objectTile(HUB_OBJECTS.gatePortal).join(','))).toBe(true);
  });

  it('sizes the placeholders: the box one tile, the portal the whole arch passage', () => {
    expect(objectCells(HUB_OBJECTS.schrodingerBox)).toEqual(['32,21']);
    expect(objectCells(HUB_OBJECTS.gatePortal)).toEqual(ARCH_PASSAGE);
  });

  it('puts every placeholder cell on open ground Piola can reach', () => {
    const reachable = reachableFrom(objectTile(HUB_OBJECTS.playerStart));
    const cells = [HUB_OBJECTS.schrodingerBox, HUB_OBJECTS.gatePortal].flatMap(objectCells);
    expect(cells.filter((cell) => !reachable.has(cell))).toEqual([]);
  });

  it('places the player start, the box and the portal on their layout tiles', () => {
    expect(objectTile(HUB_OBJECTS.playerStart)).toEqual([24, 22]);
    expect(objectTile(HUB_OBJECTS.schrodingerBox)).toEqual([32, 21]);
    expect(objectTile(HUB_OBJECTS.gatePortal)).toEqual([37, 11]);
  });
});
