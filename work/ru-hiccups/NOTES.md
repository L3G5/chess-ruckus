# Икота прошла?

The knight hiccups. The bishop creeps up, folds his arms close and springs into a wide V. The knight tips backwards so far that he can watch the audience upside down. The bishop calmly takes his place. His hands fly out with the knight’s exact hiccup. One palm slaps across his mouth.

| Speaker | Русский | English |
| --- | --- | --- |
| Слон | Икота прошла? | Hiccups gone? |
| Конь | К вам перешла. | You’ve got them now. |

This is the first B×N action in [the capture table](../choreography/captures.ts). It keeps the title *Loose lips* and the `bxn` clip ID. The shared production supplies the lines, sound and camera. The action uses the existing actors and hands.

## Direction

The [critic’s Spanish exchange](../critic-full-cast/REPORT.md) lost the knight in the back rank. In the early phone frame (`../critic-full-cast/screens/m-modern-spanish-779.png`) the bishop’s reaction also preceded the cause. The knight now initiates the exchange. He turns partway to the audience so we can see both hands jump. The bishop leans in and screws his eyes shut before the scare. On the way out the knight’s base goes over his head at full size.

I read Joe Randazzo’s *Funny on Purpose* on timing and vulnerability before blocking. A brief return to composure gives the bishop something to lose. Scott Dikkers’s Bumbling Authority and his examples of a sudden change in status in *How to Write Funny Characters* suggested a proud doctor who can’t save himself. The callback and physical comedy sections of *How to Write Funny* suggested putting just one extravagant fall between two little hiccups.

The first pass (`screens/rough-modern.png`) had the knight’s hiccup in profile. The next pass turned him out and delayed the bishop’s final step to avoid crossing the retreating knight. The first live shot (`screens/rough-live-modern-spanish-w.png`) pulled back before the second hiccup. Holding the lens (`screens/hold-modern-spanish-w.png`) and advancing the mouth gesture helped. The captioned shot (`screens/trial-phone-modern-w-6.png`) still superimposed the knight’s face on a pawn. He now tips into the gap beside the pawn (`screens/spanish-phone-modern-w-6.png`).

## Action clock

The second column shows the playhead with slow captures on. Both clocks leave the scare at halfway. Take variation changes the height of each hop, how close the bishop steps and how far the arms rise. The near hand follows the camera side selected for the move. Both actors use the same `hic` function.

| Action | Slow clock | Beat |
| --- | --- | --- |
| .216 | .141 | The knight’s eyes shut on the first hiccup. His hands peak at .222. |
| .454 | .394 | The bishop winds down into a tight crouch. |
| .500 | .500 | The bishop throws both hands up. |
| .512 | .531 | The knight leaves the board. |
| .580 | .663 | The base swings up. |
| .632 | .728 | The knight is nearly vertical upside down and still full size. |
| .650 | .747 | The exit begins. The knight still has about 90% scale at .672. |
| .761 | .842 | The knight disappears. |
| .795 | .867 | The bishop lands on the destination square. |
| .833 | .893 | The bishop catches the same hiccup. |
| .875 | .921 | His near palm covers his mouth. His eyes glance aside. |
| 1 | 1 | The bishop is exactly at rest on the captured square. |

The tip rotates the knight around a point .496 squares above the foot. The arc compensates for the standard inverted pose correction. A higher flight on busy boards lets the base rise above the neighboring hats. The crowded Fantasy bishop turns his shoulders to open one arm, then tucks his near elbow in for the landing. A portrait changes the clearance around the muzzle, scarf and fingertips.

## Rehearsal checks

