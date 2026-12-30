// npm run maps:build — writes public/maps/hub.json (Tiled JSON) from the hub layout v2 in
// docs/briefs/hub-layout-v2.md and the v6 tile atlas. Runs on Node's built-in TypeScript type stripping.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COLLIDES_PROPERTY, HUB_LAYERS, HUB_OBJECTS, HUB_TILESETS } from '../src/application/hub-map.ts';
import {
  atlasCellIndex,
  atlasRowCount,
  blockingCellIndexes,
  findTile,
  parseTileAtlas,
  type TileAtlas,
} from '../src/application/tile-atlas.schema.ts';

const TILES_DIR = 'public/assets/tiles';
const MAP_PATH = 'public/maps/hub.json';
// Relative to the map file, as Tiled stores it.
const MAP_TILES_DIR = '../assets/tiles';
const TILE_SIZE = 32;
const FIRST_GID = 1;
const EMPTY = 0;

interface Area {
  col: number;
  row: number;
  w: number;
  h: number;
}

interface Placement {
  name: string;
  col: number;
  row: number;
}

// Layout v2 (2026-12-30), in tiles, cut to three floors on 2026-12-31 to match the reference.
// Positions are the top-left cell of each tile.
const MAP = { w: 48, h: 32 };
const PLAYER_START = { col: 24, row: 22 };
// Each prop's area is the size of its placeholder block until the sprites arrive.
const PROPS = [
  { name: HUB_OBJECTS.schrodingerBox, col: 32, row: 21, w: 1, h: 1 },
  // It fills the arch passage, both open cells of the arch's middle column.
  { name: HUB_OBJECTS.gatePortal, col: 37, row: 11, w: 1, h: 2 },
];

const ROOFS: Area = { col: 0, row: 0, w: MAP.w, h: 4 };
const CAPS_ROW = 4;
const STACK_ROW = 6;
const SIDEWALK: Area = { col: 0, row: 12, w: MAP.w, h: 2 };
const STREET: Area = { col: 0, row: 14, w: MAP.w, h: 14 };
const CURB: Area = { col: 0, row: 28, w: MAP.w, h: 1 };
const EDGE: Area = { col: 0, row: 29, w: MAP.w, h: 2 };
const HEDGE: Area = { col: 0, row: 31, w: MAP.w, h: 1 };
const BACK_WALL: Area = { col: 28, row: 6, w: 19, h: 6 };
const RIGHT_WALL: Area = { col: 47, row: 4, w: 1, h: 24 };
const WALL = 'wall_stone_seamless';
const TREES = [
  { name: 'tree_autumn_large', col: 38, row: 0 },
  { name: 'tree_autumn_large', col: 43, row: 0 },
];
// Chimneys rise from the slate over the brick gables and the timber roof, as in the reference.
const CHIMNEYS: Placement[] = [
  { name: 'chimney_brick', col: 3, row: 2 },
  { name: 'chimney_brick', col: 11, row: 2 },
  { name: 'chimney_brick', col: 24, row: 2 },
];
// The arch stands on the sidewalk with its base one row under the wall's, so its
// open middle column is (37, 11)-(37, 12).
const ARCH = { name: 'gate_stone_arch', col: 36, row: 10 };

