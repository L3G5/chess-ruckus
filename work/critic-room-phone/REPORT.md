# Phone multiplayer and recovery

Chromium touch tests covered English and Russian in small portrait and short landscape windows. Tests used a loopback Vite server, real games in browser tabs and a simulated connection service. This covers local play and failure handling. Public rooms, physical devices and live connections between networks are outside this review.

## Recovery and visibility fixes verified

| Earlier problem | What worked on retest |
| --- | --- |
| At 568 × 320 the host’s recovery action sat below the visible content. Join room was the only gold button. It tried to connect the host to their own absent room. | **Resume as host** or **Вернуться ведущим** stays in the footer. The code is visible even at 667 × 293. Both tapping and pressing Enter in the field recovered the game. Joining as a guest remains a secondary choice. |
| After a guest exhausted retries, the room still showed 2/2 and a check beside the host. | The disconnected room hides live seats and shows Reconnect with recovery instructions. The previous seats return on reconnection. |
| The host and connected players were asked to reconnect when another guest reloaded. After the host ended the room, the guest’s board kept saying Paused. | The connected players now see **Paused. Waiting for a player.** or **Пауза. Ждём возвращения игрока.** A closed room is identified on the board even after the notification disappears. |
| Leaving during a connection failure promised to free a seat. A replacement player got a full-room response until the host opened it. | Both languages warn that leaving forgets the seat in this tab and the host must open it. After Open seat, a replacement guest recovered 1. e4 e5 and continued with 2. Nf3 Nc6. |
| At 320 × 568 the two seat names ran together during a swap. | Both languages show the exchange arrow. After accepting a swap and reloading the host, all four seats reconnected with the exchanged assignments. |
| Enlarging the partner board put the team button over the h1 rook at 568 × 320 and 667 × 293 for White on A. | The two buttons flank the header. The labels fit and all 64 square centers were clear in 22 views. The test checks White on A in Russian and Black on A in English at 11 window sizes, including either side of the 375 px height and 360 px width breakpoints. |

The footer and symmetric partner header are the clearest layouts. The player can resume without scrolling or choosing between two gold actions. The enlarged board keeps the corners available for inspecting the position.

The original local captures include `host-second-reload.png`, `guest-no-link-tall.png`, `4-swap-receive.png` and `expanded-568x320.png`. Compare `fixed-restore-ru-land.png`, `fixed-guest-no-link-tall.png`, `fixed-swap-receive.png` and `after-expanded-ru-568x320.png` in `screens/`. Only the current views are generated on a fresh checkout. The room code and invitation are masked in screenshots.

## When the service is unavailable

1. Keep an existing game and its seats. Show whether the room is retrying and keep the invitation usable. A replacement service that accepts the same invitation automatically would require the least coordination.
2. For a new game with friends nearby, offer **Same device** or **На одном устройстве** with the chosen game type and lineup. Ending an empty Bughouse room returned me to Classic against the computer. A second tab worked locally, but does little for friends on separate phones.
3. If offering a manual exchange for remote players, make it optional. Pair one guest at a time, identify the intended seat and tell each person which message to copy or paste next. Three parallel exchanges on a phone would be easy to mix up.

## Play checks

- In Chess960 position 3 both players castled kingside. The host and guest retained the four half-moves through 2…d5 after reloads.
- In the four-player room, teammates exchanged requests. On board A, exd5 sent a pawn to B Black. After Bb5+, tapping the reserve and c6 blocked check. A guest returned, B White resigned and all four voted for a second round.
- In the two-player room against bots, the teammates tried a wait request, a reply and a refusal, played on both boards, rejoined and started another round.
- On one device, switching boards, delivering and dropping the same pawn, undoing its drop, playing both human seats against bots, rotating Classic and castling in Chess960 worked by touch.

## Repeat locally

Run from the project root. The scripts use the shared browser launcher, a temporary local port, a separate Vite cache and no file watcher. All screenshots stay in `screens/` and browser data in `.cache/`. Set `ROOM_SHOT_PREFIX` to preserve an earlier batch.

```sh
node work/critic-room-phone/recheck.mjs
node work/critic-room-phone/partner.mjs
node work/critic-room-phone/outage.mjs
node work/critic-room-phone/four.mjs
node work/critic-room-phone/team.mjs
node work/critic-room-phone/local.mjs
```
