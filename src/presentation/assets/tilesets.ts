// Tile sheets served from public/assets/tiles/ and maps from public/maps/.
const TILES_PATH = 'assets/tiles';
const MAPS_PATH = 'maps';

// The key matches the tileset name inside the Tiled maps that use the sheet.
export const HUB_TILESET = { key: 'hub_tiles_autumn', imageUrl: `${TILES_PATH}/hub_tiles_autumn.png` };
export const HUB_MAP = { key: 'hub', url: `${MAPS_PATH}/hub.json` };
