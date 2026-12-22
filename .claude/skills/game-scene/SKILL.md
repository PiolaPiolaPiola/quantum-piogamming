---
name: game-scene
description: Use when creating or changing a Phaser scene, UI component, map or sprite in Quantum Piogamming. Covers layering, component reuse, design tokens and pixel-art rules.
---

# Game scene rules

- Scenes in `src/presentation/scenes/`. A scene wires components and calls use cases. It holds no learning logic.
- Before creating a component, search `src/presentation/components/` for an existing one: DialogBox, HUD, VaultGraph, CodeInspector, Button, Modal.
- Colors come from CSS variables generated from `design/quantum-piogamming-tokens.json`. Never write hex values in code.
- Asset names follow `{hub|era1|era2|era3|era4|common}_{type}_{name}.png`.
- Text comes from i18n keys. Never hardcode player-facing strings.
- Pixel art: `pixelArt: true` in the Phaser config. Tile size 32 px. Scale 2.
- Input: arrow keys to move, `Enter` or `Space` to interact.
- Transitions between acts: fade to black, 500 ms.
- Verify the scene at 1280×720 and 375 px width before marking the item done.
