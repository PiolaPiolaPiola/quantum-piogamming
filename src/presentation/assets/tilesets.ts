import { HUB_TILESETS } from '../../application/hub-map';

// Tile sheets served from public/assets/tiles/ and maps from public/maps/.
const TILES_PATH = 'assets/tiles';
const MAPS_PATH = 'maps';

// Each key matches a tileset name inside hub.json.
export const HUB_TILESET_IMAGES = Object.values(HUB_TILESETS).map((key) => ({ key, imageUrl: `${TILES_PATH}/${key}.png` }));
export const HUB_MAP = { key: 'hub', url: `${MAPS_PATH}/hub.json` };
