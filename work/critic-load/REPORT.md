# Artwork delivery and first play

I tested an isolated production build under the loopback path `/chess-ruckus/`. Its entry script was `index-DQ01sPBE.js`. Tests used the Russian interface in headless Chromium and WebKit. The browser dimensions are emulated. No external service or physical phone was involved. Paths to evidence below are relative to this directory. Generated screenshots, the build and logs stay local.

## Findings

1. **Cast & photos can still look empty.** In Chromium at 390 × 844, 1.6 Mbps, 150 ms latency and an empty cache, I pressed C as soon as the board appeared. All 16 seats and the portrait beside the biography were blank. The sheet began to expose a clipped first row before it finished 2.435 s after the dialog mounted. All requests succeeded. The player badges were empty until their separate image arrived. WebKit and Chromium also kept the slots empty indefinitely when I blocked artwork. The four set cards still had their eight embedded portraits. See `screens/cold-open.png`, `cold-after-1s.png`, `cold-loaded.png` and `cold.log`.

   In [portraits.ts](../../src/ui/portraits.ts), show the existing role icons or small embedded first-party previews immediately and reveal the full sprite sheet once it decodes. Retain the fallback after an error. Cache the readiness state by sheet URL, including separate partner sheets, and guard against switching sets before a response arrives. Account for the [offline build](../qa/offline.mjs) that rewrites the portrait URL. Test fallback icons below 359 px, where a media rule hides many SVGs.

2. **Fantasy can expose a broken logo.** With the wordmark image unavailable, Chromium displayed a broken image and truncated title at 360 × 740. WebKit displayed a question-mark icon at 844 × 390. The 77,834-byte image also downloaded on every fresh Ebony board and shared clip although it was hidden. Keep the text title visible until the logo loads, and defer the image request until Fantasy is selected. See `screens/chromium-broken-360x740-game-festival.png` and `screens/webkit-broken-844x390-game-festival.png`.

3. **The opening screen gives no feedback before the module runs.** Under Chromium's 1.6 Mbps, 150 ms, 4× CPU slowdown, the Double toast link showed only a partly painted background at 2.94 s. The first animation frame with the play control was at 8.84 s. When I simulated a missing hashed entry module, the background remained with no text or recovery action. [index.html](../../index.html) preloads a 405 KB background while the 829 KB compressed JavaScript and stylesheet load. Give the main element a small title and localized loading message that the existing HUD replaces. Include a retry action on module load failure. See `screens/chromium-slow-390x844-toast-early.png` and `screens/chromium-stale-360x640-game-late.png`.

4. **Idle animation competes with input on software graphics.** [Show.tick](../../src/art/show.ts) allows full-board idle redraws up to 24 times per second on three sets even when [Repaint](../../src/art/repaint.ts) has identified a slow renderer. In Chromium SwiftShader at 390 × 844 and device scale 2, I sampled at least 2.8 s per idle board. In a browser-only trial I added the existing slow-renderer flag to the condition that skips idle redraws. The application files were unchanged. All four trial runs had zero long tasks.

   | Set | Median animation frame interval, current → trial | Keyboard C to visible cast grid, current → trial |
   | --- | --- | --- |
   | 21st century | 335 → 17 ms | 716 → 44 ms |
   | Fantasy | 504 → 17 ms | 270 → 11 ms |
   | Medieval | 621 → 17 ms | 502 → 38 ms |
   | Ebony | 17 → 17 ms | 9 → 6 ms |

   These are single measurements of browser responsiveness under software rendering. Graphics hardware and system load will affect absolute values. Expose a read-only renderer capability through Stage and gate idle animation on it. Preserve animation and invalidation for interactions, map updates, camera changes and moves. See `idle.log`.

5. **Russian Fantasy player name collides with camera controls.** At 360 × 800 the controls overlapped the opponent panel by 13 px, at 360 × 900 by 28 px, obscuring the final letter. Cap the portrait opponent font size by width and reduce the Fantasy card's horizontal padding on narrow screens. See `screens/overlap-festival-360x900.png`.

## Successful paths

- The normal WebKit production run at 1190 × 744 loaded the cast, kept the latest move after all four set changes and contacted only the local project path. The same play sequence survived blocked artwork on both engines. Releasing delayed images restored the Fantasy background, player badges and title. The board remained playable throughout.
- A shared Double toast reached the end on Chromium at 1280 × 800 and 390 × 844 and on WebKit at 390 × 844 with artwork released during play. The full wood map arrived late in the throttled Chromium run, coinciding with a 561 ms frame gap. This timing alone does not isolate a cause.
- The existing standalone HTML worked without HTTP requests in Chromium for a game and four midgame set switches, and in WebKit for the shared toast. This was the existing file, built separately from the isolated Vite output.

## Reproduce locally

Run from the project root. [The shared launcher](../qa/browser.mjs) accepts optional RUCKUS_DRIVER and RUCKUS_EXECUTABLE settings for compatible WebKit installations. The delayed WebKit run disables Playwright's screenshot wait for font readiness so the screenshot can be taken while WebKit still has image requests pending.

```sh
./node_modules/.bin/vite build --outDir work/critic-load/screens/dist
node work/critic-load/cold.mjs
node work/critic-load/idle.mjs
node work/critic-load/spacing.mjs
node work/critic-load/measure.mjs delay 390x844 game
node work/critic-load/measure.mjs broken 360x740 game
node work/critic-load/measure.mjs normal 1280x800 toast
node work/critic-load/measure.mjs slow 390x844 toast
node work/critic-load/measure.mjs stale 360x640 game
node work/critic-load/measure.mjs file 844x390 game
RUCKUS_BROWSER=webkit node work/critic-load/measure.mjs normal 1190x744 game
RUCKUS_BROWSER=webkit node work/critic-load/measure.mjs broken 844x390 game
RUCKUS_BROWSER=webkit PW_TEST_SCREENSHOT_NO_FONTS_READY=1 node work/critic-load/measure.mjs delay 390x844 toast
RUCKUS_BROWSER=webkit node work/critic-load/measure.mjs file 768x1024 toast
```

Run `node work/critic-load/idle.mjs` for the current build. For the older A/B test, use `node work/critic-load/idle.mjs 390x844 2 --historical` with the original build. That trial intercepted an exact expression in the earlier minified module. The file-mode runs need an existing `offline/Chess-Ruckus.html`.

## Follow-up

A 390 × 844 Chromium rerun at the same 1.6 Mbps and 150 ms latency showed all 16 portraits when the dialog opened, 1.909 seconds before the full sheet finished. The 4× CPU trial on the toast link showed the title and Russian status at 228 ms and a player at 6.684 s. The CSS downloads in parallel with the modules. The game waits for its styles before measuring fonts or mounting the board. The static title is independent of both.

The same idle interval test on SwiftShader measured a median of 17 ms between animation callbacks on each set with no observed long tasks. The cast dialog opened in 11–13 ms. The renderer still redraws for art and camera changes and for all active motion. Measurements vary with the machine. The phone spacing sweep found no more panel collisions in the sampled layouts.

`node work/qa/portrait-delivery.mjs` after a production build runs the regression test. Chromium, Firefox and WebKit all passed with missing scripts, styles and artwork. The test delays the two full Modern sheets separately. It checks 192 tiles, switches between the two teams, keeps the title legible in Fantasy and verifies a retry in both languages.
