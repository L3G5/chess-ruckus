# Two pawn rehearsals

I read the three comedy books in `books_comedy` before designing these moves. The sketch and animation chapters of *Funny on Purpose* suggested testing a pair of readable held poses and cutting on the laugh. The section on clumsiness and status in *How to Write Funny Characters* suggested keeping each pawn convinced of his own authority. From the physical humor and subtext sections of *How to Write Funny* I took the idea that the stunt should reveal what is wrong with the institution.

- **Профорг.** The meeting has gone perfectly. Both the speaker and the entire audience are the same man. His turn carries the loud end of his megaphone back to his own ear. He flinches and points the blame elsewhere.
- **Отбор в тяжёлый вес.** The distribution of weight was signed off by the committee. A circus kettlebell flies up effortlessly. A toy-sized one drags the other hand down while the first bell stays aloft.

I kept the moves wordless so the reversal can survive a crowded board or an unfamiliar language.

## Timing

| Routine | Gesture time | Action |
|---|---|---|
| Union rep | 0.239 | The red and cream horn faces the rank. |
| Union rep | 0.315–0.515 | The hand carries the horn under the chin and turns the bell toward the ear. |
| Union rep | 0.535 | Blink, recoil and blame the opposite side. |
| Heavyweight tryouts | 0.327 | The large red bell rolls over the fist. |
| Heavyweight tryouts | 0.375–0.553 | The lifter glances across to the little blue bell. |
| Heavyweight tryouts | 0.719 | The small weight pulls the wrist toward the board. |

These marks use the gesture clock shared by the routine and prop. The hands keep their seeded sides. Both moves scale the existing turn toward the destination so the body stays readable from the starting seat. The path, lift, travel, duration, ordinary landing and variant selection stay intact. One mesh carries the megaphone. Each of the two kettlebells has its own mesh.

## Review

I used the actual game camera on the initial ranks for e4 and the reply ...d5. A previous pass turned the pawn too far away from the near seat and the large weight brushed the plinth. Bringing the gestures into profile and turning the bell behind the wrist fixed those issues. The asymmetric lift reads on the smallest board. The horn's reversal is clearest in the move library and in close-up.

I checked both seats in Chromium on a desktop with a 390-pixel board, a 680-pixel board and a 408-pixel tracking view. A second check used ordinary and enlarged library playback. The phone samples included backward seeking, reduced motion and disabled antics. The photo tests used a synthetic portrait. The sweep sampled four casts, two colors, four seeds, eight head tilts, both portrait modes and 95 gesture marks. No sampled hand or prop vertices entered the photo surface or rim. No props blocked the sampled eye rays or crossed the floor. The furthest sideways prop extent measured about 0.635 squares on the standard board axes. This checks representative poses and views. Perspective overlap with nearby pieces remains possible in a crowded rank or at a custom camera angle.

Run these commands from the project root. Contact sheets go to the ignored local `screens` directory.

```sh
node --import tsx --test work/ru-pawn-weight/weights.test.ts
TILTS=.16,.22,.33,.42,.49,.61,.76,.95 node --import tsx work/ru-pawn-weight/inspect.ts
MODES=phone,wide,zoom SEAT=w,b ACTOR=b SEEDS=42 STEPS=.178,.343,.555,.735 node work/ru-pawn-weight/lens.mjs
LIBRARY=1 MODES=detail,phone SEAT=w SEEDS=43 node work/ru-pawn-weight/lens.mjs
PHOTO=1 MODES=detail node work/ru-pawn-weight/lens.mjs
```
