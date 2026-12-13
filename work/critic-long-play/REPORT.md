# Repeated play in one tab

Three issues were reproduced in headless Chromium and verified after the fixes. The strongest signal came from comparing the same positions after all four sets had loaded.

## Leaving Bughouse

Start a same-device, four-seat Bughouse game. Press B twice. Start Chess960 position 237. Repeat with Ebony, Medieval, 21st century and Fantasy, then repeat twice with 21st century.

Originally each visit created another Three.js renderer on the same partner canvas. Shared geometry, material and wood texture disposal callbacks kept those renderers alive. After five identical Ebony cycles, five old renderers remained after garbage collection, holding 720 live WebGL buffers with 13.52 MiB of uploaded data. Switching the 21st-century pieces added 880 buffers, 82 textures and 8 programs per repeat, even after warm-up.

After the change to `Session.apply`, `Show.park` and `Stage.park`, all six visits shared one partner renderer. Compare the last two completed transitions in the menu test.

| Loaded resources on hidden partner board | Before, cycle 5 | Before, cycle 6 | Fixed, cycle 5 | Fixed, cycle 6 |
| --- | ---: | ---: | ---: | ---: |
| Reachable partner renderers | 5 | 6 | 1 | 1 |
| Live WebGL buffers | 2,994 | 3,874 | 1,981 | 1,981 |
| Uploaded buffer data, MiB | 49.78 | 63.65 | 34.53 | 34.53 |
| Textures | 258 | 340 | 148 | 148 |
| Programs | 31 | 39 | 11 | 11 |

I put a different generated swatch on each white king and switched through all four sets. All seven partner textures fired the Three.js disposal event and WebGL texture deletion. The inactive board had a 1×1 drawing buffer with zero actors, photos, motion, gestures or landing callback. The main king's photo followed its shuffled square. Clearing both photos while in Chess960 allowed the last photo objects to be collected. Reopening Bughouse, switching to B and playing 1.e4 from the keyboard succeeded.

## Closing a replay

The old player retained the last photo map after a replay and removal of all photos. The heap path ran from the retained stage canvas through its detached parent elements to the cinema click handler, Library, Theatre and old photo map. The previous renderer already released the texture. The map containing the image data URL and the player remained reachable until a later preview replaced the old DOM tree.

Detaching the canvas explicitly in `Library.dispose` let the old Library and Theatre be collected immediately. After removing the last photo the weak reference to its map also cleared. The matching post-removal counts dropped from 756 DOM nodes to 331.

A second test played 1.e4 with a synthetic pawn photo. It reopened the replay eight times, twice per set, enlarged and restored the view, scrubbed and closed with Escape. All eight preview textures were disposed and deleted. After each close there was one reusable preview renderer, zero old Library or Theatre instances, zero preview photos and a 1×1 drawing buffer. Both passes ended with the same GL resource counts. The board kept its set, keyboard focus and one recorded move.

## Applying a set from the keyboard

With focus on e2, press Enter, Up, Up, C. Choose Pieces, Medieval and Apply with the keyboard. In both Classic and Bughouse the old app cleared the selection and square outline but still announced e4 as a legal destination. Refreshing the cursor after `Session.apply` now leaves the visible focus at e4, announces the empty square accurately and moves right to f4 on the next arrow.

## Reproduction

Run from the repository root, one at a time.

```sh
node work/critic-long-play/probe.mjs ui
node work/critic-long-play/probe.mjs fixed
node work/critic-long-play/probe.mjs retention
node work/critic-long-play/probe.mjs repeat
node work/critic-long-play/probe.mjs keyboard
```

The probe uses a local Vite development server and Chromium at 864×628, reduced motion and no audio. WebGL measurements use weak references, forced garbage collection and recorded buffer uploads. MiB values are the uploaded lengths of reachable, undeleted buffer objects. Texture storage, driver overhead and physical graphics memory are outside this measure. The tests used same-device games and generated stamps. They did not exercise online play, physical mobile GPUs, WebKit, Firefox or a screen reader.

A control run with the `files` scenario showed that Playwright’s `setInputFiles` helper kept an old file input and 219 surrounding DOM nodes per upload. Assigning the same generated file with a browser `DataTransfer` and dispatching change did not increase those counts. The photo checks above used the latter method.

Logs live under `.cache/` and screenshots under `screens/`. If the retention probe detects the old path it writes a heap snapshot under `.cache/`. Run `node work/critic-long-play/paths.mjs` to print the retaining chain.
