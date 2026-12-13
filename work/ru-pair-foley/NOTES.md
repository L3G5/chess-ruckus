# What gives the game away?

The first rap is too polite. The rook leans closer. Now one wooden knock gets a squeal out of a hinge. A rook with room to fall gets a second landing. With neighbours in the way, shorten the swing and leave that thud out.

The dance starts on a bass pluck. The bellows answer twice. The heel turns and the music gives way to a hiccup. The signature uses four nib strokes, then the second panel unfolds. A square wooden knock in the middle of either of those routines would obscure the joke. Ordinary piece sounds still work with antics switched off.

[The score](index.ts) gives each hit a place on the motion clock. The mixer compensates for the measured attack of both timbres and the slower clock around contact. The longer of the Russian and English captions sets the minimum time to hold the setup. A language change keeps the clock steady.

* [Timing and level tests](score.test.ts) measured the strongest ten milliseconds of the dry samples and auditioned the stereo bounces numerically. Across the first three pairs, 144 mixes peaked at 0.485. Whole-clip RMS ranged from 0.0087 to 0.0396.
* [The browser test](../russian-comedy/duets-browser.mjs) runs the player at four rates and compares its actual stereo source to an independently rendered score at ten-millisecond intervals. All four cases in each of Chromium, Firefox and WebKit matched locally. Hardware playback latency is outside this comparison.
* For an audition run `node --import tsx work/ru-resume-audio/listen.mjs pxr qxn kxq`. The two characters speak in subtitles. The audio carries their actions, with no recorded speech or remote samples.

## Five more captures

The [score](index.ts) follows the tightening strap and broken clasp, a turnstile that clicks faster, the queen's wave and stop, the two hiccups, and a speech with two distinct paper claps. The second hiccup uses the same sample and pitch from the other side of the picture. The last ribbon flick happens at .6535 when the pawn promotes and .69 otherwise.

The full score check measures 384 stereo mixes. Peak amplitude was .485 and typical level ranged from .0087 to .0492 RMS. Controls for comedy, audio, reduced animation and speed use the same score as the live board. The five new examples played in Chromium, WebKit and Firefox at speeds from a quarter to one and a half times normal. The captured sample buffers matched the computed score.

### Six new scores

A double turn signal, a stubborn bulb horn, the noise of a heartbeat in a brick wall, a lamp cutting out, an amplified whisper and the bubble in a level give the second character a timing cue. The golden ring makes two different sounds as the fit changes. The [new instruments](radio.ts) are generated in the browser from the take seed. `node --import tsx work/ru-pair-foley/attacks.mjs` finds each instrument's loudest 10 ms window to line it up with the movement.

The sweep across 672 stereo mixes reached a peak of 0.485. The [six library readings](../russian-comedy/radio-browser.mjs) compare both rendered channels with the computed score at four playback speeds. Chromium matched to within one part in a million in all six.

## The final ten pairings and the stamp

The [music hall](house.ts) uses separate notes for the queen’s tuning fork and the bishop’s answer. The audience hears two voices even if both performers keep quiet. The ruler has its own metal hinge and wood-on-wood snap. There is a switch for the reporter’s microphone, the muffled thud of a hand over it, a spring in the usher’s chair, a falling balcony and a conspicuously loud request for silence.

In the [royal scenes](royal.ts), the glass rim rings just before the metal lid grips. A window blind unrolls and springs back with a different pattern of clicks. For the king’s ride the leather compresses under him, then a rising whistle follows him into the air. The pawn tries to cover a crown whose ornaments keep clinking. The [time clock](ink.ts) combines a heavy wooden knock with rubber, trapped air and a wet pop on release.

The 25 scored pairings passed 1,200 stereo checks in four playback modes. Measured peak amplitude reached .491 at most. Running `node --import tsx work/ru-pair-foley/attacks.mjs paper` picked up a roughly three millisecond offset in one take of the paper sound, now corrected in the motion score.

## Two shifts or a place in the queue?

In one six-ply opening a [first-time player](../critic-first-night/NOTES.md) saw three pawn captures in succession and thought the joke had repeated. Give each version a distinct rhythm, object and contact.

