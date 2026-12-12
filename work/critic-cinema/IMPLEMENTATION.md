# Capture direction and knight presentation

*Archive of a rehearsal. The browser scripts save local contact sheets in `screens/`. The files here record the original staging tests. See [the later timing tests](../russian-comedy/cinema.test.ts) and [the live rehearsal](../russian-comedy/take-browser.mjs) for the revised scenes.*

This follow-up implements items 1 and 3 of [the visual review](REPORT.md). The previous trial files describe the earlier game. Current evidence uses the shipped code paths and no Vite substitutions.

## Behavior

The stage passes its existing front direction to both prop anchors. The clock, painted doll, prompter hood and pigeon now face the same side as the performers, including when the attacker crosses right to left. A preview orbit changes the camera without rotating the props. Callers that omit the optional heading retain the previous calculation.

The concertina, spoons and tea now face out while the knight glances toward its partner. The glance depends on the visible side of the approach. The pose eases back to each costume's normal stance. I kept the hands' local positions, the prop attachment code, the victim's gestures, the leap and its landing intact. The pancake toss and whisk continue to aim at the partner. The radio keeps its previous blocking because the trial in the review increased live occlusion. Dialogue, speed and zoom duration were untouched.

## Test results

* 41/41 capture, choreography, prop and Russian story tests pass, including three new tests in [presentation.test.ts](presentation.test.ts). TypeScript passed project-wide. The broader suite passed on retest after a concurrent trio translation fix.
* [Browser run](implemented.mjs) used 81 legal positions, six views, and three moments for 1,458 checks. All four shared props kept their front toward the audience at the sampled times. Views included both seats with and without zoom, plus two nonstandard starting angles. [Data](implemented-headings.json)
* Four styles, seven actions, four live and four theatre views gave 224 rendered samples. All had visible prop pixels in the sampled frames. The world transform of every measured prop was unchanged by the 56 theatre orbit comparisons. [Data](implemented-shots.json)
* The geometry sweep checked 29,232 prop-bearing poses at nine bearings, two seeds and four styles. The three instrument tracks stayed above the floor and clear of both head origins. The doll still encloses its queen by design. The clock passes close to the shrinking rook in a head-on view. A crowded, unzoomed position can still obscure part of a prop.

Average visible widths in the 632×310 theatre renderer and the 510×388 software close-up buffer follow. Figures compare the earlier masks with matching positions and seeds. The spoons' width includes the gap between them.

| Scene | Live width, px | Theatre width, px |
|---|---|---|
| Concertina | 58 → 78 | 42 → 69 |
| Spoons | 57 → 91 | 42 → 80 |
| Tea | 23 → 33 | 22 → 30 |

## Screens

| Set | Live, both seats and wide views | Theatre, two takes and orbits |
|---|---|---|
| Court | Live `screens/implemented-live-court.jpg` | Theatre `screens/implemented-theatre-court.jpg` |
| Festival | Live `screens/implemented-live-festival.jpg` | Theatre `screens/implemented-theatre-festival.jpg` |
| Medieval | Live `screens/implemented-live-medieval.jpg` | Theatre `screens/implemented-theatre-medieval.jpg` |
| Modern | Live `screens/implemented-live-modern.jpg` | Theatre `screens/implemented-theatre-modern.jpg` |

## Reproduction

Run from the repository root.

```sh
npm run typecheck
node --import tsx --test --experimental-test-isolation=none work/{ru-props,props,ru-staging,choreography,russian-comedy,critic-cinema}/*.test.ts
ANGLES=-180,-135,-90,-45,0,45,90,135,180 node --import tsx work/ru-props/sweep.ts nn nr nq qq qb qr kn
node work/critic-cinema/implemented.mjs
```

Production and rehearsal files changed in this pass are `src/art/stage.ts`, `work/props/frame.ts`, `work/props/index.ts`, `work/ru-props/helpers.ts`, `work/ru-props/rehearse.ts` and `work/ru-staging/knights.ts`.
