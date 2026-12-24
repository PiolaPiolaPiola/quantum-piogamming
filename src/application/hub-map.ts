import { z } from 'zod';

// Names shared by public/maps/hub.json, the script that builds it and the scenes that read it.
export const HUB_LAYERS = { ground: 'ground', walls: 'walls', objects: 'objects' } as const;
export const HUB_OBJECTS = {
  playerStart: 'player_start',
  schrodingerBox: 'hub_prop_schrodinger_box',
  gatePortal: 'hub_prop_gate_portal',
} as const;
export const COLLIDES_PROPERTY = 'collides';

const mapPointSchema = z.object({ x: z.number(), y: z.number() });

export type MapPoint = z.infer<typeof mapPointSchema>;

export function parseMapPoint(object: unknown, name: string): MapPoint {
  const result = mapPointSchema.safeParse(object);
  if (!result.success) throw new Error(`Map object "${name}" is missing or has no position`);
  return result.data;
}
