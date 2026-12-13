# Реквизит для двух солистов

| Take | The mover | The opposing king |
| --- | --- | --- |
| Двери закрываются! | The suitcase waves from the carriage. | He still holds the return ticket. |
| Горячую дали! | A rubber duck enjoys the warm bath. | A single cold drop produces a crown of suds. |
| К доске пойдёт… | The bell rings for recess. | The diary opens at a red two. |
| Сейчас вылетит птичка! | The little flashbulb fires twice. | Rabbit ears spring up for the second shot. |
| Блин на потолке | A blin flips out of the red pan. | The crown catches it butter side up. |

## Staging

Create one `EnsembleProps` per stage in world coordinates. Clear it with the other effects in `arrange`. Call `update` after posing both actors and before `renderArranged`. Use the performers’ facing, which stays fixed when inspecting a replay from another angle.

The mesh builders run on first use. The five routines share the figures’ materials and need at most four visible meshes per frame. Each frame uses the current hand and crown transforms, a normalized clock and a stable seed. Rewinding or jumping between takes needs no simulation history.

## Rehearsal

```sh
node node_modules/typescript/bin/tsc -p work/ru-ensemble-props/tsconfig.json
node --import tsx --test work/ru-ensemble-props/props.test.ts
node --import tsx work/ru-ensemble-props/sweep.ts
WIDTH=480 TIMES=.31,.44,.65,.73 node work/ru-ensemble-props/stills.mjs
PHOTOS=1 SHORT=1 WIDTH=408 node work/ru-ensemble-props/stills.mjs pancake
BOARD=1 WIDTH=450 STYLES=modern,festival node work/ru-ensemble-props/stills.mjs
```

The geometry sweep samples 72,000 poses across all six roles, four sets, two colors, two reaction lengths and three elevations. At the sampled times the widest prop reached 0.496 squares from its owner, rounded up. The airborne blin crosses between the two principals and is measured separately. The clapper came closest to the board, at 0.011 squares above it. Overlap on screen depends on the viewer’s angle and the surrounding pieces.
