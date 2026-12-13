# Чемодан успел / The suitcase made it

«А кто из окна машет?» Король на перроне, билет в руке. Чемодан катится по вагону, машет белой перчаткой с синей манжетой и на стыке рельсов подскакивает на колёсиках. За короля немного обидно. Ему бы такие колёсики.

I reread the sketch questions in *Funny on Purpose*, the Royal and Everyperson sections of *How to Write Funny Characters* and the Madcap section of *How to Write Funny*. The passenger with the return ticket has to stand and watch his own luggage go on holiday. The case gets the little farewell a person would give from a window. The extra knock at mate gives it time for one more bounce.

The [train routine](../ru-ensemble-props/props.ts) rolls the case around the plinth, starting on the .19 chime. It clears the doors at .44. The palm turns out on that latch and again at .69, while the library displays the [reply](../ru-chorus/index.ts) in the first mate exchange. The wheels answer the [axle sounds](../ru-ensemble-foley/index.ts) at .69, .739 and, in mate, .778. The bishop needs the opposite side clear. The rook and queen need room for their elbows. The slim body, wheels and hubs share one mesh. The cuff and fingers share the second. The return ticket, actors, captions, clocks and cameras are unchanged.

## Projection

The [critic's frame](../critic-fidelity/REPORT.md) showed the case on the badge at .45. With the current cast before this change, the case cleared the badge at .45 but the knight obscured part of the glove. The badge turned under the case later. These measurements use Medieval at 1440 × 900, enlarged library take 42 and legal board moves with seed 1.

| View and time | Measure | Before | After |
| --- | --- | ---: | ---: |
| Library check .45 | Glove visible | 63.9% | 98.3% |
| Library check .69 | Knight badge overlapped | 40.2% | 0% |
| Library check .69 | Case clear of all actor silhouettes | 30.6% | 80.9% |
| 3.Nxf6+ .45 | Glove visible | 54.4% | 99.1% |
| 3.Nxf6+ .69 | Knight badge overlapped | 44.0% | 1.3% |
| Library mate .57 | Glove visible | 43.1% | 98.6% |
| 2…Qh4# .69 | Glove visible | 67.5% | 98.8% |

[Browser rehearsal](browser.mjs) opens the Move library, enlarges it and seeks the same exchange in all four sets. On the board it plays the last move after Nc3, Nf6, Nd5, a6 or f3, e5, g4. The game clock stops on the reaction with 31 or 32 pieces present. The separate moving pass changes the board heading and elevation or the library orbit between samples. The Russian pass switches to the other knight.

[Projection measurements](project.mjs) rasterize triangles from each actual camera at 275 samples per square around the bag. Visibility measures how much of the glove appears in front of the case and actors. Overlap measures the fraction of the badge inside the case silhouette, regardless of depth. From .45 through .84 in the frontal samples and .46 through .74 in the moving samples, the glove was at least 97.5% visible. The largest residual badge overlap was 7.1% on the moving phone board at mate. The glove can still have a pale background, particularly against the Ebony queen. A full phone board gives the glove only a few pixels. These are sampled geometric estimates in Chromium touch emulation, without physical phone or speaker tests.

The existing 72,000-pose sweep put the outermost glove vertex at 0.4974 squares or less and the case at 0.4949 or less. Both stayed above the board. The [regression tests](train.test.ts) cover side travel, the wave, the axle marks and horizontal clearance from all four human knights' emblems in both badge sizes.

## Rehearsal

Run from the project root. The screenshots and logs stay local. For a baseline, run the two English browser commands with the earlier train routine and a different output tag.

```sh
node node_modules/typescript/bin/tsc -p work/ru-luggage/tsconfig.json
node --import tsx --test --experimental-test-isolation=none work/ru-luggage/train.test.ts work/ru-ensemble-props/props.test.ts work/ru-ensemble-foley/foley.test.ts work/ru-ensemble/ensemble.test.ts work/ru-chorus/chorus.test.ts
node --import tsx work/ru-ensemble-props/sweep.ts
node work/ru-luggage/browser.mjs after >work/ru-luggage/after.log
MOVING=1 SIZES=390 TIMES=.38,.46,.63,.74 node work/ru-luggage/browser.mjs after >work/ru-luggage/after-pan.log
RU=1 SEED=43 SCENES=library SIZES=390,1440 TIMES=.45,.57,.69 node work/ru-luggage/browser.mjs alternate >work/ru-luggage/alternate.log
```
