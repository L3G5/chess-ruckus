# Three-beat story playtest

I used headless Chromium against the local Vite game. Each test fixes legal positions and the Director’s draws, then advances the game’s own clock across moves, captions and cooldowns. The archive checks use real dialog controls. Bughouse simulations feed an ordered local Match to Session.onlineStep. They exercise the rendering queue and both seats without measuring external peer connections or packet loss. The phone tests use desktop Chromium viewport sizes. I did not evaluate physical touch, speaker output or story frequency in unseeded games.

## Findings and retests

| Priority | Reproduction | Observed on retest |
| --- | --- | --- |
| High | In the iron rehearsal on Often, play a3 and let its line finish. Play c6, wait 1,050 ms and play a4 during the previous caption. Its proposed middle was rejected by the speech UI but marked heard. After a silent c5 the otherwise eligible a5 could never deliver the middle. | The revised Director allows a5 to deliver the missing middle. A volume change and a separate Undo/Redo halfway through a4 recover the same way. The uninterrupted control closes normally. See [initial](reject.json), [overlap](recheck-reject.json) and [interruption](recheck-interruption.json). |
| Medium | In Bughouse, A played a3 c6 a4 Rxa4. After 80 ms B dropped A’s captured pawn on a3, then played g6 a4. While the departing pawn spoke, both boards rendered the same actor. The transfer animation would begin after the reserve had already been spent. | The drop now settles that capture immediately. The caption uses the departing actor’s portrait. There is no duplicate or late parcel. Reversing the seats also passes. A different reserve pawn leaves the original capture intact. See [initial](courier.json) and [retest](drop-priority-courier.json). |
| Low | With the default set, the 568 × 320 library clipped the first collection label and cut off the footer. On a 976 × 550 screen the ending choices were below the visible area. | The new layout keeps all measured controls in view for the tested story in both languages across 13 viewport sizes, both in the ordinary and enlarged views. Some portrait heights still scroll for the rest of the list. See [initial](mobile.json) and [retest](recheck-mobile.json). |

## Other cases

- Local four-player Bughouse kept its pre-capture speech. Switching to B, dropping the pawn and taking back four moves recovered A with the two earlier lines. Four redo commands returned to B. Opening the completed story from Banter showed the right pawn on A, and the return control focused the same replay button.
- After a8=Q+, the promoted queen retained its identity and left the earlier pawn story at two lines. Undo restored the pawn. Redo promoted it again. Replaying the earlier story kept its pawn costume.
- En passant closed the capturing actor’s story. A capture before the second outing produced a two-line private replay. Disabling chatter hid both lines and their archive entries. Re-enabling it under a different piece set restored both. See [special cases](special.json).

## Repeat the checks

Run from the repository root. A fresh cohort name preserves the earlier JSON logs and screenshots. Each script starts its own loopback server on an ephemeral port.

```sh
for study in reject interruption courier special mobile
do
  COHORT=another-run node "work/critic-chapters/$study.mjs" || exit 1
done
```
