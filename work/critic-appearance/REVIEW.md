# Art direction and camera review

Local review of the working game on 13 December 2026. The game files were unchanged by this review. Links below point to the local screenshots in this folder.

**Keep Ebony as the opening set.** The carving, soft window reflection, walnut and candlelit desk look convincing together in the opening position (`screens/start-court.png`). Letting the hands and expressions appear briefly is a strong comic reveal. Keep Fantasy's freedom to squash, stretch and exaggerate. The two human companies have distinct costumes, stable identities, expressive hands and noticeably different settings. At close range they resemble painted mechanical figures. The main visual problems are how faces are mounted and deformed, the size of the badge and the lack of clear eye contact. More polygons alone would have little effect.

## What to change first

### 1. Mount the custom pictures on the actors

I selected e2 in Cast & photos, uploaded the game's own rivals.webp and cropped the left portrait. The crop (`screens/photo-crop.png`) and preview (`screens/photo-fit.png`) worked, the picture followed e2 to e4 on a phone (`screens/photo-e4.png`), and an e4 replay retained the picture when I switched sets. In a local game I played e4 d5 and froze exd5. At 42 percent of the capture (`screens/photo-live-42.png`) the picture turns nearly edge-on and the original face reappears. The photo survives the landing (`screens/photo-live-landing.png`) and also appears with the speaker. This is a presentation defect. I found no loss of the uploaded file in these checks.

In the enlarged library, put the crop on e2 and open slap, take 44. At 35 percent (`screens/photo-slap-modern.png`) the actor's eyes and mouth show beside the photo. This occurs at the normal camera angle. Rotating the e4 replay (`screens/photo-side-modern.png`) makes the separation obvious. From behind (`screens/photo-back-modern.png`), the floating frame is empty. The glasses in Borrowed swagger (`screens/photo-step-medieval.png`) are a successful example to preserve.

- [Player.setPhoto](../../src/art/player.ts) adds a one-sided, unlit plane in front of the unchanged face. [Carved](../../src/art/carved.ts) and [Puppet](../../src/art/puppet.ts) have separate photo mounts. Keep the current crop, sRGB mapping, ownership and disposal logic. Make the frame a shallow solid cameo, with a bevel and an opaque reverse. Join it to the head. In the human sets a curved backing must cover the eye and nose region from the side. Hiding just the animated feature mesh would still leave the projecting nose. Consider a dedicated masked head profile with forehead, ears, hair and hat preserved.
- Keep the photo's front bright and its geometry tied to the head. A mirrored rear face or a portrait that constantly turns toward the camera would break the actor's glances. Match the size and center used by glasses and other head props. Check both sides at 0°, 60°, 100° and 150° in each set, including knights and kings. Recheck photo removal, promotion and transfer against the existing [casting tests](../cast-identity/NOTES.md).

### 2. Keep the joke, give skulls and metal a little rigidity

At 48 percent of the slap in Modern (`screens/detail-modern-slap.png`), Medieval (`screens/detail-medieval-slap.png`) and even Ebony (`screens/detail-court-slap.png`), the ducking face, hair, helmet and base all flatten together. The profile changes more than any detail in the expression. In the enlarged phone view (`screens/mobile-slap.png`) that deformation is a major reason the miss reads clearly. Preserve the timing and the gap under the palm.

- [missedSlap](../choreography/reactions.ts) sets the dodge stretch to .555 during the held duck. [Player.pose](../../src/art/player.ts) applies .675 vertically and about 1.217 horizontally to the entire shell. Before rotation, the head's height-to-width ratio drops to about 56 percent of its original value. The cape, headwear, photo and plinth deform with it. This is intentional stylization with too much effect on the human sets.
- First try a rigid or nearly rigid plinth and skull on one human pawn. Keep the authored head-center drop, torso recoil, body tilt, hands and prop anchors. Let the shoulders and neck tuck in. If the taller head hits the passing palm, lower or turn it a little farther at the peak. Keep reaction timing and hand path unchanged. Check glove clearance with a helmet, photo and different body sizes. Partial compensation is preferable to a head detaching from its collar. Keep full squash for Fantasy.
- Check the iron (`screens/detail-modern-s-iron.png`) as well. The prop handle seems to float below the fingers on this frame. A small grip variation for handles would help more than extra fingernail detail. Existing bespoke hand gestures, the raised finger and the queen's palm movement are readable. Avoid a universal closed fist.

