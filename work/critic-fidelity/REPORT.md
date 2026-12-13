# Visual review of Chess Ruckus

13 December 2026. I played White against the CPU and played both sides by touch. The first view is worth keeping. The grain, candlelight and brass make Ebony feel tangible before the pieces reveal faces and hands. The low duck in A swing and a miss (`screens/1440-modern-slap-475-42.png`) and the queen in the nesting doll (`screens/390-modern-qxq-story-440-42.png`) both read instantly.

## Ranked changes

1. **Make the toast connect.** At both glass cues the human knights miss each other. In Medieval (`screens/1440-medieval-nxn-423-42.png`) and 21st century (`screens/1440-modern-nxn-562-42.png`), take 42, the projected rims leave about 9–10 px of daylight. Across takes 42–49 the two goblet meshes have at least 0.049–0.061 square of clearance along the axis between their rims. Ebony (`screens/1440-court-nxn-423-42.png`) already looks convincing. In the human sets only, try bringing each hand and its cup about 0.026 square closer at the first peak and 0.031 at the second. Preserve the rebound between beats. Test both mirrored orientations in [clink.mjs](clink.mjs). Measurements (`screens/clink.json`) use the two authored beats 0.468 and 0.525, equivalent to 42.27% and 56.17% of the slow clip.
2. **Keep the bishop's arm outside the newspaper.** At 61.2% the sleeve emerges through the first column in Modern (`screens/1440-modern-v-postcard-bishop-612-42.png`), Medieval with a photo (`screens/photo-medieval-v-postcard-bishop-612-42.png`), Ebony (`screens/1440-court-v-postcard-bishop-612-42.png`) and portrait (`screens/390-modern-v-postcard-bishop-612-42.png`). At 97.5% (`screens/paper-profile-medieval-v-postcard-bishop-975-42.png`) the hand still breaks the lower edge. In the postcard routine, give the tracing elbow a path around the left edge before pointing to the third column. Pull the hand below the page before returning it behind the paper. Check both tracing passes against the sheet in local coordinates.
3. **Give the silhouettes a readable face.** In Polish the halo (`screens/390-medieval-b3-525-42.png`) the forearm (`screens/1440-modern-b3-525-42.png`) scales to 2.27 times its mesh length, crossing both eyes. Keep the elbow higher and the sweep closer to the temple. In Double toast (`screens/390-modern-nxn-562-42.png`) the visor, earpiece and wrist hide the reaction. A photo (`screens/phone-photo-modern-nxn-420-42.png`) turns edge-on. Turn both heads slightly toward the audience during the rebound. On 3.Nxf6+ (`screens/live-1366-modern-423.png`) a pawn's face sits between the cups. Consider penalizing stationary faces immediately behind a shared prop in the camera's angle selection.
4. **Separate the rooks' hands as their arms unfold.** In Brick & Julep (`screens/profile-modern-rival-brick-julep-750-42.png`) the two cuffs appear joined by one hand. At 75%, palm centers are only 0.0215 square apart. In the modern sweep, 48 of 50 actor samples closer than 0.075 square belong to rooks. Offset one hand forward during the transition out of the crossed-arm stance in the human wardrobe. Keep the relaxed pose intact.
5. **Retain local contrast on a phone.** The white queen's crown and bishop cuts nearly disappear against maple in the phone opening (`screens/phone-court.png`), especially compared with the desktop view (`screens/board-court.png`). Darken only the cut and the crown's inner walls. In Modern (`screens/phone-modern.png`), brighten the rim of the black bishops' headsets so they separate from pawn hair. On the enlarged human models (`screens/profile-modern-rival-brick-julep-750-42.png`), a little occlusion under the helmet, chin and sleeve joins would help the skin and cloth feel less uniformly smooth.

In a later pass, the new train ensemble (`screens/1440-medieval-alarm-train-450-42.png`) kept six faces distinct on desktop. Before the suitcase waves, it appears pinned to the knight's badge. Move it a little clear of the badge to show that the suitcase is taking the trip on its own. The duck and bubbles (`screens/390-court-alarm-water-450-42.png`) read well at phone size.

## Reproduction and limits

Run from the project root. Each command starts a temporary local Vite server. PNGs under screens are unedited browser screenshots. Shared library takes use 42 unless marked otherwise. The crop used the game's own artwork (`screens/photo-crop.png`) and followed e2 through exd5 (`screens/photo-d5.png`). Borrowed swagger (`screens/phone-photo-medieval-p10-380-44.png`) keeps the glasses aligned.

```sh
node work/critic-fidelity/study.mjs probe
node work/critic-fidelity/study.mjs play
node work/critic-fidelity/study.mjs board
node work/critic-fidelity/study.mjs study details
node work/critic-fidelity/study.mjs photo
node work/critic-fidelity/study.mjs clink-scan
node work/critic-fidelity/study.mjs scan
node work/critic-fidelity/summary.mjs
```

Chromium touch emulation at device scale one, with software rendering. In-game tracking looks softer here than the paused previews. The board study played Nc3, Nf6, Nd5, a6 with reduced motion, then used full motion and seed 48 for Nxf6+ and froze its clock. The geometry scan sampled 39 instants in each of 535 library clips per set at take 42 before the ensemble clips appeared, excluding very small exiting figures. It suppressed drawing only during measurements. Palm proximity flags candidate frames, including intentional contact. The clink scan reads the score's cue times. I did not assess sound output, physical phones or GPU performance.
