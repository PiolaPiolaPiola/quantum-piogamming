// Entry point: applies the design tokens and mounts the Phaser game.
import Phaser from 'phaser';
import './presentation/theme/base.css';
import { applyDesignTokens } from './presentation/theme/apply-design-tokens';
import { createGameConfig } from './presentation/game-config';

applyDesignTokens();
new Phaser.Game(createGameConfig('app'));
