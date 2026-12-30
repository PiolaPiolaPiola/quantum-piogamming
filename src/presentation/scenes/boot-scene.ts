import Phaser from 'phaser';
import { HUB_MAP, HUB_TILESET_IMAGES } from '../assets/tilesets';
import { HubScene } from './hub-scene';

// Loads the shared assets once, then hands over to the hub.
export class BootScene extends Phaser.Scene {
  static readonly KEY = 'BootScene';

  constructor() {
    super(BootScene.KEY);
  }

  preload(): void {
    for (const { key, imageUrl } of HUB_TILESET_IMAGES) this.load.image(key, imageUrl);
    this.load.tilemapTiledJSON(HUB_MAP.key, HUB_MAP.url);
  }

  create(): void {
    this.scene.start(HubScene.KEY);
  }
}
