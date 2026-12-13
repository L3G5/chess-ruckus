# Bless the round

The bishop takes pride in getting a fitting exactly right. His best customer bows his head, straightens abruptly and waits for the next instruction. The bishop tugs the halo free, turns towards us with both arms wide and discovers he has fitted it to himself. He tries to wriggle out. The knight politely repeats the bow.

| Speaker | Русский | English |
| --- | --- | --- |
| Bishop | Ну как, впору? | Good fit? |
| Knight | А на мне примерим? | Can I try it on now? |

This is the first N×B take, library ID `nxb`. The dialogue and sound are integrated separately. The [original review](../critic-full-cast/REPORT.md) suggested a fitting. Before staging it I read passages in all three local books. The discussion of short visual sketches in *Funny on Purpose* suggested showing the ordinary job immediately. The discussion of character and status in *How to Write Funny Characters* suggested giving the bishop one moment of complete confidence. The chapter on subtext in *How to Write Funny* helped with the ending. The knight's courtesy survives the entire disaster. He still expects good service.

## Cues

| Action time | Slow playback | Picture |
| --- | --- | --- |
| .186 | .120 | The red stone catches the light. |
| .337 | .240 | The helmet enters the opening. Both hands hold the lower rim. |
| .397 | .306 | A sudden straightening. The bishop gives one last tug. |
| .409–.470 | .322–.427 | The hoop spins free. Both arms spread. A perfect halo. |
| .520 | .550 | The halo slips down over both shoulders and snaps tight. |
| .558 | .628 | The base touches down with a little bounce. |
| .625 | .720 | The customer bows again. The bishop looks back. |
| .653–.735 | .750–.822 | The trapped salesman and his hoop retire together. |
| .749 | .833 | The knight lands, then tentatively raises one finger. |

The [solo](../ru-bishop-ring/props.ts) gave the hoop its gold edge, bright stripe and ruby. This fitting uses a wider, flexible version. The first few frames grow out of the camera-side hand. Two points on the tilted circle then drive the actor's hands. The wide Festival muzzle gets extra room. The stone shows the spin as the hoop flies over the bishop's head. A smaller bounce and a shorter arm span keep a crowded rank clear. Seeds vary the leap, turn, head tilt and last raised finger.

## Rehearsal

* The first pass had the bishop reaching before the hoop appeared. At the high point, the rim approached the upper edge of the phone frame. I lowered his body at release and brought the hoop out of the nearer fist.
* Facing the customer hid one falling arm. Turning the bishop out during the throw gives both palms a clear silhouette. Compare `screens/draft-modern-phone-41.png` with `screens/final-modern-phone-41.png`.
* A dense triangle check revealed the first wide Festival hoop could catch the nose of another knight. Tightening it below the portrait fixed that contact. The narrowest final sampled gap in the stationary spectator check was .0013 square.

## Verification

The three focused tests and the 19 shared choreography, capture and prop tests passed. The focused strict TypeScript check passed. The geometry probe sampled 177 times per cast for 256 combinations of four sets, seeds 41–44, two sides, two camera angles, ordinary and synthetic portrait faces, and open and crowded boards. The knight and bishop alternate colors. In those 45,312 samples the probe flagged no contact between actors, with spectators or with a portrait. The fitted head extended at least .0304 square through the rim plane. The nearest triangle of each glove stayed within the tube radius at both grip marks from .18 to .405.

Those checks use vertex cells 1/60 square wide, an approximate portrait shell, and a separate triangle grid with .007-square cells for seed 44. They can miss contact between samples. The carved bishop's portrait mount sits inside its own collar at rest and is excluded from the portrait check. Gripping the ring and meeting the trapped arms are deliberate contacts. Approximate local overlap with a sleeve or glove after the catch reached .029 square.

The browser run produced 36 phone sheets, 16 desktop sheets and six silent movies. The 34 Show runs verified the landing square and captured actor removal. The closest sampled approach to a frame edge in these renders was 2.62% of the corresponding dimension. The full-game check used both seats and the Bird variation, with all 32 original pieces present. The first take in that line used seed 47. The full-board view keeps the gold ring legible, though faces are small and a spectator can overlap the opening in projection.

| Evidence | Local file in screens/ |
| --- | --- |
| Actual game, first fitting | `bird-court-w-close-phone-337.png` |
| Actual game, one moment of perfection | `bird-festival-b-close-phone-468.png` |
| Actual game, no zoom | `bird-modern-b-wide-phone-610.png` |
| Small theatre | `final-court-phonemovie-41.mp4` |
| Enlarged phone | `final-festival-largemovie-42.mp4` |
| Bird capture | `final-medieval-openingblackmovie-43.mp4` |
| Reversed crowded board with synthetic portraits | `final-modern-crowdblackreversephotomovie-44.mp4` |
| Desktop, slow and regular speed | `final-modern-desktopmovie-44.mp4`, `final-festival-desktopquickmovie-42.mp4` |

These are local Chromium software WebGL renders at device scale one. Movies include both endpoints at 30 fps with a padding row on the 201-pixel theatre. Sound, captions, physical phone performance and real photographs were outside this pass.

## Repeat from the project root

The probes adapt the local Handhold and Sightline review scripts. The browser scripts use loopback-only Vite servers with separate caches, ephemeral ports, no watcher and external browser requests blocked. Intermediate sources and logs stay in `.cache/`.

```sh
d=work/ru-blessing
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
node --import tsx --test --experimental-test-isolation=none "$d/blessing.test.ts" work/capture-director/captures.test.ts work/choreography/choreography.test.ts work/props/props.test.ts
node --import tsx "$d/measure.ts"
OPEN=1 node --import tsx "$d/measure.ts"
node --import tsx "$d/crowd.ts"
PHOTO=1 node --import tsx "$d/crowd.ts"
STYLE=festival START=48 STOP=57 STEP=.25 BISHOP=1 node --import tsx "$d/crowd.ts"
bash "$d/proof.sh"
node "$d/live.mjs"
```
