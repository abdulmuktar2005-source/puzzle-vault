# Puzzle Vault presentation summary

For my fifth project, I chose a puzzle adventure to explore planning and logic after making a platformer, shooter, racer, and tower defense game. Puzzle Vault introduces crate pushing first, then amber keys and doors, and finally pressure plates and gates.

I selected Kenney Sokoban because the art was designed for grid puzzles. Its walls, crates, and targets are visually distinct even on a small board. Kenney released the artwork and the RPG Audio effects under CC0 1.0, which permits reuse and redistribution.

The installed skills used were `router`, `phaser-core`, `puzzle`, `input-systems`, `level-design`, `game-ui-ux`, `game-feel`, `audio-design`, `create-game-assets`, `performance-optimization`, and `save-systems`.

The rules check the next cell before moving and the cell beyond a crate before allowing a push. The puzzle is complete when every crate is on a marked target. Each successful move stores the previous player, crates, and mechanism state for undo. Phaser animates the state change independently of the rules.

Hints use a separate worker to search from the current board. The solver’s result also supplies a reference move count for stars. When an early layout allowed a crate to become trapped before its goal, I adjusted the obstacle and checked the revised board with the solver. I split the final chamber into two routes so the key and pressure plate both have a purpose.

I verified every chamber with automated solution replays and then completed the campaign through keyboard input in headless Edge. I also checked that the game retained stars, moves and unlocks after reload, and that touch buttons worked in mobile emulation. A full human playthrough and audio listening pass remain unverified.
