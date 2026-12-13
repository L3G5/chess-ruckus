# Персональный букет · Bouquet for one

Q×P, first take only. The queen wants the credit for a lavish gift and every rose in it. The pawn thinks a single petal is worth fainting over. Both get exactly what they wanted.

## Beats

The original offer could cover the queen's expression. The pawn was already falling when the petal drifted toward the face. The new timing lets the audience see the change of ownership before it knocks the pawn over.

| Action time | Business |
| --- | --- |
| .185 | The queen displays the three roses. The pawn spreads both arms to make room. |
| .390 | The pawn hops up and reaches the bouquet with open palms. |
| .432 | The queen jerks the stems back. One curled petal comes loose from the central rose. |
| .522 | The pawn's upturned palm gives under the petal. The queen raises one finger. |
| .596 | The pawn shuts both eyes and draws the petal to the heart. The queen checks the result. |
| .682 | The pawn lands on the rim of the base, still holding the petal. |
| .710 | The rim rocks back. The queen turns toward the audience. |
| .864 | The queen has the square, the bow and all three roses. |

For a paused view use action time .596, or .68513 on the slowed playback clock. The six Russian exchanges and English readings already in `work/ru-six-voices` fit this business. The existing second and third takes keep their own scripts and props.

## Reading and rehearsal

- *Funny on Purpose*, the chapters on camera performance, directing and short video, suggested checking the reaction as closely as the gag. The pawn's eyes stay open through the catch. The brief silence before the fall belongs to the pawn.
- *How to Write Funny Characters*, especially the advice on making a character's drive visible in actions, suggested giving the queen a very specific limit on her generosity. The raised finger answers the wide arms.
- *How to Write Funny*, the sections on subtext, irony and madcap, informed the scale of the response. The minuscule gift gets the largest reaction. The curved red petal itself forms the heart silhouette.

The original red and gold roses, leaves and tied ribbon are built once with the existing rose builder. Only this copy has shorter stem ends to clear the wrist. The separately modeled cupped petal has a beveled edge, a darker reverse and a raised highlight. Its position is reconstructed from the stem and the actual hand matrices on each seek. Once caught, it follows the pawn's turn and fall. The flower arrangement and the petal use two meshes at peak.

## Reproduction

Run `bash work/ru-last-petal/proof.sh` from the repository. The Vite plugin can rehearse these two entries before integration. Where the imports are present it passes the registered modules through unchanged. The scripts use the local browser helper, restrict traffic to the local development server, and use generated in-memory smiley portraits. Screens, cached results and intermediate drafts stay in the ignored directories here.

- `petal.test.ts` checks the poses, mirrored hand selection, mesh contact with the roses, free flight, hand contact through the fall, portraits, seeking in either draw order, reduced motion and take isolation.
- `measure.ts` examines 99 instants for 32 casts. The stress fixture surrounds a file or diagonal capture with seven other pieces. The vertex bins are proximity indicators. Expect contact at the stems and sleeves, fingertips, chest and the edge of the plush costume. The checks also project geometry into each photo's own frame.
- `live.mjs` exercises two legal Qxd5 openings and a crowded Qxd2+ in the actual game. It counts the visible area of one prop at a time with other geometry in the depth buffer. English and Russian use opposite seats. Each viewport gets 1,248 samples. The full-board view can partly hide the flowers or the petal behind a performer, especially when looking along a file.
- `review.mjs` uses Replay to render 18 stills in each of 16 views, including the black queen from a played line and a reversed staging with portraits. The closest frame edge across the sample was just over 11% away.

## Final observations

The initial catch left a visible gap when the human hand closed. Offsetting the tip separately for the open palm and closed fist keeps the nearest sampled hand and petal vertices within .026 squares at catch, clutch and impact in the test casts. The crowded diagonal now leaves the crown extra room. A full-board phone capture exposed the very bottom of one carved portrait under the caption during the fall. Moving that base farther onto the tile resolved the overlap.

In the registered scene, all 2,496 sampled live views showed the tracked prop. The sampled performer and prop surfaces stayed inside the canvas and outside the captions. At catch and clutch the petal kept at least 82% of its projected area visible in close-up. In full-board views 71 of 1,248 tracked prop samples were more than half covered. The phone minimum in this wide view was 3.6 square CSS pixels. These are sampled measurements, so a custom camera angle may still hide an action. No sampled geometry crossed the board or the photo depth threshold in the 32-cast probe.
