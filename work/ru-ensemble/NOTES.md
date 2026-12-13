# Вся доска / The whole board

## Замысел / Direction

* После разделов о скетче и анимации в *Funny on Purpose* каждому номеру я дал один общий сигнал. Обе команды совершенно уверены, что он предназначался лично им. Сначала ищу позу, которая читается по контуру, потом выражение глаз.
* Главы о персонажах в *How to Write Funny Characters* подсказали распределить обязанности. Ладья отвечает за порядок, у ферзя свой выход, конь всё делает с разбегу. Король готов командовать вплоть до той секунды, когда придётся показать как. Слон прислушивается и передаёт дальше. Пешке всё видно, если только встать на цыпочки.
* Из глав о подтексте и смещении акцента в *How to Write Funny* взял вопрос для репетиции. Чем так занят король, что прозевал мат? В номере с фотографом он слишком старается не моргнуть.

A shared cue sets off both sides. Every player has a job. The rook maintains order, the queen makes an entrance, the knight needs a running start. The king loves giving commands until someone asks for a demonstration. The bishop passes the news along. The pawn can see everything on tiptoe. Read the silhouettes first. Look again for the king's misplaced priorities.

## Сигналы / Sound marks

Times are fractions of the full check (830 ms) or mate (1430 ms). Play one set for the entire board. Leave the last beat clear for the reveal.

| Take | Номер / Title | 1 | 2 | 3 |
| --- | --- | --- | --- | --- |
| 0 | Двери закрываются! / Doors closing! | .19 chime | .44 doors meet | .69 wheels |
| 1 | Горячую дали! / Hot water’s back! | .16 tap turns | .37 pipe coughs | .65 splash |
| 2 | К доске пойдёт… / Up to the blackboard… | .28 ruler tap | .52 register opens | .75 bell |
| 3 | Сейчас вылетит птичка! / Watch the birdie! | .19 film winds | .43 shutter | .73 second shutter |
| 4 | Блин на потолке / Pancake on the ceiling | .12 sizzle | .31 flip | .68 splat |

## В двух словах / The bits

| Номер | Заметка для актёра | Direction |
| --- | --- | --- |
| 0 | Король приказал электричке стоять. Двери зажали ему нос. За стеклом пешка провожает его воздушным поцелуем. | The king orders the train to stop. The doors catch his nose. A pawn blows him a kiss through the glass. |
| 1 | У соседей наконец горячая вода. Слон уже распелся. У короля из обоих кранов идёт холодная. | Next door, the hot water is back. The bishop is singing in the shower. Both the king’s taps run cold. |
| 2 | Король поднял руку, чтобы отпроситься. «Вот вы и решите у доски». У пешки звонок на перемену работает будильником. | The king raises a hand to ask permission to leave. “Excellent, come up and solve this one.” The bell wakes a pawn. |
| 3 | Король держит улыбку обеими руками. На втором снимке у обоих королей заячьи уши. | The king holds his grin in place with both hands. In the second picture both kings have rabbit ears. |
| 4 | Сковородку перевернули, а блин куда-то делся. Сверху на короне теперь румяная крышечка. | They tipped the pan upside down. The pancake’s gone. The crown has a golden-brown lid. |

## Показ / Playback

Use `ensemblePose(kind, role, seed, t, take, style)`. Keep one zero-based take and normalized clock across the board. Seed each performer independently and pass the active set style. Two pawn assignments per team keep a full rank varied. The king stays close to the sound marks. The other pieces shift their timing slightly. Check and alarm play the first three poses. Cheer and mate also land a fourth, silent beat around 0.85. At both ends the result is a fresh rest pose. All business uses the existing joints, expressions and hands.

The human sets use the optional compact elbow position in the wardrobe rig. A raised hand can still clear the head. For the Festival knight, the muzzle draws back early and releases late.

## Проверки / Rehearsals

```sh
node node_modules/typescript/bin/tsc -p work/ru-ensemble/tsconfig.json
node --import tsx --test work/ru-ensemble/ensemble.test.ts
STYLES=court,medieval,modern LOOK=.65 STEPS=69 node --import tsx work/ru-ensemble/sweep.ts
STYLES=festival STEPS=50 node --import tsx work/ru-ensemble/sweep.ts
STYLES=court,medieval,modern LOOK=.16,.68,1.06 STEPS=48 SEEDS=4,8 PHOTOS=1 node --import tsx work/ru-ensemble/sweep.ts
STYLES=festival LOOK=.16,.47,.71,.87,1.06 GAP=0 STEPS=49 SEEDS=1,5 PHOTOS=1 node --import tsx work/ru-ensemble/sweep.ts
STYLES=medieval,modern WIDTH=640 node work/ru-ensemble/stills.mjs school water
SHORT=1 WIDTH=445 STYLES=modern,court node work/ru-ensemble/stills.mjs train water photo pancake
BOARD=1 STYLES=festival,medieval WIDTH=580 node work/ru-ensemble/stills.mjs photo school
```

The six tests check titles and timing, deterministic playback, distinct physical choices, the two pawn assignments, the king’s cue marks, and motion continuity on all four sets. Contact sheets in `screens/` include frontal views and four tightly packed ranks at board scale.

The separate geometry sweep tests every visible mesh on the real models. For the Classic, Medieval and Modern pieces it bounds the entire horizontal radius. The Festival model uses horizontal slices through mesh triangles and checks widths in 48 directions, with an angular error allowance. All actors face the same heading. At a fixed phase, combining silhouettes from both teams and both seeds bounds the width of a neighboring pair for any board azimuth. The Festival sweep also groups adjacent sight lines 0.032 radians apart.

Sampled vertices stayed at or above the board. The largest measured radius for a Classic or human piece was 0.499 squares rounded up, including a separate sixteen-seed run on the kings and queens. Festival’s largest active width was 0.971 squares rounded up in the 244,800-pose run. Photo frames were checked separately across 331,680 poses.

The unanimated Festival horse’s muzzle and queen’s crown already allow a possible overlap of up to 0.032 squares at some angles. The test allows only that pre-existing excess, fading to zero with the retraction of the muzzle. The last sample with a possible overhang fell 2% of the way in from either end. These checks cover sampled poses. A conservative bound above one square does not prove two triangles actually intersect.
