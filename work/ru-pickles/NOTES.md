# На зиму

Король оглядывается. Слон уже держит наготове банку.

— Умеете хранить тайны?

— До весны. В прохладном месте.

Король шепчет в горлышко. Слон завинчивает крышку. Сначала кистью, потом всем корпусом. Крышка пищит. Слон украдкой подставляет ухо. Король прижимает банку к себе. Вдруг там ещё что-нибудь скажут.

## Classified

King “Can you keep a secret?”

Bishop “Till spring. Store in a cool place.”

The king wants absolute discretion. The bishop is quite certain he can guarantee a shelf life. When the jar squeaks, his professional curiosity gets the better of him.

I read Joe Randazzo on the rhythm of two performers and the status they establish in *Funny on Purpose*. I read Scott Dikkers on the Royal and the Bureaucrat in *How to Write Funny Characters* and on misplaced focus in *How to Write Funny*. The king glances at the front row before he speaks. The bishop has already decided which lid to use. I kept the little act of eavesdropping from the [first reading](../critic-final-pairs/REPORT.md). It gives the king a reason to snatch back his own confidence. The [six exchanges](../ru-balcony/balcony.ts) share the same business.

## Performance

| Action | Slow clock | Beat |
| --- | --- | --- |
| .190 | .122 | The king checks who else is listening. |
| .252 | .168 | The bishop offers the open glass in one hand and a checked lid in the other. |
| .331 | .234 | The king takes some of the weight. |
| .358 to .419 | .261 to .336 | The king leans over the mouth of the jar and whispers. The bishop lets go of the glass. |
| .475 | .438 | The lid meets the thread. |
| .486 to .545 | .465 to .604 | The bishop turns with the lid. Both figures dip as it catches. |
| .555 to .581 | .623 to .664 | One more little twist. The king jumps at the squeak. |
| .622 | .717 | The bishop brings an ear round to the lid. |
| .652 | .749 | The bishop starts to shrink. |
| .668 | .765 | The king pulls the jar out of earshot. |
| .741 | .827 | The lid and glass go away together. |
| .751 | .835 | The bishop has left the square. |
| .795 | .867 | The king lands. |

The [marks](marks.ts) describe the glass and cap relative to the king’s base. The [hands](index.ts) undo each actor’s lean, turn and change in height to reach those marks. The near hand follows the player’s initial side of the shot. An orbit leaves the grip in place. The [jar](props.ts) has three meshes. Upright gherkins, seeds, a dark foot and rings of glass sit inside a transparent wall. The reflection moves with the view. The lid has a rolled lip, a metal underside, red fluting and a checked enamel top.

## Rehearsal

Run at the repository root. The optional silent film uses FFmpeg.

```sh
d=work/ru-pickles
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d"/*.test.ts work/choreography/choreography.test.ts work/capture-director/captures.test.ts work/props/props.test.ts work/ru-balcony/balcony.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/proof.sh"
```

All 28 tests and the focused TypeScript check passed. The [three act tests](pickles.test.ts) cover the opening lines, both hands taking the weight, two turns of the cap, the listen, the exit, the landing, rewinding, actor draw order and reduced motion.

The [geometry check](measure.ts) adapts [the theatre seat rehearsal](../ru-royal-box/measure.ts) to a cylindrical jar and uses [the door knock cast](../ru-door-knock/model.ts). It compares visible vertices in cells 1/60 of a square wide. It flags more than two shared cells and over .002 square of penetration into the curved portrait setting. It allows the actors to touch their own clothing and the human characters to fold their hands at rest. It checks the three working grips against the side of the glass and the upper surface of the cap. The grid can miss contact between vertices or between samples.

The [browser check](review.mjs) uses the live Show and the library Theatre in Chromium with software WebGL. It replays legal games through Kxd1, Kxd2, …Kxd7 and …Kxd8 and checks the final board. The [triangle masks](../critic-sight/masks.js) estimate how much of the jar and cap is visible together. They count the transparent wall as a surface. [Kxd2](../critic-sight/fixtures.js) comes from the original sightline review. The portraits are smile drawings generated in the test tab. These checks cover canvas rendering in desktop and touch viewports. Real photographs, physical devices, captions and speaker playback are outside the probe.

## Results

The open and crowded runs covered 51,712 pairs of poses at 202 instants. The combinations included four casts, two opposing bishops per color, two camera sides, orthogonal and diagonal captures, with and without portraits. No sample exceeded either collision threshold. The largest gap between a gripping hand and its target was .0035 square. The deepest grip was .0294 square into the cap.

The browser pass produced 408 frames in 36 sheets and 71 frames of silent film (`screens/final-medieval-desktopmovie-41.mp4`). In all 20 live runs the king landed on the target square and the bishop left the board. The tightest frame left 7.48% to the canvas edge. With zoom on, the hardest view was Fantasy …Kxd7 (`screens/final-festival-crowdblackreversephoto-43.png`). In an early run (`screens/b-festival-crowdblackreversephoto-42.png`), the queen’s crown hid much of the jar. I moved the glass back a little and raised it as the lid came down. Minimum visibility rose from 19.2% to 61.1% in the same six frames (`screens/d-festival-crowdblackreversephoto-42.png`). The final take used a different seed and more samples, with a minimum of 61.5%. Between .475 and .622 at least 71.3% of the assembly remained visible in that view.

| Example | What to watch |
| --- | --- |
| Ebony gallery (`screens/final-court-phone-41.png`) | The mouth stays open for the whisper. The jar projects to 35 CSS pixels across on this 340 by 201 canvas. |
| Medieval desktop (`screens/final-medieval-desktopreverse-43.png`) | The checked lid turns under the bishop’s hand. The glass is at least 56.8 pixels wide. |
| Kxd2 (`screens/final-modern-crowd-42.png`) | The king leans over the rim with a pawn in the front row. |
| Reversed Kxd1 (`screens/final-medieval-rankreverse-42.png`) | The bishop leans in for a private listen. |
| Portrait …Kxd8 (`screens/final-modern-rankblackphoto-44.png`) | The two portrait settings clear the cap and sleeves. |
| Wide Kxd2 (`screens/final-medieval-crowdwide-42.png`) | With zoom off the jar can be as small as 16.68 pixels across. The checks are easiest to see in close-up. |

The human sleeves stretch at full reach. Portraits can turn edge-on and the foreground crown still hides part of the glass from the black side. The visibility measurements use the opaque silhouettes of the meshes, so the reflected light and the amount of background seen through the green wall need a visual check.
