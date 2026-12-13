# Lighting the two human companies

A soft desk lamp catches the side of a cheek and a cool window picks out a dark silhouette. The reflected light is bluer in the office. The skin shader is shared by hands and faces. The brow, eye sockets, chin and the fold below the nose use the actor's existing complexion. Forehead creases take the same shade as the skin underneath.

The tailor assigns a highlight strength to each swatch before joining the panels. The brass of a medal and the linen beneath it can now reflect different amounts of light within one draw. The second byte at each vertex describes soft shade under the chin, at the shoulder, around the wrist and along the waist. These shadows stay with the individual parts. They approximate the joins and do not follow a passing hand across a coat.

In close views the weave uses the sleeve's own coordinates. Its weight fades with pixel coverage. The shader skips the detail once the threads are too small to resolve. This uses the existing geometry and lights, with no added images or shadow passes. The ear cups of the modern broadcasters use the brighter trim swatch.

## Rehearsal

Run these checks at the repository root. The browser script uses the local Vite server and the [shared browser helper](../qa/browser.mjs). It checks WebGL program links, draw activity, the matching skin material on both hands and the absence of the wardrobe attribute on Ebony and Fantasy. Screenshots are raw browser captures under the ignored `screens/` directory.

```sh
node --import tsx --test work/ru-materials/materials.test.ts work/wardrobe/wardrobe.test.ts work/portraits/portrait.test.ts
node work/ru-materials/check.mjs
RUCKUS_BROWSER=webkit node work/ru-materials/check.mjs
```

A shorter run can select scenes by name. Try `node work/ru-materials/check.mjs m1 m2 m11 m15 p6 ebony fantasy board`. The full set includes 16 desktop views of the actors, six phone views, two controls and the starting board at each size in both eras. Desktop used 1440 × 900 and the touch viewport used 390 × 844. Packed Lunch, take 46, shows the darkest complexion with a pointing hand. Double toast, take 43, pairs two actors with that complexion against the pale board.

## Cost

On a 510 × 240 buffer in Chromium with SwiftShader, I compared the previous renderer against the new materials after three warmup frames. Each case alternated old, new, new, old. Each render included a one-pixel readback to wait for completion. The figures are median redraw times across 18 samples per version for Brick & Julep and 10 per version for the full starting cast. They describe software rendering on this machine. Physical mobile GPU timing remains unmeasured.

| View | Previous | Current | Draw calls in both | Triangles in both |
| --- | ---: | ---: | ---: | ---: |
| Modern close-up | 32.35 ms | 33.15 ms | 47 | 61,466 |
| Medieval close-up | 32.50 ms | 32.50 ms | 47 | 68,034 |
| Modern full cast | 158.80 ms | 165.75 ms | 675 | 798,390 |
| Medieval full cast | 178.00 ms | 184.15 ms | 707 | 967,646 |

The additional normalized vertex attributes took 170,814 bytes for Modern and 211,876 for Medieval across unique meshes in the opening cast. The Ebony and Fantasy control frames matched the original PNGs byte for byte with the backdrops loaded.
