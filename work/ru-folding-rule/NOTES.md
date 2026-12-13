# Чтоб ровно!

После пира Ладья тормозит Коня у ворот. Даёт ему линейку и велит пройтись.

— Чтоб ровно, как по линейке!

— А у меня складная.

Конь загибает линейку буквой «Г». Ладья одним рывком выпрямляет её. Коня уносит за поворот. Ладья глядит на линейку. Та опять загибается. Ладья медленно клонится набок.

## The joke

Rook “Straight as a ruler!”

Knight “Mine folds.”

The inspector has brought a sobriety test to a knight. The knight can follow it perfectly, given one small adjustment to the measuring instrument. When the inspector repeats the test alone, even the tower goes crooked.

I read Joe Randazzo on stripping a sketch down to one thing that makes you laugh in *Funny on Purpose*. I also read Scott Dikkers on the trickster and the bumbling authority in *How to Write Funny Characters* and on playing wordplay straight in *How to Write Funny*. That last idea shaped the pause. The knight carefully holds the right angle for inspection. His answer is already there in the wood. The inspector studies it in earnest.

The [first reading](../critic-final-pairs/REPORT.md) suggested making the knight’s move visible at phone size. The [six exchanges](../ru-balcony/balcony.ts) can play over the same movement. This act keeps its gallery title *Walk a straight line*.

## The turn

| Action | Slow clock | Business |
| --- | --- | --- |
| .172 | .110 | The folded rule comes out of the rook’s near hand. |
| .278 | .188 | The leaves click into line and the knight stands to attention. |
| .388 | .295 | The knight catches the red end. |
| .409 | .322 | He starts turning the short leaf up. |
| .475 to .555 | .438 to .623 | Two units along, one up. He waits for approval. |
| .573 | .652 | The knight’s palm begins to slip off the end. |
| .604 | .695 | The rook snaps the rule straight. The knight tips back and staggers. |
| .656 | .753 | The knight starts to shrink. |
| .706 | .799 | The loose leaf clicks back to the right angle. The rook leans with it. |
| .748 | .832 | The knight has left the square. |
| .795 | .867 | The rook lands and folds the rule away. |
| .818 | .883 | The rule is out of sight. |

The [rule](props.ts) uses two wood meshes and a dark washer with a slotted metal pin. Its red end bands, scored ticks and rivets are modelled on both faces. The [marks](marks.ts) control both the rotation and the position of each grip. The [actors](index.ts) invert their lean, turn, lift and change in height to stay on those marks through the fold. The near leaf swaps sides with the camera at the start of the shot. The assembly stays in board space during an orbit.

## Rehearsal

Run from the repository root with Chromium, FFmpeg and the project dependencies available.

```sh
d=work/ru-folding-rule
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d"/*.test.ts work/capture-director/captures.test.ts work/choreography/choreography.test.ts work/props/props.test.ts work/ceremonies/ceremonies.test.ts work/ru-balcony/balcony.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
bash "$d/proof.sh"
```

The [tests](rule.test.ts) cover the two right angles, the exact straight positions, the full-sized reply, glove contact, reversed draw order, rewind and reduced motion. The [geometry probe](measure.ts) adapts the [driving lesson](../ru-instructor/) checks using the [door knock](../ru-door-knock/model.ts) cast. It compares visible vertices on a grid of 60 cells per square and reports more than two shared cells. Only the two working hands may touch the rule during their grips. The portrait test allows .002 square of contact at the rim. Sleeves can brush their own clothing. These samples can miss contact between frames.

The [browser pass](review.mjs) uses the actual Theatre and Show renderers with software WebGL and synthetic portrait discs. The two legal [review games](../critic-sight/fixtures.js) start the action with 29 pieces for Rxh2 and 25 for …Rxa3. The [triangle masks](../critic-sight/masks.js) count the visible ruler pixels at the answer, including losses to fingers, faces and spectators. The sheets are full canvases with small time labels. Videos are silent.

## Results

The focused TypeScript check and 31 tests passed. The mesh pass sampled 36,608 paired poses across both colours, both near hands, four casts, two combinations of approach distance and camera angle, portraits on and off, and both open squares and a crowd of seven neighbours. No final pair exceeded either collision threshold. During the grip window every sampled palm stayed within .001 square of its mark along the wood and a finger vertex reached the leaf. The knight’s round print needed a little extra space at .44 in the Ebony set.

The browser pass captured 564 frames in 46 sheets and another 331 in five videos. All 27 live runs checked the rook’s destination and the knight’s removal. No tested pose ran off the canvas. The closest edge was 4.38% away in the wide corner view.

| Local evidence | What to watch |
| --- | --- |
| Ebony phone (`screens/final-court-phonemovie-42.mp4`) | The end goes up again with nobody holding it. |
| Fantasy enlarged (`screens/final-festival-largemovie-41.mp4`) | The knight braces on one edge of the base. |
| Medieval desktop (`screens/final-medieval-desktopmovie-43.mp4`) | The pause between the fold and the correction. |
| Modern regular speed (`screens/final-modern-desktopquickmovie-41.mp4`) | The same beat at normal speed. |
| Reversed …Rxa3 (`screens/final-modern-crowdblackreversephotomovie-44.mp4`) | The camera follows a five-rank approach. |
| Rxh2 (`screens/final-court-crowd-41.png`) | The near glove and the raised leaf in front of 27 onlookers. |
| Reversed desktop (`screens/desk-festival-crowdblackreversephoto-43.png`) | The portrait discs and the hinge stay separate. |

In the two crowded phone close-ups, the short leaf projected to at least 50.68 CSS pixels and at least 87.2% of the whole rule was visible during the reply. Its projected corner stayed within 1.01° of square. The short leaf measured 29.51 pixels or more in the 340 × 201 gallery and 54.85 or more in the 632 × 326 desktop gallery.

With zoom disabled the camera can look almost straight down the file. I tipped the scale upwards during the turn to give the wide Rxh2 (`screens/final-court-crowdwide-41.png`) a visible bend. The short arm still measures only 10.79 CSS pixels there and perspective takes 37° off a square corner in projection. A portrait can also turn edge-on. These checks use local desktop and touch viewports. They do not cover real photos, physical devices or speaker playback.
