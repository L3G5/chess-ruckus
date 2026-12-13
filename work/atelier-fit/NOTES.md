# Fitting the human sets

The [gallery review](../critic-gallery/NOTES.md) found that the collars, sleeve caps, trim and swivel at the neck gave the players a toy-like outline. The [comparison](../../docs/costumes.jpg) pairs genuine frames with matching poses and cameras. The left-hand column uses the original fittings in eb09cb6.

* [Coats](../atelier-modern/NOTES.md), [armour and gowns](../atelier-medieval/NOTES.md) and [headwear](../atelier-headwear/NOTES.md) follow each actor’s silhouette. The human heads and portrait mounts move as a unit. Scale is 91% of the previous head size. Lowering the pivot by .017 of a square and moving it .008 forward seats the jaw above a tapered neck.
* An elbow now has a single seam. Both ends use a common plane at half the bend, with a rounded outside edge, a fold on the inside, and matching cloth normals. The mesh is shared. Each arm has independent morph weights. After solving for the hand, the coat rises with that shoulder. Buttons down the centre stay in place. The tests sample over 220,000 points along elbow seams. A salute also checks shoulder isolation, exact hand position and return to rest.
* The neck test checks 168,960 points in 7,040 poses. In twelve phone views across both colours, standard chess and Chess960 starts 3 and 956, all 64 eye and brow samples per view stayed visible. The old office set lost up to four brow samples. Hat edges can still overlap on a crowded board. Treat the rays as sample points rather than a guarantee for every camera.
* In matching board views the new modern set changed from 802,240 to 806,088 triangles. Medieval changed from 970,408 to 959,176. Draw calls were unchanged. Checked portraits, poses and side views at desktop scale as well. Always render the four full-size human sheets again and run the small-sheet scripts after changing a costume.

From the repository root, with Git history available for the before column, run

```sh
node --import tsx --test work/atelier-fit/sleeves.test.ts
node --import tsx work/atelier-fit/neck.mjs
node work/atelier-fit/review.mjs before
node work/atelier-fit/review.mjs rise
node work/atelier-fit/compare.mjs rise
node work/art/atlas.mjs work/atelier-fit/drafts/atlas
cp work/atelier-fit/drafts/atlas/{medieval,medieval-b,modern,modern-b}.webp public/art/
node work/ru-identity/sets.mjs
node work/ru-identity/mini.mjs
```

## Refit props to moving surfaces

Four checks in the first clean suite exposed three mismatches. Two checks caught the same short knock with and without photos. On the human costumes it stopped .016–.019 square short. The stethoscope missed by up to .022. The medieval knight fell short of the inside of the halo by .0057.

`node --import tsx work/atelier-fit/contacts.mjs` measures both sides. The fixtures now include actual morph weights in the contact geometry. The second knock reaches within .002 of both coats, and the human stethoscope error stays below .0012 even through the jump. `node --import tsx work/atelier-fit/bell.mjs` located a symmetric patch below the straps and opposite the pockets of the modern uniform. The knight bends further through the ring, reaching at least .042 inside with a head clearance of .059 in the samples. All 15 focused cases passed with their original limits.
