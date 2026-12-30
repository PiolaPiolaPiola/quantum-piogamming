import Phaser from 'phaser';
import {
  areaCenter,
  COLLIDES_PROPERTY,
  HUB_LAYERS,
  HUB_OBJECTS,
  HUB_SPRITES,
  HUB_TILESETS,
  type MapArea,
  parseMapArea,
  parseMapPoint,
} from '../../application/hub-map';
import { completeIntro, introToPlay, type IntroSeenStore } from '../../application/piola-intro';
import {
  INTERACTION_RANGE_TILES,
  PLAYER_HITBOX_PX,
  PLAYER_SPEED_PX_PER_S,
} from '../../domain/gameplay.config';
import { isWithinRange } from '../../domain/interaction';
import { directionFromKeys, movePlayer, type BlockedCell, type MovementWorld, type Point } from '../../domain/movement';
import { HUB_MAP, HUB_TILESET_IMAGES } from '../assets/tilesets';
import { InteractBubble } from '../components/interact-bubble';
import { UI_EVENTS } from '../events';
import { TILE_SIZE_PX } from '../pixel-art';
import { SCENE_COLORS } from '../theme/scene-colors';
import { UiScene } from './ui-scene';

const OUTLINE_PX = 1;

// The portal stays a placeholder block until its sprite is wired.
const INTERACTABLE_PROPS = [
  { name: HUB_OBJECTS.schrodingerBox, dialogKey: 'dialog.hub.schrodingerBox', sprite: HUB_SPRITES.schrodingerBox },
  {
    name: HUB_OBJECTS.gatePortal,
    dialogKey: 'dialog.hub.gatePortal',
    fill: SCENE_COLORS.portal,
    outline: SCENE_COLORS.portalGlow,
  },
] as const;

interface Interactable {
  readonly center: Point;
  readonly bubble: InteractBubble;
  readonly dialogKey: string;
}

export class HubScene extends Phaser.Scene {
  static readonly KEY = 'HubScene';
  private player!: Phaser.GameObjects.Image;
  private keys!: Phaser.Types.Input.Keyboard.CursorKeys;
  private world!: MovementWorld;
  private interactables: Interactable[] = [];
  private dialogOpen = false;
  private introPlaying = false;
  private readonly introStore: IntroSeenStore;

  constructor(introStore: IntroSeenStore) {
    super(HubScene.KEY);
    this.introStore = introStore;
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
    this.connectDialog();
  }

  override update(_time: number, deltaMs: number): void {
    if (Phaser.Input.Keyboard.JustDown(this.keys.space)) this.interact();
    if (!this.dialogOpen) this.movePlayer(deltaMs);
  }

  private movePlayer(deltaMs: number): void {
    const { up, down, left, right } = this.keys;
    const pressed = { up: up.isDown, down: down.isDown, left: left.isDown, right: right.isDown };
    const feet = movePlayer(this.player, directionFromKeys(pressed), deltaMs, this.world);
    this.player.setPosition(feet.x, feet.y);
    for (const { center, bubble } of this.interactables) {
      bubble.setVisible(isWithinRange(feet, center, INTERACTION_RANGE_TILES, TILE_SIZE_PX));
    }
  }

  private createLayers(map: Phaser.Tilemaps.Tilemap): Phaser.Tilemaps.TilemapLayer {
    const tilesets = HUB_TILESET_IMAGES.map(({ key }) => {
      const tileset = map.addTilesetImage(key, key);
      if (!tileset) throw new Error(`Tileset "${key}" is not in map "${HUB_MAP.key}"`);
      return tileset;
    });
    map.createLayer(HUB_LAYERS.ground, tilesets);
    const walls = map.createLayer(HUB_LAYERS.walls, tilesets);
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
    this.drawProp(area, prop);
    return { center, dialogKey: prop.dialogKey, bubble: new InteractBubble(this, center.x, area.y) };
  }

  private drawProp(area: MapArea, prop: (typeof INTERACTABLE_PROPS)[number]): void {
    if ('sprite' in prop) {
      this.add.image(area.x, area.y, HUB_TILESETS.town, prop.sprite).setOrigin(0);
      return;
    }
    this.add
      .rectangle(area.x, area.y, area.width, area.height, prop.fill)
      .setStrokeStyle(OUTLINE_PX, prop.outline)
      .setOrigin(0);
  }

  // All hub input stays here; the overlay only reacts to events.
  private interact(): void {
    if (this.dialogOpen) {
      this.game.events.emit(UI_EVENTS.dialogAdvance);
      return;
    }
    const target = this.interactables.find(({ bubble }) => bubble.visible);
    if (!target) return;
    this.openDialog([target.dialogKey]);
  }

  private openDialog(keys: readonly string[]): void {
    this.dialogOpen = true;
    this.game.events.emit(UI_EVENTS.dialogOpen, keys);
  }

  private async playIntro(): Promise<void> {
    const keys = await introToPlay(this.introStore);
    if (keys.length === 0 || !this.scene.isActive()) return;
    this.introPlaying = true;
    this.openDialog(keys);
  }

  private connectDialog(): void {
    const onClosed = () => {
      this.dialogOpen = false;
      if (!this.introPlaying) return;
      this.introPlaying = false;
      void completeIntro(this.introStore);
    };
    this.game.events.on(UI_EVENTS.dialogClosed, onClosed);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(UI_EVENTS.dialogClosed, onClosed));
    // The overlay must listen before the intro opens, so wait for its create().
    this.scene.get(UiScene.KEY).events.once(Phaser.Scenes.Events.CREATE, () => void this.playIntro());
    this.scene.launch(UiScene.KEY);
  }

  // The sprite's origin is the feet point. The player is the character; Piola the chick stands beside, still.
  private createPlayer(map: Phaser.Tilemaps.Tilemap): Phaser.GameObjects.Image {
    const object = map.findObject(HUB_LAYERS.objects, (candidate) => candidate.name === HUB_OBJECTS.playerStart);
    const start = parseMapPoint(object, HUB_OBJECTS.playerStart);
    this.add.image(start.x + TILE_SIZE_PX, start.y, HUB_TILESETS.town, HUB_SPRITES.piola).setOrigin(0.5, 1);
    return this.add.image(start.x, start.y, HUB_TILESETS.town, HUB_SPRITES.player).setOrigin(0.5, 1);
  }

  private createKeys(): Phaser.Types.Input.Keyboard.CursorKeys {
    const keyboard = this.input.keyboard;
    if (!keyboard) throw new Error('Keyboard input is disabled');
    return keyboard.createCursorKeys();
  }

  private followPlayer(map: Phaser.Tilemaps.Tilemap): void {
    const camera = this.cameras.main;
    camera.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    // Closer than the pixel-art base scale would be, so the street and the houses above and below fit on screen.
    camera.setZoom(HUB_CAMERA_ZOOM);
    camera.startFollow(this.player, true);
  }
}

const HUB_CAMERA_ZOOM = 1;

// Wall tiles flagged by the atlas, and everything outside the map.
function blockedCells(map: Phaser.Tilemaps.Tilemap, walls: Phaser.Tilemaps.TilemapLayer): BlockedCell {
  return (col, row) =>
    col < 0 || row < 0 || col >= map.width || row >= map.height || (walls.getTileAt(col, row)?.collides ?? false);
}
