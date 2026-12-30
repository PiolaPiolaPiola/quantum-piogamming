# Tileset brief v3 (for Gemini): hub street, facades and doors

Status: approved by the owner on 2026-12-30 as the base of the hub, `design/tiles/hub_tiles_v3.png` (34 tiles, atlas `hub_tiles_v3.json`). Acceptance is visual: the hub is done when the owner approves a side-by-side capture against the reference street painting. Tiles do not reproduce the painting pixel for pixel. Still to make: lamp post with light, shopfront with awning, a two-pitch timber roof, and the bench and planter from v1. This brief records what was made and the rules the map must follow. `tileset-brief-v2.md` is kept as history.

Goal: the hub looks like the reference street painting the owner approved. The hub is built from tiles only, with no painted background. Use with `design/tileset-brief.md` (format rules, palette) and `design/quantum-piogamming-tokens.json` (`hub_autumn_town`, approved).

## Target
The reference street: tall facades in perspective, a stone arch gate matching the reference, street props, autumn trees. The painting is the target. The tiles approximate it with stacked modules.

## Format rules (same as v1)
- 32 px grid, 2x display scale. Every tile on the grid. No margins between tiles in the sheet.
- View: three-quarter top-down, light from the top-left, same as v1 and the frames.
- Outline: 1 px dark outline on objects and facades. Ground tiles have no outline.
- Transparency: ground opaque. Objects transparent around the edges.
- No text, letters, numbers, signs with writing. Sign boards are blank.
- Palette: `hub_autumn_town` plus `brickRed`, `autumnOak`, `trenchBeige`, `cobblestoneGrey`, and `quantumUI` gold for the gate glow. No new colours.

## Stacking rules (the important part)
Buildings are stacks of 2 x 2 modules. There are two kinds of facade module:

- **Mid modules (no cap):** a plain wall with a straight top edge and a straight bottom edge. They can go at the bottom of a stack or in the middle.
- **Cap modules (with a roof cap):** the cap is on the top edge. They go only on the top row of a building.

Build order, from bottom to top:
1. **Ground floor:** a mid door module (`mid_brick_door` or `mid_timber_door`) for the entrance, or a mid window/plain module for a ground floor without a door.
2. **Upper floors:** any number of mid modules (`mid_*_window` or `mid_*_plain`).
3. **Top row:** exactly one cap module (`brick_facade_*` or `timber_facade_*`), then a roof.

A two-storey house with a door is 2 x 4 tiles: `mid_brick_door` at the bottom, `brick_facade_window` on top. A three-storey house is 2 x 6 tiles. Never put a cap module under another module.

## Tiles (as generated)

**Ground-floor and upper-floor modules, no cap (2 x 2, opaque, outlined)**
1. `mid_brick_window`, brick wall with a tall arched window and a sill. Blocking.
2. `mid_brick_plain`, plain brick wall. Blocking.
3. `mid_brick_door`, brick wall with an arched wooden door in a stone frame, at street level. Blocking top row, the bottom row passable.
4. `mid_timber_window`, cream plaster with dark oak beams and a small window. Blocking.
5. `mid_timber_plain`, plaster with beams, no window. Blocking.
6. `mid_timber_door`, plaster with beams and a wooden door at street level. Blocking top row, the bottom row passable.

**Cap modules, top row only (2 x 2, opaque, outlined)**
7. `brick_facade_window`, brick with an arched window, roof cap on top. Blocking.
8. `brick_facade_plain`, plain brick, roof cap on top. Blocking.
9. `brick_facade_door`, brick with an arched door, roof cap on top. Blocking top row, the bottom row passable.
10. `brick_facade_gable`, brick with a round window and a pointed gable. Blocking.
11. `timber_facade_window`, plaster with beams and a window, cream cap on top. Blocking.
12. `timber_facade_door`, plaster with beams and a door, cream cap on top. Blocking top row, the bottom row passable.
13. `timber_facade_plain`, plaster with beams, cream cap on top. Blocking.

**Roofs and chimney (blocking)**
14. `roof_slate_block`, 2 x 2, grey slate roof.
15. `roof_timber_block`, 2 x 2, brown timber roof, seen as a hip roof from this view.
16. `roof_slate_edge_left`, 1 x 2, grey slate roof edge, left side.
17. `roof_slate_edge_right`, 1 x 2, grey slate roof edge, right side.
18. `chimney_brick`, 1 x 2, brick chimney with a cap.

**Ground (opaque, no outline)**
19. `ground_sidewalk`, 1 x 1, flagstone in `trenchBeige`. Passable.
20. `ground_curb`, 1 x 1, stone kerb band. Passable.
21. `ground_cobble_light`, 1 x 1, light cobblestone. Passable. Reads as a fine grey texture at 32 px; accepted as a variant of `ground_cobble_a`.

**Street props (transparent, outlined)**
22. `crate_wood`, 1 x 1. Blocking.
23. `barrel_wood`, 1 x 1. Blocking.
24. `crates_stack`, 2 x 2. Blocking.
25. `desk_wood`, 2 x 1. Blocking.
26. `sign_board_blank`, 1 x 2, blank board on a post. Blocking.
27. `power_pole`, 1 x 3. Blocking.
28. `bush_autumn`, 2 x 2. Blocking.
29. `hedge_low`, 1 x 1. Blocking.
30. `leaves_pile`, 1 x 1, decorative. Passable.
31. `wall_stone`, 1 x 1, low stone wall. Blocking.

**Trees and gate**
32. `tree_autumn_large`, 3 x 3. Only the trunk cell blocks.
33. `gate_stone_arch`, 3 x 3, the reference arch. Pillars and top row block; the two cells under the passage are passable.
34. `gate_wall_stone`, 1 x 1, stone wall segment for the arch sides. Blocking.

The portal glow, Piola, the box and the portal are objects on the Tiled object layer, not tiles.

## Atlas format (`hub_tiles_v3.json`)
Each tile lists `name`, `col`, `row`, `w`, `h`, `x`, `y` and `blocking_cells`. `blocking_cells` is a list of `[col, row]` inside the object. Every cell in the list blocks the player. An empty list means fully passable. This replaces the single `collides` flag used in v1.

## Acceptance (done for v3)
- Cap check: no cap module sits under another module (`stack_test_v3.png`).
- Mid modules stack with a straight top and bottom edge.
- Doors sit at street level, with the bottom row passable.
- Palette and view match the first sheet.
- No text anywhere.

## Still to do before the map rebuild
- Seam check on the tiles that must repeat: `ground_cobble_light` next to `ground_cobble_a` (`seam_test_cobble_v3.png`), and two `mid_brick_plain` side by side for the brick joins.
- New map spec for the hub. The stacked facades change the street layout, so the spec from 2026-12-24 is replaced by a v2 spec.
- Owner review of `hub_tiles_v3_preview.png` against the reference painting.

## Generation history (for reference)
- Round 1: ground and walls, props, trees and gate (images 14 to 16 of the round).
- Round 2: facades and roofs (image 17). Caps found on the upper-floor side, so mid modules were added.
- Round 3: mid modules without caps (images 19 and 20).
- Round 4: ground-floor doors without cap (image 21).

## Decisions (owner, 2026-12-24)
1. Full match with the reference: stacked facade rows, roof rows and the reference arch.
2. The arch is the reference arch in the hub, not a separate Act 1 entrance.