// Facade columns, two tiles wide, from the cap at row 4 down to the ground floor at rows 10-11.
// Three floors each: two mid modules over the ground floor, as in the reference.
const GABLE = 'brick_facade_gable';
const SLATE = 'roof_slate_block';
const B_WIN = 'mid_brick_window';
const B_PLAIN = 'mid_brick_plain';
const T_ROOF = 'roof_timber_block';
// mid_timber_* stack without the light top band that seams timber_facade_*.
const M_T_WIN = 'mid_timber_window';
const M_T_PLAIN = 'mid_timber_plain';
// Ground floors get windows at street level, like the reference facades.
const BRICK_HOUSE = [B_WIN, B_WIN, B_WIN];
const BRICK_HOUSE_RIGHT = [B_WIN, B_PLAIN, B_WIN];
const TIMBER_HOUSE = [M_T_WIN, M_T_WIN, M_T_WIN];
const FACADE_COLUMNS: { col: number; stack: string[] }[] = [
  { col: 0, stack: [GABLE, B_PLAIN, B_PLAIN, 'shop_brick_awning'] },
  { col: 2, stack: [GABLE, ...BRICK_HOUSE] },
  { col: 4, stack: [SLATE, ...BRICK_HOUSE] },
  { col: 6, stack: [GABLE, ...BRICK_HOUSE] },
  { col: 8, stack: [SLATE, ...BRICK_HOUSE] },
  { col: 10, stack: [GABLE, ...BRICK_HOUSE] },
  { col: 12, stack: [SLATE, ...BRICK_HOUSE.slice(0, -1), 'mid_brick_door'] },
  { col: 14, stack: [GABLE, ...BRICK_HOUSE_RIGHT] },
  { col: 16, stack: [GABLE, ...BRICK_HOUSE_RIGHT] },
  { col: 18, stack: [T_ROOF, ...TIMBER_HOUSE] },
  { col: 20, stack: [T_ROOF, M_T_WIN, M_T_PLAIN, M_T_WIN] },
  { col: 22, stack: [T_ROOF, ...TIMBER_HOUSE.slice(0, -1), 'timber_facade_door'] },
  { col: 24, stack: [T_ROOF, M_T_PLAIN, M_T_WIN, M_T_WIN] },
  { col: 26, stack: [T_ROOF, M_T_WIN, M_T_PLAIN, M_T_WIN] },
];
// Crates stand on the sidewalk at the foot of the wall; the rest dress the sidewalk edge.
const STREET_PROPS: Placement[] = [
  { name: 'crates_stack', col: 29, row: 12 },
  { name: 'crate_wood', col: 31, row: 13 },
  { name: 'barrel_wood', col: 28, row: 13 },
  { name: 'crates_stack', col: 42, row: 12 },
  { name: 'crate_wood', col: 44, row: 13 },
  { name: 'lamp_iron_lit', col: 4, row: 12 },
  { name: 'lamp_iron_lit', col: 45, row: 12 },
  { name: 'sign_board_blank', col: 9, row: 12 },
  // As in the reference: the bench right of the brick door, the planter before the timber house.
  { name: 'bench_wood', col: 14, row: 13 },
  { name: 'planter_autumn', col: 17, row: 13 },
  { name: 'bush_autumn', col: 0, row: 26 },
  { name: 'bush_autumn', col: 44, row: 26 },
];
// Leaves stay off the way from Piola's start to the box and to the arch.
const LEAVES = { name: 'leaves_pile', count: 10, seed: 20261230 };
const PIOLA_PATH: Area[] = [
  { col: 23, row: 14, w: 16, h: 10 },
  { col: 36, row: 11, w: 3, h: 13 },
];

type Grid = number[];

const createGrid = (): Grid => new Array<number>(MAP.w * MAP.h).fill(EMPTY);
const inArea = (area: Area, col: number, row: number): boolean =>
  col >= area.col && col < area.col + area.w && row >= area.row && row < area.row + area.h;

// Writes a whole multi-cell tile. Overlaps throw unless asked for, so a misplaced prop fails the build.
function stamp(grid: Grid, atlas: TileAtlas, { name, col, row }: Placement, canReplace = false): void {
  const tile = findTile(atlas, name);
  for (let dy = 0; dy < tile.h; dy++) {
    for (let dx = 0; dx < tile.w; dx++) {
      const [x, y] = [col + dx, row + dy];
      if (x >= MAP.w || y >= MAP.h) throw new Error(`${name} at (${col}, ${row}) leaves the map`);
      const index = y * MAP.w + x;
      if (!canReplace && grid[index] !== EMPTY) throw new Error(`${name} at (${col}, ${row}) overlaps (${x}, ${y})`);
      grid[index] = FIRST_GID + atlasCellIndex(atlas, tile, dx, dy);
    }
  }
}

// Repeats a tile over an area in steps of its own size, so multi-cell tiles stay whole.
function fill(grid: Grid, atlas: TileAtlas, name: string, area: Area): void {
  const tile = findTile(atlas, name);
  for (let row = area.row; row < area.row + area.h; row += tile.h) {
    for (let col = area.col; col < area.col + area.w; col += tile.w) stamp(grid, atlas, { name, col, row }, true);
  }
}

// Repeats a seamless tile on the map grid, so neighbouring areas join; cells past the area edge are cut off.
function fillSeamless(grid: Grid, atlas: TileAtlas, name: string, area: Area): void {
  const tile = findTile(atlas, name);
  for (let row = area.row; row < area.row + area.h; row++) {
    for (let col = area.col; col < area.col + area.w; col++) {
      grid[row * MAP.w + col] = FIRST_GID + atlasCellIndex(atlas, tile, col % tile.w, row % tile.h);
    }
  }
}

// mulberry32: a fixed seed keeps every build identical.
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scatterLeaves(walls: Grid, atlas: TileAtlas): void {
  const free: Placement[] = [];
  for (const area of [STREET, EDGE]) {
    for (let row = area.row; row < area.row + area.h; row++) {
      for (let col = area.col; col < area.col + area.w; col++) {
        const isOnPath = PIOLA_PATH.some((path) => inArea(path, col, row));
        if (walls[row * MAP.w + col] === EMPTY && !isOnPath) free.push({ name: LEAVES.name, col, row });
      }
    }
  }
  const random = seededRandom(LEAVES.seed);
  for (let i = 0; i < LEAVES.count; i++) {
    const [leaf] = free.splice(Math.floor(random() * free.length), 1);
    if (leaf) stamp(walls, atlas, leaf);
  }
}

