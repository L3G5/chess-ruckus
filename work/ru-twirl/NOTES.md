# Wrong way round · Не в ту сторону

Ладья приглашает короля на танец. Король кланяется, принимает руку. На первом па он находит красный бант на поясе. Из-под ладьи вырастает этаж с освещёнными окнами. Король снова находит бант. Вырастает ещё этаж. Ладья делает почти два оборота, а король, как договаривались, ровно один. В конце он смотрит на свои пустые ладони.

## Performance

In the [original exchanges](../encore-writing/index.ts) the king thinks he has castled, tries to hide behind a rook or asks for a single turn. The [new readings](../ru-entracte-royals/royals.ts) make the tower a revolving exit, a dance partner, a mill or an overzealous turnstile. One actor takes the instructions seriously and the other takes them much too far. The clock, title, speaker order and lines are unchanged.

I read the passages on stage status, reaction, poses and movement in *Funny on Purpose* before blocking the scene. The king's bowed head follows his hand upward in two steps. In *How to Write Funny Characters* the discussion of the Royal suggested giving the king a dignified, correct turn even after he has lost his partner. *How to Write Funny* on analogy and contrast suggested letting the building itself supply the extra height. The waist is where the red sash is. It keeps changing floors.

| Action time | Movement | Suggested sound |
| --- | --- | --- |
| .292 | The rook offers a hand and the king takes it | Soft glove tap |
| .353 | Their joined hands rise, their bodies sway the other way | Light brush, both land around .39 |
| .459 | First row of lighted arches under the rook | Wooden click |
| .522 | Another row. The king has to look up | Higher click and bell |
| .566 to .698 | The rook whirls, the king turns once in reply | Revolving ratchet |
| .795 | The king lands | Plinth on wood |
| .862 | He inspects both empty hands | Questioning pluck |

The poster shows both galleries at .531 on the action clock, about .575 of elapsed time in slow motion.

## Fitting and review

The [act](index.ts) converts one moving clasp into the shoulder frame of each dancer, including stretch, body scale and rocking on the rim. The clasp goes behind the front shoulder for a Court portrait. On a crowded board it comes closer to the middle to stay in view. Both hands change together when the seat changes. The [three rigid meshes](props.ts) travel with the rook's torso. They share its spin. Two drums telescope from beneath the plinth and stay on the board through the descending turn.

The first pass looked like a high five. The upper hand now folds over the lower one. The first human belt floated outside the coat. It now follows a narrower ellipse, with a buckle and two silk loops. The first version also let the lower wrist slide into a rising ledge. It now pulls away and finds the sash again twice.

* The [gallery](review.mjs) rendered 16 sheets of 12 frames in four sets, normal and mirrored, on phone and desktop, including enlarged shots with synthetic portraits. The smallest sampled margin was 9.15% of the frame dimension. Two silent films cover Festival at regular speed and Modern in slow motion. Screens, films and drafts stay local.
* The [board review](live.mjs) used the game's rules and cameras. Black played Kxe6 in a 26-piece position on a phone. White played Kxe2 along a file on desktop. The two seats use Russian and English. Each board got 512 samples across both seats, zoom settings, all four casts, with and without portraits. The final depth checks found visible pixels of the joined hands in all 192 clasp samples and of the lower arcade in all 576 tower samples. No sample showed clipping or caption overlap. A big plinth can obscure the back half of the first floor. Both rows are easiest to see in close-up.
* The [mesh probe](measure.ts) sampled 185 times for 128 crowded casts with seven neighbors and 64 open casts. It found no unexpected flags. It checks shared cells on a 1/60-square vertex grid, with a separate portrait depth check. It permits the usual folded wrists at rest, costume joints, belt and tower fittings, and the brief touches at the clasp and sash. The [contact tests](twirl.test.ts) project actual mesh triangles to check the grasp, release, moving sash and floor joins. Sparse sampling cannot rule out all intersections or predict every manual camera position.

## Reproduce

Run the commands from the repository root. The [Vite plugin](insert.mjs) rehearses the two imports and the prop test cue in memory and skips them once installed. The runtime imports `twirl` for `encores.k.r` in [the encore map](../encore/index.ts), and `twirlProps` under `kr` in [the prop map](../props/captures.ts). The [shared prop test](../props/props.test.ts) uses `.522` for this cue. No extra camera-side lookup is needed for the belt or the two floors.

```sh
d=work/ru-twirl
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test "$d/twirl.test.ts"
DENSE=1 node --import tsx "$d/measure.ts"
OPEN=1 node --import tsx "$d/measure.ts"
node "$d/live.mjs"
GAME=file-kr DESKTOP=1 PHOTO=1 node "$d/live.mjs"
FILM=1 bash "$d/gallery.sh"
```
