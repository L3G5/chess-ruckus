# Animation readability review

I sampled the default camera in Chromium at 390 × 844 and 1280 × 800. Samples used the current development build, full motion, seed 43, and the actual WebGL canvases. The match fixtures use legal moves from controlled board states, force each available routine in turn and sample five points on the game clock. Quiet moves use native-size crops so a fingertip-sized pawn stays fingertip-sized. Capture contact sheets are resized to compare the whole camera view. These stills indicate visual readability and layout. They do not measure frame rates or represent a physical phone.

## What players see

1. **More than half the time in a pawn playlist shows a plain, motionless pawn.** I started Play list in Moves and let the first scene advance automatically to Filing a grievance. The avatar, hands and envelope vanished at the end of the action. The player waited on the final blank pose. The five measured takes lasted 785, 826, 906, 918 and 929 ms at 1×. The 1240 ms playlist gap occupied 57–61% of each interval before the next clip. Manual selection also left the same ending on screen indefinitely. Compare the 35%, 54% and 100% columns in `screens/preview-endings.png` with `screens/playlist-gap.png`. A shorter gap between quiet moves, a longer look at the signature pose, or a scene-specific still after natural completion would help. Keep manual seeking to the final frame and restart from zero intact.
2. **The smallest pawn moves rely too heavily on tiny hands.** The Ebony pawn on a phone measures roughly 20 px across. In e4 the different speeds and heights show, but in 1...e6 many gestures look like a dark pawn putting out one arm. See `screens/m-court-q-1...e6.png` and `screens/m-court-q-1.e4.png`. Give players a direct replay from the last move or an optional camera setting for ordinary moves. Full-board play is valuable so any repeated camera movement should be easy to disable.
3. **A few routines still share silhouettes.** First day and Acting manager wave an open palm while hopping. Double time and Borrowed swagger pump their fists. Contrast these with the letter, burger, spin and conspicuous two-fist flex in `screens/d-court-library-p.png`. A differently timed leap, two-handed motion or brightly colored object on one member of each pair would read at smaller sizes. Knight loops, spins, bottle actions, and changes of direction separate well in `screens/m-court-q-1.Nf3.png`.
4. **The queen’s Bouquet for one has no bouquet.** The two Queen takes Pawn sketches both open with raised hands, with the swoon and applause discriminating them later. Consider reusing one bouquet from Curtain call in the first scene. See `screens/d-court-library-c.png`, `screens/d-court-c-Qxd5.png`, and `screens/m-medieval-c-Qxh7.png`.
5. **Capture zoom worked well in these samples.** The key actors held the center even when bystanders crowded the back ranks. The dramatic outcomes of the two pawn-on-pawn takes were visible. The library’s scene list, playhead, current title and controls were all accessible in the sampled phone and desktop layouts.

## Reproduction

Run from the repository root. Each script starts and closes one local development server and Chromium process. Screenshots are saved in the ignored `work/perception/screens/` folder.

```sh
node work/perception/watch.mjs m-court-q d-court-c m-medieval-c d-court-library d-court-q m-court-library
node work/perception/playlist.mjs
```

The first script accepts one or more combinations of viewport (`m` or `d`), cast, and scene type (`q`, `c` or `library`). The second uses live playlist timing, then draws matched static poses from the preview. Measurements reflect the build before any follow-up changes.
