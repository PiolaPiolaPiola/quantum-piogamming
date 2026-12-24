import Phaser from 'phaser';
import { HUB_MAP, HUB_TILESET } from '../assets/tilesets';
import { HubScene } from './hub-scene';

// Loads the shared assets once, then hands over to the hub.
export class BootScene extends Phaser.Scene {
  static readonly KEY = 'BootScene';

  constructor() {
    super(BootScene.KEY);
  }

  preload(): void {
    this.load.image(HUB_TILESET.key, HUB_TILESET.imageUrl);
    this.load.tilemapTiledJSON(HUB_MAP.key, HUB_MAP.url);
  }

  create(): void {
    this.scene.start(HubScene.KEY);
  }
}
