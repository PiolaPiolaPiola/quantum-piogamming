import { describe, expect, it } from 'vitest';
import { directionFromKeys, hitboxBlocked, movePlayer, type MovementWorld } from '../../../src/domain/movement';

const TILE = 32;
const noKeys = { up: false, down: false, left: false, right: false };

// 10 x 10 tiles, with a wall along row 0 and outside the map.
function world(isBlocked = (col: number, row: number) => row <= 0 || col < 0 || col >= 10 || row >= 10): MovementWorld {
  return { speedPxPerS: 96, hitbox: { width: 20, height: 12 }, tileSize: TILE, isBlocked };
}

describe('directionFromKeys', () => {
  it('returns null when no arrow key is down', () => {
    expect(directionFromKeys(noKeys)).toBeNull();
  });

  it('never returns a diagonal', () => {
    expect(directionFromKeys({ ...noKeys, up: true, left: true })).toBe('up');
  });
});

describe('movePlayer', () => {
  const start = { x: 160, y: 160 };

  it('moves speed x time on free tiles', () => {
    const end = movePlayer(start, 'right', 50, world());
    expect(end.x).toBeCloseTo(164.8);
    expect(end.y).toBe(160);
    expect(movePlayer(start, null, 50, world())).toBe(start);
  });

  it('stops next to a blocked tile instead of entering it', () => {
    const end = movePlayer({ x: 160, y: 50 }, 'up', 100, world());
    expect(end).toEqual({ x: 160, y: TILE + 12 });
    expect(hitboxBlocked(end, world())).toBe(false);
  });

  it('blocks a move when any corner of the hitbox reaches a blocked tile', () => {
    const wallAtColumn6 = world((col) => col === 6);
    expect(movePlayer({ x: 180, y: 160 }, 'right', 100, wallAtColumn6)).toEqual({ x: 182, y: 160 });
  });

  it('treats the map edge as blocked', () => {
    expect(movePlayer({ x: 11, y: 160 }, 'left', 100, world())).toEqual({ x: 10, y: 160 });
  });

  it('caps a long frame at 100 ms', () => {
    expect(movePlayer(start, 'down', 5000, world()).y).toBeCloseTo(169.6);
  });
});
