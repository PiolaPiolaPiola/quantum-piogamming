import { describe, expect, it } from 'vitest';
import { parseMapPoint } from '../../../src/application/hub-map';

describe('parseMapPoint', () => {
  it('returns the position of a map object', () => {
    expect(parseMapPoint({ name: 'player_start', x: 784, y: 720, point: true }, 'player_start')).toEqual({ x: 784, y: 720 });
  });

  it('fails when the object is missing or has no position', () => {
    expect(() => parseMapPoint(null, 'player_start')).toThrow(/player_start/);
    expect(() => parseMapPoint({ name: 'player_start' }, 'player_start')).toThrow(/no position/);
  });
});
