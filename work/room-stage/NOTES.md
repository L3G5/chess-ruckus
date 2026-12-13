# Two views of the same game

The [two-player review](../critic-same-table/REPORT.md) caught the pawns swapping lines. On some turns only one player got the joke. The two screens [now agree](../../docs/together.jpg) on who's speaking while each displays its own language.

## How it works

The host already assigns a random number to every move. The [director](../../src/game/direction.ts) draws a fresh set of choices from it before each turn on your board. This includes choosing which piece makes the first move in a prank. A blink, a camera preference, a solo game played last week and a skipped close-up can no longer change those choices. A greeting uses the starting position number, round and board. The two players reserve its place in the script even when someone moves early.

The cast and comedy settings belong to each browser. Match the piece set, motion and comedy options for the same show. Changing those settings can give you different performances. Language, volume, photos and camera settings can differ. The room protocol still carries chess moves and numbers. It never needs the script, pictures or content settings.

One speaker has the floor at a time. The normal setting spaces the lines by three turns and Rare by five. The closing lines can still play at the end of the game. Local games also use a reading timer. Room players may be reading at very different speeds, so the shared script uses turn order. You can go back to any interrupted line in **Moves → Banter**.

When a browser rejoins, the game recreates the performances in score order using its current settings. This brings back the prop a pawn was carrying and which chapter it had reached. In Bughouse each player hears and records their own board. Transfer replays still follow the same piece across both boards. Personal photos stay in memory and disappear on reload.

## Checks

The two profiles used different languages. On 1. e4 d5 the white pawn started Pat-a-Cake in both. With speech off, the gestures and silent replay buttons still agreed. At normal frequency a returning guest got back all eight turns with the original two speaking turns and two pranks. With all four seats filled, the two people on board A saw Len carry breadcrumbs, then appear in a second chapter when he was captured. Both B players saw the same six moves, four speaking turns and two reserve drops. All four had one shared score. The replay buttons and subtitles matched within each pair, including the extra dialogues for both drops. The two teammates against the computer kept the same score on both boards.

A second game played six consecutive captures on d5 using the keyboard. Only the guest pressed **S** during the first. Both profiles recorded ten exchanges and exported the same game. Switching the guest to English matched every speaker, line and move. These checks used browser profiles on one machine.

```sh
node --import tsx --test work/room-stage/direction.test.ts
FIXED=1 STRICT=1 RELOAD=1 node work/critic-same-table/check.mjs classic normal
FIXED=1 STRICT=1 node work/critic-same-table/check.mjs classic off
FIXED=1 STRICT=1 node work/critic-same-table/check.mjs classic often
FIXED=1 STRICT=1 BOTH=1 node work/critic-same-table/check.mjs four often
node work/critic-same-table/check.mjs team often
node work/room-stage/duel.mjs
node work/room-stage/proof.mjs
```

The last two scripts take fresh pictures from a random game. For a release check, set `DIRECT_PAGE` to `dist`, `file` or `pages` for the duel and pass the same word to the picture script. The checks keep invitations and replies out of screenshots and logs.
