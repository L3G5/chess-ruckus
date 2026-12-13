# Starting the game on a weak connection

In the [adversarial run](../critic-waiting/NOTES.md) the recovery button could be on screen until a different request completed. The welcome screen now listens for taps before any modules load. After twelve seconds it offers the same action while the download is still running. No automatic timeout restarts a slow connection. A private invitation stays in the URL until the game can open it.

Missing pictures should never stop a game. [The browser probe](../critic-waiting/smoke.mjs) checks all 16 pieces of a side after a deliberate partial response for every WebP. The embedded thumbnail sheet and existing fallback do the work here.

Each board also gives a worker four seconds to start, in addition to its search time (normally at most half a second). If the response stalls, it switches to short local searches for that bot. The fallback search is included with the board so it can finish without a second request. The normal path still uses workers and retains the selected strength. Under failure we sacrifice some search depth for a playable board.

Run `node --import tsx --test work/first-move/*.test.ts work/chess/search.test.ts` for the deadline, replacement, cancellation and search cases. Run `node work/critic-waiting/smoke.mjs dist` after `npm run build` for the page-level checks.
