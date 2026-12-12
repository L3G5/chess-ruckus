# Move library usability review

Enlarging the scene is useful on desktop and phone. The revised camera makes the characters visibly larger during a capture, and the player can compare takes without losing a paused moment.

## What the player sees

These measurements use Royal carriage at 56% with two lines visible. Sizes are CSS pixels. Captions and controls share the available height with the 3D scene.

| Screen | Standard preview | Enlarged preview |
| --- | --- | --- |
| 1440 × 900 | 632 × 349 | 1366 × 606 |
| 1280 × 720 | 632 × 279 | 1213 × 456 |
| 390 × 844 | 340 × 201 | 358 × 594 |
| 320 × 568 | 273 × 140 | 291 × 340 |
| 844 × 390 | 543 × 150 | 794 × 189 |
| 568 × 320 | 355 × 107 | 529 × 148 |

Inside the same enlarged 390 × 844 layout, the revised camera grew the two characters in Red carpet inspection at 45% from about 99 × 80 to 154 × 125. Royal carriage at 56% grew from 122 × 221 to 209 × 376. The edge cuts on fingertips in The royal budget and A command performance disappeared.

## Findings by priority

- **Medium, shared previews.** At 844 × 390, the centered Play scene button covered the bottoms of both characters on A lift, please and Launch window. A browser-only test moving it to the lower right cleared all sampled enlarged poster frames at 844 × 390, 667 × 400, 1024 × 500 and 600 × 500. This overlay disappears as playback starts.
- **Low, standard layout.** At 844 × 390 and 667 × 400 the bottom row of set, playlist and variation controls initially required 19 and 15 pixels of vertical scrolling. Enlarging kept the row visible. A shorter header or slightly smaller vertical margins would help the standard view on these screens.
- **Low, keyboard.** The F shortcut leaves the current mode unchanged when focus remains on the speed or set selector. Tabbing away or tapping the visible button works. The initial enlarge button could include its shortcut in the tooltip for discoverability.

## Checks

Mouse wheel, touch pinch and rotation worked. Playback at quarter speed continued through expansion with looping enabled. A paused comparison retained the timeline position, zoom and orbit. Reset restored the initial camera. Escape first returned to the list with focus on the expand control, then returned to the game. The close button exited directly. Typing F in search did not expand the scene. The search shortcut brought the list back and focused the query. Long captions across all six groups fit the enlarged preview.

For Ebony, 31 positions in each of 299 scenes at 320 × 568, 390 × 844 and 568 × 320 showed no sampled actor or prop crossing the canvas edge or its corner buttons during ordinary playback. The strongest pan after contact followed the bishop as it finished Fishing for compliments. The largest zoom in Empty your pockets settled before the landing. The camera remained still for dialogue and antics.

Rotating the phone between 390 × 844 and 844 × 390 across all four piece sets kept the comparison paused at 56% and the controls visible. The 21st century set also passed the 299-scene projection check at 390 × 844.

These are local Chromium tests with emulated touch screens, a fixed take of 42, spot screenshots, and sampled 3D mesh projections. They do not cover every random variation, custom zoom, physical device, browser or sound behavior.