### 3. Make the badges suit the viewing distance

The badge is nearly as wide as a skull. Packed Lunch (`screens/detail-modern-s-salt.png`) shows a brilliant flat disc competing with the face, tie, ID card and prop. Curtain Call (`screens/detail-medieval-a-curtain-call.png`) places two of these adjacent to the roses, the visual count for the gag. At normal board size (`screens/start-modern.png`), the badges are important, especially in Chess960. Keep the board identifiers. Use a smaller, lit enamel inset with a narrow metallic lip in close-ups. Try a diameter around two-thirds of today's in the library first. Keep the glyph sharply contrasting, avoid flashing size changes as a game camera moves, and test both stationary and zoomed views.

I measured projections of the 32 roles at rest using the current stage camera. Values are CSS pixels. Skull and iris widths are estimates using nominal model dimensions. The badge geometry is measured at its actual radius. The small Bughouse measurement is for the player's board.

| Viewport and game | Badge diameter | Skull width | Iris diameter |
|---|---:|---:|---:|
| 1366 × 768 Classic | 17.9–26.0 | 16.7–24.7 | 1.3–2.0 |
| 390 × 844 Classic | 8.5–12.3 | 7.9–11.7 | 0.6–0.9 |
| 320 × 568 Bughouse | 6.2–9.0 | 5.8–8.5 | 0.5–0.7 |
| 844 × 390 Bughouse | 6.8–9.9 | 6.4–9.4 | 0.5–0.8 |

[Screen measurements](screens/metrics.json) also test whether a different figure crosses the ray to the center of each badge and each approximate eye. In Medieval Chess960 #607 at 54° (`screens/test-angle-medieval-54.png`), adjacent actors obscure the badge centers of c2, d2, e2, f2 and e8. In Modern (`screens/test-angle-modern-54.png`) d2 and e2 are affected. In the same position using the existing orbit at 60°, no centers were blocked in Medieval (`screens/test-angle-medieval-60.png`) or Modern (`screens/test-angle-modern-60.png`). See [the angle sweep](screens/angles.json). This is a center-point test, so it cannot establish that a whole glyph is clear. The Classic position at 54° has four affected centers in Medieval and one in Modern. These are usually familiar pawns.

Consider starting a small human board closer to 60° when width limits the board. [Session](../../src/game/session.ts) resets at 54° in several places. Keep user-controlled orbit and zoom, and the lower lens for acting. A steeper view hides more face under a brim and can consume extra height in a short landscape layout. Check both sides, idle motion and unusual starting positions before making that the default. The smallest phones benefit more from distinct silhouette, hat and badge contrast than from fine skin texture. The white helmets and red plumes already separate Medieval roles well. The 21st-century dark headsets need a brighter rim or lighter ear cup to separate the bishops from office workers.

### 4. Direct the eyes and refine the human surfaces

The king and parrot (`screens/detail-medieval-s-parrot.png`) show the issue most clearly. His palm and head present the bird but his eyes appear to look past it. The beard has equally spaced ridges. The office cast (`screens/large-modern-bit-near.png`) has smoother features, a hard hairline and uniformly polished cheeks. The queens (`screens/large-modern-a-curtain-call.png`) already have expressive silhouettes and the open lips and lifted brows work. Keep the nine expressions, especially the asymmetric smirk and the brief blink.

