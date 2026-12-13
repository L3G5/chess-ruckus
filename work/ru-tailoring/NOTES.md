# Dress rehearsal

*Funny on Purpose* describes how much attention a small change receives in a close shot. In the bishops' exchange a level strip of skin catches the light just as the actors lean away. Tuck the nape under the ear so the eye can stay on the face.

*How to Write Funny Characters* suggests a distinctive physical trait to identify a familiar type. The broadcaster tends to talk with lifted hands. A pressed suit should crease delicately at the bend of the arm. A clerk's rolled-up shirtsleeve can bunch more freely. Keep their headsets and ties visible.

*How to Write Funny* gives physical comedy a second purpose. Here the joke is how hard these people work to look dignified in the middle of a squabble. Their clothes can betray a little strain while the actors hold their composure. Keep the existing acting and the shape of the gesture.

## What changed

The upper neck now narrows under the jaw. The front edge of the shirt and clerical collar sits a little lower than the back. Both sleeves have two oblique tucks with soft shadows, strongest on the clerk’s linen. The end of the forearm sits further inside the elbow. The existing costume meshes carry the shading in their vertex colors. The joints, pose solver, palette and hand marks stay the same.

Two solemn vows, take 42 at 48%, shows the difference most clearly. The light bishop loses the shelf below the ear in both eras. At 61% the jagged seam at the elbow is smaller. A slight join remains at some bends as the two rigid halves rotate. On the dark jacket the change is quieter. I see little difference in the folds on a 390 px board. The rank badges and silhouettes carry more information there.

## Checks

I compared both seats and casts at 1440 × 900 and 390 × 844, eight times in the bishops' exchange, both sides of the close view, folded arms and gestures with a local photo on the print. The photos use the game's built-in rivals artwork.

- The neck probe inspects 24 points on the last full ring of the neck in the head’s local coordinates. The underlying skull enclosed all 168,960 points in 7,040 poses across both eras, including portrait mode and the higher board gaze. The earlier profile left 38,603 points outside the skull. Hair and headwear can still hide exposed points.
- The forearm used to reverse the order of neighboring rows at three positions per actor. All 64 casts now have increasing coordinates along the arm. The sleeve contact probe sampled 47 times per ordinary move across both era lineups with photos on and off. Against the integrated hands, head, headwear and photo geometry the new sleeves added zero crossings and removed 35 in 72,192 samples. These probes test the base meshes at selected poses. They omit facial morphs, props and coplanar contact.
- The isolated wardrobe and strict TypeScript checks passed. Opening counts stayed at 686 draws and 802,368 triangles in 21st century and 718 draws and 970,536 triangles in Medieval. The combined art build at review kept the draw counts and used 128 fewer triangles in each opening.
- I alternated old and revised garments on the same software renderer with a 510 × 240 buffer. Each draw included a pixel readback. Median times over 12 measured draws per version were 192.95 and 194.90 ms in 21st century and 241.20 and 243.35 ms in Medieval. The samples overlap substantially. Physical GPU cost is unmeasured.

## Reproduce

Run from the project root. The comparison uses three wardrobe modules from commit `4d89989`. The `trial` mode applies the costume changes in memory. The `live` mode uses the integrated game without any overrides. Captures and logs stay in the ignored local `screens` and `.cache` folders. Each session uses its own temporary loopback port.

```sh
node work/ru-tailoring/build.mjs
node --import tsx --test work/ru-tailoring/.cache/final/work/wardrobe/wardrobe.test.ts
node_modules/.bin/tsc --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler --strict work/ru-tailoring/.cache/final/work/wardrobe/index.ts
node --import tsx work/ru-tailoring/neck.mjs
STEPS=48 node --import tsx work/ru-tailoring/inspect.mjs
for label in reference trial live
do
  node work/ru-tailoring/review.mjs "$label" board phone motion bishop sleeve bishop2 rook pawn robe knight royal action zip halo punch
  node work/ru-tailoring/review.mjs "$label" bishop halo punch photo
done
node work/ru-tailoring/review.mjs reference perf
node work/ru-tailoring/contact.mjs reference,trial,live modern-bishop,medieval-bishop 454,202,540,342
```
