# Portraits

`index.ts` exports `portrait(person: Casting): Portrait` for the medieval and modern sets. The origin is at eye height. Positive Z points in front of the face. A pattern coordinate in the sculpting code equals one thousandth of a square. The returned skin color also supplies the costume's neck and hands. All shapes are original procedural Three.js geometry. The heads use no image assets, network requests or additional packages.

## Sculpting choices

- `likeness.ts` maps the stable seed and role to skull proportions, palette, cheekbones, age, eye spacing and other features. Jaw breadth and chin contour vary independently of head size. Broad rooks and narrower knights keep their silhouettes under the hats.
- `sculpt.ts` builds the skin from a sequence of cross sections. The orbital recess, brow ridge and cheek contours support the shaped eyelids. A separate loft follows the nose down to the nostrils. Curved folds define the ears, and older faces have creases around the eyes, forehead and cheeks.
- `hair.ts` shapes raised locks around the skull with constraints for the different hatbands. Free hairstyles include swept and cropped cuts, tied hair and longer locks. The beard follows the jaw and folds back underneath the chin.
- `expression.ts` maps the nine choreography cues onto eyebrow positions, upper and lower eyelids, mouth corners, lip contours and tooth exposure. Both irises and highlights clip to the eyelid aperture during a blink. A jaw morph lowers the chin and beard with the mouth.
- `surface.ts` batches the surfaces into indexed, vertex-painted meshes. The shared head geometry is cached by seed, role, era and presentation. Each actor owns one additional mesh for independently animated features. Unchanged poses skip the geometry update. The owning player calls `dispose()` to release the per-actor buffers.

The intended finish is a painted miniature. Very close views can show individual facets on the hair and beard. The short brim and head pitch adjustments were checked at 54 degrees. Tall hats and brims can still hide features when viewed directly overhead.

## Verification

From the project root, run the unit tests and the optional local Playwright studio with the following commands.

```sh
node --import tsx --test work/portraits/portrait.test.ts
node work/portraits/check.mjs 'medieval?cast&cols=8&rows=4&era=medieval&size=160&angle=54' 'modern?cast&cols=8&rows=4&era=modern&size=160&angle=54'
node work/portraits/check.mjs 'expressions?cols=3&rows=3&role=p&female=1&era=modern&seed=8219924&action=1&angle=16&size=234' 'profile?cols=6&rows=2&spin=30&role=k&era=medieval&female=0&seed=99732&size=203'
```

The studio renders through the game lights. With `cast` enabled it uses the actual Player heads and hats in the starting formation. Each command writes its previews to the ignored `screens/` directory. The turntable uses a 30 degree step.

All three portrait tests and the strict TypeScript check passed. An additional 192-head sweep across six roles, two eras, both presentations and eight seeds exercised all nine expressions at a partial blink. Positions, normals and vertex colors stayed finite. The sweep measured 5,296 to 6,972 triangles per portrait, averaging 6,134. Each portrait requires two color draws before costume and shadow rendering.
