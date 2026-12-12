# What a player can see in the capture stories

*Archive of a rehearsal. The browser scripts save local contact sheets in `screens/`. The files here record the original staging tests. See [the later timing tests](../russian-comedy/cinema.test.ts) and [the live rehearsal](../russian-comedy/take-browser.mjs) for the revised scenes.*

**Fix the direction of the shared props first.** A live queen can take a rook without the clock ever appearing on its visible side. The theatre demonstration almost guarantees the clock will be visible. Then keep the end of the joke on camera and let musicians show us their instruments.

I used the sketch-editing, physical comedy and character sections of all three supplied comedy books as a test. Can I see what one player wants, how the other reacts and who is embarrassed at the end? This is one observer's visual review, with audio muted.

## 1. The hidden side of the board

Before and after in Court `screens/reverse-court.jpg` · Festival `screens/reverse-festival.jpg` · Medieval `screens/reverse-medieval.jpg` · Modern `screens/reverse-modern.jpg`. Columns 1–2 show the same legal move at 37% and columns 3–4 at 53%. All use a White seat, standard zoom, slow captures and seed 42 with the story selected.

| Move | Current view | Trial |
|---|---|---|
| Q×Q e1–d1 | A blank red dome rises | A painted face identifies the nesting doll |
| Q×B e1–d2 | A maroon shape behind a bishop | The prompter pops up behind the gold-trimmed hood |
| Q×R d4–a4 | A rook bobs beside the queen | A clock with moving hands is visible on the rook |
| K×N g5–f5 | The pigeon faces the far edge | The audience sees its beak and eye |
| Q×R h4–h1 | The dial is oblique | More frontal, though the hand still partly covers it |

In Festival the d4–a4 clock covered **zero** pixels at both times. The trial gave 1,602 and 1,635 visible pixels in the 510×388 buffer. Court went from 156 to 1,840 pixels at 37%. [Legal positions and masks](facing.json)

The cause is `house(a,b)` in `work/ru-props/helpers.ts`. It assumes the side used for the theatre demonstration. Pass the actors' facing to their scenery. In `Stage.arrange` the existing `facing` is the fixed theatre pose direction or the live heading. Append it to the `StageProps.update` call. Accept an optional trailing `facing?: number` and assign it to `slot.cue.facing` before the actor's prop routine. Declare that optional field in `PropFrame`. At the start of `house`, return `a.facing` if defined, retaining the current calculation for standalone callers. Zero is a valid direction.

[confirm.mjs](confirm.mjs) tests the four substitutions in memory. In 81 legal examples, both seats, three times apiece, 192 of 486 prop headings pointed away before the change and zero after. Each prop retained its world orientation during a 1.42 radian theatre orbit. See [results](confirm.log) and [measurements](confirm.json). These are direction checks. Actual pixel tests cover the five pictured positions in all four sets. The sample does not estimate the rate in ordinary games.

## 2. Preserve the payoff and put the line beside the action

Real-time slow capture `screens/clock-slow.jpg` · Regular speed `screens/clock-normal.jpg` · After landing `screens/landed-slow.jpg` · Theatre setup `screens/preview-before.jpg` · Theatre reply `screens/preview-answer.jpg`

I ran d2×e3 from the first pawn–queen position through the session with a CPU opponent, Russian interface, Court pieces, normal banter, sound muted, seed 44 and a fixed director draw to accept the first script. The first caption appeared at 2,350 ms for a 2,288 ms slow action, 1,533 ms for a 1,493 ms regular action, and 2,317 ms for the 2,288 ms wide shot. In all three the queen and vegetables had already gone. The thumbnail identifies her, but the exchange feels like commentary after the fact. `Session.landed()` calls `Bubbles.say()`. An earlier line or cooldown may also suppress the exchange.

The theatre opens with the setup. The response appears at 47.7% and remains readable when playback ends. Across the 30 stories the time from the reply appearing to the victim reaching half size is 314–670 ms. Each preview ends with 387–557 ms of no victim. [Timing data](metrics.log)

**Scheduling suggestion, unimplemented.** When a story exchange passes the normal gates, reserve it at capture start. Use one quiet, fixed caption in available HUD space, including the actor name or side. Hand off to the retort around 55–60% and keep that line readable after landing. Skip ordinary talk gestures during the capture and avoid duplicate archive entries. Preserve prior captions, serial departures, finales, muted choices and immediate play.

**Tested physical change for P×Q.** The queen accepts a dark zucchini. The beat that sold me was the pawn promptly offering a second one to the audience. That spare is fully grown only during authored time .723–.803. On the slowed clock this means 1,828–1,963 ms in the seed 42 example, while zoom weight recedes from .68 to .39. Slow motion expands this particular joke from 117 to only 135 ms. K×Q has the same problem with its pea, which reappears at full scale for 125 ms during the pullback.

