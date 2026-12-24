import Phaser from 'phaser';
import { t } from '../../infrastructure/i18n/i18n';
import { BASE_PIXEL_SCALE } from '../pixel-art';
import { SCENE_COLORS, SCENE_TEXT } from '../theme/scene-colors';

const SIZE_PX = 12;
const GAP_PX = 2;
const FONT_SIZE_PX = 8;
// Above Piola and the props.
const DEPTH = 10;

// "!" shown above an object; hidden until the scene says Piola is in range.
export class InteractBubble extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, centerX: number, objectTopY: number) {
    super(scene, centerX, objectTopY - GAP_PX - SIZE_PX / 2);
    const background = scene.add
      .rectangle(0, 0, SIZE_PX, SIZE_PX, SCENE_COLORS.bubble)
      .setStrokeStyle(1, SCENE_COLORS.bubbleOutline);
    const label = scene.add
      .text(0, 0, t('hub.interactBubble'), {
        fontFamily: SCENE_TEXT.displayFont,
        fontSize: `${FONT_SIZE_PX}px`,
        color: SCENE_TEXT.onBubble,
      })
      .setOrigin(0.5)
      .setResolution(BASE_PIXEL_SCALE);
    this.add([background, label]).setDepth(DEPTH).setVisible(false);
    scene.add.existing(this);
  }
}
