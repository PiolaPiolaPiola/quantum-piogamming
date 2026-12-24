# Tileset brief (for Gemini)

Use this brief with `design/quantum-piogamming-tokens.json` v1.1 and with the style block in `design/frames-brief.md`. It covers the hub tileset needed for Stage 1 (S1.2). Other eras get their own tileset later, using the same rules.

## Why this exists
The walkable map is built in Tiled from 32 px tiles. The scene images in `design/frames/` are painted rooms, not tiles, so they cannot be used as the map. This brief defines the tiles the map is built from. Frames are the look of the game; tiles must match them in view, light and palette.

## Format rules (all tiles)
- **Grid:** 32 px per tile, 2x display scale (64 px on screen). Every tile sits on the 32 px grid. No padding, no spacing, no margins in the sheet.
- **Sheet:** one PNG named `hub_tiles_autumn.png`, arranged as a grid of tiles with no gaps. Columns and rows are whole numbers of tiles.
- **Transparency:** ground tiles are opaque, because they fill the map. Objects (walls, props, trees) have a transparent background.
- **View:** three-quarter top-down, same as the frames. Light comes from the top-left.
- **Outline:** objects and walls have a 1 px dark outline. Ground tiles have no outline.
- **Text:** none. No letters, numbers, signs or logos on any tile.
- **Palette:** only the hex values listed below. Do not invent new colours.

## Palette (hub, from tokens v1.1)
| Token | Hex | Use |
|---|---|---|
| `autumnLeafOrange` | `#D9822B` | Foliage, leaf piles |
| `autumnLeafGold` | `#E8B33C` | Fallen leaves, warm highlights |
| `lampAmber` | `#FFB84D` | Lamps, window light |
| `cobblestoneDark` | `#4F5257` | Street cobbles |
| `trenchBeige` | `#C8B392` | Plaster, paths |
| `brickRed` (era2) | `#6B2D26` | Brick walls |
| `autumnOak` (era2) | `#7A4B2A` | Wood, benches, doors |

Status note: `hub_autumn_town` is **proposed** in the tokens file. Confirm it before using this brief for the final sheet.

## Tiles required for Stage 1
Tiles marked **blocking** get `collides: true` as a Tiled tile property. Every other tile gets `collides: false`.

**Ground (opaque, no outline)**
1. `ground_cobble_a`, cobblestone, dark base
2. `ground_cobble_b`, cobblestone variant (must tile seamlessly with `ground_cobble_a`)
3. `ground_path_dirt`, packed path in `trenchBeige`
4. `ground_leaves`, grass with fallen leaves
5. `ground_grass_autumn`, grass in `autumnLeafGold` and `autumnLeafOrange`

**Walls and buildings (transparent, outlined, blocking)**
6. `wall_brick`, brick wall face in `brickRed`
7. `wall_timber`, timber-framed wall
8. `roof_slate`, roof edge, blocking
9. `door_wood`, wooden door in `autumnOak` (passable: `collides: false`)
10. `window_lit`, window with `lampAmber` glow, blocking

**Props (transparent, outlined, blocking unless noted)**
11. `lamp_post`, street lamp in `lampAmber`
12. `bench_wood`, bench in `autumnOak`
13. `planter`, pot with a plant
14. `tree_autumn`, one tile, orange and gold foliage
15. `chalkboard_outdoor`, blank board on a stand (no text)
16. `fence_low`, low fence (passable: `collides: false`, decorative)

**Interactive (drawn as objects, not tiles)**
Piola's box in the hub (`hub_prop_schrodinger_box`) and the portal (`hub_prop_gate_portal`) are placed as objects on Tiled's object layer. They are not part of this sheet.

## Acceptance checks (owner review before S1.2)
- Ground tiles tile without visible seams: put a 4x4 block of `ground_cobble_a` and `ground_cobble_b` side by side and check it.
- Every tile reads at 64 px on screen. Check a contact sheet at 2x.
- Palette: colours in the sheet match the hex values above. Sample three tiles.
- No tile contains text, letters or numbers.
- Objects match the view and outline rule above, and their blocking matches the list.

## How Devin uses it
Devin imports `hub_tiles_autumn.png` in the Phaser boot scene (S1.1, placeholder first), then builds the hub map in Tiled (S1.2) using the tile names above. The `collides` property drives the collision layer. Devin does not generate or edit tiles.

## Open questions for the owner
1. Is the hub palette final? `hub_autumn_town` is still proposed.
2. Do the other eras get the same tile set with their own palettes, or one shared set?
3. Should the Stage 1 map use the painted scene (`hub_bg_autumn_town`) as a reference only, or as a visible background behind the tiles? (Recommended: reference only, to avoid two different looks.)
