# Keep the camera moving

A close-up can pay to shade the whole board several times. Fantasy builds its moulding from 14 layers. Even when only two actors and a few squares are on screen, the planks below them could still fill the entire picture. The transparent hint texture can span the same area.

## Experiments

1. Removing the middle of the wooden geometry saved work but altered a few edge pixels at steep angles. I kept the original wood. A shader discard saved little time on the software renderer.
2. Project a rectangle that lies entirely inside the opaque play surface. Only draw the surrounding strips of the frame. An edge-on view with little to save falls back to the complete draw.
3. For highlights, keep the original texture and skip the empty area outside its painted squares. The bounds leave room for texture filtering. With no last move, check or selection the whole decal can be hidden.
4. Combine the two on full redraws on the slow renderer. The existing partial redraws keep their own scissor, and a secondary board keeps its usual render path.

## Measurements

Chromium on Linux with SwiftShader, 1280 × 800 window. Ten draws per path at the same poses, alternating their order. The camera follows exd5 after 1.e4 d5. Times include rendering, ending with a one-pixel read from the same drawing buffer. The table uses medians in milliseconds. These are individual frames on this software renderer. They cannot predict a phone’s frame rate.

| Set | 4% old | 4% new | 49% old | 49% new | 76% old | 76% new |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ebony | 135.8 | 135.7 | 71.4 | 61.8 | 74.6 | 65.5 |
| Fantasy | 103.8 | 91.8 | 72.3 | 46.1 | 70.5 | 46.9 |
| Medieval | 192.8 | 189.5 | 84.2 | 75.0 | 86.1 | 79.2 |
| 21st century | 171.6 | 168.6 | 76.4 | 67.1 | 77.2 | 69.5 |

The widest shots still spend most of their time on the cast. At the midpoint the biggest saving was 26.2 ms on Fantasy. The same marks, frame and lid were then compared with and without the new clipping. Across the four sets, three drawing-buffer scales, 19 angles at two distances and three browser engines, all 1,368 comparisons matched down to every color and alpha byte. The [earlier test](../performance/README.md) with moving figures matched on all 66 frames too.

```sh
node --import tsx --test work/ru-flow/scissors.test.ts
SAMPLES=10 node work/ru-flow/lab.mjs
POSES=19 node work/ru-flow/compare.mjs
RUCKUS_BROWSER=firefox POSES=19 node work/ru-flow/compare.mjs
RUCKUS_BROWSER=webkit POSES=19 node work/ru-flow/compare.mjs
node work/performance/perf.mjs --check
```

The unit checks use independent Three.js ray intersections at 2,400 camera poses. They also force exceptions during both the original draw and a subsequent strip to check state restoration. The browser scripts use the shared [browser helper](../qa/browser.mjs). Run timings on an otherwise idle machine.
