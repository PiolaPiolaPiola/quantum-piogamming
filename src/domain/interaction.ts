import type { Point } from './movement';

// Straight-line distance, so the range is a circle around the object, not a square.
export function isWithinRange(player: Point, target: Point, rangeTiles: number, tileSize: number): boolean {
  return Math.hypot(player.x - target.x, player.y - target.y) <= rangeTiles * tileSize;
}
