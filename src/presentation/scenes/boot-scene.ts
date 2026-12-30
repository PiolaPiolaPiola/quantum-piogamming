import Phaser from 'phaser';
import { parseTileAtlas } from '../../application/tile-atlas.schema';
import { HUB_MAP, HUB_TILESET_IMAGES } from '../assets/tilesets';
import { TILE_SIZE_PX } from '../pixel-art';
import { HubScene } from './hub-scene';

// Loads the shared assets once, then hands over to the hub.
export class BootScene extends Phaser.Scene {
  static readonly KEY = 'BootScene';

  constructor() {
    super(BootScene.KEY);
  }

  preload(): void {
    for (const { key, imageUrl, atlasKey, atlasUrl } of HUB_TILESET_IMAGES) {
      this.load.image(key, imageUrl);
      this.load.json(atlasKey, atlasUrl);
    }
    this.load.tilemapTiledJSON(HUB_MAP.key, HUB_MAP.url);
  }

  create(): void {
    for (const { key, atlasKey } of HUB_TILESET_IMAGES) this.addAtlasFrames(key, atlasKey);
    this.scene.start(HubScene.KEY);
  }

  // One frame per atlas tile, named as in the atlas, so scenes draw sprites by name.
  private addAtlasFrames(key: string, atlasKey: string): void {
    const atlas = parseTileAtlas(this.cache.json.get(atlasKey), TILE_SIZE_PX);
    const texture = this.textures.get(key);
    for (const { name, x, y, w, h } of atlas.tiles) texture.add(name, 0, x, y, w * atlas.tileSize, h * atlas.tileSize);
  }
}
