# Direct play on the same Wi-Fi or LAN

Open the game on both devices. The host creates an offer and shares it privately. The guest pastes it and sends the reply back promptly. The host pastes that reply into the original tab. Keep both tabs open. A reload requires a new exchange, even if the room can restore the position.

This option uses one ordered WebRTC data channel per guest with `iceServers: []`. Both browsers must be able to reach one another directly. Guest Wi-Fi isolation, browser restrictions and firewalls can prevent that. There is no signaling service or relay in this transport. The browser can fail the connection before the app's deadline.

## Calling the module

- Create one `new Direct(code, {linked, failed})` per pending exchange on each side. Use the canonical 15-character room code. Keep the successful instance alive for the lifetime of the link.
- The host calls `await direct.offer()`. On success share `result.text` as plain text. Optionally wrap it using `directInvitation(location.href, result.text, lang)` to make a link with a `#direct=` fragment.
- The guest calls `readDirect(input)` to obtain `{kind, code}`. It returns `undefined` for an unrecognized envelope. For an offer, create the instance with that code and call `await direct.answer(input)`. Share the returned text with the host privately.
- The host calls `await direct.finish(input)` on the original instance. Success has `text: ''`. Wait for `linked(link)` before declaring the game connected. The receiver can assign `link.receive` and `link.ended` and send the room join packet immediately in this callback.
- All three methods resolve to `{ok: true, text}` or `{ok: false, reason}`. A failure between calls and before the channel opens invokes `failed(reason)`. After opening, `link.ended()` handles disconnects. `direct.close()` cancels pending work and closes a live link once. The module closes on `pagehide`.

Both paste methods accept plain text, a fragment or a full link. Keep session text out of persistent storage and logs. If the UI handles a URL, remove its fragment after reading it. Use `DIRECT_LIMIT` for the input length, 65,536 characters including any URL. Native deflate reduces the clipboard size when available. A raw offer also gets a raw reply.

| Reason | Suggested response |
| --- | --- |
| `invalid`, `wrongKind`, `mismatch` | Paste the complete text for the correct step, room and exchange. A bad reply leaves the host's offer usable. |
| `busy`, `duplicate` | Wait for the current action or continue to the next step. |
| `cancelled` | Discard the old instance. |
| `webRTC`, `format` | Try a browser with WebRTC or native decompression support, respectively. |
| `route`, `timeout` | Check that the devices share a network and try a fresh offer. |

Each browser operation has a 15-second deadline. The manual exchange allows up to three minutes after generating an offer or reply. The host waits up to 30 seconds for the channel after applying a reply.

## Local checks on 13 December 2026

Tests used two separate browser contexts on one machine, localhost pages and private in-memory clipboard values. They blocked external page requests, configured no ICE servers and used no public rooms. A test transport passed the returned links to the existing Room handlers. No UI, physical devices or different networks were exercised by these checks.

- Chromium 148 hosting Chromium 148, Firefox 146 or WebKit 26, and Firefox hosting WebKit, matched the board after each of eight Classic plies. Guest resignation, rematch and host exit worked. Chromium also passed with compression disabled on the host.
- All six mixed-engine directions exchanged test moves on an immediate first connection. Chromium with Chromium and Chromium with WebKit in either direction also passed a guest reload, new exchange and 7.5-second delay before each paste.
- Two Firefox contexts and two WebKit contexts failed to connect here. Firefox hosting a returning Chromium guest also failed in repeated trials. Delays exposed failures with Firefox and Chromium in either direction. If a pairing fails, try Chromium on both ends and send the reply promptly.
- Controlled lifecycle checks covered cancellation, a stalled browser operation, expiration, duplicate input, wrong-room and stale replies, damaged text, an already-open remote channel and repeated close. The module passed strict TypeScript checking.

## At the table

The setup offers **Host on Wi-Fi** between hosting a regular room and joining one. The ordinary room can pair a new guest in place. Cancelling the fallback returns a disconnected guest to ordinary connection attempts. A Wi-Fi room alone never loads PeerJS. A returning host keeps the same table. Each guest needs a new exchange in the original tab.

Both forms handle interrupted copies, an invitation pasted into the reply field, a reply from a stale invitation, and clipboard permission denial. The original offer survives a mistake. Links carry private text only in the fragment. The page removes it when the link opens. A guest must choose to reply before it creates the connection. Only the room code, the ordinary seat or record and a marker for direct mode survive a reload. Share the text only with the other player. Copying it to a clipboard or sending it in a private message puts that copy under the control of the device or messaging app.

### Reproduction

Run from the root with the regular Playwright browsers. In a development run the local Vite server and test browser stop when the game finishes. Set `DIRECT_PAGE=dist` after a production build or `DIRECT_PAGE=file` after building the portable file. The app needs no change between these cases.

```sh
LOCAL_ROOM=wifi DIRECT_CASES=1 COLD_LINK=1 node --import tsx work/critic-publicroom/variants.mjs
LOCAL_ROOM=wifi BLOCK_ROOM=1 node --import tsx work/critic-publicroom/variants.mjs
LOCAL_ROOM=wifi node --import tsx work/critic-publicroom/variants.mjs 960 firefox
LOCAL_ROOM=wifi DIRECT_CLIPBOARD=0 DIRECT_CASES=1 node --import tsx work/critic-publicroom/four.mjs
LOCAL_ROOM=wifi node --import tsx work/critic-publicroom/team.mjs
LOCAL_ROOM=wifi FOUR=1 node --import tsx work/room-direct/return.mjs
```

The integration scripts use independent browser contexts on the same computer. Local server tests block external requests. The clipboard is simulated in memory. The first four-player test denied clipboard access and selected the manual text on both sides instead. The scripts use the same visible move controls as ordinary online rooms. They exchange invitations, decline and accept a seat swap, play captures, request reserves, drop from both sides, compare exported records, resign and vote to play again. Wi-Fi and the regular service share the same move validation, host, teams, bots and seats.

The first integrated runs passed a Chromium pair in Classic and both Bughouse lineups, a Chromium host and Firefox guest castling both sides in Chess960 position 3, and a Chromium host and WebKit guest playing through mate. A simulated failure to download the service module left direct play available. Guest and host reloads restored the existing records and allowed play to continue on all four seats. These checks leave physical routers, phones and truly separate devices unverified.

### Published board, 13 December

Two separate Chromium profiles on the same test machine completed a direct game through checkmate and a rematch on the live GitHub Pages build in 151 seconds, including two cold starts. The checks also matched the 42 files served by Pages to the release. The invitation and reply stay between players. For actual hardware, the network and browser must allow the two peers to reach one another.
