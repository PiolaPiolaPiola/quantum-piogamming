import Phaser from 'phaser';
import {
  areaCenter,
  COLLIDES_PROPERTY,
  HUB_LAYERS,
  HUB_OBJECTS,
  parseMapArea,
  parseMapPoint,
} from '../../application/hub-map';
import {
  INTERACTION_RANGE_TILES,
  PLAYER_HITBOX_PX,
  PLAYER_SIZE_PX,
  PLAYER_SPEED_PX_PER_S,
} from '../../domain/gameplay.config';
import { isWithinRange } from '../../domain/interaction';
import { directionFromKeys, movePlayer, type BlockedCell, type MovementWorld, type Point } from '../../domain/movement';
import { HUB_MAP, HUB_TILESET } from '../assets/tilesets';
import { InteractBubble } from '../components/interact-bubble';
import { BASE_PIXEL_SCALE, TILE_SIZE_PX } from '../pixel-art';
import { SCENE_COLORS } from '../theme/scene-colors';

const OUTLINE_PX = 1;

// Placeholder blocks until the prop sprites are wired.
const INTERACTABLE_PROPS = [
  { name: HUB_OBJECTS.schrodingerBox, fill: SCENE_COLORS.cardboard, outline: SCENE_COLORS.halo },
  { name: HUB_OBJECTS.gatePortal, fill: SCENE_COLORS.portal, outline: SCENE_COLORS.portalGlow },
] as const;

interface Interactable {
  readonly center: Point;
  readonly bubble: InteractBubble;
}

export class HubScene extends Phaser.Scene {
  static readonly KEY = 'HubScene';
  private player!: Phaser.GameObjects.Rectangle;
  private keys!: Phaser.Types.Input.Keyboard.CursorKeys;
  private world!: MovementWorld;
  private interactables: Interactable[] = [];

  constructor() {
    super(HubScene.KEY);
  }

  create(): void {
    const map = this.make.tilemap({ key: HUB_MAP.key });
    const walls = this.createLayers(map);
    this.world = {
      speedPxPerS: PLAYER_SPEED_PX_PER_S,
      hitbox: PLAYER_HITBOX_PX,
      tileSize: TILE_SIZE_PX,
      isBlocked: blockedCells(map, walls),
    };
    this.interactables = INTERACTABLE_PROPS.map((prop) => this.createInteractable(map, prop));
    this.player = this.createPlayer(map);
    this.keys = this.createKeys();
    this.followPlayer(map);
  }

  override update(_time: number, deltaMs: number): void {
    const { up, down, left, right } = this.keys;
    const pressed = { up: up.isDown, down: down.isDown, left: left.isDown, right: right.isDown };
    const feet = movePlayer(this.player, directionFromKeys(pressed), deltaMs, this.world);
    this.player.setPosition(feet.x, feet.y);
    for (const { center, bubble } of this.interactables) {
      bubble.setVisible(isWithinRange(feet, center, INTERACTION_RANGE_TILES, TILE_SIZE_PX));
    }
  }

  private createLayers(map: Phaser.Tilemaps.Tilemap): Phaser.Tilemaps.TilemapLayer {
    const tileset = map.addTilesetImage(HUB_TILESET.key, HUB_TILESET.key);
    if (!tileset) throw new Error(`Tileset "${HUB_TILESET.key}" is not in map "${HUB_MAP.key}"`);
    map.createLayer(HUB_LAYERS.ground, tileset);
    const walls = map.createLayer(HUB_LAYERS.walls, tileset);
    if (!walls) throw new Error(`Layer "${HUB_LAYERS.walls}" is not in map "${HUB_MAP.key}"`);
    return walls.setCollisionByProperty({ [COLLIDES_PROPERTY]: true });
  }

  private createInteractable(
    map: Phaser.Tilemaps.Tilemap,
    prop: (typeof INTERACTABLE_PROPS)[number],
  ): Interactable {
    const object = map.findObject(HUB_LAYERS.objects, (candidate) => candidate.name === prop.name);
    const area = parseMapArea(object, prop.name);
    const center = areaCenter(area);
    this.add
      .rectangle(area.x, area.y, area.width, area.height, prop.fill)
      .setStrokeStyle(OUTLINE_PX, prop.outline)
      .setOrigin(0);
    return { center, bubble: new InteractBubble(this, center.x, area.y) };
  }

  // Placeholder block until the Piola sprite is wired; its origin is the feet point.
  private createPlayer(map: Phaser.Tilemaps.Tilemap): Phaser.GameObjects.Rectangle {
    const object = map.findObject(HUB_LAYERS.objects, (candidate) => candidate.name === HUB_OBJECTS.playerStart);
    const start = parseMapPoint(object, HUB_OBJECTS.playerStart);
    return this.add
      .rectangle(start.x, start.y, PLAYER_SIZE_PX.width, PLAYER_SIZE_PX.height, SCENE_COLORS.piola)
      .setStrokeStyle(OUTLINE_PX, SCENE_COLORS.piolaOutline)
      .setOrigin(0.5, 1);
  }

  private createKeys(): Phaser.Types.Input.Keyboard.CursorKeys {
    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is disabled');
    return keyboard.createCursorKeys();
  }

  private followPlayer(map: Phaser.Tilemaps.Tilemap): void {
    const camera = this.cameras.main;
    camera.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    camera.setZoom(BASE_PIXEL_SCALE);
    camera.startFollow(this.player, true);
  }
}

// Wall tiles flagged by the atlas, and everything outside the map.
function blockedCells(map: Phaser.Tilemaps.Tilemap, walls: Phaser.Tilemaps.TilemapLayer): BlockedCell {
  return (col, row) =>
    col < 0 || row < 0 || col >= map.width || row >= map.height || (walls.getTileAt(col, row)?.collides ?? false);
}
