# What the prop gave away

The [brief](BRIEF.md) asks the writer to work on the second half of each joke. The animation does the setup. Someone has to explain the third medal. The king is pleased to report that wearing the first two has earned it.

Each of 72 quiet walks gets a short line any cast can play and three alternatives. Ebony and Fantasy share the court. The medieval retinue and the present-day company have their own material. The [bishop and king](../ru-quiet-court/reading.md), [rook and queen](../ru-quiet-house/NOTES.md), and [pawn and knight](../ru-quiet-ranks/NOTES.md) folders record the readings, sketches and tests. Early readings show the wording before a separate [editorial review](../critic-asides/REVIEW.md). The current texts live in those folders' three `lines.ts` files.

## The cut

- A rolled-up sleeve can hide a very small gesture. Give the audience a noun. The pawn's explanation of the haughty tilt now includes the sunglasses in both languages.
- The bishop first said «Ключ под ковриком». The hand passes over his lips, which might be too far away to see. An extra three words set up the betrayal. «Рот на замке. Ключ под ковриком.»
- Keep the peculiarities. A loose stone really is named Gilbert in the rook's earlier scenes. The medieval queen sees her popcorn spill as half a kingdom sown. Present-day management calls the slow-motion replay a buffet.
- Keep the old line numbers. Open an unnumbered walk on the common observation for even takes, a cast joke for odd takes. Give the earlier script, a quotation or a recorded exchange priority when one was chosen. The link for a walk uses the clean line's number. A photo, position and the rest of the conversation never enter the link.

## How often

Testing used the same 120 Classic and Chess960 games, 8,814 half-moves at search depth two. The [simulation](../russian-comedy/balance.ts) counts offers. Playback can still decline a line while the stage is busy.

| Trial at normal frequency | Offers | Prop jokes | New personal exchanges | Story endings |
| --- | ---: | ---: | ---: | ---: |
| Quiet moves after every other candidate declined | 2,162 | 23 | 243 | 80 |
| Also allow pawn double steps and one in four new openings | 2,143 | 128 | 203 | 61 |
| Allow double steps and one in eight new openings | 2,152 | 77 | 218 | 79 |

Keep the third version. A reserved opening can occasionally go to the visible action before the new story starts. This does not create a callback. An ongoing story, returning friend, rival, stunt or check keeps its original cue. In a plain lull two of three draws favor a fresh observation about the move. Use the existing chance to speak, gap between lines, heard set and single choice of text. When gestures are off or motion is reduced, the board omits this material. It is still possible to browse in the library.

The selected version offered speech on 0, 9.9, 24.4 and 68.2 percent of turns from off through often. The default gives an ordinary speaker at least three half-moves between speaking turns across the board. In a separate playback simulation of 40 games of each variant at a 3.2-second selection pace, no accepted line repeated in a game. A game ending can still cut a conversation short.

## Checks

- `node --import tsx --test work/ru-quiet-lines/lines.test.ts` checks the 288 distinct bilingual pairs, the actual choice of speaker and a later visit, exact searches, clean link indices, and the distinction between a dropped setup and a story in progress.
- The [browser test](../russian-comedy/asides-browser.mjs) checks all four piece sets at a held frame, the two languages, another take, sharing and reopening the link, six searches and caption width.
- The [live rehearsal](../russian-comedy/asides-live.mjs) gives a pawn a local photo and makes a legal move from a sparse position. The chosen line differs from the default for the seed. The replay and clean link agree, and the reloaded public routine has no photo. This uses Vite's development game object and controlled time.
- `node --import tsx work/russian-comedy/balance.ts 120 2` reruns the selected version. For the separate playback sample run `sh work/critic-repertory/run.sh` followed by `node work/russian-comedy/personal-report.mjs`.
