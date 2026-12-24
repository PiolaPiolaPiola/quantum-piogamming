import { describe, expect, it } from 'vitest';
import { INTERACTION_RANGE_TILES } from '../../../src/domain/gameplay.config';
import { isWithinRange } from '../../../src/domain/interaction';

const TILE = 32;
const box = { x: 1040, y: 688 };
const near = (player: { x: number; y: number }) => isWithinRange(player, box, INTERACTION_RANGE_TILES, TILE);

describe('isWithinRange', () => {
  it('uses a range of 2 tiles', () => {
    expect(INTERACTION_RANGE_TILES).toBe(2);
  });

  it('shows the bubble up to exactly 2 tiles away', () => {
    expect(near(box)).toBe(true);
    expect(near({ x: box.x + 2 * TILE, y: box.y })).toBe(true);
    expect(near({ x: box.x, y: box.y - 2 * TILE })).toBe(true);
  });

  it('hides the bubble when Piola is farther than 2 tiles', () => {
    expect(near({ x: box.x + 2 * TILE + 1, y: box.y })).toBe(false);
    expect(near({ x: box.x + 2 * TILE, y: box.y + 2 * TILE })).toBe(false);
  });
});
