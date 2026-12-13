# Урок вождения

Конь «Назад! Давай назад!»

Пешка «А вы точно учили пешек?!»

The instructor gives exactly the one order a pawn cannot follow. The pupil tries it with the steering wheel. First he leans a little. Then he swings round broadside. Both of them show us their empty hands. The wheel keeps turning and gives a little toot all by itself.

The [opening exchange](../ru-radio-six/radio.ts) means “Reverse! Now!” and “Ever taught a pawn before?!” The instructor points twice, once with the confidence of a professional and once with some urgency. The pupil looks back up at him before she makes the second turn. She ends up one square farther forward.

## Rehearsal

Before staging I read the sketch and status discussions in Joe Randazzo’s *Funny on Purpose*, the bumbling authority and the naïf in Scott Dikkers’ *How to Write Funny Characters* and his treatment of hyperbole in *How to Write Funny*. The [original cxd4 review](../critic-full-cast/REPORT.md) called for a clearer wheel and a full-sized instructor. Giving him the same response at two very different scales made it possible to keep the whole exchange about one bad instruction.

| Action time | Slow clock | Performance |
| --- | --- | --- |
| .155 | .099 | Both hands close on the leather. One finger goes up. |
| .245 to .305 | .162 to .211 | The indicator ticks twice. The red stripe shifts 26° and the instructor follows. |
| .407 | .319 | The finger goes up again. The pupil pulls the rim in the opposite direction. |
| .470 | .427 | She lets go after 92° of travel. |
| .515 | .538 | The instructor swings through 111°. Both sets of palms are open. |
| .565 | .640 | The horn button sinks. He looks back at the wheel. |
| .598 | .688 | His base comes down. He stays full size through .63. |
| .642 | .739 | The red stripe has made a whole turn since she let go. |
| .690 | .785 | The wheel has dropped out of sight. |
| .746 | .831 | The knight is gone. |
| .795 | .867 | She reaches his square and shrugs. |

The pawn and instructor use the [shared promotion clock](../choreography/timing.ts) after .617. The wheel vanishes by .6535, the knight by .6815 and the pawn reaches the last rank at .706. The costume gesture replaces the shrug. The bishop’s hand swings a little wider to clear a portrait.

The [wheel](props.ts) has two meshes. Its centre stays put while the pawn rocks on the edge of her base. Each wrist follows one of two opposite points on the rim, accounting for that rock, the set’s proportions and the steering angle. The free wheel starts with exactly the angular velocity the hands gave it. A red band and two pale collars mark twelve o’clock so a turn remains visible on a phone.

## Local checks

Run from the repository root with the existing dependencies, Chromium and FFmpeg. The probes reuse the [actor factory](../ru-door-knock/model.ts) and adapt the [short speech](../ru-short-speech/) board and geometry checks.

```sh
d=work/ru-instructor
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d"/*.test.ts work/capture-director/captures.test.ts work/choreography/choreography.test.ts work/props/props.test.ts work/ceremonies/ceremonies.test.ts work/ru-pair-foley/score.test.ts work/ru-radio-six/radio.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
DENSE=1 node --import tsx "$d/measure.ts"
OPEN=1 DENSE=1 node --import tsx "$d/measure.ts"
PROMOTIONS=1 DENSE=1 node --import tsx "$d/measure.ts"
bash "$d/proof.sh"
```

The focused TypeScript check and 31 tests passed. The four local tests cover the two turns, release speed, both hands’ actual placement, both draw orders, mirrored views, deterministic seeking, all four promotions and reduced motion.

The [mesh probe](measure.ts) sampled 53,760 paired poses across the four sets, both colours and both camera sides. It uses two viewing angles, seeds 41 through 44, standard heads and synthetic portraits, with open squares or seven neighbouring spectators. No sampled collision exceeded the probe thresholds. From .155 through .47 a finger vertex on each hand always reached the rim. From .52 through the last visible frame the closest sampled finger vertex was at least .2188 square clear.

The [browser pass](review.mjs) rendered 790 frames in 51 sheets and another 383 in six silent clips. The 33 live runs verified the actual landing, role and captured piece removal. The nearest sampled frame edge was 4.8% away on the reversed cxd4 board. Between .25 and .617 the wheel’s shorter projected diameter measured at least 43 CSS pixels in the theatre, 27.9 with live zoom and 14.5 on the wide phone board.

| Local evidence under `screens/` | View |
| --- | --- |
| `final-court-phonemovie-42.mp4` | Ebony theatre, 340 × 201 with one padding row for encoding |
| `final-festival-largemovie-41.mp4` | Enlarged phone theatre, 390 × 614 |
| `final-modern-pinmovie-41.mp4` | Legal 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.c3 Bc5 5.cxd4, 390 × 390 |
| `final-medieval-crowdblackreversephotomovie-44.mp4` | Reversed board with synthetic portraits, …fxe4 |
| `final-medieval-desktopmovie-43.mp4` | Desktop theatre, 632 × 326 |
| `final-modern-desktopquickmovie-42.mp4` | Desktop theatre with slow captures off |
| `finaldesktop-modern-pinreversephotoquick-41.png` | Reversed desktop opening, 716 × 716 |
| `final-court-promotionbishopreversephotoquick-41.png` | Corner capture and bishop promotion |

These are sample checks with local software WebGL. The vertex comparison flags more than two shared cells on a 1/60-square grid. The portrait check allows .002 square at the shell. Fingers intentionally grip the leather and sleeves can brush their own costumes. The probes can miss contact between samples. A foreground spectator can briefly cover the bottom of the wheel in the flipped opening. Physical phone frame rates, real photos and the audio mix remain unmeasured here.
