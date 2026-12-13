# Первый ряд / Front row

Open **Шалости → Первый ряд** or **Antics → Front row** in the Move library.
Playing the whole set takes about 27 seconds including the pauses.
The patron in the back keeps the same ticket while changing neighbours.
Compare or press **T** on pause to see another performance at the same instant.
Another take draws a new cast from the local starting lineup.

| Clip | Title | Business |
| --- | --- | --- |
| front-p | Место у прохода / Aisle Seat | A hand bisects the view, then the other hand goes out for change. |
| front-n | Тихий смех / A Quiet Chuckle | The whole row wobbles. A last hiccup reaches the next seat. |
| front-b | Рядом с ложей / Private Box | The bishop bows closer. The patron shields the secret with both hands. |
| front-r | Чуть в сторону / A Little to the Left | A proposed diagonal turns into a journey with a transfer. The pawn traces the route. |
| front-q | Лучший ракурс / Star Billing | The patron discovers the star and gives two claps. |
| front-k | В гардеробе / The Cloakroom | A request to hand over a crown ends in a hasty refusal to take it. |

## Timing and framing

The audience seat is d4. Its neighbour is the black pawn on d5.
After the opening complaint starts, the front actor samples the live
spectatorPose from 20.6% to 97.2% of the 3.8 second scene. Replies come
at 1.62 seconds. The poster shows the pawn's response at 60.7% and hides
the second line until playback. The fixed lens looks diagonally down the
file so the actors can lean apart without changing squares.

The libretto and the sound score belong to the library. The live spectator
remains silent. With banter off, only mime and physical effects play.
Turning Antics off also removes the six scenes and their shortcut.
An uploaded picture follows the local piece id and stays out of the URL.

## Checks

Run the browser checks one at a time from the project root. Each starts a
local Vite server on port 5589 with its own cache and one Chromium instance.

- `node work/ru-spectator-reel/review.mjs` checks both languages, cover,
  playback, looping through the cast with Compare, scrubbing, expansion,
  search, settings and Play list on screens from 320×568 to 1366×768.
- `node work/ru-spectator-reel/photos.mjs` checks reduced motion, 24
  role and set combinations, both local picture maps, the same patron on
  every comparison and the fields in the link.
- `node work/ru-spectator-reel/stills.mjs` draws contact sheets with and
  without picture frames using local cast thumbnails on a Chess960 lineup.
- `node --import tsx --test work/ru-spectator-reel/reel.test.ts` checks
  access, bilingual search, actors, staging, camera-relative gestures and
  sound timing. The project test command also picks up these tests.
