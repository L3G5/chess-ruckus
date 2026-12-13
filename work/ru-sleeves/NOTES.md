# Keeping the actor's face in the joke

I read the supplied sections on physical choices and scale for the camera in *Funny on Purpose*, character-driven behaviour in *How to Write Funny Characters* and recurring flaws in *How to Write Funny*. The acting direction starts with one tell for each character. Durations, dialogue and move selection stay unchanged.

| Scene | Physical direction | Measured change |
|---|---|---|
| Ударная смена / Punching out | The pawn winds up, celebrates beside the grin, then opens the same hand to inspect the damage. | At 390 px, Modern take 42, the sleeve covered both eye marks in 6 of 47 samples. Now it covers neither in any sample. |
| Ни слова никому / Sealed lips | The bishop almost lets something slip. Stop the fingertip at the lips for a beat, then let the wrist finish the zip. | Maximum sleeve length scale in the same take fell from 1.797 to 1.310. Only this hand requests a human wrist offset. The larger decorative gloves need extra room to go around the portrait. |
| Начистить нимб / Polish the halo | The bishop already kept the eyes clear. The elbow now leads around the earcup and the fingertips roll inward alongside the temple. | At elevation 0.348, Modern cuff crossings with headwear dropped from 129 to 0 in 880 sampled poses. With portraits, hand crossings with the print dropped from 26 to 0. |

Brick's unfolding arms retained the earlier `ru-unfold` fix. Palm centres were 0.1433 squares apart at 75% in take 42. The existing test checks both arm orders and the exact folded pose.

## Checks

- Chromium WebGL stills at 1440 × 900 and 390 × 844 include both hand choices, side views, Russian photo casts and live c4 and Bc4 moves. These are browser viewports. The live board leaves much less room for a fingertip than the library close-up.
- The library scan compares both eye rays and sleeve reach at 47 times per take, with rendering skipped only for the numerical pass. Of 576 rows across 72 ordinary moves, four takes and two human sets, only the 24 rows for these three gestures changed.
- The surface check sampled 182,016 poses across four sets, four actors per gesture, eight seeds, three elevations and portraits on and off. No hand or lower sleeve crossed the checked headwear, photo or opposite hand during the active strokes. The bishop's folded hands still meet during rest and transitions. The check uses non-coplanar triangle crossings at sampled times and base geometry without facial morphs.
- Four new tests and 52 nearby tests passed, as did the project and focused TypeScript checks. Local stills in `screens/` and diagnostic logs are ignored by Git. See `before.log`, `verify-phone.log`, `scope.log`, `halo-before.log`, `halo-after.log`, `contacts.log` and `regression.log`.

## Reproduce from the project root

`study.mjs` starts and closes a private Vite server on 127.0.0.1 port 5641. The optional `reference` flag loads the original routines and sleeves at dd08624. `probe.ts` holds exploratory reach and fingertip measurements.

```sh
node --import tsx --test work/ru-sleeves/sleeves.test.ts work/ru-unfold/acting.test.ts
SEEDS=42,43,44,52,322,736,1156,1221 STEPS=80 node --import tsx work/ru-sleeves/contact.mjs
LABEL=before node work/ru-sleeves/study.mjs reference phone scan review modern,p9,.39,42 modern,b1,.565,42
LABEL=final node work/ru-sleeves/study.mjs phone scan review modern,p9,.39/.78,42 modern,b1,.394/.565,42
LABEL=final node work/ru-sleeves/study.mjs review modern,p9,.39,42 modern,b1,.394/.565,42
LABEL=final-photo LANG_UI=ru STYLES=modern,medieval,court,festival node work/ru-sleeves/study.mjs phone photo all,b3,.525,42 all,p9,.39,42
LABEL=final node work/ru-sleeves/study.mjs board phone
```
