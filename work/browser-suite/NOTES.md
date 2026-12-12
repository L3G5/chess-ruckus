# Browser regression checks

Use Node 22 or newer. From the project root, run

```sh
npm ci
npx playwright install chromium
npm run test:browser
```

One worker runs the six checks against a local Vite server. To use another free
port, set `PLAYWRIGHT_PORT` before running the tests. The default is 5279. The
browser helper also accepts `CHROME_PATH` for an existing Chromium installation.
Playwright saves failure screenshots under `work/browser-suite/screens/test-results/`.
For a focused run, try `npm run test:browser -- -g Chess960`.

The tests use the development camera to project squares to pixels. Real mouse,
drag and touch events travel through the board's picking logic. The computer
chooses its own moves. The tests compare its reply with the record, redo and
downloaded PGN. Position 3 in Chess960 permits an immediate king and rook swap
on f1 and g1. That gives a reproducible castling test from the setup menu.

The phone test uses a 390 × 844 touch viewport and reduced motion. It checks
both boards, their records and a library preview. The photo test uses a
screenshot of one of the cast buttons as an in-memory PNG. It checks that no
non-GET request is made while assigning, moving and removing the portrait.

## Local runs on 12 December 2026

- An early run reloaded during Chess960 as source files changed. The test server
  now disables file watching and hot reload. Classic and Chess960 then passed
  together in 17.3 seconds.
- The first full run passed all six checks in 44.5 seconds. The next revision
  added a small pixel sample for blank WebGL buffers and a dialogue change check.
  The partner board discards its drawing buffer after each frame, so its checks
  cover WebGL errors, live turns, expansion and the move history.
- `npm run test:browser -- --repeat-each 2` passed all 12 checks in 1.5 minutes
  with one worker. No page exceptions, browser errors, WebGL errors or computer
  move fallbacks were reported.
