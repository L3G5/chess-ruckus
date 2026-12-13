# Missing pictures and repeated scenery requests

13 December 2026. I recommend limiting the gallery background in [library.css](../../src/library/library.css) to Ebony and Medieval. This avoids a 46,160-byte download when a shared link opens directly in 21st century or Fantasy. The first selection of Ebony or Medieval still loads the gallery. The eight Chromium preview screenshots matched byte for byte across all four sets in Russian at 390 × 844 and English at 1216 × 798.

```css
#cinema[data-set=court],#cinema[data-set=medieval]{--backdrop:url('/art/gallery.webp')}
```

## What crossed the network

I opened the Russian stalemate link once on Pages with Chromium 148, entry module `index-C75HqYmb.js`. The original trace reports elapsed time from the start of the entire test. A Playwright HTTP 200 can also describe a browser cache hit. After three passes through four sets and both languages, the browser reported these results.

| Image | First body | First request | Later recorded requests |
|---|---:|---:|---|
| skyline.webp | 42,792 bytes | 774 ms | 0 bytes in 0.9 ms |
| kingdom.webp | 210,410 bytes | 1,652 ms | 0 bytes in 1.4 and 1.1 ms |

All three repeated requests came from disk cache. Both images carried a ten-minute cache lifetime. Some selections produced no request event. This run cannot reconstruct prior browser cache state or rule out future expiration or eviction.

Chromium, Firefox 146 and WebKit 26 each fetched an unnecessary gallery on a local production build. The library mounted before it assigned the set. The targeted selector prevented this in all three browsers. No images were changed.

## Slower connections

At 1.6 Mbps and 150 ms simulated latency, the English opening board reached its first animation callback at 5.97 s and answered 1. e4 at 8.20 s. The full background arrived at 11.03 s and wood texture at 11.59 s. The 3D pieces, temporary player emblems and board were visible during loading. All eight embedded picker portraits appeared when switching sets. New games and library previews used the correct final backgrounds in Russian and English.

I also tried holding 527,618 bytes of obscured board art until the shared viewer closed. This brought the full wood texture in 2.5–3.1 s earlier in three samples. The returning board showed temporary emblems for 1.4 s and a plain background for 2.8 s. Starting the table download on the main Play button still cost 2.18 s on direct close. I would keep the current board loading order. These single runs used headless browsers and emulated sizes. Timings vary with graphics load and build revisions.

## Recheck

Run from the project root. The [Vite experiment](trial.mjs) stays local. [Screenshots](stills.mjs) and [measurements](cold.mjs) go under `screens/` and `.cache/`. [Pages instrumentation](live.mjs) is separate. No test joined a room.

```sh
node work/critic-entry/build.mjs baseline gallery trial poster
node work/critic-entry/stills.mjs
node work/critic-entry/cold.mjs baseline-en-board-play baseline-ru-modern-play trial-ru-modern-play poster-en-festival-large gallery-ru-board-new gallery-en-modern-switch
```
