# An exclusive

Слон «Можно личный вопрос?»

Ферзь «Можно. Сколько вы получаете?»

Bishop “One personal question?”

Queen “Sure. How much do you make?”

The bishop is still holding his own microphone when he becomes the interviewee. His first instinct is to look straight into the camera. By the time he remembers the microphone is live, the queen has a hand to her ear.

## Acting

Before blocking the exchange I read Joe Randazzo on reacting on camera and moving between poses in *Funny on Purpose*, Scott Dikkers on the Bumbling Authority and the Royal in *How to Write Funny Characters*, and the discussion of hidden subtext in *How to Write Funny*. The bishop’s confidence depends on which way the microphone points. The queen needs only one finger to change that. His refusal to answer belongs in the hands and the long stare. That lets the same movement work when she asks about the countess or mentions his correspondence.

| Action time | Beat |
| --- | --- |
| .225 | The reporter raises the microphone to ask his question. |
| .332 | He extends his arm. The queen lifts her chin, ready for an aria. |
| .414 | One finger meets the white block below the windscreen. |
| .425 to .478 | She turns it on him. The handle pivots in his fist. |
| .478 to .536 | His eyes find the camera. His body freezes. |
| .575 | His free palm lands on the red foam. |
| .627 | He draws it in. She cups an ear and waits. |
| .660 to .747 | She retires. The microphone is gone by .704. |
| .795 | He lands, raises an empty palm and shakes his head. |

The new field microphone has a tapered dark handle, a white station flag with the waveform on both faces, two metal collars and a matte scarlet windscreen. The bishop’s other interview uses a silver grille. The windscreen here gives the viewer a single point to follow, even with sound and chatter off.

The hand and prop use [the same pitch and grip positions](marks.ts). The [model](props.ts) follows the actual palm. The queen’s [pointing gesture](index.ts) follows the flag until the start of the turn. The near hand is fixed on entry so an orbit keeps the grip continuous. A crowded Festival portrait stays facing along the diagonal until the base is clear of the front rank.

## Checks

Run from the repository root. The browser probes bind loopback only and disable file watching. Generated logs, local caches and images stay in this directory.

```sh
d=work/ru-mic-turn
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/mic-turn.test.ts" work/choreography/choreography.test.ts work/capture-director/captures.test.ts work/props/props.test.ts
node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --skipLibCheck --types node,vite/client "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/live.mjs"
FILM=1 bash "$d/proof.sh"
```

Omit `FILM=1` for the stills alone. For a short review, run `TIMES='.332 .414 .478 .627' node work/ru-mic-turn/review.mjs modern,phone,41,detail festival,centralreversephoto,42,detail`.

The [acceptance tests](mic-turn.test.ts) cover the physical turn and the pause, the order of the expressions, the grip and two hand contacts, the size of the departing queen, short and long diagonals, reverse sampling, reduced motion, the landing and clearance at .975. All 21 tests in the combined command passed, as did the strict TypeScript check.

The [mesh check](measure.ts) samples 121 action times for each of 128 combinations of cast, seed, seat, elevation and portrait setting. Seven bystanders occupy the squares around the landing. During the full-sized part of the act the grip stayed in the hand. The nearest fingertip was within .0074 squares of the flag during the push. The nearest palm vertex was within .0145 of the foam during the cover. No sampled vertex went below the board. No pair of parts from different actors or a bystander shared more than two cells on the 1/60-square grid. The portrait check found no intrusion above .002 squares. The probe also picked up the human bishops' usual folded hands at rest and the mic entering and leaving the fist. This grid can miss contacts between vertices or sample times.

The [live probe](live.mjs) replays the legal 28-piece Bxd2 position from [the sightline study](../critic-sight/fixtures.js) in the Russian game. Each cast gets both seats and both viewport sizes. The [triangle masks](../critic-sight/masks.js) measured 112 frames during the exchange. The lowest visible proportion of microphone area was 67.8%, when the bishop covered the windscreen. No visible part of either actor or instrument reached a screen edge or went behind a caption. The Ebony set played the salary exchange. The other sets used their period readings.

The [framing probe](review.mjs) made 36 phone sheets, 20 desktop sheets and four corner and full-diagonal sheets. It exercised the standard and enlarged gallery, two viewing directions, zoomed and full-board captures, regular and slow timing and synthetic portraits in every cast. For each live move it checked that the bishop took the destination square and the queen left play. The smallest measured edge margin in the stills was 5.69% of the corresponding canvas dimension on Bxa8.

## Watch locally

| Local file in screens | View |
| --- | --- |
| live-court-w-phone-414.png | Russian question in the 28-piece game |
| live-court-w-phone-627.png | The queen waits for an answer |
| final-modern-desktop-41.png | Six beats in the gallery |
| final-court-phonemovie-42.mp4 | Ebony gallery |
| final-modern-centralmovie-41.mp4 | Modern Bxd2 in traffic |
| final-festival-crowdblackreversephotomovie-44.mp4 | Festival with synthetic portraits |
| final-medieval-phonequickmovie-43.mp4 | Medieval at regular speed |

These are software WebGL checks in Chromium at device scale one. The silent proof movies sample the animation clock at 30 fps. The full-board view makes the small hand gestures hard to see on a phone. Actual device speed, personal photos and sound were outside this rehearsal.
