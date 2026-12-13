# Ловля на живца · Fishing for compliments

Слон забрасывает удочку с золотой рыбкой. Пешка хватает рыбку за хвост. Поплавок вздрагивает, слон крутит катушку. За рыбкой взлетает пешка. Свободной рукой она машет в камеру. Слон спокойно показывает зрителям, какую рыбину он чуть было не поймал. По мере рассказа рыбина растёт.

The bishop has brought a little goldfish to catch a pawn. The pawn could let go of the tail at any time. Instead, the pawn takes the problem to the viewers. A silent appeal leaves room for the different lines about wishes, dinner, Lent and the phone vote in the [Russian and English readings](../ru-entracte-towers/towers.ts). The final gesture also works with the [older readings](../encore-writing/index.ts) about a catch that grows with the telling.

## What shaped the action

Before sketching the scene I read the visual setup and camera acting passages in Joe Randazzo’s *Funny on Purpose*. The bend of the rod and the red and white float tell the viewer what the bishop is doing before the pawn takes a turn. In Scott Dikkers’s *How to Write Funny Characters*, I read about pairing an authority figure with someone prone to mishaps. The broadcaster goes on presenting, even with a guest in midair. The passage on physical comedy in *How to Write Funny* made me keep the last gesture. The bishop’s story grows a little every time he tells it.

## Beats on the action clock

| Position | Action | Suggested sound |
| --- | --- | --- |
| .244 | The fish swings out on the cast | Soft swish |
| .394 | The pawn closes one fist over the tail | Click |
| .474 | The bishop leans back, the float jerks up | Reel and a rising twang |
| .537 and .618 | The pawn swings, first one way and then the other | Two unequal plucks |
| .795 | The bishop lands | Base on wood |
| .843 | Both open palms stretch the truth | Leave the boast quiet |

The [act](index.ts) gives the caster a half-step back on a short diagonal. The [rig](props.ts) places both hands and the catch in the same frame on the diagonal. The cork, spool, crank and double-sided goldfish are solid meshes. The [rod and line](tackle.ts) reuse two flexible meshes as the line pulls taut. The line meets the lip of the toy. There is no hook. The hand choice stays fixed as the camera turns. The other hand winds the crank and opens toward the audience. The catch tracks the opposite actor’s hand from the bite through the last swing.

## Integration

The second bishop versus pawn slot in [encore](../encore/index.ts) imports `riverbank` from `../ru-riverbank`. The [encore prop map](../props/captures.ts) imports `riverbankProps` from `../ru-riverbank/props` for the `bp` key. In [StageProps](../props/index.ts), the camera side condition includes `pair==='bp'&&spec.encore&&!spec.interlude`. First and third takes retain their own props.

The [Vite plugin](insert.mjs) supplied these links in memory before integration. It skips each file that already contains the link. The [local runner](probe.mjs) can apply the same links to a measurement or test file. After integration the normal Node test command covers the production paths.

## Review

The original phone frames show empty hands. In the first pass the fish covered the pawn’s face. In the second pass it swung across the face during the turn. The other hand solved this and left the near hand free to wave. The short diagonal initially brought the fish against the reel. The back step and a shorter arc on the cast opened a gap. The portrait test also led to moving the bishop’s grip forward, and the full crowd prompted a tighter landing.

The [gallery review](review.mjs) drew 16 contact sheets in Chromium, with normal and mirrored staging, all four styles, standard and enlarged lenses, and generated test portraits. The smallest sampled margin in the sheets was 6.9% of the relevant canvas dimension. The two additional 30 fps clips cover a slow Modern take and a quick Festival take. Pictures and films are local under `screens/`. The small time marks on the contact sheets belong only to the review.

The [live review](live.mjs) uses the game’s own rules, captions, cast and camera. One position starts with 1.e4 e5 2.Bc4 Nc6 3.Bxf7+ on a phone. The other starts with 1.e4 e5 2.Bb5 a6 3.Bxa6 on desktop. Both seat views, both zoom settings, with and without portraits and twelve beats per cast give 384 samples per position. The goldfish had visible pixels in all 768 samples, with no crop or caption overlap. Even the smallest fish on the full phone board occupied about 48 square CSS pixels. The full board shows less detail than the close-up. This sample does not guarantee visibility for every legal board and manual camera angle.

The [contact tests](riverbank.test.ts) compare glove vertices with the triangles of the cork, crank and tail at full size. Other checks cover scrubbing, a reversed actor order, reusing the buffers, reduced motion, the neighboring first take and proper disappearance. The [crowd probe](measure.ts) places seven neighbors around the destination. It compares vertices on a grid of 1/60 square, flags more than two common cells and checks the rim and surface of the two portraits. It allows intentional grips, joints, the bishop’s folded hands at rest, and the reel emerging from and retracting into the hand. The late Festival boast originally brushed a neighbor for one seed. Keeping that hand a little closer on crowded boards cleared the repeat. The final 128 combinations of cast, camera, seed and portrait setting at 186 times each produced no flags. Contacts between sampled vertices and times can escape this check.

## Reproduce from the repository root

The proof tools build on the [queue review](../ru-queue) and the [depth masks](../critic-sight/masks.js). The servers listen on loopback. FFmpeg is needed only for films.

```sh
d=work/ru-riverbank
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types node,vite/client "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/riverbank.test.ts" work/props/props.test.ts work/choreography/choreography.test.ts work/encore-writing/{readings,encore}.test.ts
DENSE=1 node --import tsx "$d/measure.ts"
GAME=sacrifice node "$d/live.mjs"
DESKTOP=1 PHOTO=1 GAME=one-step node "$d/live.mjs"
FILM=1 bash "$d/gallery.sh"
```
