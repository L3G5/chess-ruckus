# После вас · After you

В гостинице два швейцара. «После вас!» Первый кланяется и нажимает звонок. Дзинь! «Нет уж, после вас!» Второй кланяется ниже. Дзинь! Первый решает поклониться до самого пола. Звонок сплющился. Швейцар приоткрыл глаз. Тут пружина и вернула поклон. Куда делся первый швейцар, неизвестно. Зато у второго теперь шапка. Кивнул — дзинь!

Two bishops work the same hotel desk. Each wants the honour of letting the other go first. One rings the bell with a bow. The other bows lower. The first sweeps both hands back and rings it face first. For one beat, perfect stillness. Then the spring returns the bow. The other bishop catches the brass dome on the tip of a mitre and gives a tiny nod. Ding.

This second bishop capture keeps `bxb-encore`, its title, the [three original exchanges](../encore-writing/index.ts) and [Russian and English readings](../ru-entracte-towers/towers.ts). The bishop who claims to stoop lower really does. That sideways glance checks who saw it. The floor hears the secret. In the other readings, the same pause gives the audience a chance to spot the waiting guests, the head of the nail or the field reporter at the crash site. The only prop is a bell with no lettering.

## Timing

The [score](../ru-pair-foley/second.ts) and [actors](index.ts) share the action clock. The [slow clock](../choreography/timing.ts) gives the flattened bell and the sideways look a moment to register.

| Action | Slow | Beat |
| --- | --- | --- |
| .207 | .134 | A red button on a brass bell between two bishops |
| .268 | .180 | First bow, one hand sweeping back |
| .395 | .303 | A deeper bow, the other bishop reaching for the button |
| .457 | .400 | The first bishop takes a deep breath |
| .542 | .598 | Cheek on the button, eyes shut, bell flat |
| .564 | .638 | A peek at the audience |
| .580 | .663 | Spring releases |
| .624 | .719 | Full height of the spring, the [replay poster](../../src/library/pace.ts) |
| .702 | .795 | The dome and the bishop go their separate ways |
| .727 | .816 | The guest has left |
| .795 | .867 | Winner on the tile, dome on the winner |
| .874 | .921 | The button goes down one last time |

## Staging

- The [bishop](index.ts) stops one diagonal short of the guest. Both palms take turns pressing the same button. The wrist paths account for leaning and the change in shoulder width as each performer stoops. The first version let a sleeve hit the button early. An overhand press keeps the cuff behind the fingers.
- The losing bishop draws the base back to set a cheek on the button. The first version looked down, hiding the expression and putting the portrait through the bell. Turning the face out lets the eyes reopen towards the audience. The actor stays full size until .631. The winner’s extra lift on the approach clears the badges on neighbouring pieces.
- The [bell](props.ts) has five meshes. The base and coil stay between the last two squares. The cap, stem and button fly in one group, pick up the angle of the winner’s head and wobble before the nod. Rewinding across the flight restores the same objects.
- In the first Festival test of Black Bxb2, a pawn hid 41% of the expression from White’s seat at .564. A halfway mark for [the foreground spectator](../../src/art/show.ts) lets that pawn lean aside. The [close-up](framing.ts) arrives for the first bow, rises with the spring and stays for the hat.
- In a wide board view, the same pawn hid the rising coil at .611, .614 and .617. Widening the coil by 48% keeps it visible beside the pawn without changing the player’s zoom setting.

## Verification

The [tests](after-you.test.ts) cover both [legal games](reply.ts), undo and redo, original lines, reduced motion, the [button contacts](contact.ts), portraits, the flight to the hat, replaying in reverse draw order, the poster and the close-up. The edge game ends with White Bxa6 from f1. In the short game White plays Bxb7 and Black replies Bxb2.

All 28 tests passed across this sketch, props, the original exchanges, translations and sound cues. Strict TypeScript passed for this directory.

The [mesh review](measure.ts) uses [a diagonal surrounded by sixteen neighbours](fixture.ts). It checks the meshes in cells 1/60 of a square across and tests portrait depth separately. Joined parts of a costume and the bell, clasped hands and the three button contacts are expected. Across 128 casts and 239 poses per cast, the checks flagged no unexpected contacts or dips below the floor. They sample poses and vertices and cannot rule out every triangle intersection between samples.

The [gallery](gallery.sh) produced 16 sheets of 12 frames each. All four sets have a phone view, a desktop view and two reverse angles with portraits. The two silent 30 fps clips show the full bow and the quick version. Their smallest framing margin was 8.67%.

The live checks covered both seats, both zoom settings and ordinary faces and portraits. All 4,616 samples cleared the edges and caption. The bell stayed visible from .207 to .898 in the sampled frames. The Festival detail run sampled every .003 of the action clock during the crash and flight.

| Capture | Pieces before move | Screen | Samples | Smallest margin |
| --- | --- | --- | --- | --- |
| Black Bxb2 | 31 | 390 × 844 | 1,088 | 8.1 px |
| White Bxa6 | 31 | 390 × 844 | 1,088 | 23.1 px |
| White Bxd2 | 26 | 1280 × 840 | 1,088 | 6.9 px |
| Black Bxb2, Festival detail | 31 | 390 × 844 | 1,352 | 9.2 px |

Both phone games showed the full expression at .564 and .624 in both seats. On desktop in Festival, White’s close-up of Bxd2 has a brief obstruction at .564. The queen on d1 leaves 54% of the expression visible. At full spring height the entire expression is visible in every tested view.

## Rehearsal from the project root

The [live check](live.mjs) uses the real stage and captions. Black’s seat runs in English and White’s in Russian. Each depth check counts the visible area of the dome, switching to the spring for its launch. The final frame checks the winner’s square, the captured piece leaving the stage and the bell clearing. Evidence stays local in `screens/`, `clips/` and `.cache/`.

```bash
d=work/ru-after-you
mkdir -p "$d/.cache"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --test-concurrency=1 "$d/after-you.test.ts" work/props/props.test.ts work/encore-writing/{encore,readings}.test.ts work/ru-entracte-towers/towers.test.ts work/ru-pair-foley/score.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --lib ES2023,DOM,DOM.Iterable --moduleResolution Bundler --types node,vite/client "$d"/*.ts
DENSE=1 STEPS=2 node --import tsx "$d/measure.ts"
node "$d/report.mjs"
FILM=1 bash "$d/gallery.sh"
MARKS=.268,.395,.564,.624,.795,.874 node "$d/live.mjs"
GAME=edge PHOTO=1 MARKS=.395,.564,.624,.795 node "$d/live.mjs"
GAME=dense-bb DESKTOP=1 WIDE=1 MARKS=.395,.564,.624,.795 node "$d/live.mjs"
STYLE=festival DETAIL=1 QUICK=1 node "$d/live.mjs"
STYLE=modern LINE=2 SHOTS=1 MARKS=.395,.564,.624,.874 node "$d/live.mjs"
node "$d/probe.mjs" after-you.test.ts
```
