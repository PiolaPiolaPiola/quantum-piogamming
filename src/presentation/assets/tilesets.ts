import { HUB_TILESETS } from '../../application/hub-map';

// Tile sheets served from public/assets/tiles/ and maps from public/maps/.
const TILES_PATH = 'assets/tiles';
const MAPS_PATH = 'maps';

// Each key matches a tileset name inside hub.json; its atlas names the sprites on the sheet.
export const HUB_TILESET_IMAGES = Object.values(HUB_TILESETS).map((key) => ({
  key,
  imageUrl: `${TILES_PATH}/${key}.png`,
  atlasKey: `${key}_atlas`,
  atlasUrl: `${TILES_PATH}/${key}.json`,
}));
export const HUB_MAP = { key: 'hub', url: `${MAPS_PATH}/hub.json` };
