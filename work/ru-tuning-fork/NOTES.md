# Hold my note

Ферзь «Ну как, в ноту?»

Слон «В меня. Два раза.»

Queen “Did I hit the note?”

Bishop “You hit me. Twice.”

The queen has brought her own tuning fork. She discovers that her bishop holds a note longer than the steel does. The hand that made all the noise tries to stop it. The bishop tries both hands.

## Performance

Before blocking the scene I read Joe Randazzo on timing, vulnerability and silent animated acting in *Funny on Purpose*. Scott Dikkers’s Royal in *How to Write Funny Characters* suggested the queen’s unquestioned right to an encore. His passages on subtext and physical comedy in *How to Write Funny* gave the bishop a reason to raise one finger. The bishop has a professional opinion ready. One note knocks it out of reach.

The [six readings](../ru-balcony/balcony.ts) include a semitone, vibrato, a first violin, a bell tower and a phone ringing backstage. Each needs the bishop to become the instrument. In the Modern set the bishop even has professional headphones. Watch where both hands go after the second note.

| Action time | Direction |
| --- | --- |
| .229 | The queen presents a polished silver fork, stem down. |
| .314 to .355 | Her finger presses a tine inward. The bishop raises a finger to comment. |
| .355 to .397 | She plucks. The bishop answers at .370 and rocks on the rim of the base. |
| .451 to .493 | She bends the steel a little farther. The bishop braces. |
| .507 to .532 | The bishop springs up, twisting the opposite way, both hands rushing to the ears. |
| .557 | Her fingertip quiets the fork. |
| .594 to .649 | The bishop keeps ringing alone. She leans in to locate the sound. |
| .649 to .759 | The bishop folds away. The fork has gone by .702. |
| .864 | The queen lands and accepts the applause. |

## Contact

The [shared marks](marks.ts) bend each cantilever from its fixed root. A damped oscillation kicks the tips apart after each release. The [steel mesh](props.ts) also changes the surface normals so reflected light follows that movement. A dark turned handle, gold collars and a cool edge along each prong separate the silver from pale board squares.

In the first rehearsal the fork covered the tip of the raised finger. The [queen](index.ts) now plucks with the camera-side hand. The other fist carries the handle. Both troupes of human performers get the shorter reach. The hand choice stays fixed during a gallery orbit. On adjacent squares the two actors make room by stepping back a little. The queen has a smaller flourish on a crowded diagonal in Fantasy, where her braids and portrait can catch the wrist.

## Verification

Run these commands from the repository root. The browser checks use loopback Vite with file watching disabled. The final command also makes silent review films at 30 fps. Omit `FILM=1` to keep just the stills.

```sh
d=work/ru-tuning-fork
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/tuning.test.ts" work/choreography/choreography.test.ts work/capture-director/captures.test.ts work/props/props.test.ts
node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --skipLibCheck --types node,vite/client "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
node "$d/live.mjs"
FILM=1 bash "$d/proof.sh"
```

All 21 tests passed, as did the strict TypeScript check. The [motion tests](tuning.test.ts) follow the actual tip spacing, grip and finger from both seats. They include repeated seeks, reverse actor order, reduced motion, the two reactions, the delayed exit and the landing.

The [geometry check](measure.ts) sampled 126 action times for each of 128 combinations of four casts, two mirrors, four seeds, portraits on and off, and straight and diagonal approaches. Seven other figures occupied the squares around the destination. The finger came within .0042 squares of the moving steel at all sampled contacts. The handle stayed in the fist. The lowest measured separation between a tine and a head was .0141 squares. No sampled vertex went below the board. No pair of parts from different actors or a spectator shared more than two cells in the 1/60-square grid. There was no measured portrait intrusion above .002 squares.

The grid registers contact at the holding cuff and the human bishop’s folded hands at rest. The checks allow the bishop to touch the ears after .516. Small gaps at the temples vary with the costume and head angle. The mesh samples can miss contact between vertices or between sample times.

The [live check](live.mjs) replayed the legal 26-piece Qxd2 game from [the sightline study](../critic-sight/fixtures.js) in Russian at 390 × 844 and 1280 × 840. [Triangle masks](../critic-sight/masks.js) evaluated 176 frames across the four casts and both seats. At least 65.1% of the projected fork area remained visible in every sampled frame. Neither actor nor the instrument touched a frame edge or slipped behind a caption. The Ebony set played the question and answer above.

The [framing check](review.mjs) produced 50 sheets. It checked ordinary and enlarged gallery views, destination and capture state in the game, a corner, a full diagonal, both seats, both hand choices on Qxe5, synthetic portraits, ordinary and slow timing, and full-board views. The closest visible vertex to the edge of a still was 6.38% of the corresponding canvas dimension on Qxa8.

## Local review

| File under screens | Watch for |
| --- | --- |
| final-modern-phonemovie-41.mp4 | The finger recoils between notes. |
| final-festival-centralreversephotomovie-42.mp4 | The full pose still reads with static portraits. |
| final-court-phonequickmovie-43.mp4 | Two quick releases at regular speed. |
| final-modern-desktop-41.png | The second reply outlasts the metal. |
| mirror-modern-crowdreverse-41.png | Opposite hand in the crowded Qxe5 position. |
| live-court-w-phone-355.png | The Russian question during Qxd2. |
| live-medieval-b-desk-557.png | The bell tower exchange from Black’s side. |

The browser ran Chromium software WebGL at device scale one. The smallest gestures are hard to see in a full-board phone view. These checks used synthetic portraits and silent playback. Actual mobile hardware, personal photos and audio playback were outside this rehearsal.
