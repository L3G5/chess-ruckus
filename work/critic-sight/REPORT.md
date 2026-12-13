# Who can the player see during a capture?

13 December 2026. Local review of play from both seats. The [study plan](NOTES.md) links to the previous reviews. This directory contains diagnostics and camera trials only. The direct product runs cover the camera revision present at about 03:30 Jerusalem time, before subsequent staging work.

**Keep the camera trial called `near`.** It makes the mover easier to identify in a crowd and leaves space for expressions. The largest improvement on desktop came in the 40 views where a neighbor previously hid more than half of one performer. Only two such views remained in the 1,840-view trial. Both are in Fantasy. The same result held on the phone.

## What changes on screen

The original camera checked the capture square and a point 67% down the move. The mover often stops about a square short during the exchange. That difference is especially visible on a short diagonal step or a run across the board. Check the victim, the mover's actual stop at action time .50, the midpoint between them, and the approach pose at .40. Include the player's existing heading as a candidate and let a crowded capture rise to 55°. Choose the angle once at the start. Keep the other pieces on the board.

In Bughouse on board B, White plays e3xd4. In the original Medieval shot, the d3 bishop covers about 72% of the pawn and 88% of its head halfway through. It looks as if the bishop made the move. At the selected view the helmet and reaching arm are clearly visible, even on the small phone. Compare `screens/shots-live-desktop-packed-e3d4-w-medieval-500.png`, `screens/shots-raised-desktop-packed-e3d4-w-medieval-500.png` and `screens/proof-current-small-packed-e3d4-w-medieval-500.png`. The raised and near trials choose the same view here.

### Faces and motion

An alternative called `steep` tested different scoring and allowed up to 62°. It cut the count of quarter-body obstructions to 10 in the 624 primary desktop shots, against 15 for near and 49 originally. Its mean visible expression area was up 2.4% over the original, against 1.4% for near. But the combined visible expression area fell by more than 25% in **11** of those steep shots versus **3** with near, allowing a 5 CSS pixel² margin for tiny differences. At high angles crowns and helmets dominate, and the intervening pawn draws attention away from the knight in the Nxf7 sequence. Compare `screens/shots-steep-phone-f7-b-medieval-340.png` with the corresponding `shots-live` view. Only 80 primary views reached 55° under near, while 188 did under steep. The extra protection for five bodies did not justify losing those facial reactions.

Near preserved the 34° median elevation, 45° median absolute yaw and 55° 90th percentile yaw. The modeled median peak return rate was 103°/s against the original 104°/s. The most extreme yaw grew from about 57° to 58°. These describe movement geometry. Physical comfort and attention still need human judgment.

## Results

Each cell counts views with at least one qualifying obstruction by an unrelated piece during six samples of the exchange. Each column covers 1,840 views. The sustained row requires at least three affected samples. For the last row, the smaller performer's projected height is averaged across those samples and then summarized across views.

| Measurement | Desktop original | Desktop near | Phone original | Phone near |
| --- | ---: | ---: | ---: | ---: |
| Body hidden >25% | 133 | 46 | 133 | 45 |
| Body hidden >50% | 40 | 2 | 40 | 2 |
| Body hidden >25% sustained | 114 | 36 | 114 | 36 |
| Head hidden >25% | 37 | 5 | 38 | 5 |
| Hands hidden >50% | 156 | 92 | 152 | 95 |
| Props hidden >25% | 44 | 35 | 43 | 35 |
| Median smaller performer in CSS px | 164 | 161 | 77 | 75 |

Desktop quarter-body obstructions fell from 11 to 0 across 240 openings, 18 to 5 across 112 edge cases, 12 to 6 across 48 packed Bughouse shots, 84 to 29 across 720 crowded middlegames, and 8 to 6 across 720 looser middlegames. Each cast contributed 460 shots. Ebony went from 25 to 11, Fantasy from 50 to 22, Medieval from 32 to 9 and Modern from 26 to 4. Phone counts by cast matched except Medieval reached 8.

### Direct product checks

The primary sample has 624 views per layout, including 552 with dialogue. The product's angles and timing on the 390 × 844 phone matched the near trial in all 624. The separate desktop run in `../ru-angle/` also matched. The following results use the product camera directly, with slow captures and automatic zoom on.

| Viewport | Body >25% | Body >50% | Head >25% | Props >25% | Median smaller performer |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 844 | 15 | 0 | 0 | 13 | 77 px |
| 320 × 568 | 15 | 0 | 0 | 13 | 58 px |
| 844 × 390 | 15 | 0 | 0 | 13 | 72 px |

No contact sample on these layouts lost more than 1% of either performer or of the props to the canvas edge or caption. The original longer phone sweep did catch an early frame at 15% of h1xh2, White, seed 51, with 2–10% cropped depending on cast. The camera had settled by contact. The direct product table covers contact only.

Across 448 runs of the four combinations of slowdown and zoom, all applied the chosen settings, finished the move, restored the selected view and returned both camera matrices within 1e-8. With slowdown, zoom enlarged the median smaller performer at halfway from 62 to 168 CSS px on desktop and 32 to 84 on phone. Median duration was 3.44 seconds with slowdown, 1.52 seconds with zoom alone and 1.23 seconds with both off. Keeping the independent controls is useful on a small display.

