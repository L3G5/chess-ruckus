# Hot Off the Press

The bishop taps the crown, the hen and the egg with a red pencil. The king points down one column to explain the mistake. The bishop follows the same diagonal again, this time underlining it for him.

The physical detail comes from the sections on sketch structure and physical mannerisms in *Funny on Purpose*. The king and bishop have different jobs, following the sections on contrasting characters and drive in *How to Write Funny Characters*. The bishop's misplaced attention is the joke. As in the misplaced focus section of *How to Write Funny*, the more seriously the bishop demonstrates his method, the clearer the mistake becomes.

## Changes

- [Acting](../ru-variant-acting/postcards.ts) keeps the elbow beside the left margin, brings the wrist forward for each pass and clears the king’s hand on the way out.
- [Props](../ru-variant-props/postcards.ts) adds one rigid pencil mesh. The point follows the moving sheet, with the shaft sliding through the grip. A higher grip on the two larger gloves leaves room for the portrait frames. The original three pictures, dialogue and sound cues remain.

See the third tap on desktop (`screens/1440-modern-42-0.612.png`), phone (`screens/390-modern-42-0.612.png`), the portrait fixture (`screens/photo-1440-medieval-42-0.612.png`) and the return in profile (`screens/profile-1440-medieval-42-0.975.png`). The screenshots are local and can be regenerated below.

## Checks

Each six-line take uses 601 poses, including both endpoints. The measurements transform mesh triangles into the local frames of the face page and tilted backing. Only the gripping hand may overlap the outside 0.077 square of the page. The pencil is checked against the page and the bishop's head, with a narrow rectangular envelope around the shaft for the grip check.

| Set | Forearm hits before, take 42 | After | Peak forearm scale before | After |
| --- | ---: | ---: | ---: | ---: |
| 21st century | 194 | 0 | 2.14 | 1.39 |
| Medieval | 192 | 0 | 2.14 | 1.39 |
| Ebony | 178 | 0 | 1.99 | 1.41 |
| Festival | 167 | 0 | 2.15 | 1.48 |

The table counts frames with a forearm intersection. Scale is the local Y multiplier of the bishop’s tracing forearm. The rig still stretches, especially the upper wooden link in Ebony, which reaches 1.99 on take 42. The pencil tip remains within 0.008 square of the three target marks in the page plane. Its error from the growing underline endpoint stayed below 0.000001 square.

The scene sweep covered 19,232 poses across takes 42–49. The broader acting sweep flagged neighboring hands during the king’s correction. A separate depth check using a 0.005-square grid found clearance between them. The prop sweep found at least 0.015 square of clearance above the board. Both TypeScript projects and all 25 nearby tests passed.

Playwright used Chromium with touch emulation at 1440 × 900 and 390 × 844 on take 42, with and without the game's rivals artwork in the bishop's photo frame. Profile shots use the critic's orbit. Rendering was suppressed only for geometry samples. These checks cover sampled instants and simulated phone dimensions.

## Reproduce from the project root

```sh
node work/ru-newspaper/check.mjs
PHOTO=1 FRAMES=0.612,4.36 node work/ru-newspaper/check.mjs
PROFILE=1 STYLES=medieval,festival WIDTHS=1440 FRAMES=0.612,0.975 node work/ru-newspaper/check.mjs
node --import tsx work/ru-newspaper/sweep.mjs
node --import tsx --test --experimental-test-isolation=none work/ru-variant-acting/acting.test.ts work/ru-variant-props/props.test.ts work/ru-variant-foley/foley.test.ts work/ru-variants/variants.test.ts
node node_modules/typescript/bin/tsc -p work/ru-variant-acting/tsconfig.json
node node_modules/typescript/bin/tsc -p work/ru-variant-props/tsconfig.json
STEPS=64 node --import tsx work/ru-variant-acting/sweep.ts postcard-bishop
REVERSE=1 STEPS=64 node --import tsx work/ru-variant-acting/sweep.ts postcard-bishop
STEPS=100 node --import tsx work/ru-variant-props/sweep.ts postcard-bishop
STEPS=100 node --import tsx work/ru-variant-props/fit.ts postcard-bishop
```

In the screenshot command, values below one are fractions of the entire clip. Other values are a zero-based line number plus progress within that line.
