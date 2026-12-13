# An autograph, please

A king holds out an autograph book. The opposing queen treats him to the full star routine, down to the wave for an imaginary crowd. Her ornate signature dries on her own exit pass. He takes great care of the ink as she leaves.

This is the standard king takes queen scene, library ID `kxq`. The second and third takes keep their own choreography. The book and quill are solid 3D props attached to the same articulated hands as the pieces. The quill and the ribbon of ink sample one path. A hinged panel behind the page opens to show a crown and a directional arrow. The stock and ink carry no words.

## Timing

The first column uses the gesture clock. The second gives the corresponding playback fraction when slow captures are on. All times are approximate.

| Gesture | Playback | Action |
| --- | --- | --- |
| .128–.211 | .081–.137 | The king produces the cream page. |
| .248–.305 | .165–.211 | The queen poses with her quill. |
| .373–.468 | .277–.423 | The nib traces a loop and two smaller humps. |
| .468–.498 | .423–.495 | She sweeps back to underline her name. |
| .515–.564 | .538–.638 | The king flicks open the green panel. |
| .565–.668 | .640–.765 | The queen checks the arrow, indicates herself and recoils at full size. |
| .668–.784 | .765–.859 | She turns and exits. The sign folds shut by .719. |
| .715–.754 | .806–.837 | The king blows on the page. Its edge flutters. He arrives at .795 and puts it away by .806. |

## Reading and staging

The sketch questions in *Funny on Purpose* suggested paring the business down to a single reveal. The royal and trickster roles in *How to Write Funny Characters* suggested giving the queen an audience to play to and the king a private reason for his good manners. The account of misplaced focus in *How to Write Funny* informed the king's final concern for the wet signature.

Both actors settle on their marks before writing. The grip stays on the lower corner as the card comes out and goes away. The queen keeps the quill as she leaves. A projected portrait has extra clearance for its rim. On a crowded Fantasy board the pair hold the page farther back and raise it during the reveal.

## Rehearsal

The regression checks cover both colors, all eight directions, all four sets, seeds 42 and 43, reversed actor order, photo and standard faces, card clearance near adjacent square centers, exact nib position and the end of the visible ink. The separate photo check used generated smiley-face placeholders. Tests run in Node, and the screen proofs use the game's Theatre and Show renderers through local Vite and headless Chromium.

```sh
node --import tsx --test --experimental-test-isolation=none work/ru-autograph/autograph.test.ts work/choreography/choreography.test.ts work/props/props.test.ts work/capture-director/captures.test.ts
node work/ru-autograph/proof.mjs court,phone,43,0,final medieval,detail,42,0,final modern,large,43,0,final festival,photo,43,0,final festival,live,43,0,final modern,wide,42,3.1416,final
```

Each proof argument supplies the set, shot, seed, orbit in radians and file tag. `phone` uses a 340 × 201 canvas. `large` uses the enlarged view on a 390 × 614 canvas. `detail` uses the enlarged view at 640 × 514. `photo` exercises both portrait mounts. The `live` and `wide` shots use a local 390 × 390 board after 1. e4 e5 2. a3 Qh4 3. a4 Qxf2+ 4. Kxf2 with the close-up on and off. Numbers over the frames give gesture time.

Local proofs in the ignored screens directory include Ebony (`screens/final-court-detail-42-0.png`), Medieval (`screens/final-medieval-detail-42-0.png`), 21st century (`screens/final-modern-phone-43-0.png`) and Fantasy on the crowded board (`screens/final-festival-live-43-0.png`).

The full-board phone view leaves very few pixels for the signature. A foreground hat can obscure part of the binding, and orbiting to the back naturally shows the reverse of the book. The neighboring-square test samples prop vertices against a radius of .33 squares. Sleeves, plinths, hat shapes and every possible spectator configuration remain outside that test. The shots use software WebGL with no hardware timing or sound assessment.
