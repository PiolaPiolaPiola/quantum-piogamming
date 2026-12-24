import Phaser from 'phaser';
import { findTile, parseTileAtlas, type TileAtlas } from '../../application/tile-atlas.schema';
import { HUB_TILESET } from '../assets/tilesets';
import { TILE_SIZE_PX } from '../pixel-art';

// Placeholder screen for S1.1: three tiles prove the sheet and its atlas load.
const PLACEHOLDER_TILES = ['ground_cobble_a', 'wall_brick', 'tree_autumn'] as const;
const PLACEHOLDER_GAP_CELLS = 1;

export class BootScene extends Phaser.Scene {
  static readonly KEY = 'BootScene';

  constructor() {
    super(BootScene.KEY);
  }

  preload(): void {
    this.load.image(HUB_TILESET.key, HUB_TILESET.imageUrl);
    this.load.json(HUB_TILESET.atlasKey, HUB_TILESET.atlasUrl);
  }

  create(): void {
    const atlas = parseTileAtlas(this.cache.json.get(HUB_TILESET.atlasKey), TILE_SIZE_PX);
    addTileFrames(this.textures.get(HUB_TILESET.key), atlas);
    this.drawPlaceholder(atlas);
  }

  private drawPlaceholder(atlas: TileAtlas): void {
    let col = PLACEHOLDER_GAP_CELLS;
    for (const name of PLACEHOLDER_TILES) {
      const tile = findTile(atlas, name);
      this.add.image(col * atlas.tileSize, PLACEHOLDER_GAP_CELLS * atlas.tileSize, HUB_TILESET.key, tile.name).setOrigin(0);
      col += tile.w + PLACEHOLDER_GAP_CELLS;
    }
  }
}

// One named frame per atlas entry, sized to the cells it spans.
function addTileFrames(texture: Phaser.Textures.Texture, atlas: TileAtlas): void {
  for (const tile of atlas.tiles) {
    texture.add(tile.name, 0, tile.x, tile.y, tile.w * atlas.tileSize, tile.h * atlas.tileSize);
  }
}
