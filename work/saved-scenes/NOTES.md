# Keep the punchline

The [first visit review](../critic-first-night/NOTES.md) found that a link was the only way to hang on to a good performance. Stars now identify a particular take including the clean line number, set and any stock actor or callback codes. We can play different readings of one capture in the same list. The saved scene opens on the rehearsal board.

Only a validated public [ticket](../../src/library/saved.ts) is written. The settings in force when watching determine which scenes and lines can appear. The library maps clean line numbers back to current readings, preserving a favorite after the player changes comedy choices. Favorites live at `chess-ruckus.saved.v1` in local storage. Quota errors and blocked storage switch the list to this page's memory. The library reports that when you save.

[The unit tests](saved.test.ts) check unknown or malformed records, opt-ins, several tabs and callbacks. Run `node --import tsx --test work/saved-scenes/*.test.ts` and `npm run test:browser -- --grep 'Favorites keeps'`. For an eleven-ply game, two readings, a rematch, reload, playlist, storage failure and layout checks, run `node --import tsx work/saved-scenes/check.mjs` for each of `RUCKUS_BROWSER=chromium`, `firefox` and `webkit`. The [gallery](../../docs/favorites.jpg) uses the Chromium output via [proof.mjs](proof.mjs). Screens and browser caches stay local.

On the first pass Firefox reported overflow on the six piece buttons at 780 pixels. The sidebar now uses smaller icons with a width limit in the narrow range. The star and Copy link stay paired, outside the canvas even in landscape.

After the icon adjustment the layout check passed 70 cases per engine in Chromium, Firefox and WebKit. All three played through to the last saved callback and kept a temporary list with writes disabled. All 769 automated checks and 20 browser scenarios passed for this release. The first art run stopped partway through, then the full art, opening, localization and offline checks passed after restarting them from the same build.
