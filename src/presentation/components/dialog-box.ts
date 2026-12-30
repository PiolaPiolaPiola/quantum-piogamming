import Phaser from 'phaser';
import { resolveDialogLine } from '../../application/dialog-line';
import { TYPEWRITER_CHARS_PER_SECOND as CPS } from '../../domain/gameplay.config';
import { isTypingDone, typewriterDurationMs, visibleText } from '../../domain/typewriter';
import { HUB_SPRITES, HUB_TILESETS } from '../../application/hub-map';
import { t } from '../../infrastructure/i18n/i18n';
import { SCENE_TEXT } from '../theme/scene-colors';

// Layout in screen pixels for a 1280 x 720 overlay scene with zoom 1.
const PANEL = { x: 40, y: 500, width: 1200, height: 180 };
const PADDING = 24;
const BORDER_PX = 4;
const PORTRAIT_PX = 132;
// Neon look of the approved dialog frame: dark panel, cyan frame, violet corners, yellow name tab.
const FRAME = { fill: 0x0c0f1c, cyan: 0x2de2ff, violet: 0xb050ff, yellow: 0xf5c518, portraitFill: 0x141a2e, text: 0x0c0f1c } as const;
const PORTRAIT_SCALE = 3;
const TEXT_X = PADDING * 2 + PORTRAIT_PX;
const SPEAKER_FONT_PX = 20;
const BODY_FONT_PX = 26;
const BODY_TOP = PADDING + SPEAKER_FONT_PX + 16;

// Dialog panel with a typewriter effect. Lines come from i18n keys only.
export class DialogBox extends Phaser.GameObjects.Container {
  private readonly lineText: Phaser.GameObjects.Text;
  private line = '';
  private elapsedMs = 0;

  constructor(scene: Phaser.Scene) {
    super(scene, PANEL.x, PANEL.y);
    const panel = scene.add
      .rectangle(0, 0, PANEL.width, PANEL.height, FRAME.fill, 0.94)
      .setStrokeStyle(BORDER_PX, FRAME.cyan, 0.9)
      .setOrigin(0);
    const glow = scene.add
      .rectangle(-3, -3, PANEL.width + 6, PANEL.height + 6)
      .setStrokeStyle(2, FRAME.cyan, 0.35)
      .setOrigin(0);
    const cornerA = scene.add.rectangle(0, 0, 36, 4, FRAME.violet).setOrigin(0);
    const cornerB = scene.add.rectangle(PANEL.width - 36, PANEL.height - 4, 36, 4, FRAME.violet).setOrigin(0);
    const portraitFrame = scene.add
      .rectangle(PADDING, PADDING, PORTRAIT_PX, PORTRAIT_PX, FRAME.portraitFill)
      .setStrokeStyle(BORDER_PX, FRAME.yellow, 1)
      .setOrigin(0);
    const chick = scene.add
      .image(PADDING + PORTRAIT_PX / 2, PADDING + PORTRAIT_PX / 2, HUB_TILESETS.town, HUB_SPRITES.piola)
      .setScale(PORTRAIT_SCALE);
    const nameTab = scene.add
      .rectangle(PADDING - 8, -14, 220, 34, FRAME.yellow)
      .setStrokeStyle(2, 0xb8860b, 1)
      .setOrigin(0);
    const speaker = scene.add.text(PADDING + 8, -10, t('dialog.speaker.piola'), {
      fontFamily: SCENE_TEXT.displayFont,
      fontSize: `${SPEAKER_FONT_PX}px`,
      color: '#0c0f1c',
    });
    this.lineText = scene.add.text(TEXT_X, BODY_TOP, '', {
      fontFamily: SCENE_TEXT.bodyFont,
      fontSize: `${BODY_FONT_PX}px`,
      color: SCENE_TEXT.main,
      lineSpacing: 8,
      wordWrap: { width: PANEL.width - TEXT_X - PADDING },
    });
    this.add([glow, panel, cornerA, cornerB, portraitFrame, chick, nameTab, speaker, this.lineText])
      .setScrollFactor(0)
      .setVisible(false);
    scene.add.existing(this);
  }

  open(key: string): void {
    this.line = resolveDialogLine(key, t);
    this.elapsedMs = 0;
    this.lineText.setText('');
    this.setVisible(true);
  }

  isTyping(): boolean {
    return this.visible && !isTypingDone(this.line, this.elapsedMs, CPS);
  }

  skipTyping(): void {
    this.elapsedMs = typewriterDurationMs(this.line, CPS);
    this.lineText.setText(this.line);
  }

  close(): void {
    this.setVisible(false);
  }

  tick(deltaMs: number): void {
    if (!this.visible) return;
    this.elapsedMs += deltaMs;
    this.lineText.setText(visibleText(this.line, this.elapsedMs, CPS));
  }
}
