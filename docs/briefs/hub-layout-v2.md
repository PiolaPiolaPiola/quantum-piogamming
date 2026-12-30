# Hub layout v2 (S1.8): plan for the street

Status: proposed by the agent on 2026-12-30 from the owner's reference painting. Estimates; the owner corrects them after the first capture. Replaces the layout in `docs/briefs/stage-1-devin.md` (spec v1), whose coordinates used the old atlas.

Reference: the owner's painting (`design/frames/hub_bg_autumn_town.png` is reference only, never a background). Tiles only; no painted background.

## Grid
- Map 48 × 32 tiles, 32 px each, rendered at 2× (64 px per tile on screen).
- Tile names come from `public/assets/tiles/hub_tiles_v4.json` (atlas v4). Read `col`, `row`, `w`, `h` and `blocking_cells` from the atlas; do not hard-code positions in code.
- Position (x, y) below is the top-left cell of an object. Multi-cell objects cover w × h cells from there.
- Layers: `ground` (tile layer, always passable unless the tile blocks), `walls` (tile layer, the blocking tiles), `objects` (object layer for Piola's start, the box and the portal).

## Bands (top to bottom)
| Rows | Band | Content |
|---|---|---|
| 0–3 | Roofs and trees | `roof_slate_block` across the top (blocking). `tree_autumn_large` at (38, 0) and (43, 0); only its trunk cell blocks (per atlas). |
| 4–5 | Caps | Roof caps: `brick_facade_gable` (left and centre), `roof_timber_block` (timber house). |
| 6–17 | Facades | Mid modules stacked 2 × 2, from the cap down (see the column table). |
| 18–19 | Ground floor | Doors, shopfront, and sidewalk in the gaps (`ground_sidewalk`). |
| 20–27 | Street | `ground_cobble_light`. Props on this band. |
| 28 | Curb | `ground_curb`, full width. |
| 29–31 | Edge | `ground_cobble_light` (passable) with `bush_autumn` at the corners and `hedge_low` on row 31 (blocking). |

## Facade columns (2 columns per module, left to right)
| Cols | Building | Stack, top to bottom (rows) |
|---|---|---|
| 0–1 | Shopfront | `brick_facade_gable` 4–5; `mid_brick_plain` 6–7, 8–9, 10–11, 12–13, 14–15, 16–17; `shop_brick_awning` 18–19 |
| 2–9 | Brick houses (left) | cap `brick_facade_gable` 4–5 at cols 2–3 and 6–7; `mid_brick_window` on the upper rows; `mid_brick_plain` at 18–19 |
| 10–13 | Brick house, centre, with arched door | cap `brick_facade_gable` 4–5 at cols 10–11; `mid_brick_window` 6–15; `mid_brick_door` 18–19 at cols 12–13 (door in the bottom row, passable) |
| 14–17 | Brick house, right | cap `brick_facade_gable` 4–5; `mid_brick_window` and `mid_brick_plain` in between; `mid_brick_plain` 18–19 |
| 18–27 | Timber house | cap `roof_timber_block` 4–5; `timber_facade_window` 6–11 (the upper windows); `timber_facade_plain` 12–15; `timber_facade_door` 18–19 at cols 22–23 |
| 28–31 | Wall and crates | `wall_stone` 9–17 (blocking), crates on the sidewalk, see props |
| 32–47 | Wall and gate | `wall_stone` at rows 9–17 (blocking), `gate_stone_arch` 3 × 3 at (36, 13). The arch's middle column is open at rows 14–15 (per atlas). Above and beside the arch, `wall_stone` (blocking). Right edge: `wall_stone` on col 47 (rows 4–27). |

The timber house is the tallest block in the reference; its roof stays at rows 4–5 to keep the map inside 32 rows.

## Props (objects layer or tile placements)
- `lamp_iron_lit` at (4, 20) and (44, 20). Blocking base cell (atlas `[0, 2]`).
- `sign_board_blank` at (9, 20). Blocking cells per atlas.
- `crates_stack` at (29, 18); `crate_wood` at (31, 19); `barrel_wood` at (27, 19) (1 × 1, blocking).
- `crates_stack` at (42, 18); `crate_wood` at (44, 19).
- `bush_autumn` at (0, 26) and (44, 26) (blocking).
- `leaves_pile` on the street at random non-blocking cells, about 10 of them, not on the Piola path.
- Missing items (bench, planter, chimney, tree near the gate): not in the v4 sheet. Leave them out; they come with the tileset in S1.9.

## Objects (object layer)
- Piola's start: tile (24, 22), on the street.
- `hub_prop_schrodinger_box`: (32, 21), right side of the street, next to the gate. The box is a placeholder rectangle until the sprite exists.
- `hub_prop_gate_portal`: (37, 14), in the arch passage (where the arch's middle column is open).

## Blocking rules
- Everything marked blocking in the atlas blocks. The edges (rows 0–3, col 47, row 31) block.
- Street tiles (rows 20–27) do not block, except the props above.
- Piola starts on an open street tile and cannot reach the building band except through the arch passage at (37, 14) and (37, 15).

## Acceptance
Items in order:
- **S1.8 layout:** the map above, built in `public/maps/hub.json`, loads through the atlas v4, renders in the browser at 1280 × 720, and Piola's collisions match the blocking cells. A capture of the full map goes to `docs/proof/`, next to a copy of the reference, so the owner can compare them side by side.
- **S1.9 placeholders:** Piola, the box and the portal use placeholders (coloured rectangles, as today) until the sprites from Gemini arrive.

## Rules for the Devin session
- Branch: `stage/1-hub-v2` from `stage/0-foundations`. Never push to `main`, never merge.
- Read `design/tiles/hub_tiles_v4.json` from branch `design/tileset-brief`. Copy the atlas and sheet into `public/assets/tiles/` if they are not there yet.
- Do not edit the tile sheet or the atlas. Only the map and its build script.
- One commit per item (S1.8, then S1.9), Conventional Commits with the item ID at the end.
- `npm run verify` and `docs:check` must pass before each commit.
- No AWS credentials, no deploy.
- Final report `docs/reports/2026-12-30-s18.md`: items, commit hashes, a screenshot path, and what the owner must check.
