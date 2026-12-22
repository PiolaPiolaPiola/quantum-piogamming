# Frames brief (for Gemini)

Use this brief with `design/quantum-piogamming-tokens.json` v1.1. Eras use the agreed order:
era1 = Vienna (1925–1935), era2 = Bletchley (1936–1945), era3 = Quantum idea (1981–1996), era4 = Cryo lab (2016–2026).

Image models garble text. Generate every frame without readable text. The game adds all text itself through i18n keys.
Historical characters are archetypes in pixel art, not likenesses of real people.

## Global style block (paste at the start of every prompt)
```
Pixel art, 32 px base tile, 2x pixel scale, crisp pixelated rendering, no anti-aliasing,
1 px dark outline on every sprite, light from the top-left, three-quarter top-down view.
Use only the palette from the JSON tokens for the scene's era. No readable text, no letters,
no logos. Warm, calm and readable. Same character design across all frames.
```

## Frame prompts (generate in this order)

**F1 · hub_autumn_town (hub, background)**
Autumn village street. Red-brick houses with slate roofs, a timber-framed building with a wooden door, cobblestone street, orange and gold trees with fallen leaves, amber street lamps, a blank chalkboard outside a school building, a wooden bench, a potted plant, a glowing cardboard box with a gold halo on the street, a yellow chick with an exclamation bubble, a young brown-haired woman in a beige trench coat as the player. Palette: hub_autumn_town and trenchBeige.

**F2 · common_ui_welcome_dialog (UI, no scene)**
Bottom dialog box with a neon cyan and violet double border. Square portrait frame with a yellow chick on the left. Gold name tag on top. Four selectable chips with pixel icons: music note, basketball, cooking pot, code brackets. Dark navy panel with 88% opacity. Use placeholder bars instead of text. Palette: quantumUI.

**F3 · era1_bg_vienna_library (scene background)**
Interior of a 1930s academic library. Tall wooden bookshelves, polished marble floor, a green chalkboard with equations drawn as shapes, desk lamps, burgundy and slate-blue tones. Palette: era1_vienna_1920s.

**F4 · era1_npc_schrodinger (sprite, idle, 2 frames)**
Middle-aged academic archetype with round glasses, burgundy jacket, cream shirt. Palette: era1_vienna_1920s and common_npc_piola outline.

**F5 · era1_prop_coin_challenge (puzzle screen)**
Spinning gold coin on a dark circuit grid (gridLine #14223C). Two cyan gate blocks labeled "H". A cyan qubit indicator. A violet halo on the second gate. Palette: quantumUI.

**F6 · vault_neural_map (UI panel)**
Dark navy background with faint grid lines. Glowing nodes connected by cyan and violet lines. A central node with a small wave symbol. One node flashes cyan. Mastered nodes have a thin gold ring. Placeholder bars instead of text. Palette: quantumUI.

**F7 · era2_bg_bletchley_section (scene background)**
1940s brick building interior. Red brick walls, oak door, grey cobblestone floor, olive-green coats, vintage amber lamps. A chalkboard with a grid of 0 and 1 digits. Palette: era2_bletchley_1940s.

**F8 · era2_npc_turing (sprite, idle, 2 frames)**
Scholar archetype in a beige trench coat and tweed vest, with a notebook. Palette: era2_bletchley_1940s.

**F9 · era3_bg_quantum_lecture_hall (scene background)**
1980s lecture hall. Walnut benches and walls, a chalk-white blackboard with a quantum circuit: horizontal wires, boxes labeled "H", dots joined by vertical lines. Phosphor-green terminal glow, steel-grey equipment. Palette: era3_quantum_idea_1980s (proposed).

**F10 · era3_npc_physicist (sprite, idle, 2 frames)**
Senior physicist archetype in a dark suit near the blackboard. Palette: era3_quantum_idea_1980s (proposed).

**F11 · era4_bg_cryo_lab (scene background)**
Cryogenic lab. Brushed-metal dilution refrigerator columns with gold wiring, cyan glow, dark void background. A glowing encapsulated qubit crystal with a violet glow that stands out from the environment. Palette: era4_cryo_2026.

**F12 · era4_npc_researcher (sprite, idle, 2 frames)**
Researcher archetype in a white lab coat with cyan trim. Palette: era4_cryo_2026.

**F13 · hub_gate_portal (final portal, Coming Soon)**
Stone archway with a glowing gate at the end of the path. A holographic panel with a book icon and a small badge icon, no text. Palette: quantumUI and hub_autumn_town.

## Player avatars (not yet generated)
The player chooses male or female. Each era needs both, with era-specific clothing: 4 eras × 2 genders = 8 sprites, each with idle and walk frames.
- Names: `era{1-4}_player_{male|female}_{idle|walk}_{0|1}.png`.
- Reference: the character sheet, with era numbers corrected.

## Naming
Save each file with the pattern in the tokens: `{hub|era1|era2|era3|era4|common}_{type}_{name}.png`. Example: `era2_npc_turing.png`.
- Animated sprites add a frame suffix: `_idle_0`, `_idle_1`, `_walk_0`, `_walk_1`.
- Tokens specify PNG. Gemini downloads arrive as JPEG; convert to PNG before they go into the game.

## Checks before accepting a frame
- Only palette colors from the tokens.
- 32 px grid, no blur, no text.
- Character matches the reference sheet design, with the era number corrected.
