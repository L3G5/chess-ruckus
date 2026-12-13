# Раз, два… Это я пока ноги считаю.

In the [phone playtest](../critic-second-night/NOTES.md), the same white knight visited f3 on moves 2, 4 and 9. The player remembered the skis. The story was about a skipping rope.

## Three story entrances

* **В резиночки · Jump Rope**. The knight turns a red and yellow rope, tucks up for the low pass and lifts the handles over its head. There are two visible bands between its hands when it tries to explain the rules. “One, two… I’m still counting feet” is a studio reading. «Выше резинку! По шею! МНЕ по шею!» still belongs to the third move.
* **Эскимо · Ice Cream on a Stick**. One glove goes up with the bar. The other comes down with the ice cream. The first glove still holds the prize stick.
* **Лёгкая кавалерия · Light Cavalry**. At the top of the jump the dial runs back to zero. The knight holds the pointer there for a photograph. On landing it goes round once more.

[These twelve frames](../../docs/knight-stories.jpg) show the default Russian and English readings. There are four short readings for each jump, one shared and one for each company. The actor’s identity, chosen routine, script and take are kept in the record.

## On the board

The director picks the scene first. If the speaker is also making a quiet move, [stageStoryMove](../../src/game/serial.ts) can give that piece a matching entrance. A rejected line still cannot advance the story. A bystander keeps the object to itself. Castling, captures, drops and promotions retain their own staging. The reserved entrances sit after the twelve regular routines and leave their rotation intact. The old numbers in shared links keep their meaning.

The braided cord has two moving hand anchors and 33 cross sections. The [geometry](cord.ts) is updated in place at the requested instant so it can be scrubbed backwards. One early version ran across the wrists on the backswing. The handles now turn outward first. Another version kept the photo of a carved knight in profile as the head faced the audience. The portrait follows the turn and gives the raised hands room on the sides.

## Checks

Run from the repository root with dependencies installed.

```sh
node --import tsx --test work/ru-story-moves/*.test.ts
node --import tsx work/ru-story-moves/proof.mjs
node --import tsx work/ru-story-moves/live.mjs
node --import tsx work/russian-comedy/jump-rope-browser.mjs
STEP=8 SEEDS=42,43,6 ACTORS=1,6,57,62 DETAIL=1 FILE=review node --import tsx work/ru-story-moves/audit.ts
STEP=2 node --import tsx work/ru-story-moves/stationary.ts
```

The movement sweep sampled 72,000 poses across four sets, four initial knights, two elevations, three seeds and the presence or absence of a synthetic portrait. It flagged no dipped props, body or head overlaps above the thresholds, or intrusion into the print. The second sweep sampled 46,080 poses after landing and cleared the same checks. The checks sample vertices and are limited to the combinations listed here.

The [live exercise](live.mjs) fixes the three spoken chapters, plays the legal line through 9…Bd7, checks the active geometry and opens 9.Nf3 followed by the story in the viewer. Chromium, Firefox and WebKit all made it through. The sound check compared both stereo channels in 10 ms bins and tried searches in both languages. The unit tests also run the director’s own choice of chapters and verify undo, redo and both capture endings.
