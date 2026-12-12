# Costume workshop

## Fitting

The body is measured from the plinth surface at .153. The head rotates about eye height. The hat band meets hair at .085, with X and Z radii of .15 and .166. Queens have an open crown and extra hair clearance. The contemporary clerks have uncovered hair. The broadcasters wear a headset behind the hairline. Head and costume artists agreed on these measurements.

## Construction plan

- Cut cloth, collars and metal plate over cross sections and follow the torso for appliqué. Model the backs and sides for overhead play.
- Distinguish sides with ivory, gold and warm red against carbon blue, antique brass and cool blue. Test each role under game lights at board and portrait sizes.
- Reuse the existing choreography. Solve for elbow bend between shoulder and moving palm, then join the wrist to the palm at its actual orientation. Sculpt fingers in each of the four authored gestures.
- Keep reusable geometries and materials shared by costume. Review mesh costs and extreme poses in a local studio.

## Review and changes

First fitting showed a common fists-up posture that made the cast look like drivers. The new stance tables place pawns' hands low on the rim, cross guards' arms, set a rider's hand at the hip, bring clergymen's fingertips together, lift the queen's hand to her necklace and fold the king's hands. The actor seed varies the leading hand. Gesture magnitude blends away the resting pose to keep the original motion targets. A forward clearance adjustment keeps hands in front during sweeping cross-body movements. The largest slap still stretches the arm to reach its authored mark. The rig does not simulate collisions or cloth.

At game elevation the original visor obscured eyes. Shortening the brim and turning up the lip fixed this. The modern queen now has her own angular fan tiara, shoulders and stage microphone. Plate and gold catch broad highlights. I reduced cuff and hat subdivisions and used relief disks for studs and plain cuboids for pass details. At rest, a full starting roster uses about 273,000 costume triangles in medieval dress and 186,000 in modern dress, excluding portraits and plinths. The chest, sleeves, hats and hands use shared geometry and materials.

## Reproduce the checks

From the project root run `node --import tsx --test work/wardrobe/wardrobe.test.ts`. The checks include finite vertex data for both sides and both eras, shared geometry, clearance within a single square at rest, and elbow and wrist alignment at 31 points in each of 72 moves plus reactions and capture poses.

Run `node work/wardrobe/review.mjs 'portraits?rows=4&size=235&pitch=8&yaw=-17' 'final?rows=4&size=192&pitch=46&yaw=0&player' 'sweep?act=slap&roles=pppp&t=.355&step=.024&spacing=1.62&size=225&pitch=33&yaw=40&rows=2&player'` for the fitting room, mounted chessmen and slap timeline. The script starts and closes a local Vite server and writes to the ignored `proofs/` directory. The player option uses the game's own casting, plinth and poses.
