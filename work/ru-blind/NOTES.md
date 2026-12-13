# Panic room · K×R

**Король** «Меня точно не видно?»
**Ладья** «А машете вы кому?»

**King** “Are you sure they can’t see me?”
**Rook** “Who are you waving at, then?”

Watch the silent close-up (`screens/final-medieval-detailmovie-41.mp4`) or see the phone sequence (`screens/final-modern-phone-41.png`).

## Direction

The king wants privacy. He's also been waiting all day for someone to wave at. The rook lowers a blind and waits. A gold crown lights up. Out comes a hand. When the rook points, the king grabs his own wrist. The blind flies up with the rook still attached. The king waves goodbye.

I read Joe Randazzo’s notes on timing and status in *Funny on Purpose*, Scott Dikkers on the Bumbling Authority and its insignia in *How to Write Funny Characters*, and his passage on concealed subtext in *How to Write Funny*. The blank dark cloth gets a moment of its own. The audience gets to discover the crown, then guess why the hand is moving, just ahead of the rook. The king’s reflex works for all six [Russian and English exchanges](../ru-balcony/balcony.ts), including the camera crew waving back.

[The first rehearsal](../critic-final-pairs/REPORT.md) found the king’s glove behind e7. The lower arc (`screens/a-modern-crowdblack-41.png`) still placed dark fingers against the face of a pawn. The higher arc (`screens/final-modern-crowdblack-42.png`) clears the face. At the other end of the gesture the king’s second arm now travels below the portrait rim. The reversed Fantasy view (`screens/final-festival-crowdblackreversephoto-43.png`) shows the hand and the rim together.

## Action clock

| Time | Action |
| --- | --- |
| .222 | The rook takes hold of the weighted end. |
| .235–.330 | The king ducks as the blind unrolls. The fringe bounces once. |
| .370 | Gold starts to show through the silk. |
| .445 and .495 | Two wrist sweeps. The crown rocks in time. |
| .520 | The rook points at the escaping hand. |
| .604 | The king catches his wrist. The rook gives the cord one last tug. |
| .614–.680 | The spring snaps back and lifts the rook. |
| .725 | A small wave slips through. |
| .742–.754 | The roller disappears, then the rook. |
| .795 | The king reaches the destination square. |

Five meshes, 3,628 triangles. The spool rotates by the unrolled length divided by its radius. A shader projects the light of a crown through the folds on both sides. The hand is the actual articulated hand. It stays put when the spectator orbits the gallery. The pull and the rook’s palm share a position in board space. The arm compensates for the costume, the lean, and the rise of the plinth. The rook stays at full size through .670.

## Checks

From the repository root, run the following commands. Each browser pass uses one renderer on a loopback Vite server with file watching disabled.

```sh
d=work/ru-blind
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/blind.test.ts" work/choreography/choreography.test.ts work/props/props.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
FILM=1 bash "$d/proof.sh"
node "$d/live.mjs"
```

The three scene tests and sixteen shared tests passed. The focused TypeScript check passed. Tests cover the wrist, timing, grip, both mirrors, draws in reversed order, rewind, reduced motion and landing.

The mesh sweep (`.cache/mesh.log`) used 181 poses across 128 combinations of cast, performer, photo, path and camera side, each with seven neighbours. No sample breached the .002-square portrait threshold or the three-cell contact threshold. The sweep checks visible vertices in bins 1/60 square wide. It excludes connected body parts, the rook’s intended grip and the human actors’ folded hands as they enter and leave rest. The measurement can miss intersections between samples. Separate checks put the pull within .0001 square of the rook’s palm throughout .222–.680.

Chromium software WebGL rendered 32 sheets with 352 frames at 390 × 844 and 1280 × 840. Phone viewports were emulated and all portrait images were synthetic. Sixteen board takes checked the captured rook’s removal and the king’s destination. The 26-piece Kxe6 and 16-piece Kxc2 positions came from legal play. Kxe5 used two composed positions. Both actors and the blind stayed at least 7.5% inside the sampled frames. The smallest sampled waving palm in Kxe6 (`.cache/crowd.log`) covered about 391 CSS pixels². The wide view (`screens/final-medieval-rankwide-43.png`) shrinks that detail considerably.

The live app pass (`.cache/live.json`) sampled ten frames in each cast with Russian captions. No caption overlapped either actor or the blind. See the question (`screens/live-court-w-phone-445.png`), the answer (`screens/live-court-w-phone-520.png`) and the lift (`screens/live-medieval-w-desk-680.png`). The standalone preview is silent. Audio work belongs to the shared score.
