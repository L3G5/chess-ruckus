# «Дорогая я!» Дальше — личное.

The queen writes herself a love letter, sneaks in wearing two crowns and checks that somebody is watching before she finishes fainting. Her three entrances use the same stationery, Venetian mask and fan as the [five speaking parts](../ru-serial-acting/queens.ts) in each story.

## On the way across the board

| Clip | Entrance | Timing in the gesture | Poster |
| --- | --- | --- | --- |
| q12 | В двух словах · Just Two Words | Seal at .213, two pulls at .338 and .559, snap at .738 | .562 |
| q13 | Ни слова о короне · Hush About the Crown | Tiptoe at .218 and .357, mask at .464, unmask at .632, crown at .707, curtsy at .841 | .742 |
| q14 | Обморок с доставкой · Swoon to Go | Fan opens at .232, flutters at .322 and .433, lift at .442, catch at .679, swoon at .739, peek at .827 | .559 |

In [the letter](post.ts), the distance from the envelope to the pull tab sets the angle of all six hinges in the paper. The reply folds back into the same hand even when the viewer scrubs the motion backwards. In [the disguise](mask.ts), the queen takes off the mask and the mask announces itself. The mounting pin follows the actual wrist at one end and the eye ring at the other. In [the swoon](cushion.ts), four tassels hang from the turned corners of a double-sided cushion. The stuffing gives under the hand twice, then flattens at the cheek.

Each entrance has [four readings](lines.ts) for the Moves viewer. The continuing story keeps its own spoken lines. With speech turned off, searches such as «королева с сердечками», «ферзь на цыпочках» and «ферзь с подушкой» still find the corresponding moves. Try “chain of hearts”, “queen mask spring” and “queen toss pillow” in English.

## In rehearsal

The first stationary review found a hand, a prop or both across all fifteen performances. The revisions give the hands room to pass outside the photograph. The quill now starts at the paper and follows the writing hand. The mask follows the moving print directly and is lowered before it shrinks. On the steepest views, the carved queen needs more room above the rim. The cushion needs an extra turn past a plush braid just before the catch.

Run these from the project root. The contact tests use the actual glove meshes, both starting queens and both handed versions. The broader sweeps use sampled vertices and synthetic prints. The last pass found no warnings in 109,824 moving poses and 69,120 after landing. The results apply to the seeds, angles and thresholds below.

```sh
mkdir -p work/ru-queen-stories/.cache
node --import tsx --test work/ru-queen-stories/*.test.ts
STEP=7 ACTORS=3,59 WALKS=12,13,14 SEEDS=2,42,43,1319 TILTS=.128,.211,.55,.808 DETAIL=1 FILE=../../ru-queen-stories/.cache/checked node --import tsx work/ru-story-moves/audit.ts
ROLE=q STEP=2 SEEDS=6,7,42,43,16,17 node --import tsx work/ru-story-moves/stationary.ts
```

The [phone script](phone.mjs) opens each move in the real viewer at 390 × 844. The [portrait script](stills.mjs) compares a moving pose with each of the five chapters on a local smiling test card. Both scripts run on loopback and save their frames to the ignored screens folder.

```sh
node --import tsx work/ru-queen-stories/phone.mjs
SEED=42 LANG_CODE=en node --import tsx work/ru-queen-stories/phone.mjs
node work/ru-queen-stories/stills.mjs
PHOTO=0 STILL=.38 node work/ru-queen-stories/stills.mjs
SEED=42 STILL=.73 TILT=.89 YAW=3.141593 node work/ru-queen-stories/stills.mjs
```
