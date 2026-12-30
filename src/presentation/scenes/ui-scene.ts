import Phaser from 'phaser';
import { DialogBox } from '../components/dialog-box';
import { UI_EVENTS } from '../events';

// Overlay at zoom 1 above the hub, so panels keep screen size while the hub camera zooms.
export class UiScene extends Phaser.Scene {
  static readonly KEY = 'UiScene';
  private dialog!: DialogBox;
  private pendingKeys: string[] = [];

  constructor() {
    super(UiScene.KEY);
  }

  create(): void {
    this.dialog = new DialogBox(this);
    const events = this.game.events;
    events.on(UI_EVENTS.dialogOpen, this.openDialog, this);
    events.on(UI_EVENTS.dialogAdvance, this.advanceDialog, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      events.off(UI_EVENTS.dialogOpen, this.openDialog, this);
      events.off(UI_EVENTS.dialogAdvance, this.advanceDialog, this);
    });
  }

  override update(_time: number, deltaMs: number): void {
    this.dialog.tick(deltaMs);
  }

  private openDialog(keys: readonly string[]): void {
    this.pendingKeys = [...keys];
    this.showNextLine();
  }

  // First press shows the whole line, the next one moves on; after the last line the box closes.
  private advanceDialog(): void {
    if (this.dialog.isTyping()) {
      this.dialog.skipTyping();
      return;
    }
    if (this.showNextLine()) return;
    this.dialog.close();
    this.game.events.emit(UI_EVENTS.dialogClosed);
  }

  private showNextLine(): boolean {
    const key = this.pendingKeys.shift();
    if (key === undefined) return false;
    this.dialog.open(key);
    return true;
  }
}
