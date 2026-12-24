import { describe, expect, it } from 'vitest';
import { areaCenter, parseMapArea, parseMapPoint } from '../../../src/application/hub-map';

describe('parseMapPoint', () => {
  it('returns the position of a map object', () => {
    expect(parseMapPoint({ name: 'player_start', x: 784, y: 720, point: true }, 'player_start')).toEqual({ x: 784, y: 720 });
  });

  it('fails when the object is missing or has no position', () => {
    expect(() => parseMapPoint(null, 'player_start')).toThrow(/player_start/);
    expect(() => parseMapPoint({ name: 'player_start' }, 'player_start')).toThrow(/no position/);
  });
});

describe('parseMapArea', () => {
  it('returns the area of a prop and its centre', () => {
    const area = parseMapArea({ name: 'hub_prop_schrodinger_box', x: 1024, y: 672, width: 32, height: 32 }, 'box');
    expect(areaCenter(area)).toEqual({ x: 1040, y: 688 });
  });

  it('fails for a point object without size', () => {
    expect(() => parseMapArea({ x: 1, y: 2, width: 0, height: 0 }, 'box')).toThrow(/no area/);
  });
});
