// Tile sheets served from public/assets/tiles/. The atlas sits next to its sheet.
const TILES_PATH = 'assets/tiles';

function tileset(key: string) {
  return { key, atlasKey: `${key}_atlas`, imageUrl: `${TILES_PATH}/${key}.png`, atlasUrl: `${TILES_PATH}/${key}.json` };
}

export const HUB_TILESET = tileset('hub_tiles_autumn');
