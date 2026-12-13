# Pair staging

The working sketches live in `../ru-captures/BEATS.md`. Each mover gets a short file of its own. Each act controls the mover and the captured partner through the existing deterministic animation clock. The handoff times and sound accents are in `CUES.md`. The existing move sampler owns the journey, landing, camera direction and reduced motion.

The bishop starts with a story the size of a fly. The teller's hands wind up so far apart that they carry the actor off. The knight's leap gives a pancake time to turn over. The king puts a pawn on the top bunk, then stretches out for the first time all night. I built the routines around hand shapes, posture, opposing rhythms and distinct exits so that they have a visual exchange even while muted.

## Checks

- `node --import tsx work/ru-staging/staging.test.ts` ran four tests through the production dispatch. They cover all 30 pairs, first and second takes, different gestures on both tracks, replay, contact and exit timing, reduced motion, special moves and the two opt-in interactions.
- `node --import tsx work/ru-staging/check.ts 12 43 44 --sweep` runs the geometry probe. Use `--court` for carved pieces and `--elevation=54` for the higher view.
- `node work/ru-staging/stills.mjs check,medieval,34,90,12+43+44 check,modern,34,90,12+43+44` runs the same probe in a browser on the human figures. Replace 34 with 54 for the higher view. The sweep checks nine bearings.
- `node work/ru-staging/stills.mjs pnbrqk,festival,34,90,43` renders local contact sheets. The dev tools build on the previous take's check and stills scripts. The screenshots capture a work in progress. The props have a separate review.

An early sweep found low exits for the seed shell, swept rook and tape measure, plus possible head overlaps during turns, the mushroom, the antenna routine and the bunk. I raised the last few frames, turned partners toward each other earlier and adjusted the lean. The final sweep found no overlaps for the sampled board and head checks at both elevations across all four rigs. The narrowest measured head gap was .0057 square on Festival. The probe measures the two figures in isolation. It does not certify prop placement, uploaded photos, intervening figures, every costume or arbitrary camera angles.

## Did the high five land?

The ordinary pawn capture used to leave daylight between the two human hands. Aim the two torsos at each other briefly, counterturn the heads and [split the reach](highFive.ts) between the two players. This keeps the original run-up, false start and bounce, with slightly different lengths for each cast. Special captures, extra stories and reduced motion keep their own cues.

Run `node work/critic-cuts/meet.mjs` to check the actual hand meshes from either seat and again on replay. Chromium, Firefox and WebKit each agreed on the 288 pairs of poses, including 48 points of contact on the four sets.
