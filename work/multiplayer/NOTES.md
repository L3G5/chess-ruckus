# Playing together

## Shared device

Two players use either Classic or Chess960 and can have the board turn automatically. For four players in Bughouse both boards take alternating moves independently. The two-against-bots game assigns the A color you choose and its opposite on B. The full-size board owns selection and keyboard focus. Tapping the mini board queues a switch once any current animation is over. Delivery, dropping, undo and replay keep using permanent IDs.

## Online

A host chooses the rules and shares a random code or link. A joining player chooses Online, Join a room and pastes either one. Only creating or joining a room starts the connection. Players on the same browser profile can meet through BroadcastChannel. Remote guests open one reliable data channel each to the host. [PeerJS](https://peerjs.com/client/getting-started) is bundled on the site and uses its default signaling and ICE services. As with other direct peer connections, invite people you trust. The network may share connection details including IP addresses. If a network blocks WebRTC or the service is down, try another network, tabs in one browser, or Same device.

The host's rules engine assigns seats, verifies moves, schedules both bot workers when applicable and sends each client any moves it missed. Both boards share one ordered list. Each board has its own turn counter. A delivery does not invalidate a move in progress on the other board. The visual game consumes these moves in order as animations finish. A player can pause an instant replay or compare a move without pausing the other clients. The move seed goes to every player. Personal photos, script preferences, language and the chosen set stay on the device. There is no public lobby or chat.

Refreshing the host tab preserves the latest position and the players' seat assignments in that tab's session storage. Open Resume as host. A guest can reload their original tab and choose Join room again. Moves pause on a dropped connection. The seat is held until the guest returns or the host chooses Open seat. Leaving deliberately makes the seat available to a replacement. If the host ends the room, the remaining players can still inspect their copy of the record. Rematches need a vote from each human. Online takebacks are disabled.

## Checks

- Run `node --import tsx --test work/multiplayer/*.test.ts` to check seat permissions, replay, move ordering, record recovery, team results, code handling, Chess960 and the two different Bughouse lineups.
- `node work/multiplayer/local.mjs` tests shared-device play, including camera rotation, undo, transfer, dropping and small screens.
- `node work/multiplayer/online.mjs` tests same-browser tabs while the public signaling service is blocked. Both host and guest reload midgame.
- Append `remote` for isolated browser profiles with live WebRTC connections. Variants include `remote 960`, `remote recover`, `remote team` and `remote four`. These tests make temporary connections between their own browser profiles. The four-seat run plays simultaneous moves, delivers and drops a pawn, replaces one guest, checks the complete record and tests resignation and a rematch.

## Board and seat labels

`node work/multiplayer/invites.mjs` tries an invitation twice, opens another while Cast is in use and checks that an existing room keeps its address. It hosts as Black on A in both Bughouse lineups. Guests read their seat and their partner’s in both languages.

`node work/multiplayer/seats.mjs` tests four hands on one device. Keep the camera still, turn it manually or rotate after a move. The closer tray belongs to the closer pieces. The controls belong to the side on turn. The last pass checks the teammate’s name across orientations and all four sets.

## Tell your partner what you need

One outgoing request in each direction keeps the board clear. A request for a piece is satisfied by its delivery. Check the captured piece’s origin, since a promoted queen becomes a pawn. A wait request lasts until either partner moves. A reply, cancellation or seat-change answer applies only to the current numbered proposal. Only the two teammates see the request through the normal interface. As with the move record the host maintains all the state.

- `node work/critic-friends/signals.mjs` tests the four-person save on c6. Append `team` to play against bots. The four tabs ran with Chromium, Firefox and WebKit. Use `TOUCH=1` to test taps.
- `node work/critic-friends/crowd.mjs` fills a phone reserve, opens it and picks a specific piece. `node work/critic-friends/swap.mjs` tests refusal, agreement, new seats and rematch votes.
- `node work/multiplayer/online.mjs remote four` and `node work/multiplayer/online.mjs remote team` both passed over PeerJS using isolated Chromium profiles on this machine. A tab-only rehearsal missed a serialization failure. The first separate guest rejected a frame with null for a missing field. Snapshots now omit empty fields and `signals.test.ts` round-trips the binary format from the first join through the rematch.

## Returning from another browser

[The mixed-browser tests](../critic-publicroom/NOTES.md) include a Firefox guest that could play but could not reconnect. To preserve seats, the host refreshed the original tab and chose **Resume as host**. Then guests chose **Reconnect** or **Join room**. [The recovery checks](../ru-return/NOTES.md) cover the status text and the difference between a saved game and an out-of-date save. On a change of browser the host has to open the guest's seat. Reloading a tab clears the photos in that tab.