- In [expression.ts](../portraits/expression.ts), the iris center is fixed at -.8 and the horizon at 2.29. The upper/lower lid clipping already works. Add a small, deliberate glance toward the partner, the prop or the audience, allowing the eyes to lead a head turn. Test one solo and one exchange first. Apply offset in head-local directions for both eyes and keep the catchlights clipped. Avoid tracking the camera during a viewer's orbit. Avoid rebuilding every idle actor's geometry each frame.
- In [portraits/index.ts](../portraits/index.ts), static hair and skin and the animated features share a single Phong finish. Prefer vertex-painted shadow under the hairline, brow, nose and chin, softer cheek gradients and a little separation between lip and skin highlights. Keep the dark complexions distinct from navy through a restrained reflected edge. In [hair.ts](../portraits/hair.ts), break the regular alternating bands with seeded variation in width, value, taper and hairline. Retain the existing hat limits and stable role identity. Compare eyes, profile, jaw and collar under both lighting environments. Regenerate the portrait atlases after visual changes so the cast picker matches live play.
- The [stage lights](../../src/art/stage.ts) are shared by all four sets. The study and office differ mainly by their backdrops. Try a cooler reflected edge in office close-ups and warmer side modeling in the study, restricted to the actors if possible. The white Ebony crown and white bishops already approach the light maple in value. Keep the bright board squares stable. Small local recess shading inside the crown and mitre and at the foot join would help. Avoid global brightening and extra full-board shadow passes. Most models currently cast onto the board without receiving the expensive filter themselves.

## Camera and checks

Captions stayed clear of the faces in the sampled close-ups. The basket and lid in 4.Bxc6 (`screens/home-modern-390-51.png`) and queens' different beats (`screens/mobile-library.png`) are readable on a phone. The airborne knight (`screens/knight-modern-390-51.png`) shows the limit of a crowded shot. The actor faces away briefly and its white helmet dominates. Avoid zooming every move farther in. Loss of tactical context and clipped hats would cost more than the additional cheek detail.

This local Chromium used software rendering. The live exd5 shot (`screens/open-modern-1366-51.png`) renders a 956 × 656 canvas with a 510 × 349 buffer on that path. Forcing the game's existing sharpen method at the same instant (`screens/open-modern-1366-51-full.png`) exposes noticeably clearer eyes, hands and insignia. [Repaint.render](../../src/art/repaint.ts) deliberately caps that buffer during tracking. Keep the performance protection. Test any proposed lighting change on a real GPU and at the reduced size. An enlarged paused library view is a better judge of geometry than a software-rendered live frame.

## Reproduce locally

From the repository root, use the commands below. The harness starts a loopback Vite server with its cache and browser files under this review folder. Each run writes local screenshots under screens. The upload uses an existing game asset. No external URLs or personal images are necessary.

```sh
node work/critic-appearance/inspect.mjs board lib detail
node work/critic-appearance/inspect.mjs game
node work/critic-appearance/inspect.mjs photo photo-acts photo-game
node work/critic-appearance/inspect.mjs metrics
node work/critic-appearance/inspect.mjs angles
```

Library scenes are paused at chosen times using take 42 or 44. The detail pass uses the player's orbit and zoom range. The game pass uses legal FEN positions with a controlled seed and a paused clock around exd5, Nxe5 and Bxc6. FEN starts assign IDs from the loaded squares, so cast identities in these fixtures can differ from an uninterrupted game. The separate photo-game pass starts with an actual e2 pawn and plays through the three plies. The particular e4 replay routine can vary. The review uses Chromium touch emulation at device scale one, without physical phones, audio checks or multiple browsers. The cited prior checks in [portraits](../portraits/NOTES.md), [wardrobe](../wardrobe/NOTES.md), [capture direction](../critic-cinema/IMPLEMENTATION.md) and [the enlarged player](../critic-enlarge/REVIEW.md) cover different pose, prop and framing constraints.
