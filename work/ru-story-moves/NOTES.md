# Раз, два… Это я пока ноги считаю.

In the [phone playtest](../critic-second-night/NOTES.md), the same white knight visited f3 on moves 2, 4 and 9. The player remembered the skis. The story was about a skipping rope.

## Three story entrances

* **В резиночки · Jump Rope**. The knight turns a red and yellow rope, tucks up for the low pass and lifts the handles over its head. There are two visible bands between its hands when it tries to explain the rules. “One, two… I’m still counting feet” is a studio reading. «Выше резинку! По шею! МНЕ по шею!» still belongs to the third move.
* **Эскимо · Ice Cream on a Stick**. One glove goes up with the bar. The other comes down with the ice cream. The first glove still holds the prize stick.
* **Лёгкая кавалерия · Light Cavalry**. At the top of the jump the dial runs back to zero. The knight holds the pointer there for a photograph. On landing it goes round once more.

[These twelve frames](../../docs/knight-stories.jpg) show the default Russian and English readings. There are four short readings for each jump, one shared and one for each company. The actor’s identity, chosen routine, script and take are kept in the record.

## On the board

The director picks the scene first. If the speaker is also making a quiet move, [stageStoryMove](../../src/game/serial.ts) can give that piece a matching entrance. A rejected line still cannot advance the story. A bystander keeps the object to itself. Castling, captures, drops and promotions retain their own staging. The reserved entrances sit after the twelve regular routines and leave their rotation intact. The old numbers in shared links keep their meaning.

The braided cord has two moving hand anchors and 33 cross sections. The [geometry](cord.ts) is updated in place at the requested instant so it can be scrubbed backwards. One early version ran across the wrists on the backswing. The handles now turn outward first. Another version kept the photo of a carved knight in profile as the head faced the audience. The portrait follows the turn and gives the raised hands room on the sides.

## Checks

Run from the repository root with dependencies installed.

```sh
node --import tsx --test work/ru-story-moves/*.test.ts
node --import tsx work/ru-story-moves/proof.mjs
node --import tsx work/ru-story-moves/live.mjs
node --import tsx work/russian-comedy/jump-rope-browser.mjs
STEP=8 SEEDS=42,43,6 ACTORS=1,6,57,62 DETAIL=1 FILE=review node --import tsx work/ru-story-moves/audit.ts
STEP=2 node --import tsx work/ru-story-moves/stationary.ts
```

The movement sweep sampled 72,000 poses across four sets, four initial knights, two elevations, three seeds and the presence or absence of a synthetic portrait. It flagged no dipped props, body or head overlaps above the thresholds, or intrusion into the print. The second sweep sampled 46,080 poses after landing and cleared the same checks. The checks sample vertices and are limited to the combinations listed here.

The [live exercise](live.mjs) fixes the three spoken chapters, plays the legal line through 9…Bd7, checks the active geometry and opens 9.Nf3 followed by the story in the viewer. Chromium, Firefox and WebKit all made it through. The sound check compared both stereo channels in 10 ms bins and tried searches in both languages. The unit tests also run the director’s own choice of chapters and verify undo, redo and both capture endings.

## The pawn’s luggage

[Phone frames](../../docs/pawn-stories.jpg) follow [three walks](pawns.ts). The iron and carton share their meshes with the dialogue that follows. On the two steam jets, the thermostat clicks before the pawn jumps. A stream of nine grains falls from the lip of the carton into the free hand. Each grain stays attached to the palm for at least a beat. In the last walk, the pigeon grabs a bit more than its share. The contact follows the beak, including if the viewer scrubs back through the exchange.

The first sweep caught the iron in a sleeve. A second one showed that a carved pawn’s arm still crossed the soleplate when reaching for the handle. I turned the plate away from the body earlier. The last pass covered 109,824 poses on all four sets, including portraits, without triggering an overlap or floor warning. Those are discrete samples at the thresholds in [audit.ts](audit.ts). The [targeted tests](pawns.test.ts) check the salt count, grip, handover, camera and timing.

Chromium, Firefox and WebKit played three chapters per walk in a legal position. The stereo playback of six takes per browser agreed with the expected notes and accents in 10 ms bins from ¼× to 1½×.

```bash
node --import tsx work/ru-story-moves/pawn-proof.mjs
ROLE=p node --import tsx work/ru-story-moves/chapters.mjs
node --import tsx work/russian-comedy/pantry-browser.mjs
STEP=7 ACTORS=8,11,49,55 WALKS=12,13,14 SEEDS=2,42,43,1167 DETAIL=1 FILE=p5 node --import tsx work/ru-story-moves/audit.ts
```

