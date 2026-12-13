# Working notes

I read the art notes for the portraits, tailoring, materials, casting, headsets, sleeves and the previous fidelity review. I also read passages from all three comedy books on camera scale, appearance and character. The review keeps each costume and existing expression recognizable through the changes in camera distance. The game labels Modern as 21st century and Festival as Fantasy.

I captured each opening from both seats at 1440 × 900 and 390 × 844. The wide captures revealed that the row nearest the player gets more pixels and shows less face. The eye line is particularly hard to follow on the Medieval pawn row. The camera code accounts for distance down the board. A separate cap in the player pose clamps this away. The first study raises that cap for the human meshes while leaving the photo cap in place.

In enlarged clips I saw a hard crescent under both lower eyelids, regular ridges running down the hair, repeated smooth sleeves and very little form in the back of a hand. The open thumb joins the palm as a separate oval. The clipped neck on the white bishop in Two solemn vows is easiest to see from the side. Brick and Julep show the knuckles and eye issues together.

The render harness serves the game on an ephemeral loopback port and blocks other HTTP requests. I use the game’s own library and camera. An opening board with frequency off also restricted the library selection. I shot the affected exchanges in a separate session, then removed the setting from the harness. Screens are raw Playwright captures.

## Trials

The full-cast cap of .74 exposed more face under the helmets. It also pushed the king's cross deeper into the badge on the e-file. At 1440 px it hid 16 and 17 of 48 rim points in the two Medieval seats, up from eight apiece. The pawn-only cap of .805 retained badge clearance and revealed 21 of the 32 near brow samples.

The final lift test limits the extra tilt to human pawns without photos. The angle ramps in above a look-up input of .46 radians and adds at most .08 radians. The total cap is .819. This keeps distant camera views and close acting poses distinct. The rig pivots at eye height. The neck and hands keep their existing placements. The transform does not distinguish the board and the library. A production change confined to normal play could also use the existing close flag.

The first badge check used the actor's original file, valid only at the opening. I switched to the square occupied when projecting, then repeated the live six-move tests. Each ray tests the center of an iris or one point near the middle of an eyebrow against the actor's own skull, hair and hat. Badge tests check 48 points around the rim against a nearer head on the same file. Neither test measures how well a person can identify a gesture.

A second experiment reduced the bulge of the cornea, softened the red tint below the lash, and spread the lower lid out toward the cheek using the existing rows of vertices. The change looks gentler on Julep. A narrow edge still catches the light on Brick. A follow-up should try matching the last strip of normals to the cheek below each eye and check the full blink. The two experiments remain separate and the redraw timings cover only the pawn tilt.
