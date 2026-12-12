# Capture props

The additional props use the same light, shadows and finishes as the four figure sets. The models are built lazily from original shapes. Hand props follow the final pose of the actual actor. The shared effects wait for both actors' world transforms, in either order, so the drops travel between the right two figures and the carpet follows the rook's grip to the queen's feet.

| Mover | Original captures with props | Encore captures with props |
| --- | --- | --- |
| Pawn | Steering wheel | Sugar lump, wind-up key, camera with timed flash |
| Knight | Two goblets | Landing batons in the pawn's hands, spray from the mane |
| Bishop | Reporter microphone | Pocket watch on a chain, launch smoke |
| Rook | Wooden stamp | Loose coins, spare bolt, rolling carpet |
| Queen | | Atomizer with a moving plunger and mist, hinged slate |
| King | | Molar, single gold coin |

The attached objects and flying parts sample the action clock directly. The clapper rotates about its pin according to the height difference between the queen's hands. The carpet has a short fold from the held end to the floor, a flat section and a scroll that gets thinner as it rolls out. The board beneath is unchanged. Hidden and discarded props do not own any piece or shared material.

## Checks

Run the following from the project root. Both browser tools save local images to the ignored `screens/` directory here.

```sh
node --import tsx --test --experimental-test-isolation=none work/props/props.test.ts
node work/encore-props/gallery.mjs
node work/encore-props/review.mjs 'clap?moves=qb&times=.31,.43,.501&width=470&zoom=1.23&yaw=.29&seed=42'
node work/encore-props/review.mjs 'unroll?moves=rq&times=.268,.333,.45,.493,.532&width=387&zoom=1.31&pitch=.25'
```

The gallery check uses the real dialog and seeks back into each routine from the end. It measures each visible prop vertex against the desktop and phone frame and checks browser errors. The measurements apply at the sampled beats and default camera. Occlusion by another piece or deliberate cropping with the manual zoom is possible.

The review tool uses two-letter pairs for encores. A trailing 1 selects an original routine. Without arguments it generates a sheet of all four figure sets, then a second sheet with the other leading hand and a closer view. During the review the key was lowered, the queen turned her slate toward the default audience, and the inlay on its lower rail was corrected after a close-up showed the stripes sitting behind the wood.
