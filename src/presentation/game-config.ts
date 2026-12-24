import Phaser from 'phaser';
import { BASE_PIXEL_SCALE } from './pixel-art';
import { BootScene } from './scenes/boot-scene';

// Target screen from the definition of done; the game renders at 1/scale and zooms up.
const SCREEN_SIZE = { width: 1280, height: 720 };

export function createGameConfig(parent: string): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: SCREEN_SIZE.width / BASE_PIXEL_SCALE,
    height: SCREEN_SIZE.height / BASE_PIXEL_SCALE,
    zoom: BASE_PIXEL_SCALE,
    pixelArt: true,
    scene: [BootScene],
  };
}
