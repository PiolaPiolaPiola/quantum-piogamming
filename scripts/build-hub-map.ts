// npm run maps:build — writes public/maps/hub.json (Tiled JSON) from the hub spec v1 in
// docs/briefs/stage-1-devin.md, the autumn tile atlas and the v4 pieces (S1.7). Runs on Node's built-in TypeScript type stripping.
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

// One atlas inside the map: its tile ids start at firstgid.
interface Tileset {
  name: string;
  atlas: TileAtlas;
  firstgid: number;
}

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
// v4 pieces (S1.7): the roof sits on the blocked upper floor; the shop and the lamp stand in the
// plaza, clear of the arch path, the player start and the box.
const V4_PIECES = [
  { name: 'roof_timber_topdown', col: 16, row: 10 },
  { name: 'shop_brick_awning', col: 10, row: 16 },
  { name: 'lamp_iron_lit', col: 28, row: 16 },
];

type Grid = number[];

const createGrid = (): Grid => new Array<number>(MAP.w * MAP.h).fill(EMPTY);

function stamp(grid: Grid, tileset: Tileset, name: string, col: number, row: number): void {
  const tile = findTile(tileset.atlas, name);
  for (let dy = 0; dy < tile.h; dy++) {
    for (let dx = 0; dx < tile.w; dx++) {
      grid[(row + dy) * MAP.w + col + dx] = tileset.firstgid + atlasCellIndex(tileset.atlas, tile, dx, dy);
    }
  }
}

// Repeats a tile over an area in steps of its own size, so multi-cell tiles stay whole.
function fill(grid: Grid, tileset: Tileset, name: string, area: Area): void {
  const tile = findTile(tileset.atlas, name);
  for (let row = area.row; row < area.row + area.h; row += tile.h) {
    for (let col = area.col; col < area.col + area.w; col += tile.w) stamp(grid, tileset, name, col, row);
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

function buildGround(base: Tileset): Grid {
  const grid = createGrid();
  fill(grid, base, 'ground_grass_autumn', { col: 0, row: 0, w: MAP.w, h: PLAZA.row });
  for (let row = PLAZA.row; row < MAP.h; row++) {
    for (let col = 0; col < MAP.w; col++) stamp(grid, base, plazaTile(col, row), col, row);
  }
  fill(grid, base, 'ground_path_dirt', ARCH_PATH);
  return grid;
}

// Autumn tiles here block fully and the arch passage stays empty. The v4 pieces block only
// their blocking_cells, through the collides property of their tileset.
function buildWalls(base: Tileset, props: Tileset): Grid {
  const grid = createGrid();
  fill(grid, base, 'tree_autumn', EDGE);
  fill(grid, base, 'wall_timber', UPPER_FLOOR);
  fill(grid, base, 'wall_brick', FACADE);
  for (const col of WINDOW_COLS) stamp(grid, base, 'window_lit', col, FACADE.row);
  clear(grid, ARCH);
  fill(grid, base, 'wall_brick', BOTTOM_WALL);
  for (const piece of V4_PIECES) stamp(grid, props, piece.name, piece.col, piece.row);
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

const tileCount = (atlas: TileAtlas): number => atlas.columns * atlasRowCount(atlas);

function buildTileset({ name, atlas, firstgid }: Tileset) {
  const rows = atlasRowCount(atlas);
  return {
    firstgid,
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

export function buildHubMap(baseAtlasData: unknown, propsAtlasData: unknown) {
  const baseAtlas = parseTileAtlas(baseAtlasData, TILE_SIZE);
  const base: Tileset = { name: HUB_TILESETS.base, atlas: baseAtlas, firstgid: FIRST_GID };
  const props: Tileset = {
    name: HUB_TILESETS.props,
    atlas: parseTileAtlas(propsAtlasData, TILE_SIZE),
    firstgid: FIRST_GID + tileCount(baseAtlas),
  };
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
      tileLayer(1, HUB_LAYERS.ground, buildGround(base)),
      tileLayer(2, HUB_LAYERS.walls, buildWalls(base, props)),
      { id: 3, name: HUB_LAYERS.objects, type: 'objectgroup', draworder: 'topdown', x: 0, y: 0, opacity: 1, visible: true, objects },
    ],
    tilesets: [buildTileset(base), buildTileset(props)],
  };
}

// Pretty-printed, with each tile data array on one line as Tiled writes it.
export function formatMap(map: unknown): string {
  const json = JSON.stringify(map, null, 2).replace(/\[\s*(\d+(?:,\s*\d+)*)\s*\]/g, (_, nums: string) => `[${nums.replace(/\s+/g, '')}]`);
  return `${json}\n`;
}

function main(): void {
  const readAtlas = (name: string): unknown => JSON.parse(readFileSync(`${TILES_DIR}/${name}.json`, 'utf8'));
  writeFileSync(MAP_PATH, formatMap(buildHubMap(readAtlas(HUB_TILESETS.base), readAtlas(HUB_TILESETS.props))));
  console.log(`maps:build wrote ${MAP_PATH}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