// Passable floor under everything; the slate shows behind the gables, the trees and the caps.
function buildGround(atlas: TileAtlas): Grid {
  const grid = createGrid();
  fill(grid, atlas, 'ground_cobble_street', { col: 0, row: 0, w: MAP.w, h: MAP.h });
  fill(grid, atlas, SLATE, ROOFS);
  fill(grid, atlas, SLATE, { col: 0, row: CAPS_ROW, w: BACK_WALL.col, h: STACK_ROW - CAPS_ROW });
  fill(grid, atlas, 'ground_cobble_street', SIDEWALK);
  fill(grid, atlas, 'ground_curb', CURB);
  return grid;
}

// Only atlas blocking_cells collide, through the collides property of the tileset.
function buildWalls(atlas: TileAtlas): Grid {
  const grid = createGrid();
  fill(grid, atlas, SLATE, ROOFS);
  for (const tree of TREES) stamp(grid, atlas, tree, true);
  for (const chimney of CHIMNEYS) stamp(grid, atlas, chimney, true);
  for (const { col, stack } of FACADE_COLUMNS) {
    stack.forEach((name, i) => stamp(grid, atlas, { name, col, row: CAPS_ROW + i * 2 }));
  }
  fillSeamless(grid, atlas, WALL, BACK_WALL);
  fillSeamless(grid, atlas, WALL, RIGHT_WALL);
  stamp(grid, atlas, ARCH, true);
  for (const prop of STREET_PROPS) stamp(grid, atlas, prop);
  fill(grid, atlas, 'hedge_low', HEDGE);
  scatterLeaves(grid, atlas);
  return grid;
}

function tileLayer(id: number, name: string, data: Grid) {
  return { id, name, type: 'tilelayer', width: MAP.w, height: MAP.h, x: 0, y: 0, opacity: 1, visible: true, data };
}

function tileObject(id: number, { name, col, row, w, h }: Placement & { w: number; h: number }) {
  const base = { id, name, type: 'prop', rotation: 0, visible: true };
  return { ...base, x: col * TILE_SIZE, y: row * TILE_SIZE, width: w * TILE_SIZE, height: h * TILE_SIZE };
}

function buildObjects() {
  const playerStart = {
    id: 1,
    name: HUB_OBJECTS.playerStart,
    type: 'spawn',
    point: true,
    rotation: 0,
    visible: true,
    x: (PLAYER_START.col + 0.5) * TILE_SIZE,
    y: (PLAYER_START.row + 0.5) * TILE_SIZE,
    width: 0,
    height: 0,
  };
  return [playerStart, ...PROPS.map((prop, i) => tileObject(i + 2, prop))];
}

function buildTileset(name: string, atlas: TileAtlas) {
  const rows = atlasRowCount(atlas);
  return {
    firstgid: FIRST_GID,
    name,
    image: `${MAP_TILES_DIR}/${atlas.image}`,
    imagewidth: atlas.columns * atlas.tileSize,
    imageheight: rows * atlas.tileSize,
    tilewidth: atlas.tileSize,
    tileheight: atlas.tileSize,
    columns: atlas.columns,
    tilecount: atlas.columns * rows,
    margin: 0,
    spacing: 0,
    tiles: blockingCellIndexes(atlas).map((id) => ({ id, properties: [{ name: COLLIDES_PROPERTY, type: 'bool', value: true }] })),
  };
}

export function buildHubMap(atlasData: unknown) {
  const atlas = parseTileAtlas(atlasData, TILE_SIZE);
  const objects = buildObjects();
  return {
    type: 'map',
    version: '1.10',
    tiledversion: '1.10.2',
    orientation: 'orthogonal',
    renderorder: 'right-down',
    infinite: false,
    compressionlevel: -1,
    width: MAP.w,
    height: MAP.h,
    tilewidth: TILE_SIZE,
    tileheight: TILE_SIZE,
    nextlayerid: 4,
    nextobjectid: objects.length + 1,
    layers: [
      tileLayer(1, HUB_LAYERS.ground, buildGround(atlas)),
      tileLayer(2, HUB_LAYERS.walls, buildWalls(atlas)),
      { id: 3, name: HUB_LAYERS.objects, type: 'objectgroup', draworder: 'topdown', x: 0, y: 0, opacity: 1, visible: true, objects },
    ],
    tilesets: [buildTileset(HUB_TILESETS.town, atlas)],
  };
}

// Pretty-printed, with each tile data array on one line as Tiled writes it.
export function formatMap(map: unknown): string {
  const json = JSON.stringify(map, null, 2).replace(/\[\s*(\d+(?:,\s*\d+)*)\s*\]/g, (_, nums: string) => `[${nums.replace(/\s+/g, '')}]`);
  return `${json}\n`;
}

function main(): void {
  const atlas: unknown = JSON.parse(readFileSync(`${TILES_DIR}/${HUB_TILESETS.town}.json`, 'utf8'));
  writeFileSync(MAP_PATH, formatMap(buildHubMap(atlas)));
  console.log(`maps:build wrote ${MAP_PATH}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