Last row of live comparison `screens/try-live-court.jpg` · Theatre comparison `screens/try-theatre-medieval.jpg` · Phone baseline `screens/phone-spare.jpg`

The trial gives the spare a .563/.640/.802/.895 appearance curve, keeps the camera in until elapsed .81, turns the pawn toward the audience and lowers the vegetable enough to uncover its eyes. The full-scale window becomes 304 ms at slow speed. At elapsed .807 the visible prop area averaged 1,289 → 3,730 pixels across four sets and two seeds. Total turn duration was unchanged. The faster final pullback merits a comfort check, particularly on phones. A conservative first pass could change only the spare's appearance curve and pose. [Prototype](prototype.js) and [measurements](prototype.json)

## 3. Let the knight perform for someone

The knight spends all five captures in much the same high hover. In a crowded position spectators seem to stand directly beneath him. The default carved knight suppresses its inlaid expression, so the instrument carries much of the performance. On a 390 px phone `screens/phone-knight.jpg` the accordion looks like a green block. The artist actually modeled keys and bellows.

Theatre comparison `screens/try-theatre-court.jpg` · Live comparison `screens/try-live-modern.jpg`. Each pair is the same pose, first seed 42 then 43.

For N×Q, N×N and N×R only, open the chest to the audience and let the head turn toward the partner. The trial scales the incoming `pose.aim` by .18, .16 and .26 respectively, adds .56 of the removed bearing to head yaw and compensates for the carved knight's built-in turn during the held pose. Hand anchors and instruments follow. See [trial code](prototype.js). Keep the pancake toss and birch whisk aimed at the target.

| Prop and clock | Theatre width, original → trial | Live width, original → trial |
|---|---|---|
| Concertina .32 | 42 → 68 px | 58 → 78 px |
| Spoons .35 | 42 → 78 px | 58 → 90 px |
| Tea .45 | 22 → 30 px | 23 → 32 px |

Means across two seeds and four sets. Width includes the gap between spoons. **Avoid applying this blindly to the bishop's radio.** Theatre area improved, but live area fell from 1,693 to 1,297 pixels as a foreground pawn obscured it.

## Which silent stories survive?

| Mover | Clearer beats | Where I needed the caption |
|---|---|---|
| Pawn | Hat over eyes, dusting under the rook, second zucchini if caught | P×P looks like a high five or argument. The fly blends into the face. |
| Knight | Pancake missing the plate, birch-whisk swat | Spoons, railway tea, swan dance |
| Bishop | Basket and mushroom cap | Seeds, phone cord between nearly touching cans, mop striking thin air, radio tuning |
| Rook | Tape measure stretching between rivals | Shoe covers look like a flotation ring. Horseshoe, traffic wand and green bundle need a clearer response. |
| Queen | Coats burying the pawn, carousel pole and nesting doll from a good angle | Prompter and clock disappear from some live angles |
| King | Pigeon on a statue, leaves sprouting from a tower | Pillow without a bunk, ambiguous raised fingers, pea gone before the bed springs |

For an extra acting pass, choose P×P. Have the departing pawn point to its own square, ask its neighbour to guard it, step aside and look back. The neighbour should already be sitting on that square, arms folded, staring straight ahead. Hold the displaced pawn's offended look, then shrink it. This turns an ambiguous wave into a betrayal that depends on the chess rule. This suggestion is untested.

## Evidence

 Court  `screens/album-court.jpg` · Festival `screens/album-festival.jpg` · Medieval `screens/album-medieval.jpg` · Modern `screens/album-modern.jpg` show central crops of each theatre poster beside live action at .476. For composition see the uncropped `screens/theatre-SET-ROLE.jpg` and `screens/live-slow-SET-ROLE.jpg`. Each has five sampled poses per capture. In the theatre strips the second column uses the chosen poster time, sometimes later than column three.

[positions.ts](positions.ts) generates legal positions from seeded play. [live.mjs](live.mjs) uses the live Show renderer and selects the interlude flag for coverage. [theatre.mjs](theatre.mjs) uses the actual library. Both covered 30 × 4 cases at default slow speed. Regular speed covered all 30 in Court and Medieval. [clock.mjs](clock.mjs) separately records browser animation frames and caption visibility. Software-rendered Chromium frame counts are machine-specific.

[prototype.mjs](prototype.mjs), [facing.mjs](facing.mjs) and [confirm.mjs](confirm.mjs) are isolated experiments. [metrics.ts](metrics.ts) calculates timing from the authored clock. Run scripts from the project root with Node and `--import tsx` for TypeScript. The normal-speed grid uses `MODE=normal STYLES=court,medieval`. The report describes the reviewed baseline. I did not modify game files or deploy anything.
