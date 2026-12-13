# Duelling divas · Q×Q

One queen is enjoying her solo when the other pinches the bottom of the spotlight and pulls the whole thing under her chin. She points out another light for her rival. The queen under the green exit sign takes a magnificent bow.

The opening exchange in `work/ru-radio-six/radio.ts` is «А где мой прожектор?» and «Вон тот, зелёный. „Выход“.» The little running figure and arrow carry the joke on a checking move with no caption. Their direction reverses with the shot.

## Reading and rehearsal

- Joe Randazzo, *Funny on Purpose*, chapter 5. The two performers agree completely about the importance of the solo. Even the woman losing her place on the board insists on finishing it.
- Scott Dikkers, *How to Write Funny Characters*, the Royal and the section on what a character wants. Give each queen a specific claim to the light. The first closes her eyes and raises a hand mid-note. The second literally takes possession.
- Scott Dikkers, *How to Write Funny*, the subtext section and tip 9. The privilege of being the centre of attention is the target. The departing queen gets the biggest laugh and the last bow.

The original turns hid both faces. The first test with the lamp still showed the winning queen from behind during the approach to d8. Turning her head before her shoulders lets her check the audience before stealing the light. I brought the hem up from the plinth, fitted it to her near glove and held her eyes closed as the lantern catches up. In the far corner the exit sign once ran past the edge of the phone. Its current sweep stays close to the departing queen.

## Score

Times are fractions of the authored action. The shared slow clock gives the tug and the two reactions their extra time.

| Time | Cue |
| --- | --- |
| .134 | The brass lantern comes on over the departing queen. |
| .316 | Her rival catches the edge between her fingers. |
| .340–.466 | The glove drags the light ahead of its lantern. |
| .497 | The lantern settles above the new soloist. |
| .557 | She points. The green light comes on. |
| .646 | The departing queen holds the low point of her bow, still full size. |
| .682–.771 | She follows the arrow offstage. Both lights go out. |
| .860 | The winner lands on the captured square. |

## Making the light

Each shaft is a tapered mesh with translucent vertex colours and a bright lower rim. The lower centre follows the glove while the top stays at the brass lens. A separate curve gives the lantern its weight. Both shafts use one additive material with depth testing and no depth writes. All four meshes have shadows off. The board lighting stays fixed.

The queens use the near hand chosen for the shot, including when the camera turns during a capture. The crowded diagonal gives their crowns extra room and the Festival queen a higher final step. The portrait version limits the head tilt. On a narrow file the raised arm and the pointing hand pass at different heights.

## Running the checks

Run these from the repository root. Generated frames go in `screens/` and measurements in `.cache/` under this directory.

- `node --import tsx --test --experimental-test-isolation=none work/ru-duelling/duelling.test.ts work/choreography/choreography.test.ts work/props/*.test.ts` checks the two actors, sampled light volumes, mirrored arrow, glove contact, end position, rewind, cleanup and reduced motion.
- `DENSE=1 node --import tsx work/ru-duelling/measure.ts` cycles through both colours, both hands, two views, four casts, files and diagonals, with and without mock portraits. Seven stationary neighbours surround the target.
- `work/ru-duelling/proof.sh` uses a 390 × 844 phone and 1280 × 840 desktop. It exercises the small and enlarged library, both seats, mock portraits, ordinary playback, slow captures, automatic close-ups and the wide board. The opening plays 1. d4 d5 2. e4 e5 3. dxe5 dxe4 4. Qxd8+ from the initial position. Other takes cover Qxe5, Qxe4, Qxa8+, Qxa1+ and Qxh8+. The live checks verify the actual destination and removal of the captured actor.
- `FILM=1 work/ru-duelling/proof.sh` adds four silent 30 fps clips. For a single contact sheet, use `node work/ru-duelling/review.mjs modern,opening,41,review`.

## Measurements

The dense sweep sampled 112 poses in each of 256 setups. The nearest glove vertex stayed within .011 square of the bright rim through the held pull. The lowest solid prop was 1.3348 squares above the board. No sampled actor or prop penetrated the portrait probe by more than .002 square. In a few Festival poses the fingers and the queen's own head shared three spatial bins near the hair. No other actor shared more than two bins with a performer. Bins are 1/60 square wide and can register near misses or miss intersections between vertices. The portrait check excludes each frame's own mount. The beam is intentionally transparent over the actor.

All 18 acceptance and shared tests passed. The final browser run produced 56 sheets and four silent clips with both actors and the props in frame. The smallest sampled margin was 3.84% in the corner capture Qxa1+. A denser pass through the exit at that corner measured 2.3%. The close-up makes the tilted lamp easier to see. From the wide board the bright rim and green arrow carry most of the gag.

Good views for review are `screens/final-modern-phone-41.png`, `screens/final-medieval-detailreverseblackphoto-42.png` and `screens/final-modern-openingmovie-41.mp4`.
