# Духи «Вечер в конюшне» · Eau de stable

## First reading

Чуть-чуть, для пробы. Конь машет обеими руками. Королева понимает этот жест по-своему и добавляет ещё. Конь пускается наутёк, духи за ним.

In the Russian [encore](../ru-entracte-royals/royals.ts), the knight needs fresh air, a fan, an open visor or a head start. The earlier [exchanges](../encore-writing/index.ts) also call for the queen to use far too much. One small puff should make both hands go up. The queen takes that for encouragement.

I read the passages on physical mannerisms and framing in Joe Randazzo’s *Funny on Purpose*. The knight should lead with the nose. I used the contrast between the expectations of royalty and everybody else’s experience in Scott Dikkers’s *How to Write Funny Characters*. The queen takes an interest in the quality of the tester as her customer falls over. In *How to Write Funny* I read about escalation and the intent behind slapstick. The ambition here is to show a fragrance that really does last, however fast you run.

In the original phone sample (`screens/before-modern-phone-43.png`), the bottle is about sixteen pixels across. The near hand, head and nozzle cross one another. The tiny spray is hard to distinguish on the maple squares. A longer stop and two-handed atomizer should give the pump, jet and knight their own space.

## Rehearsal

The first hose cut through the cuff as the bottle appeared. Both grips now emerge inside closed hands. The gold loop rolls past the sleeve, while the hose keeps a fixed end on each fitting. The far hand holds the glass steady and the camera-side hand pumps. The brass spout aims using the knight’s actual pose.

A large straight plume hid the horse in the adjacent file test. The new jet turns up in tight spaces. I lowered its high curl to fit the landscape frame, lifted two petals clear of a Festival portrait, and sent one daisy out ahead.

## Final take

Конь поднимает обе руки. Хватит! Королева видит две руки и даёт двойную порцию. Конь мчится за свежим воздухом, а там его уже ждёт ромашка с флакона.

| Action | Slow replay | Event |
| --- | --- | --- |
| .296 – .317 | .203 – .221 | Test spritz and light squeeze |
| .347 – .389 | .250 – .296 | Sniff, raised palms and refill |
| .413 – .439 | .327 – .367 | Second jet and full squeeze |
| .500 | .500 | Swoon and recommended cover |
| .580 – .655 | .663 – .752 | Two bounds and the waiting daisy |
| .749 | .833 | Knight fully gone |
| .864 | .914 | Queen arrives on the square |

Run from the project root. The rehearsal transforms in `insert.mjs` stand aside for the registered scene, shared prop and near hand.

```sh
node --import tsx --test work/ru-perfume/perfume.test.ts
DENSE=1 node --import tsx work/ru-perfume/measure.ts
OPEN=1 node --import tsx work/ru-perfume/measure.ts
FILM=1 bash work/ru-perfume/gallery.sh
bash work/ru-perfume/board.sh
```

The geometry probes sample poses, with a finer grid for miniature hardware and a shrinking knight. They check solid vertex overlap apart from permanent joins, grips and hand-held fittings as they appear or disappear. The separate portrait check includes the mist. See `issues.mjs` for any flagged times from the latest sweep.

The local browser checks adapt the riverbank rehearsal and critic-sight masks. Portraits are synthetic, the phone viewport is emulated at 390 × 844 and films are silent. The five lines finish with Qxh6, Qxg6, Qxh5, Qxd4 and …Qxe7. Both seats, zoom preferences and portrait settings are measured for each of the four sets. Each line uses one dialogue language.

Across 2,080 live samples the featured object stayed visible and the cast cleared both the frame and dialogue. In 14 samples a performer hid over half of the bottle or the last daisy. At the .500 cover every view showed at least 63% of the bottle. The narrowest gallery margin across the 20 sheets and two films was 6.35%. Inspect `screens/final-festival-phone-43.png` and `screens/live-diagonal-ru-medieval-b-regular-desktop-496.png` after rendering.

After registration the 25 focused tests and strict TypeScript check passed. The final geometry sweep found no flagged overlap in 512 crowded and 64 open configurations at 150 poses each. These are sampled checks with the tolerances in `measure.ts`.
