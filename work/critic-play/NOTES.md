# Gameplay review

I used local Chromium at 1280 × 800 with a Vite server on loopback, starting at port 5217. I played using mouse clicks, drags, and keyboard input. For rare positions I loaded FEN directly through the development session and checked the corresponding 3D actor IDs, roles, squares, and visibility. The forced partner-mate position comes from the chess engine's search tests. All test inputs and scripts stay local. I used the bundled player portrait sheet for photo tests.

## Reproduction

Run these from the project root with the existing development dependencies and a Playwright-compatible Chromium installation.

```sh
node work/critic-play/test.mjs bughouse+standard+specials
node work/critic-play/test.mjs camera+identity
node work/critic-play/test.mjs fullgame
node work/critic-play/test.mjs context
```

Add a case-sensitive substring after the group name to run matching cases only. The two original diagnostic scripts, `pick.mjs` and `overlap.mjs`, print low-level hit tests and record screenshots. Their raw actor and floor hits can differ because a tall piece may cover a square behind it. The interaction scenarios check the actual move accepted by the game. Logs and images go to the ignored `screens/` directory.

## Findings and retests

### Wrong destination on a drag

High impact. Load `3R4/6k1/8/8/3q4/8/8/7K w - - 0 1`, set a 46° camera, and drag the rook from d8 to the center of d5. The hover showed d5 but the release captured on d4. Hover used the floor hit and release preferred the actor hit. The shared destination resolver fixed this. The rook landed on d5 at 54°, 46° and 29°. A drag onto the upper part of the d4 queen at 54° correctly captured it. Six low-angle pawn clicks also passed.

I checked 24 yaw angles at 6 elevations. Every initial White piece base, torso and legal destination center resolved correctly across those 144 views. At 29°, 38° and 46°, 128 of 1,152 samples taken 0.62 board units above a piece base landed on another piece. The 54° default and steeper angles had zero misses at that sample height. Occlusion is still relevant when using shallow cameras.

### Stale partner choices

High impact in bughouse. Set board A to `7k/8/8/6n1/5P2/8/1r6/2B1K3 w - - 0 1` and board B to `8/5N2/8/n7/8/8/1b3rk1/RK6 b - - 0 1`. On Hard, let the ally choose Bxa1, then play fxg5 before that choice executes. The ally originally ignored the incoming knight despite an immediate mating drop. After the replanning change the worker correctly chose N@c3#. The regression test extends the pending move's wait by 1.3 seconds to make the timing reproducible on slow hardware.

### Bughouse replay

Medium impact. Play d4, let the CPU respond, press U, and wait three seconds. A new move on the independently running partner board used to erase the redo history. The player could lose Redo before reaching the Moves panel. In the retest, the original pair of positions stayed put during that wait and Redo restored both exact boards.

### Background controls in the enlarged partner view

Medium impact. Select a2 and enlarge the partner board. At 1280 × 800, a click in the darkened area at (277, 408) played a4 on the obscured home board. Starting a new bughouse game from that view also left the button labeled “Shrink partner board” on a board that was already small. The retest confirmed the backdrop caught the click, no home move was played, and the button reverted to “Enlarge partner board” after restart.

### Deselecting a pawn by clicking its head

Medium impact. Load `7k/8/8/4P3/8/8/8/7K w - - 0 1` at the default elevation. Double-clicking the e5 pawn at (682, 312) played e6. At 38° the same problem occurs on the initial e2 pawn at (687, 485). The first click selects the pawn, enabling the floor square behind the head as the next target at those same coordinates. The repeat-tap fix passed all five test points. A second click released the pawn and played no move.

### Match ending

Lower impact. Opening and closing Result immediately after Qg7# caused the automatic result dialog to reopen when the animation finished. A partner-board mate also left a selected pawn's outgoing move markers visible, though attempts to move it were rejected. Both issues were fixed in the session. Retests confirmed no duplicate result and an empty selection after a partner mate.

### Sound

Lower impact. In Settings, reduce the volume to zero and switch Sound effects on. Applying originally left the volume at zero and the toolbar labeled “Mute sound” despite silent output. The retest restored sound at a volume of 0.64.

### Reusing the partner board WebGL context

Lower impact. Switching from Bughouse to Classic and back left the canvas unpack flip flag set. Three.js tried to initialize empty array and 3D textures on that context and Chromium reported two WebGL warnings and error 1282. All 32 pieces were present with 140 draw calls. In a controlled comparison, calling `renderer.resetState()` before disposal cleared the flag and the next game returned error code zero.

## Other checks

The 17 Classic, special-move and bughouse cases passed together. The camera and identity group passed all 11 checks. Two further tests passed through the public setup panel. I castled from Chess960 opening positions 3 and 74, then played a live bughouse game with 16 plies on A and 9 on B, including 3 drops. All 64 IDs were unique and accounted for on the boards and in reserves after each player move. CPU games vary between runs.

- Classic White and Black games, keyboard navigation, camera orbit, flip and reset, branch after undo, undo and redo with turn restoration, and CPU cancellation on starting a new game.
- A modal opened during a live animation froze game time and both boards. The animation and CPU response resumed after dismissal.
- White g8=N# with cancel, retry, undo and redo. Black bxa1 promoted to each of bishop, queen, rook and knight with the same pawn ID.
- En passant removed the pawn on the adjacent square. An en passant capture exposing the moving king was unavailable.
- Eleven Chess960 scenarios exercised king and rook swaps, stationary king or rook, selecting the rook to castle when a king step would reach the same destination, and both sides of the board.
- Bughouse check blocks, selecting a specific pawn among same-role reserve pieces, a captured promotion delivered as a pawn, mate via drop, and both ally/rival outcome labels.
- Both optional mature-content toggles started disabled. Cancel discarded changes. Apply retained chosen values and switching them off in Settings worked.
- A cropped photo followed an e2 pawn through a move, undo and redo. A photo on a partner-board pawn survived its promotion to a queen, capture, transfer and later drop as a pawn.

The scope was desktop gameplay in development mode. This review does not measure mobile layout, visual styling, audio quality, browser compatibility outside Chromium, or deployment.
