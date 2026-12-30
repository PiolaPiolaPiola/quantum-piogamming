import { z } from 'zod';

// Names shared by public/maps/hub.json, the script that builds it and the scenes that read it.
export const HUB_LAYERS = { ground: 'ground', walls: 'walls', objects: 'objects' } as const;
export const HUB_OBJECTS = {
  playerStart: 'player_start',
  schrodingerBox: 'hub_prop_schrodinger_box',
  gatePortal: 'hub_prop_gate_portal',
} as const;
export const COLLIDES_PROPERTY = 'collides';
// Tileset names inside hub.json; the scenes load each sheet under the same key.
export const HUB_TILESETS = { town: 'hub_tiles_v7' } as const;
// Sprites drawn from the town sheet by their atlas name.
export const HUB_SPRITES = { piola: 'piola_chick_idle', player: 'player_female_idle', schrodingerBox: 'box_schrodinger_idle' } as const;

const mapPointSchema = z.object({ x: z.number(), y: z.number() });
const mapAreaSchema = mapPointSchema.extend({ width: z.number().positive(), height: z.number().positive() });

export type MapPoint = z.infer<typeof mapPointSchema>;
export type MapArea = z.infer<typeof mapAreaSchema>;

export function parseMapPoint(object: unknown, name: string): MapPoint {
  const result = mapPointSchema.safeParse(object);
  if (!result.success) throw new Error(`Map object "${name}" is missing or has no position`);
  return result.data;
}

export function parseMapArea(object: unknown, name: string): MapArea {
  const result = mapAreaSchema.safeParse(object);
  if (!result.success) throw new Error(`Map object "${name}" is missing or has no area`);
  return result.data;
}

export function areaCenter(area: MapArea): MapPoint {
  return { x: area.x + area.width / 2, y: area.y + area.height / 2 };
}
