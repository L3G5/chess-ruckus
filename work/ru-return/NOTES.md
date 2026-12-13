# Getting back to the same seat

13 December 2026, 01:56–02:25 UTC. The [production test report](../critic-publicroom/NOTES.md) covers Classic, Chess960, four-player Bughouse and two human partners against two bots. The browsers had separate storage profiles on the same machine.

## Finding

Chromium and WebKit recovered from guest reloads. Firefox could join a Chromium host and play, then sometimes failed to restore its connection after a reload. There was also a failed initial join. The host saw a paused game with the correct guest seat held. On the earlier build the guest saw an unavailable-service message after 20 seconds, even when signaling had succeeded and only the connection between browsers had failed. Restarting Firefox by itself did not resolve this case.

I repeated the failure in a two-player room in separate browsers without the 3D board. The small test logs state transitions and elapsed time. It does not print addresses, invitations or connection offers. Reversing the call direction, preparing a connection in advance and resetting the host's transport without reloading the page each left a failed second connection in this environment. Keeping Firefox as the host worked through two Chromium guest reloads. Reloading the host's original tab and resuming its saved room also succeeded for the Firefox guest twice.

## Change

A guest detects a failed browser connection even if the data channel never opened. End each channel once. Keep every other participant connected. Try the path again once on a first join or reload, and retain the bounded retries for an in-progress guest. Each fresh attempt has a new temporary network endpoint but keeps the same game seat. Avoid giving a bad room code the same advice as a failed connection.

After repeated failure, both players get recovery instructions in their own language. The host sees the reload advice only if the latest moves, rules and membership match the current save in this tab. A browser that cannot save warns the player to keep the tab open. Photos remain local and are lost on a refresh.

1. Keep everyone's original tabs and leave the seats held. The host refreshes and chooses **Resume as host**.
2. Guests choose **Reconnect** or **Join room** in their original tabs after the host is back. Guests do not need a second invitation.
3. For a replacement or browser change, ask the host to use **Open seat** and open the same invitation from the other browser.

The recovery path worked on the live build for both Classic and four-player Bughouse. On the local revised UI, the Firefox guest got the Russian instructions, the host saw the English version and the guest rejoined in 3.4 seconds. Both saved the same PGN before and after continuing with 2. Nf3 Nc6. The revised UI does not guarantee a WebRTC route on every network.

## Reproduce

```sh
node --import tsx --test work/ru-return/return.test.ts
node work/multiplayer/online.mjs recover
node work/multiplayer/online.mjs remote recover
node work/multiplayer/online.mjs remote four
node work/ru-return/browser.mjs failed
node work/ru-return/browser.mjs four
```

The remote and mixed-browser checks use the usual public signaling service. The last two start a local Vite game with separate Chromium and Firefox clients. For a separate Firefox install set `RUCKUS_DRIVER` to its Playwright module and `RUCKUS_FIREFOX_EXECUTABLE` to the binary.

For the smaller test use `node work/ru-return/health.mjs`, optionally with `FIREFOX` set to a Firefox executable. `HOST_RESET=1` reloads the host before rejoining, `HOST_RESET=pipe` reopens the room without reloading the document, and `REVERSE=1` exchanges browser roles. The earlier `ASK=1` experiment in `proposal.mjs` is confined to these two test tabs.

## Published instructions

I repeated the two recovery paths on Pages build `eaf22a8`. A Firefox guest got the Russian help after two failed connections. The Chromium host saw the English steps, resumed with the seat held, and the guest returned 3.5 seconds after clicking. Both downloaded identical PGN after two further moves. In four-player Bughouse, the host refreshed first and all three guests came back to the held seats in 2.9–3.6 seconds each. Both transfers kept their order and all four BPGNs agreed after the next two drops and captures. These were separate browser profiles sharing one network.
