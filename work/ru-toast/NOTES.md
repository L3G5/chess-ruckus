# Double toast

Both knights commit to the toast. Between taps they share a grin with the audience. Only one of them has noticed what happens next. I used the sketch questions in *Funny on Purpose*, the Cool Cat and short changes of character in *How to Write Funny Characters*, and the physical humor and misplaced focus sections of *How to Write Funny*. The pause lets the audience see both reactions before the lower knight tips away.

The human fists carry the whole goblet forward. The lower knight’s raised wrist stays clear of the smile on the recoil. By the second tap that knight has already started moving sideways, so both hands follow the drift. Fantasy has its own smaller corrections for the stretch of the glove and torso. Ebony retains its original poses. The score now leaves the rebound quiet in all sets, keeping the two glass strikes and the landing.

## Checks

Run from the project root.

```sh
node --import tsx --test --experimental-test-isolation=none work/ru-toast/toast.test.ts work/foley/foley.test.ts
node work/ru-toast/study.mjs scan
node work/ru-toast/study.mjs shots
node work/ru-toast/study.mjs photo
node work/ru-toast/study.mjs board
```

The test traces opposing rays through both actual rim meshes at the same point in depth and height. It samples the score’s glass cues on the ordinary and slow clocks. It covers 384 impacts across the two human sets and Fantasy, both colors, all starting knight pairs, both hands and both camera sides. It requires contact with less than 0.005 square of overlap and at least 0.11 square of daylight on the rebound.

In Chromium at 1440 × 900, takes 42–49 had 0.35–0.60 pixel of projected overlap in those three sets at the taps. The previous human gap was 7.89–10.31 pixels. Ebony retained the prior world-space measurements. Both human casts passed a separate visibility check at 86 points from 0.455 to 0.540 on the action clock, viewed from each side. No arm or cup crossed the 16,512 sightlines to the approximate centers of the eyes and mouth. This check does not measure background pieces, hat brims or arbitrary user-selected orbits.

The 390 × 844 and 1440 × 900 screenshots under `screens/` include the original faces and a crop of `public/art/rivals.webp` on all four knights. The board example at 3.Nxf6+ still shows a pawn behind the stems from some angles. The screenshots use Chromium touch emulation. No physical phone or speaker was used.