- The action and test files passed strict TypeScript checks. All 14 tests in [the focused suite](hiccups.test.ts) and [the choreography suite](../choreography/choreography.test.ts) passed. They include the ordinary and reduced paths, the single backward tip, the two clocks, mirrored hands, seeded variation, short and long diagonals and the exact rest poses.
- [Live board checks](live.mjs) use the legal Spanish line `1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6`, Black’s `4...Bxc3+` in the Nimzo-Indian and five constructed positions. The latter include a ring of pawns, a dense group of tall pieces, a black bishop in traffic, a seven-square diagonal and a corner capture. Each position was checked from both seats in four sets, first as cast and then with synthetic portraits. The 112 runs checked the final square and removal of the knight. Across 5,040 samples the nearby mesh screen found no new intersections. A second Medieval pass confirmed the final adjustment for the beard (`screens/beard-board-phone-medieval-w-10.png`).
- [Portrait checks](portraits.mjs) exercise a synthetic B, N or both, with two takes and both camera sides. All 4,848 samples, including both endpoints, passed the portrait shell check. The Ebony bishop’s own collar, which already sits inside its brass portrait setting at rest, is excluded from the shell check.
- [Contact measurements](contact.ts) compare visible triangles in .007-square cells along the line of travel and check the floor. Hand-to-head measurements use the line from the center of the head toward the palm. The mouth gesture is an intentional overlap on screen. The smallest measured separation between actors was .002 squares. The palm at .875 measured from .003 squares into the surface to .080 in front of it. The wider spacing keeps the forearm clear of the brass portrait frame.
- [Spanish screenshots](spanish.mjs) use the actual local board and the Russian exchange. The 390 × 844 phone and 1280 × 840 desktop runs have both seats and all four sets. The Modern knight at .632 occupies about 70 × 96 CSS pixels on White’s phone and 164 × 225 on desktop with captions. The bishop’s hand remains readable even as the lens pulls back.
- The [library check](library.mjs) scrubs the real playhead. The older numbered link `line=0` keeps its original dialogue. The unnumbered link with take 42 selects the featured Russian reading. Take 43 has the alternate microphone exchange. The featured enlarged phone (`screens/featured-phone-large-modern-full-1.png`) and desktop (`screens/featured-desktop-large-modern-full-2.png`) screens show the two lines.

## Review frames

The contact sheets below use the Russian game and the numbered library link. See the featured phone close-up (`screens/featured-phone-large-modern-full-2.png`) for the punchline and the synthetic portraits (`screens/final-portraits-festival.png`) for the glove clearing the frame.

| Set | Board, White | Board, Black | Library | Enlarged |
| --- | --- | --- | --- | --- |
| Ebony | Phone (`screens/spanish-phone-court-w.png`) | Phone (`screens/spanish-phone-court-b.png`) | Phone (`screens/ui-phone-court.png`) | Desktop (`screens/ui-desktop-large-court.png`) |
| Fantasy | Phone (`screens/spanish-phone-festival-w.png`) | Phone (`screens/spanish-phone-festival-b.png`) | Phone (`screens/ui-phone-festival.png`) | Desktop (`screens/ui-desktop-large-festival.png`) |
| Medieval | Phone (`screens/spanish-phone-medieval-w.png`) | Phone (`screens/spanish-phone-medieval-b.png`) | Phone (`screens/ui-phone-medieval.png`) | Desktop (`screens/ui-desktop-large-medieval.png`) |
| Modern | Phone (`screens/spanish-phone-modern-w.png`) | Phone (`screens/spanish-phone-modern-b.png`) | Phone (`screens/ui-phone-modern.png`) | Desktop (`screens/ui-desktop-large-modern.png`) |

## Repeating the checks

Run these from the repository root. The scripts use the local browser and FFmpeg. Rehearsal images stay in `screens/`. Logs and working drafts stay in `.cache/`. A local Vite server keeps its cache in `vite-probe/`.

```sh
mkdir -p work/ru-hiccups/.cache
export TMPDIR="$PWD/work/ru-hiccups/.cache"
node --import tsx --test work/ru-hiccups/hiccups.test.ts work/choreography/choreography.test.ts
node --import tsx work/ru-hiccups/contact.ts
TAG=final-live node work/ru-hiccups/live.mjs
TAG=final-photos PHOTO=1 node work/ru-hiccups/live.mjs
TAG=final-portraits SHOW=1 node work/ru-hiccups/portraits.mjs
node work/ru-hiccups/spanish.mjs
LEGACY=1 node work/ru-hiccups/library.mjs
QUICK=1 node work/ru-hiccups/library.mjs modern
```

These are software-rendered Chromium views at device scale 1. Early phone captures wrapped the last letter of Портвейн onto a new line. The [caption checks](../ru-labels/NOTES.md) cover the fix for this and the rest of the company. The collision checks sample poses and nearby surfaces. Between samples, during a manual camera orbit or with another arrangement of spectators, silhouettes can cross. A side-on portrait can be nearly edge-on while its owner turns. Physical devices and listening tests were outside this movement review.
