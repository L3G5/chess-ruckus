# Rules and CPU development

## Scope and design

- Use a single rules implementation for human input, both bughouse boards, CPU search and test fixtures. Keep the runtime dependency-free and the snapshots JSON and worker friendly.
- Board axes run a1=0 to h8=63. Stable IDs follow a physical piece through motion, promotion, capture, partner reserve and re-entry. Use separate prefixes for the two boards.
- Chess960 castling carries the rook endpoints and king destination, even if a piece stays put or the two swap squares. Support the rook square as a selection target in the UI to avoid ambiguity.
- Generate one drop per role and destination. A caller can pass a specific dropId to choose among equivalent pieces.
- A worker per board lets the UI animate while the opponents think. No CPU clocks or animation delays are built into the rules.

## Verification plan

- Compare perft against known positions, inspect SAN, underpromotion and en passant, and exercise all 960 setups.
- Independently cross-check random legal positions and SAN against a local Python reference, kept out of the game and repository.
- Cover two-board transfer interleaving, same-role pocket identity, check escapes by blocking drops, promoted pawn reversal and mating drops.
- Profile search and test bot tactics, legal responses, cancellation and terminal positions.

## Rules and integration

Import the runtime from `work/chess/index.ts`. Use `createPosition('bughouse', 518, 'A')` and the same call with prefix `'B'`. After `play`, install its returned `position`, then call `transfer(otherBoard, result.captured)` when appropriate. Apply incoming transfers to the latest board snapshot. Previously legal moves remain valid when a reserve is appended. A bot can take `{ partner: otherBoard }` to value deliveries, including a mating drop.

- Chess960 uses Scharnagl numbers 0–959. Code 518 gives the orthodox array. The four castling geometries follow [FIDE Laws of Chess, Guidelines II](https://handbook.fide.com/chapter/E012023). When ordinary king movement and castling share a destination, select the rook to castle and pass the generated move including its castle flag.
- Classic and Chess960 automatically accept threefold and fifty-move draws. Insufficient material covers bare kings, a lone minor, and bishops confined to one square color. As with conventional material tests, arbitrary blocked positions with no conceivable mating sequence are not solved.
- Bughouse follows [the two-board capture and promotion rules](https://www.chess.com/terms/bughouse-chess). In this game, mate ends play immediately, stalemate draws, and local material, repetition and fifty-move draws are disabled. Pawn drops reset the exported halfmove clock. Promotions use `~` markers in bughouse FEN. Drop notation includes `P` for pawns.
- FEN represents a board, its reserves and turn information. For actor IDs, repetition history and undo, retain the position snapshots directly.
- The worker uses iterative deepening, alpha-beta search, tactical continuations and a small hand-written opening repertoire. Search budgets are approximate. Casual and intermediate levels introduce greater variation than strong. If a browser disallows workers a bounded local fallback keeps the game playable.

## Results and reproduction

Run from the project root after installing the project dependencies.

- `node --import tsx --test work/chess/*.test.ts` runs 16 focused checks. Both test files passed, including every indexed setup, stationary and transposing castles, reserve identity, en passant pins, underpromotion mate, cancellation and a partner handoff that delivers a mating knight drop.
- For the optional independent reference run, install the development oracle with `python3 -m pip install --target work/chess/.reference chess==1.11.2` and run `node --import tsx work/chess/verification/differential.ts 256`. The Python package is ignored by Git and never imported into the runtime. Across 173,175 compared positions, 5,919,974 legal moves and 167,706 played plies, no differences remained. The two-board simulation included 11,357 transfers and 10,509 drops.
- `node work/chess/verification/browser.mjs` accepts an optional Chromium executable path. The test serves a Vite production build in memory using Playwright. Real Chromium ran two module workers, cancellation, Chess960, the forced `g8=N#` and 128 bughouse plies with 40 transfers, 30 drops and 64 distinct pieces. Exact move sequences can vary with CPU speed.
- `node --import tsx work/chess/verification/perft.ts` passed all five deeper move-tree counts. These included the 119,060,324 initial-position leaves at depth six and 4,085,603 Kiwipete leaves at depth four.
