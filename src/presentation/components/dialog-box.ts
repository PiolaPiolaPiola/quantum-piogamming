import Phaser from 'phaser';
import { resolveDialogLine } from '../../application/dialog-line';
import { TYPEWRITER_CHARS_PER_SECOND as CPS } from '../../domain/gameplay.config';
import { isTypingDone, typewriterDurationMs, visibleText } from '../../domain/typewriter';
import { t } from '../../infrastructure/i18n/i18n';
import { SCENE_COLORS, SCENE_TEXT } from '../theme/scene-colors';

// Layout in screen pixels for a 1280 x 720 overlay scene with zoom 1.
const PANEL = { x: 40, y: 500, width: 1200, height: 180 };
const PADDING = 24;
const BORDER_PX = 4;
const PORTRAIT_PX = 132;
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
      .rectangle(0, 0, PANEL.width, PANEL.height, SCENE_COLORS.panel)
      .setStrokeStyle(BORDER_PX, SCENE_COLORS.panelBorder)
      .setOrigin(0);
    // Portrait pending asset: a Piola-colored block until the portrait sprite exists.
    const portrait = scene.add
      .rectangle(PADDING, PADDING, PORTRAIT_PX, PORTRAIT_PX, SCENE_COLORS.piola)
      .setStrokeStyle(BORDER_PX, SCENE_COLORS.piolaOutline)
      .setOrigin(0);
    const speaker = scene.add.text(TEXT_X, PADDING, t('dialog.speaker.piola'), {
      fontFamily: SCENE_TEXT.displayFont,
      fontSize: `${SPEAKER_FONT_PX}px`,
      color: SCENE_TEXT.speaker,
    });
    this.lineText = scene.add.text(TEXT_X, BODY_TOP, '', {
      fontFamily: SCENE_TEXT.bodyFont,
      fontSize: `${BODY_FONT_PX}px`,
      color: SCENE_TEXT.main,
      lineSpacing: 8,
      wordWrap: { width: PANEL.width - TEXT_X - PADDING },
    });
    this.add([panel, portrait, speaker, this.lineText]).setScrollFactor(0).setVisible(false);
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
