# Fitting the headwear

The closest comparison is Nell and her partner before (`screens/before/nell.png`) and after (`screens/after/nell.png`). The guard’s brim rises above the brows, flares behind the ears and rolls into a dark lining. The rivets now sit in a metal seam under a folded ridge. The old horizontal brown band made the cap look like a sun hat in profile. The five views (`screens/after/guard.png`) include the nape and the top.

All roles before (`screens/before/line.png`) and after (`screens/after/line.png`) use the same faces, lighting and head scale. The rows show White and Black in Medieval, then White and Black in 21st Century. The same order applies to the profiles (`screens/after/profile.png`), high views (`screens/after/high.png`) and synthetic photo fittings (`screens/after/photos.png`). The modern clerks keep their uncovered hair.

| Role | What to look for |
|---|---|
| Rooks (`screens/after/rook.png`) | A single stepped rim seats all eight beveled battlements. The curved cheek pieces turn under at the jaw. The peaked dress cap carries its braid above a short bill. |
| Knights (`screens/after/knight.png`) | Both wear a horse in relief. The plume splits into swept tips. On the racer the shell continues over the ears and the visor lifts away from the eyes. |
| Bishops (`screens/after/bishop.png`) | The diagonal follows the silk of the mitre and reappears across the broadcaster’s padded ivory bridge. Compare before (`screens/before/mic.png`) and after (`screens/after/mic.png`). |
| Queens (`screens/after/queen.png`) | The velvet seat returns into the hair. The medieval settings sit on gold arches. Folded rays make up the singer’s fan. Compare the earring and monitor before (`screens/before/side.png`) and after (`screens/after/side.png`). |
| Kings (`screens/after/king.png`) | Four arches gather the dome into the base of the cross. The end blocks stay at the palm targets used in The royal shield (`screens/after/grip.png`). |

## What changed on a phone

These measurements use 390 × 844 CSS pixels in Chromium. Both versions use the gallery D head transform with 91% scale, a drop of up to .017 square and a forward shift of .008. They used the same torso and arms from the working tree at the time of the comparison. Rendering counts include shadows and the rest of the stage. The hat totals count just the geometry for 32 actors.

| Measurement | Before | After |
|---|---:|---:|
| Medieval hat triangles | 78,768 | 75,384 |
| Modern hat triangles | 37,072 | 36,656 |
| Medieval opening draws / triangles | 718 / 970,408 | 718 / 963,640 |
| Modern opening draws / triangles | 686 / 802,240 | 686 / 801,408 |
| Visible modern brow samples, White / Black seat | 62 / 61 | 64 / 64 |
| Visible Medieval brow samples, White / Black seat | 64 / 64 | 64 / 64 |
| Bright headset samples across both seats | 663 of 968 | 797 of 968 |

The opening before (`screens/before/modern-w.png`) and after (`screens/after/modern-w.png`) keep all 64 pupil samples clear in both eras and both seats. The extra visible brows belong to the racers. The largest change in a hat’s local height was .0124 square at the headset. Each hat still uses one shared indexed mesh with the existing costume finish.

For each broadcaster, the script samples 11 directions around the arch and 11 positions across its width. A bright sample exceeds nearby hair luminance by at least 50 on an 8-bit sRGB scale. Some positions fall on the same pixel at this size. The mean difference on the centre line stayed close to 122 levels. The wider band makes more of the arc visible at high contrast. This measures the image. Identifying a piece also depends on its suit, badge and position.

The same-file badge check casts 48 rays along a badge’s edge and another 48 at two thirds of its radius. In both openings, from either seat, two outer samples in modern and four in Medieval were obscured. No inner samples were obscured. These counts stayed unchanged. In a separate shuffled modern (`screens/after/modern-plain-w.png`) and shuffled Medieval (`screens/after/medieval-plain-b.png`) view the printed symbols are hidden to judge silhouettes. The same rays can still probe the virtual discs. Some tall pieces stand directly in front of badges in that arrangement.

| Shuffled test, White / Black seat | Before | After |
|---|---:|---:|
| Modern outer samples obscured | 13 / 14 | 18 / 19 |
| Modern inner samples obscured | 0 / 0 | 0 / 0 |
| Medieval outer samples obscured | 58 / 55 | 59 / 55 |
| Medieval inner samples obscured | 65 / 66 | 64 / 61 |

## Attachment and movement

The audit groups stamped parts by triangle contact within .0003 square. It tests the two modern queen accessories against the actual ear patches, including the tilted photo fit, across four queens and all 32 possible promoted queens. The earring missed 16 of 36 ears normally and 36 of 36 with a photo. The microphone mount missed 8 and 11. All four counts are now zero. The earring, headset and stones stay rigid with the hat during motion.

A wider dome cleared a few guard hair vertices near the back. Moving the rear of the queen’s band out by .01 square kept a wave inside the tilted rim. The regression test checks skull and hair vertices above the brow against the shell triangles. It uses a band ellipse for open crowns and mitres and samples the central strip under the headset. This covers the authored cast and promotions. It cannot rule out every intersection with a gesturing hand or a prop.

The rehearsals include the compressed king (`screens/after/duck.png`), overhead grip (`screens/after/grip.png`), level on the rook caps (`screens/after/reach.png`) and toast in the air (`screens/after/race.png`). The 15 existing tests check the level, palms, interview microphone, slap clearance, rig, material and wardrobe. The full photo sweep covers 768 actors including the other two sets. The two human sets account for 37,248 front rays, with no obstructions. The frames use a generated letter and concentric circles in the studio. No personal images are stored here.

## Reproduce

Run from the repository root. The preview uses a local Vite transform with watching disabled. The before pass uses the earlier headwear from Git commit `1861a69`. Both passes use the same current camera, cast and clothes. Later changes to those inputs can change the absolute counts. The studio and game use one browser sequentially. Images go in `screens/` and the comparison data in `drafts/`.

```sh
node work/atelier-headwear/preview.mjs before
node work/atelier-headwear/preview.mjs after
node work/atelier-headwear/preview.mjs before audit
node work/atelier-headwear/preview.mjs after audit test
node work/atelier-headwear/preview.mjs after photoTest
node --import tsx --test work/atelier-headwear/headwear.test.ts
```

For a shorter review, append selected image names such as `nell side mic phone badge` after the pass name. The badge option shuffles only the preview actors. The checks use a software renderer and give no physical phone timing.
