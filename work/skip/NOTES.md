# Дальше · Skip this animation

A [phone player](../critic-second-night/NOTES.md) already knew the reply to 7.Qxe7+. The two close-ups and the change of turn took just over seven seconds. A permanent move to the faster setting would also cut the next joke short.

On the main board, a move lasting at least 1.48 seconds gets a button after 420 ms. The delay keeps the status line steady on short moves. Press **S** (Russian **Ы**) to finish even a shorter move. The control disappears as soon as the mover lands. Press **V** to see the whole thing later. The time slider and frame keys in the library are unchanged.

The move has already been accepted. [Show.skip](../../src/art/show.ts) uses the normal landing code to put every actor on the right square, settle the camera, deliver a Bughouse parcel, announce the next turn and start any check reaction. Each move has a handle on its own sound. The player can interrupt the first line and still replay the reply. A guest uses this control without sending a second move to the host. No other clock advances. The local [session](../../src/game/session.ts) can shorten the pause before a ready computer reply. An unfinished search continues.

## Verification

[The audio check](../ru-resume-audio/audio.test.ts) stops a resumed move without cutting another track. [The browser suite](../../tests/game.spec.mjs) follows a capture through the button, a duplicate command and an immediate replay, checking the board, camera, both dialogue lines and the actual turn each time.

```sh
node --import tsx --test work/ru-resume-audio/audio.test.ts
npm run test:browser -- --grep 'finishing one capture'
RUCKUS_BROWSER=chromium node --import tsx work/skip/check.mjs
node --import tsx work/skip/release.mjs
```

The [camera exercise](check.mjs) briefly holds the opening line for a screenshot. Chromium, Firefox and WebKit each completed the 390 × 844 Russian capture. The first pass missed the rounded corners. The hit area now extends past them. A trip through history held the caption and a second press on return completed the move. In the 345 × 735 Bughouse trial, one parcel arrived on B and its own move landed independently. The bot case at 844 × 390 cut the remaining scheduled delay from 2,420 to 260 ms in all three browsers. Actual waiting time depends on the engine. The [release exercise](release.mjs) plays 1.e4 d5 2.exd5 using public controls on an ordinary clock, skips with a click and returns from the full replay to Black’s turn.