## Remaining priorities

1. **Bxa8 from Black, seed 42.** Play 1.g3 b6 2.Bg2 a6 3.Bxa8. The b8 knight hides the mop at 56–62% of the action, including at 55°. A ray along the Modern mop handle crosses b8 geometry at 59%. Present the working end toward the open side of the bishop while preserving the grip and the beat. Check `screens/proof-current-landscape-corner-b-court-560.png` and `screens/shots-raised-phone-corner-b-court-620.png`.
2. **Two exceptional Fantasy shots.** In `dense-bb`, White c1xd2 encore seed 42, the d1 queen covers 56.6% of the bishop. In `dense-pq`, Black's view of e2xd3 first take seed 44, the e3 king covers 50.4% of a performer. Both last through all six samples. The story variant also puts the zucchini close enough to e3 for its axis to cross bystander geometry. Test offsets in those poses or a restrained reaction by the neighbor. The story screenshots `screens/proof-current-phone-dense-pq-b-festival-260.png` and its landscape counterpart show the spacing.
3. **Toast from White, Modern first take seed 48.** After 1.Nc3 Nf6 2.Nd5 a6 3.Nxf6+, the e7 pawn reads as a third guest between the cups. The cups remain visible. A yaw near 40° opens that gap better than 26.57° at the same 34° elevation. Use background separation only to break ties after foreground visibility. See `screens/proof-current-phone-toast-w-modern-423.png`.
4. **Watch props as well as bodies.** The Black view of `dense-qn` Modern story seed 49 gained body visibility, from 46.6% hidden to 13.7%, while prop loss grew from 2.7% to 24.4%. Some props deliberately overlap their owner or partner. Review the gag visually before changing a shot.

## Method and limits

[fixtures.js](fixtures.js) reconstructs 78 legal positions with actor identities, including Chess960 #607, actual Bughouse transfers, en passant and capture promotion. Sixty positions were selected from 36 seeded games to cover a denser and looser choice for all 30 ordered role pairs. This is a stress sample. It cannot estimate how often a player encounters an obstruction. Each final capture starts with fresh match history at the saved position. [live.js](live.js) calls the game move handler in local play with a controlled seed and director draw. It freezes elapsed time for sampling. The primary run covers 76 story selections and two specials per seat and cast. The full set adds first and encore takes to those 76, counting the two specials once.

[masks.js](masks.js) rasterizes projected triangles at about 100 samples per square along each axis. It compares the pair and props against the same scene with all bystanders, so a partner embracing the other actor does not inflate the bystander count. It measures crop, caption, partner overlap and background separately. Samples are at 26%, 34%, 42%, 50%, 56% and 62% of elapsed time. [stats.mjs](stats.mjs) omits tiny denominators. An independent WebGL color pass over 24 scenes agreed within 0.24 percentage point in all 72 body and prop ratio checks at higher resolution. The expression mesh area is a proxy. Lighting, fine facial motion, soft edges, performance and personal responses are outside the mask model. The narrow rays in [clearance.js](clearance.js) are limited spot checks along selected axes.

Screenshots use the actual game renderer and interface in a touch-enabled Chromium viewport at device scale 1, in English. They include the normal tracking resolution. The phone layouts are emulated. No physical device or player study was used.

## Reproduce

Run from the repository root, one command at a time. The harness binds only 127.0.0.1 on port 5555. Local outputs use `.log` files, `screens/` and `vite/`. [baseline.ts](baseline.ts) and [trials.js](trials.js) retain the original camera planner. The default and the screenshot argument `live` use that frozen planner. The argument `current` uses the product planner. Pose and model data always come from the working tree.

```sh
out=work/critic-sight
SIZES=desktop,phone node "$out/sweep.mjs" full
node "$out/stats.mjs" full-desktop full-phone
NAME=view- bash "$out/study.sh" near
SIZES=phone NAME=trial- bash "$out/study.sh" near
TAKES=first,encore SIZES=desktop,phone NAME=other- BASE=other-base bash "$out/study.sh" base near
node "$out/final-stats.mjs"
NAME=rotate- bash "$out/study.sh" raised steep
node "$out/readability.mjs" full-desktop view-near-desktop rotate-steep-desktop
TRIAL=current NAME=current TIMES=.26,.34,.42,.5,.56,.62 SIZES=phone,small,landscape node "$out/sweep.mjs" full
node "$out/stats.mjs" current-phone current-small current-landscape
SIZES=phone node "$out/confirm.mjs"
node "$out/controls.mjs"
node "$out/verify.mjs"
node "$out/clearance.mjs"
node "$out/shots.mjs" live raised steep near current
NAME=proof CASES='[["small","packed-e3d4","w","medieval",0.50],["small","f7","b","modern",0.34],["landscape","corner","b","court",0.56],["landscape","dense-pq","b","festival",0.34],["phone","packed-e3d4","w","medieval",0.50],["phone","dense-pq","b","festival",0.26],["phone","toast","w","modern",0.423,"first"]]' node "$out/shots.mjs" current
```
