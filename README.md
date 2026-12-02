# Puzzle Vault

Puzzle Vault is a 15-chamber puzzle adventure built with Phaser 3.90, JavaScript, Vite, HTML and CSS. Push one crate at a time and fill every marked target. Clear each chamber to unlock the next.

## Run and play

With Node.js 22.12 or newer, run `npm ci` and `npm run dev`. Open the Vite address at `/puzzle-vault/`. Run `npm test` for the rules and solver tests, `npm run build` for the production build, and `npm run preview` to serve that build locally.

| Action | Controls |
| --- | --- |
| Move one cell | WASD, arrow keys, click an adjacent tile, or use the on-screen arrows on touch displays |
| Undo | Z, U, or the Undo button |
| Restart the chamber | R or the Restart button |
| Request the next move | Hint button |
| Pause | Esc or the Pause button |
| Toggle sound | M or the sound button |

Walk over the amber key to collect it and then walk into the amber door to open it. Step on the cyan pressure plate or push a crate onto it to latch the cyan gate open. Undo restores keys, doors and plates along with the board and move counter.

## Rules and validation

The grid model stores walls, pillars, targets, the player, crates and mechanism tiles. A move advances the player one cell. When that cell contains a crate, the model checks the cell beyond it before committing the push. Blocked moves leave the board and move counter unchanged. The chamber opens once every crate occupies a target.

Undo stores the previous board state for every successful input. Restart reconstructs the original chamber. The hint worker searches the current state using A* with reverse-push distances as a lower bound. It returns the first move of a valid route, identifies proven deadlocks, or reports when the search limit is reached. The level tests replay every solver path and verify the reference move counts. The final chamber’s key and plate mechanisms are also checked.

A run earns three stars at or below the reference move count, two up to 150% of the reference rounded up plus two moves, and one for any other completion. Progress, best moves and corresponding stars are stored in browser localStorage.

See the [asset credits](ASSET_CREDITS.md) and [presentation summary](PRESENTATION.md).

## Verification

All 19 automated tests passed. Each chamber was solved and replayed against the production grid rules. Tests also cover illegal moves, target checks, deadlocks, undo of mechanisms, restart state, stars, and save data.

A production-preview test in headless Microsoft Edge loaded all 24 asset files and played all 15 chambers end to end using keyboard input. It verified the hint worker, blocked and deadlocked states, click-to-move, undo, restart, pause, mute, star awards, and records surviving a reload. A mobile emulation test verified the board fit, level select, touch direction buttons and animated completion. A full human playthrough and audio listening pass remain unverified.

## GitHub Pages

Push this directory as the root of a new public `puzzle-vault` repository on `main`. Under Settings → Pages, select **GitHub Actions** as the source. Run **Deploy Puzzle Vault** manually if the initial push ran before Pages was enabled. The workflow installs dependencies, runs tests and deploys the Vite build at the `/puzzle-vault/` base path.