- For the high five, a glove fakes low and a pair of cupped palms makes a short pressure pop. The incoming pawn keeps one hand raised. A little cork and an ascending squeal follow the departing pawn.
- The [pay slip](../ru-payroll/NOTES.md) gets two hollow fist counts, a reveal and two paper flicks. One edge cracks before the body of the slip flexes. The rock rolls away on a string of shrinking ticks.
- In the [queue](../ru-queue/NOTES.md), brass posts clank, a pocket watch ticks twice, the waiting pawn slips aside and the other one hops over the rope. The cord twangs sharply a moment before the winner folds both arms.
- [Seven synthesized sounds](pawns.ts) replace the common wooden knock on these three scenes. Use `node --import tsx work/ru-pair-foley/attacks.mjs` to check the accents. The [mix tests](score.test.ts) cover 1,248 first takes and 96 extra takes for the payroll and queue, including checks that en passant and reduced motion stay separate. Browser energy checks compare both channels against the offline mix on a 10 ms grid. [Twelve phone frames](../../docs/three-pawns.jpg) come from `node --import tsx work/ru-pair-foley/three.mjs`.

## The last sip

[All thirty pairings](index.ts) now have dedicated first takes. [The new voices of their props](matinee.ts) range from an enormous inflated glove down to a single plucked petal. An open microphone chasing a ducking pawn picks up the thump through its casing just as the grille touches the board. Keep the gap between .4 and .6 of the toast for glass alone. The last gulp begins at .602 and the hiccup follows it. Promotion allows the foam hand to shrink before the pawn changes clothes.

On the second take, the [line and float](../ru-riverbank/NOTES.md) fly up as the reel locks into place. Each wet flick is a chorus of ripples. When the [rook gains two floors](../ru-twirl/NOTES.md) the second lock goes up in pitch and the chime sounds. [These instruments](balcony.ts) and the first takes are generated locally with two deterministic versions each.

The [mix test](score.test.ts) rendered 1,536 performances including the new second takes. Peak .490, whole-clip RMS .0087 to .0492. It checked the energy peak of each marked sound on each side of the change to slow motion. In Chromium, Firefox and WebKit [the first takes](../russian-comedy/matinee-browser.mjs) kept their timing at .25×, .5×, 1× and 1.5×. [The second takes](../russian-comedy/balcony-browser.mjs) include the revolving dance and the phone vote. Device and Bluetooth latency remain outside this check.

Render [the first four scenes](../../docs/matinee.jpg) with `node --import tsx work/ru-pair-foley/matinee-proof.mjs`. To [see both encores](../../docs/second-takes.jpg) run `node --import tsx work/encore-writing/proof.mjs`.

## Ground control and the perfume counter

[The pilot](../ru-marshaller/NOTES.md) mistakes a landing signal for a friendly wave. The two hollow wands click together at .404 before the downdraft flattens the marshaller and a spring in the tile opens at .561. The radio hears someone tapping on the ground at .847.

[The queen](../ru-perfume/NOTES.md) squeezes the bulb twice at .317 and .439. The second spray lasts longer. The horse sniffs and runs. Two light steps outrun the cloud but the last five petals catch up.

The [four new instruments](runway.ts) were measured at both pitches before assigning the contacts in the [second takes](second.ts). Across 1,632 mixes, peak .490 and whole-clip RMS .0087 to .0492. The eight recordings produced in each of Chromium, Firefox and WebKit matched the score at 10 ms intervals. See [the four scenes](../../docs/second-takes.jpg).

## The fairground

In [One sugar lump](../ru-sugar/NOTES.md) the first sound is a friendly offer. At .496 one lump becomes a mouthful of crumbs. The mitten unravels up to .592, the knight lets go and the thumb has its own little heartbeat at .84.

The [wind-up sermon](../ru-clockwork/NOTES.md) takes two half turns, one church bell and a second one that follows the pawn home. On the [height gauge](../ru-gatekeeper/NOTES.md) the jack rises in two stages. After the big thump the rook briefly gets back up. A small thump answers.

