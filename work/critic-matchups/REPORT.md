# Which captures read without a title?

This review predates the [first three revisions](../../docs/three-captures.jpg). Rehearsal shots and timing logs stay in the local work folder.

The strongest first action is the pawn high-fiving a pawn. You can see both hands agree, the smaller player launch, and the winner look at the hand responsible. On the same phone the queen taking the knight looks like two people backing out of a high-five. The promised dance dip is hard to find even in the enlarged viewer.

## Highest return changes

| Pair | What I could see | Physical change to test |
| --- | --- | --- |
| Queen takes knight (`screens/m-modern-qxn.png`) | At 48% (`screens/enlarged-480.png`) the queen lifts an open hand and the knight holds his hands near his chest. At 64% (`screens/enlarged-640.png`) the two nearest hands are still about 40 CSS pixels apart on a 390-wide screen. By 73% (`screens/enlarged-730.png`) the knight is visibly smaller. I read an awkward greeting. | Plant the queen, let the knight present an elbow, then join hands on the camera side. Swing both torsos into one low diagonal. Hold that picture at full size for a beat. She spots her public and steals her supporting hand back for a wave. He keeps dipping. |
| Pawn takes rook (`screens/m-court-focus-pxr.png`) | My initial six samples missed the tap. In a closer sweep the fist reaches the rook around 43%, then pulls away. The rook stays nearly vertical until 58–60%. Medieval (`screens/d-medieval-pxr.png`) makes the gap more obvious. | Let the first knock pull the rook's ear towards the pawn. Make the second knock stop against the brass badge. Hold the bottom rim to the square as the whole tower hinges open. Have the pawn duck through and look back at the new doorman outside. |
| King takes queen (`screens/m-modern-kxq.png`) | The king shows two empty hands. The queen waves a finger and rises. None of the five clean exchanges I checked in Ebony (`court-dialogue.json`), Medieval (`medieval-dialogue.json`) or 21st century (`modern-dialogue.json`) established an autograph. The coin scene (`screens/phone-live-e1f2-971.png`) was much clearer even on a crowded board. | Put a cream card across his two hands. Let her take possession of it with a grand signature stretching off the edge. As she follows her flourish offstage, he carefully blows the ink dry. Preserve the signing gesture in a clear side view. |
| Knight takes rook (`screens/m-court-focus-nxr.png`) or queen (`screens/m-court-focus-nxq.png`) | Both hang above an upraised arm for much of the same middle third. The small difference in the hand on the far side disappears first on a phone. | Give the rook a stop arm straight across the flight path and let it swing around like a turnstile, taking him with it. For the queen, descend to her gloved hand and lift her a little. She releases it to wave with both hands. Keep the crown level even as she loses her seat. |

The physical problem is concentrated in the shared middle and exit. In `work/choreography/captures.ts`, the shared meet peaks over authored time .463–.509. The clock in `work/choreography/timing.ts` stretches that held pose around the midpoint. For the queen and knight the authored dip peaks at .589 while retirement starts at .563. Let contact, weight transfer and separation each have a distinct silhouette before the defender shrinks. A longer overall runtime would also extend the weakest holds.

The camera cannot establish support where two hands never meet. On the human sets the bases hover while the upper bodies negotiate. A fixed supporting edge, shoulders responding to weight, eyes following the last point of contact and a short recovery would make those figures feel more substantial. Keep the pawn's camera flash (`screens/m-modern-pxq-encore.png`), zucchini transfer (`screens/m-modern-pxq-story.png`), queen's petal (`screens/m-modern-qxp.png`) and knights' raised cups (`screens/m-modern-nxn.png`) as reference cases.

## Voice, timing and sound

These are proposed new lines. Each assumes the physical change in the table above. Let the defender finish the question before the surprise.

| Speakers | Русский | English |
| --- | --- | --- |
| Rook, then pawn | Кто там? / Теперь вы. | Who’s out there? / You are now. |
| Knight, then queen | Вы меня подхватите? / На бис. | Will you catch me? / On the encore. |
| Queen, then king | На чьё имя? / На ваше. Это пропуск на выход. | Who shall I make it out to? / Yourself. It’s your exit pass. |

