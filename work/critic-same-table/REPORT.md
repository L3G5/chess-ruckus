# One chess game, two performances

These are baseline observations from the version before the shared comedy changes. The [browser check](check.mjs) plays real moves through the keyboard controls in separate Chromium profiles and inspects the live board, Moves, Banter and replays. All rooms used direct local pairing on one machine with external web requests blocked. No independent devices or public room service were tested.

**The chess score and host move seeds agreed. The two players could still see different actors perform different routines, with different lines and different replay buttons.** Matching settings meant Ebony pieces, Full motion, Physical comedy on, both content opt-ins off, identical camera settings and the same chatter level. White used English and Black used Russian on board A. Each profile had its own local history. Before the next human move, the test waited for the previous bubbles and cooldowns to finish.

## What the players saw

In Classic, play **1. e4 d5 2. exd5 Qxd5 3. a4 a5 4. b4 b5**. The first two moves already expose the issue. The exact pair of jokes varies on rerun.

| Chatter | Move | English player | Russian player |
| --- | --- | --- | --- |
| Normal, natural seeds | 1… d5 | Black’s d-pawn started Pat-a-Cake | White’s e-pawn started the same gag |
| Normal, fixed seeds | 2. exd5 | Jem asked “Weren’t you in line behind me?” Len answered “Behind you? I’m in line FOR you.” | Len asked «Тут ферзей дают?» Jem answered «Кончились. По пешке в одни руки.» |
| Normal, fixed seeds | 3… a5 | Moves offered a silent Mittens on a String replay | Only the chess move was offered |
| Often, fixed seeds | 1… d5 | Len opened “Pat-a-cake, pat-a-cake…” and Jem replied | Jem opened «Ладушки, ладушки…» and Len replied |
| Off, fixed seeds | 1… d5 | Pat-a-Cake appeared alongside the move | No gag or extra replay |
| Off, fixed seeds | 4. b4 | Pillow Fight, led by the pawn from a7 | «В воротах», led by the pawn from b2 |

Switching the Russian Pat-a-Cake replay to English reproduced the exact English wording with the speakers reversed. The 2. exd5 example appeared both in the live bubbles and in each player’s own replay. The two versions even assign the opening line to different pawns. With chatter Off, both transcripts stayed empty. This confirms a separate physical difference independent of translation or caption timing.

**Restoration also changed the experience.** After the fixed Normal game above, the Russian guest refreshed the same tab and rejoined. All eight plies and the same humor settings came back. Banter now said «Пока все молчат.» The guest lost four move lines across two exchanges, two physical reactions and the opening line. Their 2. exd5 replay retained the chess action and showed no dialogue. The host retained the original transcript and replays.

## Bughouse

Four browser profiles filled all four seats. With Often selected, Board A played the same opening through 2… Qxd5. On 1. e4 the two A players saw different movements for Len even with the same move seed 1582900344.

- A White saw routine 0 and “May I salute in installments?” After 1… d5 the pawns played Pat-a-Cake. The 2. exd5 replay carried a two-pawn exchange.
- A Black saw routine 14 and «Крошу хлеб. Выйду в ферзи — вернусь.» The same pawn later asked «Не видали голубя? Он улицу съел!» Only this player saw both chapters of «Обратная дорога» in Moves. After 1… d5 they saw a different exchange without the slap.
- On 2… Qxd5 the two A players did get the same Sopra and Len joke, confirmed in their respective replay languages. Both B seats had the same four A moves. Neither B player got A’s dialogue in the capture replays.

In a separate two-player room against Easy bots, both teammates saw the same five plies. A played 1. e4 e6 and B played 1. e4 Nf6 2. e5. The teammates’ Banter tabs covered their own board only. That separation makes sense during live play. A user who wants to revisit a partner’s joke would need a way to choose the other board’s performance deliberately.

## Where to investigate

- [Session.perform](../../src/game/session.ts) directs the home board. The baseline [Director](../writers-room/index.ts) used local random choices for picking actors, launching a prank and choosing text. The host’s move seed could only choose a variant after each client independently chose to do the prank.
- [stageStoryMove](../../src/game/serial.ts) can change a routine when a chapter begins. The [gag rotation](../../src/game/reactions.ts) consults previously played reactions. An early difference can therefore change the next gag even with identical subsequent seeds.
- [Bubbles](../../src/ui/bubbles.ts) controls acceptance and cooldown locally. Preserve normal spacing, privacy of local preferences and the ability to turn dialogue off. Make the same performance reproducible for a given board, move history and matching preferences. Check that local opening lines, a skipped animation or an old game cannot shift later casting. Keep untranslated script identity independent of the display language.
- The baseline [room restoration](../../src/game/session.ts) re-created chess turns without their accepted remarks or gestures. A replay should retain what the returning player actually saw. Recovery must respect the current content filters and avoid adding lines to a previously silent move.

## Repeating the checks

From the project root, these examples collect a baseline or exercise a changed build.

```sh
node work/critic-same-table/check.mjs classic normal
FIXED=1 RELOAD=1 node work/critic-same-table/check.mjs classic normal
FIXED=1 node work/critic-same-table/check.mjs classic off
FIXED=1 node work/critic-same-table/check.mjs four often
node work/critic-same-table/check.mjs team often
FIXED=1 STRICT=1 node work/critic-same-table/check.mjs classic often
```

`FIXED=1` supplies the host’s per-move seeds in the live test page. The directors, local histories and bot decisions stay independent. The exact jokes above are examples observed on the baseline. `STRICT=1` fails if A’s two players differ in their per-move performance or the checked replay targets and initial readings. It excludes the pregame greeting and partner spectators. `RELOAD=1` also records a Classic guest refresh. When strict checks are on, returning with the same settings must restore each move's performance. `REPLAY=0` skips the initial replay inspection. Use `BOTH=1` in the strict four-person test to add six turns on board B, including two reserve drops. Use `PLIES=4` for a shorter Classic game or `RUCKUS_ROOT` for an alternate source tree. The ignored `screens/` folder contains local observations for the most recent run of each combination.
