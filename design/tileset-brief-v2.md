# Tileset brief v2 (for Gemini): hub street and facades

Goal: the hub map should look like the reference street (facades, street props, trees, a stone gate), built from tiles only. This brief adds what the first sheet (`hub_tiles_autumn.png`) does not have. Use it with `design/tileset-brief.md` (format rules, palette) and `design/quantum-piogamming-tokens.json` (`hub_autumn_town`, approved).

## Target (owner decision, 2026-12-24)
The visual target is the reference street painting (the plane the owner approved). The hub must look like that painting. The stone arch gate must match the reference arch: a tall stone arch with a passage, flanked by stone pillars and a low wall on each side.

Note: the painting uses tall facades in perspective. Flat 2 x 2 modules will not match it. The facade and roof modules below are sized in a way that stacks: a facade is built from one row of modules at its base plus one or two rows of upper-floor modules. See "Facade stacking".

## Why
The current sheet has 16 tiles. The reference street needs facades, roofs, more props and a gate. Without these, the map looks like repeated blocks.

## Facade stacking
A building is a stack of modules on the grid: ground floor row (2 x 2), upper floor rows (2 x 2 each), roof row (2 x 2). A two-storey building is 2 x 4 tiles. A tall gable is 2 x 6 tiles. The map places the stack, so the owner can build any height. Each row is its own module. Upper rows reuse the window module from the facade set, so the sheet does not grow for each height.

## Format rules (same as v1)
- 32 px grid, 2x display scale. Every tile on the grid. No margins between tiles in the sheet.
- View: three-quarter top-down, light from the top-left, same as v1 and the frames.
- Outline: 1 px dark outline on objects and facades. Ground tiles have no outline.
- Transparency: ground opaque. Objects transparent around the edges.
- No text, letters, numbers, signs with writing. Sign boards are blank.
- Palette: only `hub_autumn_town` plus `brickRed`, `autumnOak`, `trenchBeige`, `cobblestoneGrey` from era 2, and `quantumUI` gold for the gate glow. No new colours.

## How buildings are made
Buildings are made from modules, not whole houses. The map places modules side by side, so one facade style gives any width. Each module is one footprint on the 32 px grid, so it fits the tile system.

## Tiles to generate

**Brick facade modules (opaque, outlined, blocking)**
1. `brick_facade_window`, 2 x 2, brick wall with a tall arched window (the reference has four such windows).
2. `brick_facade_plain`, 2 x 2, brick wall with no window, for the left side of a row.
3. `brick_facade_door`, 2 x 2, brick wall with an arched wooden door in a stone frame. Door cell passable (`collides: false`), the rest blocking.
4. `brick_facade_gable`, 2 x 2, brick top with a round window and a pointed gable.

**Timber facade modules (opaque, outlined, blocking)**
5. `timber_facade_window`, 2 x 2, cream plaster with dark timber beams and a window.
6. `timber_facade_door`, 2 x 2, the same plaster with a wooden door. Door cell passable.
7. `timber_facade_plain`, 2 x 2, plaster with beams and no window.

**Roofs (blocking)**
8. `roof_slate_block`, 2 x 2, grey slate roof seen from above, blocking.
9. `roof_timber_block`, 2 x 2, brown timber-framed roof, blocking.
10. `roof_slate_edge_left`, 1 x 2, grey slate roof edge, left side, blocking.
11. `roof_slate_edge_right`, 1 x 2, grey slate roof edge, right side, blocking.
12. `chimney_brick`, 1 x 2, brick chimney, blocking.

**Ground (opaque, no outline)**
13. `ground_sidewalk`, 1 x 1, lighter flagstone for pavements, `trenchBeige` family.
14. `ground_curb`, 1 x 1, stone kerb edge for pavement corners, not blocking.
15. `ground_cobble_light`, 1 x 1, light cobblestone, must tile seamlessly with `ground_cobble_a`.

**Street props (transparent, outlined)**
16. `crate_wood`, 1 x 1, wooden crate, blocking.
17. `barrel_wood`, 1 x 1, barrel with iron bands, blocking.
18. `crates_stack`, 2 x 2, two or three stacked crates, blocking.
19. `desk_wood`, 2 x 1, small wooden desk, blocking.
20. `sign_board_blank`, 1 x 2, blank wooden sign on a post, blocking.
21. `power_pole`, 1 x 3, wooden utility pole, blocking.
22. `bush_autumn`, 2 x 2, orange and gold shrub, blocking.
23. `hedge_low`, 1 x 1, low hedge, blocking.
24. `leaves_pile`, 1 x 1, small pile of leaves, passable (`collides: false`).

**Trees and gate**
25. `tree_autumn_large`, 3 x 3, large orange tree for the background, blocking on the trunk cell only.
26. `wall_stone`, 1 x 1, low stone wall, blocking.
27. `gate_stone_arch`, 3 x 3, stone arch gate as in the reference: two stone pillars, an arch on top, a passage in the middle. Passage cells passable, pillars and arch blocking. Generate the arch at full reference size first, then check it fits 3 x 3. The portal glow is a separate object, not part of this tile.
28. `gate_wall_stone`, 1 x 1 stone wall segment that joins the arch on each side, blocking. Matches the reference wall.

Piola, the box and the portal are objects, not tiles. Do not draw them here.

## Generation order (three images)
1. **Ground and walls:** items 1 to 15 and 26 (cobbles, sidewalk, curb, brick and timber facades, roofs, chimney, wall).
2. **Street props:** items 16 to 24.
3. **Trees and gate:** items 25 and 27.

Each image: flat magenta background for props and trees, no background for ground. Use the same palette and view for all three.

## Acceptance checks (owner review before the map rebuild)
- Facade modules line up: put two `brick_facade_window` modules side by side and check the joins.
- Roofs match the facade style of their building.
- Ground seam test: a 4x4 of `ground_cobble_a` next to a 4x4 of `ground_cobble_light`.
- Every object is in the same view as v1 (the bench and planter from `hub_tiles_autumn.png`). A front-facing object does not pass.
- No text. No new colours.

## Priority
The first map rebuild needs items 1 to 15 and 16 to 24. Items 25 to 27 can come later, in a second pass.

## Open questions for the owner
1. Full match or flat modules? Matching the painting needs stacked facade rows, roof rows and a larger arch, so more Gemini images and more review time. Which do you choose: full match (recommended, your stated target) or flat modules for the MVP?
2. The arch (item 27) is now the reference arch in the hub, not a separate Act 1 entrance.
