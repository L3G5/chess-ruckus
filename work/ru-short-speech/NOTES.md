# Gag order

The bishop holds up a finger to promise a very short speech. He unfolds it. The pawn catches the last pleat with one hand and brings the other down on top. He holds up the same finger and prises out one more fold. She turns the packet towards him. He gets one last look at the audience from between the pages. Clap. The red ribbon is still trying to finish the sentence.

| Speaker | Русский | English |
| --- | --- | --- |
| Bishop | Я буквально два слова! | Just a quick word! |
| Pawn | И оба с оглавлением? | With a table of contents? |

The [dialogue](../ru-pair-lines/transport.ts) and [sound cues](../ru-pair-foley/index.ts) are integrated separately. The original phone strip (`../critic-full-cast/screens/m-modern-spanish-reply-row.png`) shows why the pair needed something to pass between their hands.

## Direction

I read the three local books before staging. The sketch, on-camera performance and animation sections of *Funny on Purpose* suggested allowing time for a reaction and getting out quickly after the biggest laugh. The Know-It-All, the Bureaucrat and the section on contrasting characters in *How to Write Funny Characters* suggested the bishop could genuinely believe he had been brief. A single raised finger makes his promise and repeats it. The pawn is much too practical to argue. The chapters on subtext, irony and hyperbole in *How to Write Funny* suggested letting the sheer quantity of paper expose the polite lie. The second clap takes that idea to its absurd conclusion.

## Cues

All marks use action time. A slow capture spends extra time around the second request.

| Time | Picture |
| --- | --- |
| .14 | He offers one finger and one little packet. |
| .215, .26, .302 | Three broad pleats fall in succession. She follows the ribbon down. |
| .314 | The pawn's lower hand takes the bottom corner. |
| .414 | The top hand claps the pages together. The two stare at each other. |
| .5 | He raises the finger again and pulls up one fold. Both pieces still stand at full size. |
| .546 to .6 | He turns to us in alarm and gets drawn into the open V. |
| .617 | The leaves snap shut. |
| .69 | She checks the twitching ribbon and tucks the packet away. |
| .795 | The pawn lands on the bishop's square. |

On promotion, the pawn and the paper keep exactly the same time through the clap at .617. She finishes the tuck and jump in double time. The ribbon sounds at .6535, the paper disappears at .685 and she reaches the destination file at .706. The costume change starts with a small preparatory gesture at .679, switches models at .78 and lands the chosen piece at .958.

## Rehearsals

1. In the first pass (`screens/rough-modern-phone-41.png`), the leaves looked like separate cards and the diving bishop passed through the top edge. I angled the paper and added dark margins to make the folds continuous in silhouette.
2. In the second pass (`screens/second-festival-phone-41.png`), the bishop shrank beside the packet. I turned the packet in her hands and changed which creases open on the second request. He now fits between the pages and can look back out.
3. The third pass (`screens/third-modern-phone-41.png`) needed more weight in the shoulders, a larger opening and a shorter reach during the turn. I compensated the wrists for the pitch of the bodies and their different base profiles. The lower hand carries the packet through the final step. The human upper hand grips over the top.
4. Later rehearsals adjusted the raised finger near the portrait rim, the travelling elbow between the front ranks and the space under the wrist during the clap. Ignored files in `.cache` retain intermediate sources and measurements.
5. In the first promotion pass (`screens/firstpromotion-medieval-promotionbishopreversephoto-43.png`), the edge of a bishop's hat just left the frame and the costume gesture pulled one hand off the paper. The bishop now dips forward as the speech opens. The costume gesture waits for the pawn to loosen her grip.

Six rigid leaves share seven crease positions. Their horizontal spans are solved from the vertical drops and a fixed leaf length. As the pawn turns the packet, the inner faces of the top and middle pleats open towards the bishop. The seal still hangs from the last crease. The seven rigid meshes are built once per stage. No text or external texture is required.

## Reproduction

Run from the repository root. The scripts adapt the local Last orders probes and reuse the door scene's actor factory. The render script uses a loopback Vite server and Chromium software WebGL with external requests blocked.