Eight [new instruments](fair.ts) have two synthesized takes each. The timing checks now exercise 1,776 mixes. Peak .490, whole-clip RMS .0087 to .0492. Chromium, Firefox and WebKit all played six examples at the expected speed and with the same left and right channels as the test score. Search for “варежка пластырь”, “clockwork alarm” or “seesaw gauge”. Try [the checks](../russian-comedy/fair-browser.mjs) or use `node --import tsx work/ru-pair-foley/fair-proof.mjs` to [make the contact sheet](../../docs/fair.jpg).

## The camera, the canopy and the gate

[Staff photo](../ru-staff-photo/NOTES.md) opens the [bellows](portraits.ts). A mechanical canary sings two notes while the sitter picks her best side. The lens swallows her at .588 and the rubber rollers feed out a square print. Measured the existing shutter again after the timing test flagged an impact five milliseconds away from the flash. Both takes now peak at .500.

[The air show](airshow.ts) has a propeller, a whistle that changes pitch as the wing goes past, a great flap of silk and two stirrups going taut. The two knocks at the end are the knight landing and the instructor slapping his own forehead. On the [drawbridge](fortress.ts) the hinge really is B♭3. Both takes get their own scratch, with random pitch disabled for that note. A regression check compares its energy to A and B on either side. The loose key tinkles again at .854.

All 62 focused checks passed. The two line edits following the first run corrected the shutter and removed redundant words already in the bridge title. The 1,920 stereo mixes peaked at .490. Six [browser plays](../russian-comedy/stunts-browser.mjs) per engine matched the reference mix in Chromium, Firefox and WebKit. They span .25× to 1.5× and use four sets in two languages.

## Wet hats and red boots

The knight has [two more numbers](../../docs/ponies.jpg). In [the splash](rain.ts), each bubble rings a little higher as it shrinks. The two cubes land differently, a heavy strike in the hat and a little clink in the hand. In [the parade](parade.ts), each boot lands in two parts. A plucked note under the brass marks the instant the heel catches the carrot. The last bite breaks the core first, the fine strands next.

The [browser run](../russian-comedy/ponies-browser.mjs) matched both channels in Chromium, Firefox and WebKit. The four rates ran from a quarter speed to 1.5×. All four sets and both languages were covered. Both drawings of each sound have a separate measured attack. Across 2,016 stereo mixes the highest peak was 0.491 or less. The theatre framing check found zero cropped body bounds in 27,216 sampled poses and zero cropped endings at three extra aspect ratios.

## The hotel desk

Twenty-nine marks for [the three bishop acts](../../docs/bishops.jpg). In [the pillow ride](pillow.ts) a two-note chime interrupts the ticking. The bishop’s snore ends in a little whistle. [Two bishops at reception](concierge.ts) can ring the same button in two different keys. The third bow goes so low the actor’s face mutes the brass. The spring comes loose, and the last chime comes from the other hat. In [the newspaper](newsstand.ts) the pages keep hitting the tube as the paper tumbles through the air. Listen for a second, much smaller launch in the cartoon.

The [browser check](../russian-comedy/bellhop-browser.mjs) samples both audio channels at ten-millisecond intervals across four speeds, both languages and all sets. Chromium, Firefox and WebKit agreed with the scores. All 2,160 offline combinations stayed below 0.501 peak. The fast captures still land each hit within six milliseconds of its gesture.

## Two beeps in A

A [sneeze](rose.ts) interrupted by a squeak needs just a moment of relief before the second breath. The [coach’s whistle](whistle.ts) gives two identical calls in different keys. On the third, the captured pawn bouncing around inside interrupts the tone three times. The [waltz](valet.ts) starts with two reversing beeps in A. The traffic cone plays the bass line. The player on the ground tries to copy the knight in the air, racing through the same three beats in about half the time.

The [browser check](../russian-comedy/reeds-browser.mjs) compared both channels of all three performances on Chromium, Firefox and WebKit. All four casts, both languages and rates from ¼× to 1½× were included. Searching in Russian and English found the new props. The 2,304 offline mixes peaked below 0.501. Thirty-two seeds held the pitches of both bars. [Twelve frames](../../docs/reeds.jpg) show why the whistle changes its tune.

## A penny for the cheap seats

