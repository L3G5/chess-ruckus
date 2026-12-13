# The queen’s two solo turns

I used the sketch chapter of *Funny on Purpose* to look for one reversal per move. In *How to Write Funny Characters*, the royal and the klutz suggested giving the queen a formal duty that gets harder as she tries to keep her dignity. The physical humor and exaggeration chapters of *How to Write Funny* helped me put the laugh into the object that refuses to cooperate. Both sketches play without dialogue.

**From the balcony · Махнула платочком.** The queen means to send the crowd a tiny wave. The cloth takes the entire arm with it. She grabs the same corner with both fists, straightens up and resumes waving as though this were a perfectly ordinary royal custom.

**Arpeggio · Струна дрожит.** The queen accompanies herself on a scarlet balalaika. After the third chord the strings have had enough. The queen keeps resonating.

| Gesture clock | Action |
|---|---|
| q1 · 0.218 | Flick a folded corner. |
| q1 · 0.432 | Raise the open scarf beside the crown. |
| q1 · 0.563–0.637 | Follow the pull, fling out the free hand, blink and tip. |
| q1 · 0.719 | Clamp down with both fists. |
| q11 · 0.228, 0.453, 0.677 | Three downstrokes at the tops of the three existing hops. |
| q11 · 0.727, 0.789, 0.842, 0.882 | Shake in alternating directions. Keep the instrument’s angle steady through the landing. |

The scarf uses one indexed mesh for both faces, edging and fringe. The hand holds its corner while the other vertices follow a traveling fold. The balalaika uses one mesh with a lacquered triangular body, binding, rosette, bridge, three strings and tuning pegs. Each mesh belongs to the stage prop cache. The camera adjustment turns the shoulders along a crowded diagonal and keeps the ordinary travel and timing. The existing base contact rule raises a tipped plinth.

## Review

I compared the old and new moves on a legal Qe2 in headless Chromium. The render checks included the four casts, a 390 × 400 board from both seats, a 680 × 620 board, ordinary and enlarged library views, mirrored hands at seeds 42 and 43, a black queen reply, synthetic portraits, seeking, reduced motion and disabled antics. At nine sampled moments all visible prop vertices stayed inside the library and enlarged frames. The pattern reads best enlarged. A nearby crown can briefly obscure the scarf on the board.

The clearance probe samples 95 marks for each take, including Qe2 and three artificial positions with every neighboring square occupied around d4–e5, d4–e4 and d4–d5. It checks the ground plane, the portrait cylinder and nearby figures using their radii in narrow height and angle bands. No sampled prop or glove entered those bounds. The closest prop to the floor was 0.116 squares above it. At the three strum marks the largest measured gap between a hand vertex and the string region was about 0.012 squares. These are sampled geometric estimates. Other positions, custom camera angles, idle motion and real device frame rates remain outside this check.

## Rehearsal

Run from the project root. The viewer uses an ephemeral loopback Vite server. Contact sheets and the browser cache stay inside this folder.

```sh
node --import tsx --test work/ru-queen-strings/queen.test.ts
./node_modules/.bin/tsc --noEmit -p work/ru-queen-strings
MODES=phone,wide SEATS=w,b SEEDS=42,43 node work/ru-queen-strings/probe.mjs
MODES=library,theatre TIMES=.156,.228,.338,.432,.563,.637,.719,.789,.879 SEEDS=42,43 node work/ru-queen-strings/probe.mjs
MODES=phone PHOTO=1 ACTORS=b SEATS=w,b SEEDS=42 node work/ru-queen-strings/probe.mjs
SCAN=96 SEATS=w,b SEEDS=42,43 PHOTO=1 PACKED=,9,1,8 node work/ru-queen-strings/probe.mjs
```

In the sweep output, negative ground, neighbor or print margins indicate a potential intersection. The knot, neck and pluck entries record the negative of the largest sampled distance to the intended contact region.
