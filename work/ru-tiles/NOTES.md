# Самостоятельное эскимо

A knight's ice cream is about to escape. It was escaping the redraw too. On a still camera a sliding prop could leave a streak beyond the region occupied by the player's hands and their shadows. The old game attached those props directly to the scene. They now live under a [story group](../../src/art/stage.ts) that [Repaint](../../src/art/repaint.ts) measures with the other performers. An ice cream and a stork produced five mismatches in the original 162 Modern frames. Comparing 2,880 frames of all 18 serials across four sets against full redraws gave no mismatches in Chromium. Each story gets eight samples of each of its five possible lines. The last sample comes after the actor has stopped.

The [live test](../russian-comedy/chapter-browser.mjs) now visits each reply boundary before the next turn. Its original simulated seven-second jump made a late reply start in the middle of the next scene. Four legal performances with different endings passed the live, archive, library, early exit and silence checks.

## Two boards and the pointer

The [timing trials](../critic-fps/NOTES.md) supported two changes. Keep the partner board's color buffer so both boards can use the same redraw rule. When only a focus or move marker changes on a slow renderer, hold the actor's pose and repaint both its former and new marks. A camera change, resize, cast change or arriving texture still forces a whole frame.

In the integrated game I compared 140 frames with portraits and a 1.25 device scale on Chromium and 76 frames at scale 1 on WebKit. Every channel agreed. Another 128 frames at scale 1.5 checked accumulated highlights on all four sets. The appearance after exit matched the original board. The preserved partner buffer has a memory and compositing cost. The reported timings apply to Chromium's software renderer on this machine.

## A Firefox control

At 390 × 844, device scale 1, the Firefox test with four samples per pixel found one differing pixel in each of two initial poses. At scale 2 it found 14 differing channels in one initial pose. The [control](fragments.mjs) reproduced the same single pixel on a Modern figure at x 125, y 53 between two consecutive full draws with the optimization bypassed. In another run a pixel on an Ebony portrait changed between two full reference draws. The variation moved with the test, even after shader compilation. With a single sample per pixel all 76 frames at scale 1 and another 76 at scale 2 matched. These experiments leave the exact driver cause open. Keep anti-aliasing for players and the strict test for investigation.

```sh
CURRENT=1 PHONE=1 STYLES='modern court medieval festival' node work/ru-tiles/chapters.mjs
CURRENT=1 PHONE=1.5 node work/critic-fps/hover.mjs
CURRENT=1 PHONE=1.25 PHOTOS=1 CASES=partner,awaycapture,switch,main,markers,tilt SAMPLES=5 node work/critic-fps/check.mjs
node work/russian-comedy/chapter-browser.mjs
CURRENT=1 INSPECT=1 CONTROL=raw node work/ru-tiles/fragments.mjs
CURRENT=1 CONTROL=single PHONE=1 PHOTOS=1 CASES=partner,awaycapture,switch,markers SAMPLES=4 node work/critic-fps/check.mjs
```

For the last two commands use the Firefox driver described by [the browser helper](../qa/browser.mjs). The snapshot test normally fails on any changed channel. `INSPECT=1` prints each comparison so it can also be used to diagnose a failing build.
