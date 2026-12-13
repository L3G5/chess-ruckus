# Royal escort

The knight asks for a dance. The queen gives him the dip, watches him take the applause too soon, then lets go to take her own bow. In the ordinary queen capture of a knight, the two characters need the same partner for quite different reasons.

## Reading and direction

- *Funny on purpose*, chapter 5 and the performance introduction. Give the pair one simple bit of business they can enjoy together. The shared lift and dip earn the surprise when the queen changes partners and plays to the audience.
- *How to Write Funny Characters*, the Royal and the discussion of comic opposites. She treats a curtain call as her due. He is already enjoying his triumph with his eyes closed.
- *How to Write Funny*, tip 10 and the hyperbole chapter. Exaggerate their difference in confidence until the falling knight goes almost horizontal. The queen can stay composed.

## Blocking

The camera-facing palms press against the same moving mark. The clasp rises as both performers take their weight back, then travels toward the knight as the queen leans forward. Each actor inverts the line of travel, pitch, socket, body scale and height of the rolling plinth to find that mark. The far hand gives the knight a separate flourish. The closer the crowd, the farther he steps into the pair, the shallower he dips and the sooner his final fall shrinks. A queen travelling one square has enough room to execute that step.

### Sound suggestions

Use action time for the score. The normal slow capture clock already stretches the central beats.

| Beat | Action | Sound |
| --- | --- | --- |
| .173 | Knight bows | A light brush of fabric |
| .321 | Palms meet | Soft accent on the first note of the dance |
| .401 | Hands crest | A second, higher pluck |
| .500 | They plant the dip at full size | Existing contact knock as the downbeat |
| .551 | He acknowledges the applause and she releases | Cut the music |
| .575 | He notices | A single embarrassed hiccup |
| .654 | His base hits its outer edge | Short low thump before the small rebound |
| .864 | Her bow lands alone | Existing queen landing |

### Rehearsal log

1. Baseline phone and desktop reviews showed palms separated by air and little shared movement. The first pass put both feet down and established the clasp. The free arms disappeared in profile and the knight lifted again during the fall.
2. Kept the knight down and unfurled his free arm. The human sleeve rig clamps a backward reach at the torso. Placing the queen's far hand on her hip makes a better silhouette. The other casts extend a glove behind her.
3. The knight's plinth sank by as much as .028 of a square in the fall. The turned rims now determine support through the pitch. The crowded diagonal also needed a shorter wave, a shift around the neighboring pawn and different clearance for the human queen's badge.
4. The pause at full extension now includes a premature salute, a glance and a quick release. The knight has already reacted before any loss of scale.

5. Mock portraits showed that the queen's frame could catch the knight's raised base. When either dancer wears a portrait, she holds her head higher, starts a little farther away and leads a shallower dip. The Ebony knight also needs extra space in front of the carved muzzle.

## Checks

Run from the repository root. Renders go in the ignored screens folder and raw measurements in .cache.

- `node --import tsx --test --experimental-test-isolation=none work/ru-royal-dip/royal.test.ts work/choreography/choreography.test.ts` covers the dance, one-square bounds, both hands, reduced motion and the surrounding move samplers.
- `node work/ru-royal-dip/library.mjs` scrubs the real library through its playhead on 390 × 844 and 1280 × 840 views. Look at screens/phone-court.png and screens/desktop-medieval.png.
- `ZOOM=1 DESKTOP=1 node work/ru-royal-dip/review.mjs court medieval` exercises the enlarged lens. Set REVERSE=1 or CROWD=1 to inspect the opposite view or closer blocking.
- `node work/ru-royal-dip/live.mjs` runs 40 captures using the live controller. They cover four casts, both seats, Qxb7#, Qxg2#, Qxe4+, Qxh8 over the full diagonal and a crowded Qxe5. The script follows the actual hands, verifies the final squares and checks nearby actors. Pass SHOW=1 to keep renders.
- `DENSE=1 node work/ru-royal-dip/live.mjs '' crowd` samples 85 poses per cast and seat with seven adjacent pawns.
- `node work/ru-royal-dip/photos.mjs` checks mocked Q and N portraits in the library. Set SHOW=1 to render them. PHOTO=1 runs the same mock portraits on either live check. The probe excludes the intended connection between the Ebony queen's setting and its wooden neck.
- `node work/ru-royal-dip/inspect.mjs` measures the lowest visible vertices and reports surfaces sharing spatial bins. The bins include contact with cuffs, the torso in a resting pose and the queen's hair at the edges of the gesture.

## Final critique

The Ebony horse has no moving expression. Its silhouette and waving hand carry the surprise. The front hand reads most clearly at the start of the dip, since the raised plinth behind it reduces contrast at the end. The phone view still shows the whole fall and bow. The human casts convey the joke most clearly.

The probes saw no daylight during the held clasp on the tested live boards. They measured slight glove compression up to .029 square without portraits and .033 square with portraits along the travel axis. The floor varied from -.0004 to .0092 square under sampled meshes. No other piece shared more than two spatial bins with a dancer in the dense diagonal sweep. This sampling can miss intersections between vertices and poses, particularly in untested crowds. Portraits seen in profile can look almost edge-on before the queen turns to receive the applause.
