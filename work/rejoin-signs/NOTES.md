# Returning guests and seat swaps

A guest opening a remembered invitation sees **Rejoin room** or **Вернуться**. The text explains that a guest can try to recover a seat even when the room is full. A tab can remember a connection attempt before the host ever assigns a seat, so the prompt leaves the outcome open.

Typing or pasting a different invitation updates the hint, button, accessible name and tooltip. Clearing a code removes its recovery actions. A saved host still gets **Resume as host**. The input keeps focus while editing and Enter continues to submit the guest action.

During a proposed swap the host sees **Starting now cancels the seat swap request.** In Russian this reads **Если начать игру сейчас, запрос на обмен местами отменится.** The normal ready message returns on acceptance or decline. The host can start immediately with the current seats.

## Local verification

The same flow passed in Chromium, Firefox and WebKit in both languages. The 38 existing regression tests and two new lobby tests passed. TypeScript reported no errors.

All browser checks use a loopback Vite server, WebRTC disabled and BroadcastChannel. The test blocks other HTTP requests and WebSockets. It checks desktop at 1200 × 800 and a touch viewport at 320 × 568. Screenshots in `screens/` hide the room code and invite. Browser data goes in `.cache/`.

The four-seat run first reloaded a guest with only the host left in the lobby. It tried an empty field, invalid input, a different code, lowercase unformatted input and a pasted invitation. After all four players joined, the guests declined and then accepted a swap. The host started during another pending request and the existing seating persisted. A fresh tab got the full-room response. Both returning guests recovered their exchanged seats, one using Enter and one using the button. The host could still reload and resume.

Run from the repository root with the shared [browser launcher](../qa/browser.mjs). For another installed browser, set `RUCKUS_BROWSER`, `RUCKUS_DRIVER` and `RUCKUS_EXECUTABLE` as needed.

```sh
mkdir -p work/rejoin-signs/.cache
export TMPDIR="$PWD/work/rejoin-signs/.cache"
node work/rejoin-signs/lobby.mjs
node --import tsx --test --experimental-test-isolation=none work/rejoin-signs/*.test.ts work/multiplayer/*.test.ts work/ru-return/*.test.ts work/critic-crossing/*.test.ts work/critic-return/*.test.ts work/localization/*.test.ts
./node_modules/.bin/tsc --noEmit
```
