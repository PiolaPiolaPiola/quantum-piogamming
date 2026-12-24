// Hub gameplay tuning. Pixel values are at 1x (32 px tiles), before the camera zoom.
export const PLAYER_SPEED_PX_PER_S = 96;
// Same size as the player sprites prepared in S1.0.
export const PLAYER_SIZE_PX = { width: 32, height: 48 } as const;
// Only the feet collide, so Piola can stand right below a wall.
export const PLAYER_HITBOX_PX = { width: 20, height: 12 } as const;
// Piola's feet within this many tiles of an object's centre show its "!" bubble.
export const INTERACTION_RANGE_TILES = 2;
// Dialog text speed.
export const TYPEWRITER_CHARS_PER_SECOND = 40;