```sh
d=work/ru-short-speech
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/speech.test.ts" work/capture-director/captures.test.ts work/choreography/choreography.test.ts work/props/props.test.ts work/ceremonies/ceremonies.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
PROMOTIONS=1 DENSE=1 node --import tsx "$d/measure.ts"
bash "$d/proof.sh"
```

The focused TypeScript check and all 30 tests passed. The five new tests check the repeated gesture, timing, fixed lengths, shared crease endpoints, actual hand contact, seeks in either draw order, reduced motion and all four promotion choices. The promotion test compares both timed poses and the paper's world coordinates with the regular scene through the final clap.

The geometry check sampled 116 times for each of 32 combinations per set, covering both sides, both colors, two camera angles and synthetic portraits. It sampled 47 further points from the second clap to the costume change for each promotion choice. Seven stationary spectators surround the destination, leaving the departure square free. The largest sampled gaps between a glove vertex and a paper panel were .0038 square for the bishop, .0003 for the lower hand and .0019 for the upper hand. Across 38,912 sampled poses the probe flagged no collision with spectators, the other performer or a portrait rim. The human bishop starts with his hands clasped and the probe registers that contact at .01 and .02.

The 43 render sheets cover 646 frames. The theatre runs use 340 × 201, 390 × 614 and 632 × 326 canvases. The live game checks use a 390 × 390 phone board and a 716 × 716 desktop board. All 27 live runs verified the resulting squares and roles, including the four promotion choices for each color. Both performers and the prop cleared the nearest frame edge by at least 10.7% in the ordinary captures and 1.3% in the promotions. The closest approach occurs as the camera moves towards a corner.

| Check | Evidence |
| --- | --- |
| Spanish 4.Bxc6 dxc6 | Phone (`screens/final-modern-spanish-41.png`), flipped (`screens/final-modern-spanishreverse-42.png`), desktop (`screens/finaldesktop-medieval-spanish-42.png`) |
| The last word | Enlarged Ebony (`screens/final-court-large-44.png`), Festival (`screens/final-festival-phone-41.png`), Medieval (`screens/final-medieval-desktop-42.png`) |
| Crowded ranks | White dxe5 (`screens/final-modern-crowd-41.png`), Black fxe4 with portraits (`screens/final-festival-crowdblackreversephoto-42.png`) |
| White promotions | bxa8=Q+ (`screens/final-modern-promotion-41.png`), bxa8=R+ (`screens/final-festival-promotionrook-43.png`), bxa8=B (`screens/final-medieval-promotionbishopreversephoto-43.png`), bxa8=N (`screens/final-court-promotionknightreversephoto-41.png`) |
| Black promotions | bxa1=Q+ (`screens/final-festival-promotionblackreverse-42.png`), bxa1=R+ (`screens/final-modern-promotionrookblackphoto-44.png`), bxa1=B (`screens/final-court-promotionbishopblack-44.png`), bxa1=N (`screens/final-medieval-promotionknightblackreverse-42.png`) |
| Festival portraits at normal speed | White queen (`screens/final-festival-promotionreversephotoquick-41.png`), Black bishop (`screens/final-festival-promotionbishopblackphotoquick-42.png`) |

## Limits

The initial probe found a black portrait on the first frame of a promotion. The game now transfers the existing print when the model changes roles. After the initial load, the updated probe runs the entire move in one synchronous loop. It checks that the first visible frame of the promoted actor already has the same print. See the [frame checks](../ru-labels/NOTES.md).

The proof renders sampled poses on the real stage and game controller. Physical phones, network play and mixed audio were outside this pass. The probes compare mesh vertices in 1/60-square bins, transform vertices into the six panel frames and test the portrait shells. They can miss contacts between samples. Fingers and paper share space within the grip. The rig allows a sleeve to brush its own costume. The little bishop between the pages is deliberately brief, easiest to see with slow captures enabled. From above, some folds overlap in projection and the returning red ribbon helps identify the packet.
