// Entry point: applies the design tokens and mounts the Phaser game.
import Phaser from 'phaser';
import './presentation/theme/base.css';
import { applyDesignTokens } from './presentation/theme/apply-design-tokens';
import { MemoryIntroSeenStore } from './infrastructure/session/memory-intro-seen-store';
import { createGameConfig } from './presentation/game-config';

applyDesignTokens();
// The game has no sign-in screen yet, so the intro flag lasts for the page session.
// UserProfileIntroStore replaces this once a signed-in BackendClient exists.
new Phaser.Game(createGameConfig('app', { introStore: new MemoryIntroSeenStore() }));
