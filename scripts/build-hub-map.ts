// npm run maps:build — writes public/maps/hub.json (Tiled JSON) from the hub spec v1 in
// docs/briefs/stage-1-devin.md and the tile atlas. Runs on Node's built-in TypeScript type stripping.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COLLIDES_PROPERTY, HUB_LAYERS, HUB_OBJECTS } from '../src/application/hub-map.ts';
import {
  atlasCellIndex,
  atlasRowCount,
  findTile,
  parseTileAtlas,
  type TileAtlas,
} from '../src/application/tile-atlas.schema.ts';

const ATLAS_PATH = 'public/assets/tiles/hub_tiles_autumn.json';
const MAP_PATH = 'public/maps/hub.json';
const TILESET_NAME = 'hub_tiles_autumn';
// Relative to the map file, as Tiled stores it.
const TILESET_IMAGE = '../assets/tiles/hub_tiles_autumn.png';
const TILE_SIZE = 32;
const FIRST_GID = 1;
const EMPTY = 0;

interface Area {
  col: number;
  row: number;
  w: number;
  h: number;
}

// Spec v1 (2026-12-24), in tiles.
const MAP = { w: 48, h: 32 };
const PLAYER_START = { col: 24, row: 22 };
const PROPS = [
  { name: HUB_OBJECTS.schrodingerBox, col: 32, row: 21 },
  { name: HUB_OBJECTS.gatePortal, col: 30, row: 13 },
];
const EDGE: Area = { col: 0, row: 0, w: MAP.w, h: 10 };
const UPPER_FLOOR: Area = { col: 0, row: 10, w: MAP.w, h: 2 };
const FACADE: Area = { col: 0, row: 12, w: MAP.w, h: 4 };
const ARCH: Area = { col: 30, row: 13, w: 2, h: 3 };
const PLAZA: Area = { col: 0, row: 16, w: MAP.w, h: 14 };
const BOTTOM_WALL: Area = { col: 0, row: 30, w: MAP.w, h: 2 };
const ARCH_PATH: Area = { col: 30, row: 13, w: 2, h: 8 };
const WINDOW_COLS = [3, 9, 15, 21, 27, 34, 40, 45];

type Grid = number[];

const createGrid = (): Grid => new Array<number>(MAP.w * MAP.h).fill(EMPTY);

function stamp(grid: Grid, atlas: TileAtlas, name: string, col: number, row: number): void {
  const tile = findTile(atlas, name);
  for (let dy = 0; dy < tile.h; dy++) {
    for (let dx = 0; dx < tile.w; dx++) {
      grid[(row + dy) * MAP.w + col + dx] = FIRST_GID + atlasCellIndex(atlas, tile, dx, dy);
    }
  }
}

// Repeats a tile over an area in steps of its own size, so multi-cell tiles stay whole.
function fill(grid: Grid, atlas: TileAtlas, name: string, area: Area): void {
  const tile = findTile(atlas, name);
  for (let row = area.row; row < area.row + area.h; row += tile.h) {
    for (let col = area.col; col < area.col + area.w; col += tile.w) stamp(grid, atlas, name, col, row);
  }
}

function clear(grid: Grid, area: Area): void {
  for (let row = area.row; row < area.row + area.h; row++) grid.fill(EMPTY, row * MAP.w + area.col, row * MAP.w + area.col + area.w);
}

// Fixed pattern, so every build writes the same file.
function plazaTile(col: number, row: number): string {
  const hash = (col * 73 + row * 151 + col * row * 17) % 97;
  if (hash < 3) return 'ground_leaves';
  return hash % 3 === 0 ? 'ground_cobble_b' : 'ground_cobble_a';
}

function buildGround(atlas: TileAtlas): Grid {
  const grid = createGrid();
  fill(grid, atlas, 'ground_grass_autumn', { col: 0, row: 0, w: MAP.w, h: PLAZA.row });
  for (let row = PLAZA.row; row < MAP.h; row++) {
    for (let col = 0; col < MAP.w; col++) stamp(grid, atlas, plazaTile(col, row), col, row);
  }
  fill(grid, atlas, 'ground_path_dirt', ARCH_PATH);
  return grid;
}

// Every tile here has collides: true in the atlas; the arch passage stays empty.
function buildWalls(atlas: TileAtlas): Grid {
  const grid = createGrid();
  fill(grid, atlas, 'tree_autumn', EDGE);
  fill(grid, atlas, 'wall_timber', UPPER_FLOOR);
  fill(grid, atlas, 'wall_brick', FACADE);
  for (const col of WINDOW_COLS) stamp(grid, atlas, 'window_lit', col, FACADE.row);
  clear(grid, ARCH);
  fill(grid, atlas, 'wall_brick', BOTTOM_WALL);
  return grid;
}

function tileLayer(id: number, name: string, data: Grid) {
  return { id, name, type: 'tilelayer', width: MAP.w, height: MAP.h, x: 0, y: 0, opacity: 1, visible: true, data };
}

function tileObject(id: number, name: string, col: number, row: number) {
  const base = { id, name, type: 'prop', rotation: 0, visible: true };
  return { ...base, x: col * TILE_SIZE, y: row * TILE_SIZE, width: TILE_SIZE, height: TILE_SIZE };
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
  return [playerStart, ...PROPS.map((prop, i) => tileObject(i + 2, prop.name, prop.col, prop.row))];
}

function buildTileset(atlas: TileAtlas) {
  const rows = atlasRowCount(atlas);
  const colliding = atlas.tiles
    .filter((tile) => tile.collides)
    .flatMap((tile) =>
      Array.from({ length: tile.w * tile.h }, (_, i) => atlasCellIndex(atlas, tile, i % tile.w, Math.floor(i / tile.w))),
    )
    .sort((a, b) => a - b);
  return {
    firstgid: FIRST_GID,
    name: TILESET_NAME,
    image: TILESET_IMAGE,
    imagewidth: atlas.columns * atlas.tileSize,
    imageheight: rows * atlas.tileSize,
    tilewidth: atlas.tileSize,
    tileheight: atlas.tileSize,
    columns: atlas.columns,
    tilecount: atlas.columns * rows,
    margin: 0,
    spacing: 0,
    tiles: colliding.map((id) => ({ id, properties: [{ name: COLLIDES_PROPERTY, type: 'bool', value: true }] })),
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
    tilesets: [buildTileset(atlas)],
  };
}

// Pretty-printed, with each tile data array on one line as Tiled writes it.
export function formatMap(map: unknown): string {
  const json = JSON.stringify(map, null, 2).replace(/\[\s*(\d+(?:,\s*\d+)*)\s*\]/g, (_, nums: string) => `[${nums.replace(/\s+/g, '')}]`);
  return `${json}\n`;
}

function main(): void {
  const atlas: unknown = JSON.parse(readFileSync(ATLAS_PATH, 'utf8'));
  writeFileSync(MAP_PATH, formatMap(buildHubMap(atlas)));
  console.log(`maps:build wrote ${MAP_PATH}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
