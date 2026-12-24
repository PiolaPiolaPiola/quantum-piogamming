# Brief · Stage 1 · Walk (S1.1 and S1.2)

Read first: `AGENTS.md`, then `CLAUDE.md`, `docs/conventions.md`, `docs/architecture.md`, `docs/contracts.md`, `docs/checklist.md`.

## Goal
Load the hub tileset in Phaser (S1.1), then build the hub map in Tiled JSON with a collision layer (S1.2). No characters, no movement, no dialogs yet. Those are S1.3 to S1.6, for a later brief.

## Branch
Create `stage/1-walk` from `stage/0-foundations`, at the latest commit. Never push to `main`. Never merge. Push only `stage/1-walk`.

## Inputs (already prepared by the owner)
Copy these two files from the remote branch `design/tileset-brief` into the repo. Do not edit them, and do not generate or change any tile:
- `design/tiles/hub_tiles_autumn.png`, copy to `public/assets/tiles/hub_tiles_autumn.png`
- `design/tiles/hub_tiles_autumn.json`, copy to `public/assets/tiles/hub_tiles_autumn.json`

Use: `git show origin/design/tileset-brief:design/tiles/hub_tiles_autumn.png > public/assets/tiles/hub_tiles_autumn.png` (and the same for the `.json`). Commit the copy as part of S1.1.

The sheet is 256 x 128 px, 8 columns of 32 px tiles. The atlas lists every tile by name with `col`, `row`, `w`, `h` and `collides`. Multi-cell objects (`tree_autumn` 2x2, `lamp_post` 1x3, and the others) occupy several cells. Read the atlas for positions. Do not hard-code them.

## Items (in order)

### S1.1 Phaser boot scene
- Boot scene loads `hub_tiles_autumn.png` as a 32 px tileset, using the atlas.
- Scale the game with `pixelArt: true` and a basePixelScale of 2 (64 px on screen per tile).
- Show one placeholder screen that draws three tiles (`ground_cobble_a`, `wall_brick`, `tree_autumn`) to prove the sheet loads. Nothing else.
- Test: a unit test that the atlas parses and lists 16 tiles, with the names from the brief.

### S1.2 Hub map in Tiled JSON (BLOCKED)
Blocked until the owner gives the spec. Do not start this item until the checklist says it is unblocked. When it is unblocked, the spec gives:
- map size in tiles
- Piola's start tile
- position of `hub_prop_schrodinger_box` and `hub_prop_gate_portal` (object layer)
- blocked zones outside the walls

When unblocked:
- Build `public/maps/hub.json` in Tiled JSON format, with tile layers for ground and walls, and a collision layer.
- Use tile names from the atlas. Set `collides: true` for every tile where the atlas says so.
- Do not use any painted scene as a background. `hub_bg_autumn_town.png` is reference only.
- The map loads through the boot scene from S1.1.

## Rules for this brief
- One commit per item, Conventional Commits in English, with the item ID at the end.
- Update `docs/checklist.md` with the date and commit hash when an item is done.
- Keep the README in sync (`docs-sync` skill). `npm run docs:check` must pass.
- `npm run verify` must pass before each commit. Do not use `--no-verify`.
- English for code, comments and docs. Player-visible text goes through i18n keys. S1.1 and S1.2 have no player text.
- No AWS credentials. Do not run deploys. No Amplify work in this stage.
- No new dependencies beyond what an item names. Note any you add in `docs/decisions.md`.
- If an item is blocked, write the blocker under it in `docs/checklist.md` and continue with the next unblocked item.

## Done when
- `npm run verify` and `npm run docs:check` pass on a clean clone.
- S1.1 is checked. S1.2 is checked only if its spec has been given; otherwise it stays blocked with the blocker written under it.
- `docs/reports/YYYY-MM-DD.md` lists the commits, the blockers and the next item.

## Report format (10 lines max)
Items done, commit hashes, `npm run verify` result, blockers, and the next item.