## Three odd jobs

[The bishop](../../docs/bishop-stories.jpg) hangs wallpaper, serves tea and trains a moustache to jump through a hoop. The bubble in the spirit level tries to keep up through two corrections, then gives in while the stripes are still crooked. The two landings of the teacup sound different. The rim mutes the porcelain much sooner than the foot. A comb has eleven teeth to play with a thumb on the way to the circus.

The first [contact check](handles.ts) found roller and hoop gaps of up to .078 squares. Separate handles now join the two points throughout the gesture. A second pass measured at most .005 squares of daylight. The [motion tests](bishops.test.ts) also run the cup catches backward and project both curls into the plane of the hoop on their way down. The movement sweep covered 109,824 poses with no unexpected head, body, floor or portrait contact over its thresholds.

### At the microphone

The first photo review of all five speaking parts showed hands and some of the same props entering a portrait after landing, particularly on the plush pieces. I moved the actor’s look into the eyes on deep turns and opened the pointing hand a little later. [The moustache](../ru-serial-acting/bishops.ts) fits over a real portrait on its own mount, even on a sloping human face. A [smiling test pattern](../ru-serial-acting/stills.mjs) exercises all four types of mount. The final 138,240 stationary samples detected no pose over the warning thresholds. These checks use sampled positions, synthetic prints and a limited set of angles.

```bash
node --import tsx work/ru-story-moves/bishop-proof.mjs
ROLE=b node --import tsx work/ru-story-moves/chapters.mjs
node --import tsx work/russian-comedy/shops-browser.mjs
STEP=7 ACTORS=2,5,58,61 WALKS=12,13,14 SEEDS=2,42,43,1319 DETAIL=1 FILE=b4 node --import tsx work/ru-story-moves/audit.ts
node --import tsx work/ru-story-moves/handles.ts
PHOTO=1 FRAMES=.44 node work/ru-serial-acting/stills.mjs iron,salt,crumbs,paper,china,barber
ROLE=pb STEP=2 SEEDS=6,7,42,43,16,17 node --import tsx work/ru-story-moves/stationary.ts >work/ru-story-moves/.cache/poses.log
node --import tsx work/ru-story-moves/trace.ts work/ru-story-moves/.cache/poses.log
```

## «Играть в мяч запрещается»

* The [rook](../../docs/rook-stories.jpg) goes to work as a goalkeeper, loses the way home and stops at a painted door. The sign tilts just in time to send the ball back. The stork reads the wrong side of a turning map. The knuckles find a fresh spot on every knock. [Both hands](touch.ts) and [the top edge](roofs.ts) have separate checks.
* The [queen](../ru-queen-stories/NOTES.md) slips a letter to herself, discovers her spare crown and finds somewhere clean to faint. [Pictures](../../docs/queen-stories.jpg) include the moment the second crown pops up.
* The [king](../ru-king-stories/NOTES.md) tries to give orders to a parrot, lures the lion off the royal arms and asks for a dentist. [Picture three](../../docs/king-stories.jpg) shows the cabinet rising when he opens his mouth.

The nine moves bring the cast to fifteen entrances apiece. The four readings per move are for the library. In a game the speaker continues the existing story. None of these entrances adds another line or increases the rate of interruptions.

The [sound checks](voices.test.ts) cover 35 contacts across four seeds and three durations. In [browser rehearsals](../russian-comedy/courtyard-browser.mjs), a Web Audio meter follows the music and effects as the preview speed changes. The [portrait checks](portraits.test.ts) use a substitute photo on all four sets. They also turned up a knight hiding its picture behind a glove. A low angle in a crowded position can still let a neighbour get between the camera and a small prop.

```sh
node --import tsx --test work/ru-story-moves/*.test.ts work/ru-king-stories/*.test.ts work/ru-queen-stories/*.test.ts
STEP=5 ACTORS=0,7,56,63 WALKS=12,13,14 SEEDS=42,43,6 DETAIL=1 FILE=rook node --import tsx work/ru-story-moves/audit.ts
node --import tsx work/ru-story-moves/rook-proof.mjs
node --import tsx work/ru-story-moves/queen-proof.mjs
node --import tsx work/ru-story-moves/king-proof.mjs
```
