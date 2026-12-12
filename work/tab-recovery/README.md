# Private room reload checks

Before the change, I reproduced the stale seat in Firefox 146 on two of three guest reloads and two of three host reloads. Both tabs had the same seat count in the healthy case. In the failure case the surviving tab still showed two players, while the restored host saw one player or the restored guest was refused as a duplicate.

Each local transport now holds a Web Lock under its room code and random connection ID. The other end waits for that lock in shared mode. Releasing the lock or destroying the document closes that specific link through the usual disconnect path. Guests can observe the host's departure independently. An additional room lock keeps a cloned host from answering new invitations. An existing host can continue making moves and a refused host can retry once the original has exited.

## Repeat locally

Use the same Playwright browser settings as `work/qa/browser.mjs`. Run from the repository root, substituting `chromium` or `webkit` for `firefox` as needed. The harness starts loopback Vite servers, blocks external requests and closes WebSockets. The UI scenarios use the same harness as the [table review](../critic-tables/REPORT.md). It writes screenshots under `work/critic-tables/screens/`. The first run used local copies on separate ports for isolation.

```sh
node work/tab-recovery/handoff.mjs firefox
node work/critic-tables/recovery.mjs firefox guest 3
node work/critic-tables/recovery.mjs firefox host 3
node work/critic-tables/four.mjs firefox
node --import tsx --test work/multiplayer/*.test.ts
npm run typecheck
```

- `handoff.mjs` blocks every BroadcastChannel goodbye and disables WebRTC. Six reloads in a four-player match check seats, board IDs, move notation and seeds, with a second room sharing a guest key to check isolation. It copies the session of a silent player after synthetic persisted pagehide, checks refusal and plays another move from the original. It also checks cloned host refusal, explicit retry after the original host closes, and normal connection with Web Locks disabled.
- `recovery.mjs` plays the two-human Bughouse lineup through both bots' replies. It reloads one participant, rejoins through the UI, then continues to five plies.
- `four.mjs` exercises both guest and host reloads after nine plies, then checks resignation, rematch and checkmate on board B.

## Results

| Browser on Linux | Guest reloads | Host reloads | Four-player game and rematch | Dropped goodbye test |
| --- | --- | --- | --- | --- |
| Firefox 146.0.1 | 3/3 | 3/3 | Passed | Passed |
| Chromium 148.0.7778.96 | 3/3 | 3/3 | Passed | Passed |
| WebKit 26.0 | 3/3 | 3/3 | Passed | Passed |

All six Firefox reloads had recovered by the first check around 2.2 seconds. All three four-player runs preserved nine plies after both reloads. The 11 multiplayer unit tests and TypeScript check passed.

## Scope

The quicker cleanup requires Web Locks in both connected tabs. Browsers without that capability keep the existing BroadcastChannel goodbye and heartbeat behavior. Public signaling, cross-device WebRTC, physical device suspension and actual admission to a browser's back-forward cache are outside these probes.
