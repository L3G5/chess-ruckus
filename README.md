# Chess Ruckus

[Play on GitHub Pages](https://l3g5.github.io/chess-ruckus/) · [Watch a double toast](https://l3g5.github.io/chess-ruckus/?clip=nxn&set=medieval&take=42) · [Len asks the boss](https://l3g5.github.io/chess-ruckus/?clip=rival-len-oswald&set=modern&take=32) · [Meet the pawns](https://l3g5.github.io/chess-ruckus/?clip=slap&set=court&take=43)

Play 3D chess against a computer and a cast of 32 opinionated pieces. A pawn negotiates his salary one square at a time. The knights have been at the drinks cabinet. The queen expects a standing ovation, even from the piece she just took.

![The carved Ebony set at the start of a game](docs/board.webp)

## Sit down and play

The page opens on your turn as White. Pick a piece and a marked destination, or drag it there. **New game** lets you change sides, choose Easy, Medium or Hard, pick a cast and set up the comedy before the first move.

| Game | How to play |
| --- | --- |
| Classic | Standard chess, including castling, en passant and a choice of promotions. |
| Chess960 | Choose a position from 0 to 959 or shuffle it. Pick the king and then its rook to castle. This works even when the king stays put. Position 518 has the familiar starting order. |
| Bughouse | Play one board with a computer partner on the other, against two computer opponents. Your teammate plays the opposite color. Captured pieces cross the table and keep their color. Select a piece from **Your reserve** and an empty square to drop it. |

Bughouse is untimed. The first checkmate on either board wins the match. A stalemate draws it. Pawns cannot drop on ranks one or eight, and captured promoted pieces go back to being pawns. Select the partner board to enlarge it. Undo rewinds both boards to just before your last move, including deliveries and drops.

Classic and Chess960 take threefold repetition and fifty-move draws automatically. The engine recognizes common insufficient-material draws. It does not attempt to prove every possible blocked position is dead.

## See what happened

Open **Move library** or press **L** to watch the cast perform in close-up without advancing the match. There are 228 scenes with the default settings. Pick a tab and use the arrows to step through a list. **Moves** has twelve non-capturing moves for every role, **Captures** has two scenes per ordered pair of roles and **Rivals** stages 68 conversations between named characters. Look in **Antics** for the pawn’s missed slap and **Specials** for the Chess960 and Bughouse routines. The game runs through all twelve quiet moves for a role before repeating one.

![A close-up in the move library](docs/library.webp)

- Use the magnifier or press **/** to search by name, action or dialogue. Try `Len`, `Red carpet` or `RxQ`. **Play list** runs a group or a set of search results in order.
- Pause, scrub, loop or change playback speed. Drag to orbit. Use a wheel or pinch to zoom.
- **Another take** varies the performance. The speech icon cycles the lines without changing the pose. Try a different set right in the viewer.
- The copy icon shares a clean library preview. The link opens on a still frame. Select **Play scene** to start from the beginning with sound. The link contains a routine, a set, a random seed and optionally an index for the chosen clean exchange. Personal photos, match data and content preferences stay out of it.
- **Moves** or **H** opens the record. Select a move to replay the original action and any recorded reaction. **Banter** keeps the exchanges, including replies you missed. You can save the moves as PGN or a two-board BPGN record.

## Set the mood

Choose from **Ebony**, **Medieval**, **21st century** and **Fantasy**. Open **Cast & photos** to read a piece’s bio or put a photo on its starting square. You can crop and zoom the photo. Photos follow each named character through Chess960 shuffles, promotion, capture and transfer. Photos stay in this tab. Refreshing the page clears the match and photos.

**Settings → Game** has separate slow-motion and auto-zoom switches for full-motion captures. The view returns to your previous angle and zoom when the action finishes. Fast and Reduced skip the close-ups. A browser preference for reduced motion starts the game in Reduced.

**Comedy** lets you set how often the pieces speak and whether to show physical gags. Strong language and cheeky gestures each require their own opt-in. Both start off. Speech appears as text. The sounds, including the little wordless voices, are synthesized in the browser.

| Control | Action |
| --- | --- |
| Drag empty space or use the right mouse button | Orbit the board |
| Wheel, pinch or **+** / **−** | Zoom |
| **F** / **R** | Flip the board / reset the camera |
| **Tab**, arrows, **Enter** or **Space** | Focus the board, navigate and select |
| **Esc** | Cancel or close |
| **U** / **Y** | Undo / redo |
| **N** / **C** / **H** / **L** | New game / cast / game record / library |
| **M** / **?** | Toggle sound / help |

## Run locally

Use Node.js 22.23 or later, npm and a browser with WebGL 2. The game runs on a static web server. There is no account or remote chess service.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For tests and a production build, run the following from the repository root.

```sh
npm test
npx playwright install chromium
npm run test:browser
npm run build
npm run preview
```

The browser suite starts its own loopback server. Set `CHROME_PATH` to use a compatible installed Chromium executable. The production build in `dist/` uses relative URLs so it can live under a GitHub Pages project path. The published site uses the root of the `gh-pages` branch. [Release verification](work/qa/release.mjs) compares the local files with the commit GitHub actually built and checks that build in a browser.

## How the game works

The browser renders articulated 3D meshes with Three.js. A shared action clock drives both the pose samplers and sound cues. Each active board has its own search worker. The rules, bot and animations are TypeScript.

| Area | Source |
| --- | --- |
| Match history, UI, camera, renderer and library | [src](src/) |
| Legal moves, variants, CPU and reference tests | [work/chess](work/chess/) |
| Motion, capture choreography and props | [Choreography](work/choreography/) · [Second takes](work/encore/) · [Rivals](work/double-acts/) · [Props](work/props/) |
| Casting, dialogue and sound | [Writers’ room](work/writers-room/) · [Eras](work/eras/) · [Additional scenes](work/encore-writing/) · [Foley](work/foley/) |
| Character construction | [Portraits](work/portraits/) · [Wardrobe](work/wardrobe/) |

The implementation uses runtime modules in both `src/` and `work/`. Keep both in the checkout. The [work ledger](LEDGER.md) records the main decisions and playtests. [Art notes](work/art/NOTES.md) document the generated scenery, portraits, materials and lettering. [Third-party notices](public/THIRD_PARTY.txt) cover the engine library, icons and fonts.
