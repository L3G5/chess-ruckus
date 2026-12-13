# Returning to the same seat from Firefox

On 13 December 2026 I tested four private rooms, one at a time, in temporary browser profiles on the same Linux machine. The host ran Chromium 148.0.7778.96 and the returning guest ran Firefox 146.0.1. All four games used a local copy of the app, its normal PeerJS services and settings, and the visible chess controls. No guest changed profiles or opened another seat. The two initial experiments ran under a development build transform. The results with the integrated game are below.

## What worked

| Game | Host behavior | Result after Firefox tab reload |
|---|---|---|
| Classic control, Vite dev | Existing transport | Both attempts reached ICE checking and failed. After 27.2 seconds Firefox offered Reconnect. |
| Classic, first experiment, Vite dev | Start a new PeerJS registration in a fresh document after the last guest leaves | Rejoined in 5.2 and 6.2 seconds. Both records matched through 2. Nf3 Nc6. |
| Classic, second experiment, local production build | Keep the host registered and create each incoming connection in a fresh document | Rejoined in 5.6 and 7.0 seconds. Both records matched through 2. Nf3 Nc6. |
| Four-player Bughouse, second experiment, local production build | Keep the host and two other guests connected | B Black rejoined in 3.5 seconds. All four seats and records matched. |

The times run from clicking Join room to seeing the last move. In both Classic trials, the guest refreshed twice after 1. e4 e5. Both players downloaded matching PGNs before each reload, after rejoining and after continuing play.

In Bughouse, Firefox held two named reserve pawns. I verified that the two other guests kept their original connection documents and the host kept its signaling document. The four BPGNs matched byte for byte before and after rejoining. B Black picked the second pawn for P@d5. The sequence cxd5 P@d3 cxd3 returned that pawn to its original slot. The records matched again.

The control reached WebRTC negotiation on both attempts. A failed attempt never opened a data channel, so the application had no chance to check a seat or send a board. Earlier [recovery work](../ru-return/NOTES.md) found that recreating PeerJS inside the same host document did not restore the connection. These observations support trying a fresh document. They do not establish a browser or network root cause. This sample covers one machine and network.

## Implementation and tradeoffs

The [second experiment](isolate.mjs) applied a Vite transform to the app's transport module in memory. The [helper](isolated.ts) uses a blank same-origin frame to load the same bundled PeerJS module and keep one host registration. Only that frame wraps its WebRTC constructor. Each call creates a native connection with the original configuration in a separate blank child frame. Guests keep their existing dial and retry logic. The package, main-page WebRTC constructor and service options receive no custom patches. The normal PeerJS browser adapter still loads.

- PeerJS binary serialization checks the sending document's object and array constructors. The host copies outgoing game packets into that document with structuredClone. This adds a copy on each remote send.
- Closing the native connection removes the child even if negotiation ends before the data channel opens. The host disposes its frame after PeerJS shutdown. Classic frame counts went from two to one during each pause, then back to two. Bughouse went from four to three and back. Both ended at zero. A connection stuck before close could retain a frame until teardown in the experiment.
- If the module fails to load, the frame cannot start, structuredClone is unavailable or the game runs from a local file, the original PeerJS path is available. The helper allows 2.5 seconds for frame startup. If a child cannot be constructed it uses the signaling frame's own WebRTC implementation. An ordinary network failure still goes through existing retry and host recovery instructions.
- The [first experiment](trial.mjs) has a registration gap during which a guest may miss the host. It also leaves the original problem when another guest remains. I would avoid that version.
- The second experiment adds a constructor wrapper, a close wrapper and a document per connection. The browser checks below exercise startup and cleanup, including repeated close. They do not establish that every PeerJS failure mode calls close, or that a hidden document remains active on all mobile browsers. The helper depends on being emitted as a separate browser module. A future dependency or bundler upgrade merits another run.

We chose the second experiment and kept the host reload and **Resume as host** instructions. Separate physical devices and suspended mobile tabs are still useful test cases.

## Additional checks

The live trials used immediate module insertion. A later local helper check found that Firefox as **host** could time out during startup. The current helper waits for the blank document's load event before inserting its module. This adjustment was verified locally in Chromium 148, Firefox 146 and WebKit 26.0 against Vite dev and a production build. The integrated game tests below used the new startup sequence.

The local checks verified cross-document cloning, two native connections closed independently, repeated close and disposal, and fallback after blocking only the local helper script. The project typecheck and all 25 multiplayer and recovery unit tests passed with the second transport transform applied in memory. A private copy of the single-file build script also produced its output successfully with the transform. Online play from the single-file version was not tested.

## Integrated game

The host now loads [the helper](isolated.ts) only on the remote path and leaves it out of local-file sessions. Each pending connection that fails to open after 30 seconds is released. An interrupted load disposes its own frame. A room closes its active and pending connections before destroying registration and removing the signaling document. The original connection path stays available when the browser cannot start the separate document. [Two tests](return.test.ts) exercise the expiry and disposal sequences without running a network.

One run each with three host engines used the production bundle, the normal signaling service and separate profiles on a single machine and network. The active build used the load event and timeout changes.

| Host | Guest | Rejoin after guest reload | Check after playing on |
|---|---|---|---|
| Chromium | Firefox, B Black in four-player Bughouse | 3.67 s | Both other guest connections stayed live. After P@d5 cxd5 P@d3 cxd3 both reserve pawns were back in order and all four records matched. |
| Firefox | Chromium, Black in Classic | 5.02 s and 6.53 s | Both PGNs matched after 2. Nf3 Nc6. |
| WebKit | Chromium, Black in Classic | 5.11 s | Both PGNs matched after 2. Nf3 Nc6. |

Every host ended with zero connection frames. All three browsers passed the local lifecycle and blocked-script trials in development and production. These results describe the observed cases. They do not guarantee that a pair of networks can connect.

## Repeat

From the project root, set RUCKUS_DRIVER to the Playwright module matching the installed guest browsers. Use RUCKUS_EXECUTABLE for a custom Firefox binary and RUCKUS_WEBKIT_EXECUTABLE for a WebKit launcher. Local checks need no room or public signaling.

```sh
node --import tsx work/critic-return/unit.mjs
node --import tsx --test work/critic-return/return.test.ts
node work/critic-return/lifecycle.mjs
node work/critic-return/lifecycle.mjs built
```

The original baseline and first trial read the old transport from commit 8616e55 and require a checkout containing that revision. The isolated runs use the game code in the working directory. Each command below creates one temporary room with the normal public signaling service. Run one at a time. The baseline intentionally fails the check if Firefox cannot return. TRACE records only connection states and timing. The production trials ran without that instrumentation.

```sh
TRACE=1 node work/critic-return/check.mjs baseline
TRACE=1 RELOADS=2 node work/critic-return/check.mjs trial
RELOADS=2 node work/critic-return/check.mjs isolated built
node work/critic-return/check.mjs isolated built four
HOST_ENGINE=firefox GUEST_ENGINE=chromium RELOADS=2 node work/critic-return/check.mjs isolated built
HOST_ENGINE=webkit GUEST_ENGINE=chromium node work/critic-return/check.mjs isolated built
```

## Public build a353a5e

On GitHub Pages, a Firefox guest returned to the Chromium host as B Black in 3.91 seconds after clicking Join. The other guests stayed connected. After two drops and two captures the same two reserve pawns had returned in their original order. All four BPGN exports agreed before refresh, after rejoining and after continuing. The host closed the room with zero remaining frames. Reproduce with `node work/critic-return/check.mjs isolated pages four` in four temporary profiles on one computer.
