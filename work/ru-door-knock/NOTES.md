# Is anybody in?

The pawn tries a polite knock. A baffled doorman leans closer and cups a hand at his ear. The pawn tries harder. The entire door swings down on its back rim. The pawn turns the tiny offending fist over to see what just happened.

## Performance and sound

Times use the normalized action clock. In the slow preview the first tap falls near 20% of playback and the second at 50%.

| Action time | Visible beat | Sound cue |
| --- | --- | --- |
| .221 | The pawn plants, keeping both hands clear of its face. | |
| .293 | The wrist meets the tower, follows the small recoil through .316 and withdraws. | Soft knuckle |
| .412 to .500 | The rook offers an ear. The pawn draws its hand back beside its shoulder. | |
| .500 | The second knock catches the leaning rook. | Heavy knock |
| .536 | The plinth starts to show underneath the rook. | Hinge |
| .667 | The rook reaches the end of the swing. | Wood on an open board |
| .795 | The pawn lands. | Normal pawn landing |

The open board gives the rook space for a fall of 1.544 radians before its small bounce. It keeps over 99% of its scale at .667. With other pieces in reach the rook begins a shorter fall at full size, keeps its arms close and folds around neighbouring hats as it retires. A promotion brings forward the exit to clear the change of costume. Photo frames have extra room around the faces and wrists.

## Rehearsal notes

- The earlier first knock peaked while the pawn was moving into place. The second peak preceded the shared impact, with little use of the pause between. See `screens/before-phone-court-theatre.png`.
- The first trial made the two strokes distinct. The first glove crossed the carved face and the second brushed the fantasy tower. The folded human arms also changed the first point of contact. I measured the visible meshes for the two taps in each set and adjusted their height and reach separately.
- A later trial caught the listening hand on the crenellations between poses. The hand now swings out before rising. Testing the other side found a close pass between the fantasy eyes, so the pawn tips less and the glove reaches farther. The carving and the two human plinths rock on different profiles.
- The portrait check caught the brass frame hanging low over the carved tower. The visitor in that performance knocks near the base. The photo version in a crowd waits to turn the fist toward the audience until the pawn has passed the neighbouring hats.

## Reading applied

- *Funny on Purpose*, passages on timing, status and playing to the camera. The listener gets a small reaction and a clear pause to invite the second knock.
- *How to Write Funny Characters*, passages on childlike earnestness and momentary role changes. The pawn is genuinely trying to be heard and is as surprised as the doorman.
- *How to Write Funny*, passages on irony and exaggeration. The frail visitor is the only piece left standing after a very ordinary request.

## Verification

Run the commands in this folder. The browser probes serve the working tree on loopback and block external requests.

```sh
mkdir -p .cache screens
export TMPDIR="$PWD/.cache"
node --import tsx --test --experimental-test-isolation=none knock.test.ts ../choreography/choreography.test.ts
../../node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' *.ts
node preview.mjs
TAKE=final CASES='busyright busyleft right' TIMES='.293 .416 .447 .5 .592 .667' node render.mjs
TAKE=portrait MODES=phone CASES='theatrephoto busyrightphoto' TIMES='.228 .293 .317 .373 .44 .485 .5 .55 .583 .614 .667 .746' node render.mjs
for check in contacts self crowd end
do
  node --import tsx "$check.ts"
  node --import tsx "$check.ts" --photo
done
```

All 15 focused tests passed, including five checks for this pair. The strict type check passed. The real library played in Chromium at 390 × 844 and 1280 × 840 with seeds 43 and 42 respectively. Each of the eight combinations then passed ten scrub checks. See `screens/ui-phone-court.png`, `screens/ui-desktop-medieval.png` and the corresponding files for each set. The extra stage views include both camera sides, a ring of spectators and synthetic portrait markers.

The geometry probe samples triangles at .007 square intervals across the approach axis. The contact sweep checked 704 poses each with and without synthetic photo mounts, across four sets, both sides and seeds 42 through 45. At the two knocks the maximum measured glove error was under .0064 square. The least clearance away from the striking glove during the sweep was .041 square on standard pieces and .035 with portraits. The sampled neighbouring pieces left at least .006 square clearance. The self checks found positive clearance for the raised hands. The exit sweep included all four promotion choices.

These numbers describe discrete samples. Subpixel glove compression is visible in the measurements. The crowd probe superposes stationary knight, queen, king and rook meshes at test positions. A nearby tall piece can still hide part of a performer from a fixed view. The live board also chooses a sightline and can move a spectator. The viewport checks use browser emulation and software WebGL. The portrait checks use a local fixture. No personal images or network games were involved.
