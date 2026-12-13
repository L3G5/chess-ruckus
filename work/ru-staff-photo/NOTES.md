# Фото на доску почёта · Staff photo

В полный рост королева в кадр не влезает. Поджала ножки, повернулась бочком, улыбнулась. Фотограф поймал момент. Вместе с королевой. На карточке от короны осталось полкороны. Зато в углу нашлось место для одного очень довольного сотрудника.

The queen offers her good side. The little photographer gets her into a wallet print, feet first. Her eyes are shut and the top of the crown is missing. In the corner there’s a very small, very pleased member of staff.

This is the second Pawn takes Queen, `pxq-encore`. [The act](index.ts) keeps the title, [the original numbered exchanges](../encore-writing/index.ts), the [Russian versions](../ru-library/encore.ru) and the [additional readings for all four casts](../ru-entracte-pawns/pawns.ts). The bird plays to Court and Festival, the edge-on pose to Medieval and the missing background to Modern. The action carries the situation in silence. None of the props contains dialogue.

The passages on short sketches in *Funny on Purpose* led to the one extra face in the print. The passages on royalty in *How to Write Funny Characters* informed the queen's effort to look dignified at any size. *How to Write Funny* helped me choose whose vanity to puncture. The pawn could have made the picture fit by leaving one person out.

## Beats

The second column uses the [slowed playback clock](../choreography/timing.ts).

| Action | Slowed | What to look for |
| --- | --- | --- |
| .220 | .144 | The bellows extend. The queen stands as tall as she can. |
| .315 | .220 | A spring canary peeps up. The queen ducks to check on it. |
| .441 | .370 | The sitter gives her good side. The Gallery poster stops here. |
| .500 | .500 | One shutter burst. Both actors blink. |
| .588 | .674 | The queen's base meets the glass. |
| .631 | .727 | Her crown goes in last. |
| .658 | .755 | The picture comes out of a slot below the lens. |
| .736 | .823 | The pawn catches the white margin. |
| .795 | .867 | The pawn lands and shows both faces to the audience. |
| .857 | .909 | One raised finger. The photographer wants credit. |

## Stage

The [camera](camera.ts) has a green enamel case, brass rings, red cloth with eight facets per fold, a glass lens with a rounded front and a bird on a coil. The little wings, spring, optical tube, bellows and flash have independent movement. The shutter star is a single geometric burst in front of the dish. [The mount](props.ts) uses the actual hand anchors and cancels the body's squash and stretch. The queen rotates around her airborne plinth as it approaches the centre of the lens.

The [print](print.ts) is vertex-coloured relief. It uses the black and white sides of the board, even for human actors. The portrait code stays on the actors. The card never reads, copies or stores a player photo. The [regressions](staff-photo.test.ts) cast rays between the eyes in each caricature to check the visible colours. Only the pawn's track owns the print, so seeking directly to a time after the queen's exit still gives the right card.

On a crowded board the pawn holds the picture higher as the wrist turns. The first rehearsal put a corner of the card through a neighbour. A later pass let the crest of the jump graze the top of the phone view. The card now reaches full size on landing. The original spring bird hid behind the reflector in profile. Moving the bird onto a separate coil and raising the flash kept the body of the bird and the red folds apart.

## Rehearsal

The [measurement script](measure.ts) sampled 214 instants on the [fixture](fixture.ts) with both camera sides, seeds 41–44 and portraits on and off. It checked an empty set and a ring of 12 stationary neighbours with the audience at 90° and 135° to the travel axis. A further pass checked the full ring from 45°. The 68,480 samples across all four casts had no unexpected flags.

A closer Festival pass sampled the raised wrist, the dip, the pull and the return at .001 intervals. It found a brief contact at .952 as the pawn lowered the print. The mitten now takes a wider path around the cheek. The revised 10,688 samples were clear.

These are sampled vertex checks, with 60 cells per square and a second pass at the queen's shrinking scale. The check flags more than two common cells between separate parts, over .002 squares of intrusion into a mounted portrait, or a point below the board by over .001. It allows the mechanical joints, hand grips, plinth entering the lens and card leaving the case. The fixture cannot prove clearance for every triangle, board or manual orbit.

The [live rehearsal](live.mjs) replays legal captures through the [game fixtures](../critic-sight/fixtures.js). Each includes both seats, four casts, automatic zoom on and off, and synthetic photos on and off. The white seat sees Russian captions and the black seat English. At 28 instants per combination the [depth sampler](../critic-sight/masks.js) measures visible triangles in CSS pixels with every neighbour in place.

| Game | Last move | Pieces before → after | Viewport |
| --- | --- | --- | --- |
| `dense-pq` | White exd3 | 29 → 28 | 390 × 844 |
| `e5d6` | White exd6 | 32 → 31 | 390 × 844 |
| `e4d3` | Black exd3 | 32 → 31 | 1280 × 840 |

The camera, brass lens, pleats, bird, flash and card were each visible throughout their measured intervals. All 2,688 frames cleared the edges and the captions. On the phone the smallest visible canary covered 42.3 CSS px² and the smallest card from catch through display covered 378.3 CSS px². With automatic zoom on those minima rose to 127.0 and 622.0. The depth samples cover the two actors and their props. They allow the speaker panel to cover spectators.

The local phone shots `screens/live-dense-pq-festival-b-regular-phone-441.png` and `screens/live-dense-pq-festival-w-regular-phone-568.png` show the pose and the queen going into the lens. The desktop pair `screens/live-e4d3-court-w-portrait-desktop-441.png` and `screens/live-e4d3-court-w-portrait-desktop-736.png` shows the other colour and synthetic portraits. The shot runner also checks that the pawn occupies the destination, the queen has been removed and the prop stage has cleared after every filmed move.

The [Gallery review](review.mjs) recorded 16 sheets of 12 frames including the reverse angle and photos. The smallest margin across the stills was 6.4% of the corresponding image dimension. The two silent 30 fps H.264 films run on the Gallery clock. `clips/final-modern-detailmovie-43.mp4` has 71 frames with the slowdown and `clips/final-festival-desktopquickmovie-44.mp4` has 30 at regular speed. These are local proofs. The integrated act uses the game's own sound score.

## Reproduction

Run from the repository root. [The rehearsal hook](insert.mjs) can substitute the act before registration. After integration the scripts use the shared [act table](../encore/index.ts), [prop table](../props/captures.ts) and [seat selection](../props/index.ts). Strict TypeScript and 30 tests passed.

```sh
d=work/ru-staff-photo
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/staff-photo.test.ts" work/choreography/choreography.test.ts work/props/props.test.ts work/encore-writing/encore.test.ts work/encore-writing/readings.test.ts work/ru-entracte-pawns/pawns.test.ts
export MARKS="$(seq .077 .001 .126) $(seq .311 .001 .349) $(seq .514 .001 .546) $(seq .665 .001 .802) $(seq .92 .001 .993)"
DENSE=1 STYLE=festival node --import tsx "$d/measure.ts"
node "$d/report.mjs" festival
unset MARKS
DENSE=1 node --import tsx "$d/measure.ts"
DENSE=1 OPEN=1 node --import tsx "$d/measure.ts"
DENSE=1 FRONT=1 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
OPEN=1 node "$d/report.mjs"
FRONT=1 node "$d/report.mjs"
node "$d/live.mjs"
GAME=e5d6 WIDE=1 ROW=0 node "$d/live.mjs"
GAME=e4d3 DESKTOP=1 PHOTO=1 node "$d/live.mjs"
FILM=1 bash "$d/gallery.sh"
```
