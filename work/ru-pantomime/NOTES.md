# Two silent captures

Use `queue` in the pawn row at `p` and `royal` in the king row at `b`. Each export uses the existing `act` helper. With the old KB callback removed, the kings row can drop its `wave` import. The two pairs still have no props. All changes to production dispatch during rehearsal were in memory.

Before designing the actions I read the animation chapter of *Funny on Purpose*, the subtext chapter of *How to Write Funny* and the character construction, trickster and royalty sections of *How to Write Funny Characters*. I checked the three regular lines and two optional lines for each capture. The queue depends on someone honoring the letter of a promise with astonishing bad faith. The king is delighted to see himself on television. Losing the picture makes him look even more ridiculous.

## Integration

The numbers below are authored action times. Poster positions use the slowed viewing clock instead.

| Pair | Setup | Turn | Exit and final reaction |
| --- | --- | --- | --- |
| PP | Both index fingers mark the floor at .28. The other pawn swears an oath with one hand on its heart and nods twice. | The first pawn steps aside from .372. At .428 the other makes a short dash, sits down and crosses its arms by .568. | The first pawn looks back and objects at full size through .622. The winner refuses eye contact, both arms folded. The partner is gone by .75, with the last step settling at .795. |
| KB | The king shows the shape of the antenna. The bishop imitates him just behind the beat, tipping twice in the same direction. | The pair lock into a perfect double at .436. The bishop loses reception, shudders and flattens with arms stretched out sideways. | The picture disappears into a dot by .667. The king taps his crown at .742. His hands spring back up by .784. Now he is the antenna. |

- A PP poster at .681 shows the arm fold and the protest together. KB already works at .402.
- For PP, keep the two soft sounds at .28 and .41. I suggest moving the exit shuffle to .47 and the arm clap to .558. The existing KB paper at .308, tuned note at .436, interference at .551, cork at .638 and tap at .742 match these poses.
- The production framing probe in `framing.log` measured PP at [0.71, 2.19, 1.35] and KB at [0.79, 1.98, 2.04]. With the margins seen in the game I rehearsed [0.74, 2.39, 1.48] for PP and [0.82, 2.18, 2.17] for KB. See PP wide frame (`screens/framed-pp-cinema-43.jpg`) and KB wide frame (`screens/framed-kb-cinema-43.jpg`). The old PP framing risks cropping the high hand in a wide Theatre.
- The pawn covers 51% of its remaining path early, after the sidestep begins. Its center is already inside the destination square when it crosses its arms. The inherited sampler still controls the final travel, both move durations, mirrored lead hands and settings.

## Rehearsal

Rows are Court, Festival, Medieval and Modern. The live sheets use the Show renderer with the capture selected and speech muted. They show the center of the view. The wide sheets crop the unzoomed board around the contested square at native resolution. Phone views use a 390 × 844 browser viewport and the opposite seat. No physical device was tested.

| View | Pawn pair | King and bishop |
| --- | --- | --- |
| Theatre | Before (`screens/before-pp-theatre-42.jpg`) · After (`screens/after-pp-theatre-42.jpg`) | Before (`screens/before-kb-theatre-42.jpg`) · After (`screens/after-kb-theatre-42.jpg`) |
| Live | Before (`screens/before-pp-live-42.jpg`) · After (`screens/after-pp-live-42.jpg`) | Before (`screens/before-kb-live-42.jpg`) · After (`screens/after-kb-live-42.jpg`) |
| Phone | Before (`screens/before-pp-phone-43.jpg`) · After (`screens/after-pp-phone-43.jpg`) | Before (`screens/before-kb-phone-43.jpg`) · After (`screens/after-kb-phone-43.jpg`) |
| Phone, zoom off | Before (`screens/before-pp-wide-42.jpg`) · After (`screens/after-pp-wide-42.jpg`) | Before (`screens/before-kb-wide-42.jpg`) · After (`screens/after-kb-wide-42.jpg`) |
| Orbit | PP (`screens/after-pp-orbit-43.jpg`) | KB (`screens/after-kb-orbit-43.jpg`) |

The earlier pawn play read as a greeting. The vacancy and the hand fold were separated by enough time that the departing pawn could barely see the theft. My first pass (`screens/draft-pp-theatre-42.jpg`) gave it time to react but the protest covered the thief’s face. I reduced the early dash, moved the exit farther sideways and staggered the raised hands. The crossed arms now read particularly clearly in Festival and Medieval. In the slowed sampler the viewer gets 383–414 ms from the completed arm fold to the partner reaching half scale.

In the first antenna pass (`screens/draft-kb-theatre-42.jpg`) the matched leans read well, but adjacent gloves overlapped in projection and two heads could crowd each other. Shortening the echo and lifting the king’s hands higher helped. I also reduced the width of the compressed figure during interference. See `experiments/` for the five earlier takes as differences from the final module.

The full board is the hard case. A tall bystander can hide the thief’s chest and an overhead view makes fingers tiny. The sidestep and the two synchronized tilts remain visible. The geometry checks cover the two performers’ heads and the board. They do not certify clearance from every other costume, hand or user photo.

## Local checks

Use Node 22 from the project root. `cast.mjs` replaces two callbacks only in the test process. The script protects the archived before images after integration.

```sh
mkdir -p work/ru-pantomime/tmp
export TMPDIR="$PWD/work/ru-pantomime/tmp"
node work/ru-pantomime/rehearse.mjs after theatre live phone wide orbit
SEED=43 TIMES=.28,.435,.514,.591,.636,.793 node work/ru-pantomime/rehearse.mjs framed cinema
node --import tsx work/ru-pantomime/verify.ts
DENSE=1 node --import tsx work/ru-pantomime/check.mjs
FRAMES=160 node --import tsx --import ./work/ru-pantomime/cast.mjs work/ru-props/framing.ts
node --import tsx --import ./work/ru-pantomime/cast.mjs --test --experimental-test-isolation=none work/{ru-staging/staging,ru-props/props,ru-foley/foley,choreography/choreography,capture-director/captures,russian-comedy/captures,russian-comedy/cinema,ru-captures/captures,ru-after-dark/after-dark}.test.ts
```

All 37 existing tests passed. The standalone motion check covered 128 seeds and both king distances. The denser version of the staging probe sampled contact in .005 increments for seeds 12, 42, 43 and 44 at 25 bearings, 34° and 54° elevations, all four styles. No head or board overlaps were flagged. The smallest projected head gap in the test was .0024 square, in Festival. See tests (`tests.log`), movement (`verify.log`), clearance (`sweep.log`) and type check (`typecheck.log`).


Images, raw match logs and render measurements stay in the local review folder. The scripts above can produce fresh copies.
