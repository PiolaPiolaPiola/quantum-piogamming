import Phaser from 'phaser';
import type { IntroSeenStore } from '../application/piola-intro';
import { BootScene } from './scenes/boot-scene';
import { HubScene } from './scenes/hub-scene';
import { UiScene } from './scenes/ui-scene';

// Target screen from the definition of done. Scenes zoom their camera by BASE_PIXEL_SCALE.
const SCREEN_SIZE = { width: 1280, height: 720 };

export interface GameDependencies {
  readonly introStore: IntroSeenStore;
}

export function createGameConfig(parent: string, dependencies: GameDependencies): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: SCREEN_SIZE.width,
    height: SCREEN_SIZE.height,
    pixelArt: true,
    // Fits any window, down to 375 px wide, keeping the 16:9 layout.
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, new HubScene(dependencies.introStore), UiScene],
  };
}
