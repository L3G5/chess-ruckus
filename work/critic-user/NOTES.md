# Live play review

I used normal keyboard, mouse and touch input on the local development site, with no board injection, clock changes, forced CPU choices or camera helpers. Chrome 158 reported SwiftShader. Firefox 146 ran headless in the same software WebGL environment and reported a generic renderer name. These observations cover browser layout and interactions. They do not measure physical phones, hardware GPU speed, Safari or screen reader speech.

## Games played

- Firefox at 1170×740, Classic, Medium, full motion and frequent chatter. The computer won after 1. f3 Nc6 2. g4 e5 3. a3 Qh4#. The result and banter record both kept Edwin's final line, “Tell them I went on a little walk.” I opened Moves, read Banter, reopened Result, and started a clean rematch.
- Chrome with touch at 390×844. I played e4, Nf3, Bc4, O-O, checked all eight plies in Moves, resigned and started a rematch. I also played a separate 21st century bughouse game through a real partner delivery and P@g3.
- Keyboard only, Fantasy bughouse at 960×800 in Chrome and 390×844 in Firefox. I played e4, undid and restored both boards, expanded and closed the partner view, played Nf3 and dropped a pawn on g3. In each game I then started Classic as Black.
- I inspected six phone orientations in Ebony and 21st century, and swept 21 viewport sizes in Fantasy bughouse. The layout script reports intersecting rectangles. Screenshots distinguish visual defects from harmless intersections.

## Reproduced and retested

1. At exactly 960×800, landscape and portrait rules both applied. Library took a full row, pushing New game and Resign offscreen. After the change, all five secondary actions and both bottom buttons were fully visible. The player labels and reserve controls stayed clear through the keyboard drop. At 1024×600 and 720×580 the camera controls also cleared Resign.
2. At 390×844 the expanded partner control overlapped the turn label. Tab and Enter opened New game behind the overlay. In the retests the whole turn label was visible. Tab, Shift+Tab, N, U and H left focus on Shrink. Escape restored focus to Enlarge.
3. After e4 and a CPU reply, U left the canvas focused with no visible square and an outdated “e4, White Pawn” accessible name. The retests showed an outlined empty e4 and a matching label. Y restored the pawn. A new game as Black now places the keyboard cursor on e7, even when the previous game ended elsewhere.

The local screenshots named `chrome-960x800-reduce-*`, `firefox-390x844-reduce-*` and `chrome-1280x800-reduce-patched-*` show the retests.

## Player impressions

Ebony is a convincing starting scene. The candle, dark cloth and polished pieces support the formal look, then the sudden expression on the selected pawn supplies the surprise. The closing line after checkmate worked better for me than isolated lines about office errands. It came from the defeated king at the moment he needed an excuse. Keep short lines like that tied to specific moves.

On a phone the castling ring around h1 and the g1 dot were both legible. Selection dismissed an existing bubble immediately. During a quick reply a large bubble can still temporarily cover pieces, for example on White's first move as the computer with Fantasy at 390×844. A detached caption in the unused space above the board on tall phones would leave more room for the position. The selected actor and role readout is particularly useful for the people sets. Their miniature role badges are hard to distinguish at a glance.

The first Fantasy bughouse review caught the difficulty under the partner panel at 360×780, a reserve label running under Reset at 390×844, overlapping labels at 280×653 and Library extending past the edge at 480×320. After the narrow layout changes I retested all four sizes plus 375×667, 320×568 and 568×320 with a selected reserve token in each browser. The text and controls fit. I played N@g3 in Chrome and P@g3 in Firefox after those resizes. The stacked Help and Reset buttons at 320×568 still graze the reserve panel and Moves by a few pixels, but the labels and selected tokens remained clear. The Classic help icon disappears below 360 px. A visible Help entry in Settings would keep guidance available there.

## Repeat the observations

Run `node work/browser-suite/server.mjs 5337` from the project root, then run the following commands in a second terminal. Restart this server after edits, as its file watcher is off. The drivers use the project Playwright by default. If the installed Firefox revision requires an older compatible driver, set `CRITIC_DRIVER` to that Playwright module's entry point. The harness also looks for the local Firefox 1509 build if Playwright's default executable is missing.

```sh
node work/critic-user/keyboard.mjs firefox
node work/critic-user/match.mjs firefox 1170x740
node work/critic-user/touch.mjs chrome 390x844
node work/critic-user/live.mjs chrome 390x844 normal
node work/critic-user/live.mjs chrome 390x844 bug-reduce
node work/critic-user/layout.mjs chrome 1280x800 reduce-patched
node work/critic-user/partner.mjs chrome 960x800 reduce
node work/critic-user/partner.mjs firefox 390x844 reduce
node work/critic-user/partner.mjs firefox 390x844 narrow-reduce
node work/critic-user/partner.mjs chrome 390x844 narrow-reduce
```

The games use ordinary CPU choices. A mating line, a legal castle or a delivery within the timeout is not guaranteed on each run. The touch script in `live.mjs` uses square coordinates read from a 390×844 screenshot at the default angle. Screen captures stay in the ignored `screens/` directory.
