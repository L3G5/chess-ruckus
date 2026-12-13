# Свежая отметка · Timecard stamped

Пешка «А где мне взять пропуск?»

Ладья «Себя покажете.»

The rook makes the pawn its own pass. Ink holds long enough to lift the entire pawn off the ground. Both pieces hit the floor and the check mark comes up on its edge so it can be read from the cheap seats.

[See all four sets](../../docs/timecard.jpg) · [Six exchanges](../ru-six-voices/six.ts) · [Sound](../ru-pair-foley/ink.ts)

## The marks

| Action | Time |
| --- | --- |
| The attendant unfolds an arm and calls the next applicant | .232 |
| The pawn looks up too late | .368 |
| A brass rim and rubber disk meet the hat | .459 |
| The applicant goes flat | .500 |
| They rise together, stuck to the wet ink | .537–.605 |
| The pass flaps up and the pawn lands | .664 |
| The pawn spins away and the attendant points to the next applicant | .671–.795 |

The [first attempt](../critic-full-cast/REPORT.md) landed on empty space. The hand now uses the inverse of the lean to hold a turned handle. The pad measures the surface below it in board coordinates. That picks up variations in headwear, hair and the angle of a local photograph. Moving the hand to the top of the knob freed the sleeve. The lower arm of the human rook now slips out from under its resting partner before the upward swing.

## Rehearsal

```sh
node --import tsx --test work/ru-timecard/timecard.test.ts
DENSE=1 node --import tsx work/ru-timecard/measure.ts
node --import tsx work/ru-timecard/proof.mjs
```

The dense check used 128 combinations of cast, camera, costume, distance and portrait, each at 140 marks. The largest gap between pad and head at contact was .004 square. The largest gap between glove and knob was under .007 square. No detected hand, face or crowd crossing exceeded the limits in the [measurement](measure.ts). These are sampled vertex and silhouette checks. The grip and the impression on the pawn are intentional contacts.

The [sleeve](sleeve.ts) and [portrait](traces.ts) probes isolate individual joints for adjustments. The stills and live phone tests use browser emulation. The portraits use a local fixture.
