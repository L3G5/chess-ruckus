# Waiting for the first move

## Recovery check for a built site

Run [smoke.mjs](smoke.mjs) from the project root. The first command checks the broken stylesheet, shared clip and computer reply. The optional last case waits about 12 seconds for the slow-loading action.

```sh
node work/critic-waiting/smoke.mjs dist
node work/critic-waiting/smoke.mjs dist slow
```

The directory argument can point at any production build. Add one or more of `style clip worker slow` to select individual cases. The reply deadline is configurable with `REPLY_MS` and defaults to 18 seconds.

The script serves the chosen build at a loopback project subpath, uses synthetic links, blocks sockets and never submits the room form. [local.mjs](local.mjs) provides the server and Chromium launch. Test artifacts, logs, caches and screenshots stay local.

## What a player saw

I measured the candidate with entry `index-BnfD8Br_.js`. The phone simulation used Chromium at 390 × 844 CSS pixels, device scale 2, Russian, SwiftShader, 4× CPU slowdown, a shared 200,000 bytes/s download and 150 ms latency. The server used gzip level 6 for code, cacheable assets and fresh HTML. Warm visits reused the same browser context after navigating away. These are single local samples. The host was busy and CPU timings varied. They do not estimate public server delays or physical phone performance.

| Destination | Cold welcome paint | Cold usable frame | Warm usable frame | Cold layout shift sum |
| --- | ---: | ---: | ---: | ---: |
| Ebony game | 0.244 s | 7.139 s | 0.797 s | 0.0001 |
| Room prompt | 0.280 s | 7.279 s | 0.873 s | 0.0002 |
| Shared Modern exchange | 0.300 s | 8.865 s | 2.170 s | 0.0002 |

The game and clip measurements use the first animation callback after the relevant WebGL canvas starts drawing, with controls present. The room measurement uses the first callback with the join field. These are browser milestones. GPU presentation and input can lag. In a separate two-tap run the game reached the first frame at 7.368 s cold and 1.432 s warm. The first recorded move, e4, appeared at 8.135 s and 3.175 s respectively. The board registered both taps in each run. Layout sums exclude shifts associated with recent input.

### First-load costs

- The first game fetched 970,735 bytes of compressed JavaScript across ten files and 174,504 bytes of CSS. The final script completed at 5.477 s. The stylesheet finished at 6.115 s. Its embedded WebP previews accounted for about 153 KB of compressed CSS and kept portraits visible when artwork failed.
- [Startup](../../src/main.ts) requested fonts at 6.128 s. The 450 ms deadline expired before they all arrived. The initial table uses Georgia in [table.ts](../../src/art/table.ts). Fantasy uses Nunito. The two Nunito files cost 59,904 bytes. A historical [dist experiment](prototype.mjs) removing all font priming shortened the board sample to 6.687 s, but the shared clip shifted by 0.0481 when the interface font arrived. Preloading Source and reordering the sheet and scripts gave no consistent improvement. Keep the interface font stable. Consider deferring Nunito until Fantasy is selected, with a redraw for any labels drawn before it decodes.
- When settled, this game had fetched 199,832 bytes of fonts and 1,045,826 bytes of WebPs, bringing the subresource total to 2,390,897 bytes. The wood texture finished at 12.790 s. Its procedural fallback already allowed play. All warm subresource transfer sizes were zero in the initial three measurements.
- A later [build experiment](build.mjs) deferred the viewer import from [Dialogs.rehearse](../../src/ui/dialogs.ts) and removed the manual theatre grouping. The corresponding control build had 1,159,639 compressed JS and CSS bytes before launch. The trial had 1,051,678 bytes. The difference of 107,961 bytes is about 0.54 s of payload at 1.6 Mbps. Both game and clip opened locally. A direct clip had to wait for another script after the board appeared. This prototype only measures potential savings. A production version would need early loading for clip links, visible progress, cancellation and failure recovery.

### Interrupted responses

| Case | Original behavior | Updated local build |
| --- | --- | --- |
| Two CSS 503 responses while cast JS stayed half downloaded | Retry appeared at 162 ms. The first tap had no effect. The handler attached only after the script finished. | A single tap reloaded once and reached the synthetic private prompt. |
| One truncated cast script | The shared link recovered with its requested line after one automatic reload. | The shared exchange and URL were preserved. |
| Cast response held open | At 15.818 s the welcome message still had no recovery action. Releasing the response opened the clip. | Retry appeared alongside the loading text. Releasing the response completed the clip without reloading. |
| Computer worker script held open | After 12 s the computer was still thinking about e4. It replied after the transfer resumed. | Local fallback replied after 4.696 s while the worker response remained unfinished and all WebPs were truncated. |

The original candidate failed both the single-tap and stalled-worker assertions. All four cases passed on an unmodified local build of the updated project sources with entry `index-GWAJ6UW0.js`. [The welcome handler](../../index.html) now catches the tap before DOMContentLoaded, and [the bot](../chess/bot.ts) has a search deadline and a local fallback. These checks involved no live room or external service.

### Changing sets with interrupted artwork

With all requested WebPs closed halfway through, the original game accepted e4 and the reply, retained the move record across all four changes and showed 16 embedded cast tiles per set. The Fantasy title remained legible. [sets.mjs](sets.mjs) measured the interval from tapping Apply to the next board WebGL clear in a separate 4× CPU, reduced-motion run on loopback. First use took 1,232 ms for Modern, 269 ms for Fantasy and 864 ms for Medieval. Returning to the already constructed Ebony set took 66 ms. The human sets can benefit from immediate visual feedback while their models are assembled.

## Reproduction

The following commands use the current production directory. [measure.mjs](measure.mjs) records timings and payloads. [faults.mjs](faults.mjs) records observations while holding, resuming or cutting transfers. Use the smoke test above for pass or fail checks.

```sh
DIST=dist DWELL=6650 node work/critic-waiting/measure.mjs base slow game,room,clip cold,warm
DIST=dist PLAY=1 DWELL=6500 node work/critic-waiting/measure.mjs taps slow game cold,warm
DIST=dist node work/critic-waiting/faults.mjs base
DIST=dist node work/critic-waiting/sets.mjs
node --experimental-strip-types work/critic-waiting/build.mjs control
node --experimental-strip-types work/critic-waiting/build.mjs viewer
```

The optional [prototype script](prototype.mjs) expects the exact historical minified files. It checks each substitution and operates only on copies in this folder. The measurements and browser smoke test do not require a prototype.