In the existing modern dance, the Russian reply about the knight already swaying suits the tipsy performer and the dip. In the Ebony version the dialogue about eaten flowers asks me to look for a flower that never appears. A prop-free, self-important queen works if she leaves her partner dangling to answer an imaginary ovation.

I reviewed sound scheduling in `work/foley/score.ts`, lines 367–412 and 461–486. Nearly every capture gets a wood knock at .50 with gain .277, in addition to its specific cues. This gives the pawn and rook a third knock after the two authored at .293 and .451. The dance also gets that midpoint knock over a glass sound and a hiccup. Test a silent release for the dance and preserve only the two real knocks for the door. Keep a paper rustle and a broad pen stroke for the autograph. I inspected the cue definitions and did not audition the recording. Gain alone does not determine perceived loudness.

## Finding the alternatives

Another take (`screens/en-dice.png`) and Ещё дубль change the people or text within the same routine. Three taps in a row kept the pawn and queen at 05/15 on both devices. Compare (`screens/en-compare.png`) and Сравнить then advanced 10/15 → 15/15 → 05/15, moving from a curtain call to a camera to a zucchini and back. The desktop (`desktop-controls.json`) and phone (`phone-controls.json`) logs show each selection. Five or six line variants can make the counter look like a count of physical gags.

For captures, put **Next scene · 1/3** or **Ещё сцена · 1/3** by the pair. Keep the T shortcut and compare-while-paused behavior. Give the dice a tooltip indicating that they vary the cast and reading. Show the physical scene count separately from the speech count. At 390 pixels, check the full Russian control and the short title at the same time.

The phone settings (`screens/phone-settings.png`) already make slow captures and automatic close-ups separately selectable. In a local game I saw both actors during the bouquet (`screens/phone-live-h4f2-888.png`), the loose petal (`screens/phone-live-h4f2-1424.png`) and the king's offer (`screens/phone-live-e1f2-971.png`). The camera returned to the board (`screens/phone-live-e1f2-2895.png`) with the reply still readable.

## Evidence and limits

I read the local Markdown books before sampling. *Funny on Purpose* informed the single visible premise and reaction test. *How to Write Funny Characters* informed the different wants and rhythms of the two players. *How to Write Funny* informed the test of whether the audience can infer the motive from one small misplaced concern.

I used the local Vite server on 127.0.0.1, Chromium, and standard library and board inputs. I reviewed canvas-only strips first, then full screenshots, scripts and implementation. The frame index (`runs.jsonl`) records 78 passes and 582 sampled positions across 30 standard pairings and 12 alternate routines. Ebony had all 30 standard pairings on desktop. Further passes cover Ebony on phone, Medieval on desktop and 21st century on phone. The initial six positions were 18, 34, 50, 65, 77 and 87 percent. The closer phone sweeps used 28, 43, 47.5, 51, 54, 56, 58, 60, 62, 67, 71 and 74 percent. The public replay and language controls supplied dialogue for 19 routines in each set. The local same-device game used 1. e4 e5 2. a3 Qh4 3. a4 Qxf2+ 4. Kxf2.

In one replay each of the pawn versus rook and the two alternative pawn versus queen scenes, the median intervals between observed animation callbacks were 90, 113 and 104 ms at 1280 × 840 (`desktop-timing.json`), and 32, 36 and 42 ms at 390 × 844 (`phone-timing.json`). These observations are specific to headless software rendering in a shared workspace. They measure callbacks, which may differ from frames presented by a physical device. The most important holds should remain readable across several such callbacks. I did not measure GPU hardware or network play.

Scripts in this folder include `serve.mjs` for Vite, `view.mjs` for an interactive local-only Chromium page, `sample.mjs` and `rows.sh` for contact sheets, `words.mjs` for exchanges, `playback.mjs` for controls and timing, and `board.mjs` for local play. Screens are local review artifacts and ignored by git.
