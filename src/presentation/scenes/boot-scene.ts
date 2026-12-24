import Phaser from 'phaser';
import { COLLIDES_PROPERTY, HUB_LAYERS, HUB_OBJECTS, parseMapPoint } from '../../application/hub-map';
import { HUB_MAP, HUB_TILESET } from '../assets/tilesets';
import { BASE_PIXEL_SCALE, TILE_SIZE_PX } from '../pixel-art';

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
    const map = this.make.tilemap({ key: HUB_MAP.key });
    const tileset = map.addTilesetImage(HUB_TILESET.key, HUB_TILESET.key);
    if (!tileset) throw new Error(`Tileset "${HUB_TILESET.key}" is not in map "${HUB_MAP.key}"`);
    map.createLayer(HUB_LAYERS.ground, tileset);
    map.createLayer(HUB_LAYERS.walls, tileset)?.setCollisionByProperty({ [COLLIDES_PROPERTY]: true });
    this.followPlayerStart(map);
  }

  // Piola is added in S1.3; until then the camera follows the start tile.
  private followPlayerStart(map: Phaser.Tilemaps.Tilemap): void {
    const object = map.findObject(HUB_LAYERS.objects, (candidate) => candidate.name === HUB_OBJECTS.playerStart);
    const start = parseMapPoint(object, HUB_OBJECTS.playerStart);
    const anchor = this.add.zone(start.x, start.y, TILE_SIZE_PX, TILE_SIZE_PX);
    const camera = this.cameras.main;
    camera.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    camera.setZoom(BASE_PIXEL_SCALE);
    camera.startFollow(anchor, true);
  }
}
