import Phaser from 'phaser';
import { BootScene } from './scenes/boot-scene';
import { HubScene } from './scenes/hub-scene';

// Target screen from the definition of done. Scenes zoom their camera by BASE_PIXEL_SCALE.
const SCREEN_SIZE = { width: 1280, height: 720 };

export function createGameConfig(parent: string): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: SCREEN_SIZE.width,
    height: SCREEN_SIZE.height,
    pixelArt: true,
    scene: [BootScene, HubScene],
  };
}
