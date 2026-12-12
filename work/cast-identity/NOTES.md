# Cast identity checks

The director assigns actors by color, role and left-to-right order at setup. In Chess960 #0 the two white bishops occupy a1 and b1. Both once got the c1 thumbnail. In #4 the same b1 square changes from Basil to Hush.

During casting, a weak map associates each shuffled back-rank piece with its Classic appearance key. The match and setup preview can therefore share IDs without sharing assignments. Moves and castling retain the piece objects. Promotions use the existing pawn ID and role-specific model. Live photos, transfers and drops still use the original game IDs. New-game setup remaps the draft photos when it changes the starting lineup.

Bughouse B uses its original 3D models for the two extra human sheets. Ebony and Fantasy share their original sheets between boards. All four Classic sheets re-rendered byte-for-byte identically in local Chromium.

## Reproduce

Run from the project root with the installed dependencies and Chromium.

```sh
node --import tsx --test work/cast-identity/identity.test.ts
node work/cast-identity/verify.mjs
node work/art/atlas.mjs work/cast-identity/screens
```

The unit test checks every player in all 960 lineups, including a complete round trip of distinct photos and an independently retained B photo. Chromium checks the actor models, grid, setup preview, cancellation, same-square recasting and a partner capture followed by a drop. The upload uses a synthetic test card. The atlas command writes all six sheets into the ignored screenshots directory for comparison with public/art.

In the initial browser comparison, position #0 had 14 distinct white thumbnails. Fourteen of its 32 named models differed from Classic. After the fix the grid has 16 distinct white slots and all 32 actors match Classic. The partner preview originally used the A sheet for all actors and now shows the correct B models in both human sets.
