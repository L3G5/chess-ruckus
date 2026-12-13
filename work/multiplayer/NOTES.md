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