Three hands, three different sounds. The [pennies](refund.ts) land on an outstretched hand, choking the last coin’s ring. The enormous fourth coin gets two falling pitches that arrive separately. The cap of the [screw](carton.ts) scrapes in short bursts. After the customer disappears, the mechanic produces the same sound, lower, as if it came from under him. The two claps for the [red carpet](rug.ts) come from one pair of gloves. A rustle of fringe answers the last little wave.

The first full-speed run exceeded our RMS limit on the giant penny (0.04529 at seed −789, full right). Lowering the ring, two taps and first coin left it at 0.04259. I lowered the rug and both claps slightly as well. The 73 focused checks now pass. The stereo sweep covered 2,448 cases with a 0.500 peak. [The browser exercise](../russian-comedy/red-carpet-browser.mjs) matched both channels in Chromium, Firefox and WebKit at four speeds. [Here are the three takes](../../docs/rooks.jpg).

## The empty theatre

[Three takes with the queen](../../docs/regents.jpg) use a different acoustic space each time. For [the ovation](ovation.ts), we hear one polite clap. Then the cupped hand gives the balcony a turn and the echo comes back. In Ebony and Fantasy the pawn catches a vibrating chandelier. The camera shutter belongs to 21st century. Two creaking doors open in Medieval. Each prop gets its own timing, on the board and in a replay with the chosen cast.

[The silent film](screenTest.ts) starts with a sprocket and a little answer from the gate. The director claps two strips of maple together. A string section swoons, a pluck checks whether anyone noticed. On the third clap the bishop gets to direct. In [the housework](housework.ts) the two actors pop their cuffs to show off their biceps. The sound of lifting the tower takes just a fraction of the time devoted to mopping the square.

Two working names were already taken. I kept the existing `matinee` sounds and `skid`, named the new ones `screenTest` and `soapSkid`, and measured the new skid again. The 2,592 stereo renders peaked at 0.5035. [The player](../russian-comedy/regents-browser.mjs) matched the score in Chromium, Firefox and WebKit. All four casts were tested for the pawn and the [timing checks](score.test.ts) also reject a stray shutter or chime from a different set.

### Two by two

For the [mirror](reflection.ts), each of the first two music-box notes has an identical twin across the stereo field. The fifth note has no twin. That’s the wink. The sneeze blows the whiskers from right to left or the other way round depending on the camera. For the [royal tailor](molar.ts), a sleeve snaps before each tooth pops. The enamel hits the buttonhole before the clasp closes. A third pair of strokes comes from the [pedal](pump.ts). The squeal of air losing pressure changes pitch with the pawn’s attempts to steer.

[The player](../russian-comedy/jewels-browser.mjs) matched the prepared score in both channels in Chromium, Firefox and WebKit. The full mix sweep covered 2,736 renders with a peak below .504 and RMS from .0087 to .0505. The new equality check will fail if random variation makes the queens audibly different before the wink.

### A hiding place and one note

In [hide and seek](../ru-counting/NOTES.md) the king counts with two little pops. The same pop, pitched up, gives away each peek. Four legs hit the floor in quick succession. The desk hops as the bishop whispers, the velvet blind drops and the same four legs come down around a different person. Listen to who gets the last pop. [Desk sounds](desk.ts) and [score](second.ts).

[The royal budget](../ru-budget/NOTES.md) gets one piano key. The penny and the king’s string each have a sound. The rest of the budget goes on a snore. The [synthesized key](recital.ts) has three unison strings centred on 784 Hz and a short, noisy hammer strike. After the strike, the strings repeat a complete 125 ms waveform until the cover closes. A seek in the middle resumes from the elapsed sample. [Tests](../ru-resume-audio/audio.test.ts) measure the decay, pitch and release at four speeds with and without slowdown. The last 18 ms damp the note. Brief room reflections are allowed.

The 2,832 stereo renders peaked at .5035 or below, with RMS from .0087 to .0505. The [browser test](../russian-comedy/curtain-browser.mjs) used six games of make-believe in two languages, all four sets and speeds from ¼ to 1½. Ten-millisecond bins in both channels matched the prepared audio to six decimal places in Chromium, Firefox and WebKit. [Eight frames from the two phone previews](../../docs/curtain.jpg).
