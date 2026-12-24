export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

export type BlockedCell = (col: number, row: number) => boolean;

export interface MovementWorld {
  readonly speedPxPerS: number;
  readonly hitbox: Size;
  readonly tileSize: number;
  readonly isBlocked: BlockedCell;
}

const DIRECTION_ORDER: readonly Direction[] = ['up', 'down', 'left', 'right'];
const VECTORS: Readonly<Record<Direction, Point>> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
// Keeps a hitbox edge that lies exactly on a tile border out of the next tile.
const EDGE_EPSILON = 0.001;
const MAX_STEP_PX = 1;
// A long pause (tab in background) must not turn into one huge jump.
const MAX_FRAME_MS = 100;

// One direction at a time: four-way movement, never diagonal.
export function directionFromKeys(pressed: Readonly<Record<Direction, boolean>>): Direction | null {
  return DIRECTION_ORDER.find((direction) => pressed[direction]) ?? null;
}

// The hitbox is centred on the feet point and extends up from it.
export function hitboxBlocked(feet: Point, world: MovementWorld): boolean {
  const { width, height } = world.hitbox;
  const cell = (px: number) => Math.floor(px / world.tileSize);
  for (let row = cell(feet.y - height); row <= cell(feet.y - EDGE_EPSILON); row++) {
    for (let col = cell(feet.x - width / 2); col <= cell(feet.x + width / 2 - EDGE_EPSILON); col++) {
      if (world.isBlocked(col, row)) return true;
    }
  }
  return false;
}

// Steps of at most 1 px, so a frame never passes through a wall and Piola stops next to it.
export function movePlayer(feet: Point, direction: Direction | null, deltaMs: number, world: MovementWorld): Point {
  if (!direction) return feet;
  const vector = VECTORS[direction];
  let remaining = (world.speedPxPerS * Math.min(deltaMs, MAX_FRAME_MS)) / 1000;
  let current = feet;
  while (remaining > 0) {
    const step = Math.min(MAX_STEP_PX, remaining);
    const next = { x: current.x + vector.x * step, y: current.y + vector.y * step };
    if (hitboxBlocked(next, world)) break;
    current = next;
    remaining -= step;
  }
  return current;
}
