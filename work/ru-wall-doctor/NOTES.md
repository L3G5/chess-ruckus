# The walls have ears

The bishop presses a cold stethoscope to the side of the rook. The battlements bob twice. The rook points upstairs to explain the noise. On the third beat the whole building jumps, taking the bell with it. Only after it springs free does the doctor remember to warm it.

| Speaker | Русский | English |
| --- | --- | --- |
| Bishop | «У вас шумы.» | “You’ve got a murmur.” |
| Rook | «Это жильцы.» | “That’ll be the tenants.” |

The [radio script](../ru-radio-six/radio.ts) supplies the dialogue. The physical routine is the first bishop takes rook performance, gallery ID `bxr`. The encore and interlude retain their own staging.

## Why the bishop keeps listening

The sketch questions and the poses section of *Funny on Purpose* suggested giving each pose a familiar action, including that small nod as the doctor counts a pulse. The character traits chapter of *How to Write Funny Characters* suggested a conscientious doctor with terrible timing. The misplaced focus chapter of *How to Write Funny* helped choose the last image. The patient is halfway out the door and the doctor is very concerned about the temperature of his instrument.

## Action and sound marks

Both columns give fractions of the take. The slow clock spends more time on the sudden jump.

| Gesture | Slow playback | Action |
| --- | --- | --- |
| .101–.184 | .063–.118 | A pair of red ear tips, a silver yoke and a loop of navy hose come out. |
| .298 | .205 | The cold metal touches the wall. |
| .342 and .423 | .245 and .342 | Two beats raise the battlements. The second gets a pointing finger. |
| .492–.547 | .480–.608 | The building kicks backwards and pulls the hose tight. |
| .573 | .652 | The bell pops free. |
| .653–.667 | .750–.764 | The doctor catches the bell. The indignant rook lands at full size. |
| .674–.759 | .770–.841 | The rook leaves. The doctor rubs the bell between his palms at .705 and .759. |
| .795–.848 | .867–.903 | The bishop reaches the square and puts his equipment away. |

The chest point follows the scale, pitch and lift of each costume. The centre of the cold face of the bell stays fixed to that point through the jump, even after the hand opens. Each ear tip follows the actual head. The flexible tubes update the same three meshes on every frame. The Y fitting turns with the hose and the red heart faces the near side of the shot. A low portrait on the carved turret gets a smaller arm gesture. Between crowded neighbours the Festival bishop steps back to catch the bell and draws his elbows in on the way past.

## Rehearsal

Run from the repository root. The mesh probe uses the same figures as the game, a ring of seven occupied squares around the target, both camera sides, two viewing heights and four seeds. For an open board use `OPEN=1`. The quick pass uses seed 42.

```sh
node --import tsx --test --experimental-test-isolation=none work/ru-wall-doctor/house-call.test.ts work/choreography/choreography.test.ts work/props/props.test.ts work/capture-director/captures.test.ts
node --import tsx work/ru-wall-doctor/measure.ts
OPEN=1 QUICK=1 node --import tsx work/ru-wall-doctor/measure.ts
node work/ru-wall-doctor/proof.mjs court,phone,43,0,final medieval,detail,42,0,final modern,large,43,0,final festival,photo,42,0,final court,portrait,42,0,final modern,portrait,43,3.1416,final medieval,photo,42,0,final festival,live,43,0,final modern,dense,42,3.1416,final court,wide,42,3.1416,final medieval,live,43,3.1416,final festival,dense,42,0,final medieval,fast,42,0,final
```

Each proof argument supplies the set, shot, seed, angle in radians and tag. The gallery canvas sizes are 340 × 201 for `phone` and `photo`, 390 × 614 for `large` and 640 × 514 for `detail`. The 390 × 390 board shots use two legal games. The corner capture follows 1. g3 b6 2. Bg2 a6 3. Bxa8. The `dense` shot follows a longer line ending with Black’s 16…Bxb7. The `wide` shot disables the close-up and `fast` plays the normal clock. The portrait fixtures use smiley faces on both actors. Numbers over the images are gesture times.

The contact regression measures the distance from the diaphragm centre to the closest triangle on the rook. The fuller probe also compares nearby vertices on a grid with a cell width of 1/60 of a square and checks the space occupied by the photo mounts. Results go to `.cache` and the image sheets to `screens`. Nearby vertices can indicate a deliberate grip or a soft sleeve brushing the tubing. These samples cannot prove clearance for every face, orbit and crowd. A foreground spectator can hide part of the hose, especially from the reverse seat. The angled heart is small in the wide phone shot. The proofs use headless Chromium with software WebGL and do not measure device performance or sound.

The final rehearsal covered 128 crowded and 32 open casts, each at 93 times. The largest measured diaphragm gap was .0015 squares. The probe found no shared vertex cells with the seven spectators and no intrusion deeper than .002 squares into the portrait mounts. All 21 tests in the four suites above passed.
