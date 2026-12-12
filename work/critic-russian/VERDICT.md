# A second reading in Russian and English

## Recommendation

Keep all 28 sketches. My first three for a new player would be **На бис**, **Па-де-де** and **На минуточку**. A player who understands a knight’s move can hear the joke in a dance count. Even a newcomer can spot a queue jumper. For a second helping, **На кухне ложечка звякнула** in «Ни огонька» and the late percussion in «Ночные соседи» reward playing with sound. Save «На дорожку» for the end of a run. Its honest answer about being able to come back is the best reason I’ve seen to care which pawn gets promoted.

For captures, try the zucchini that used to have flowers in `pq.0`, the building held together by dust in `pr.0`, the spoons that might wake the cook in `nn.2`, the drop in property values in `br.0`, the potato survey in `rr.0`, the singer tiptoeing in `rq.1` and the doll polling herself in `qq.2`. The weakest stretch is the cluster of missing information around `bq.2`, `qp.0`, `qb.2` and the English `kr.0`. Those are good places to spend a new punchline.

[Alternates](alternates.ts) provides complete replacement tuples keyed by **zero-based** scene line or pair exchange. I would select from them. In particular, the original «Так ты ж чернопольный» has better rhythm than the general-purpose option if the scene can cast that particular bishop. The [stage reading](stages.md) covers every sketch and capture pair. The [earlier repertoire](legacy.md) tracks Russian dialogue and identity concerns in the four previous decks.

## Findings and status

| Priority | Evidence | Smallest useful change |
|---|---|---|
| Definite continuity error | `bq.0` claims the receiver is in the shop. `ru-props/bishops.ts` shows it on stage. `ru-staging/bishops.ts` turns its dial twice. | «Прекрасно. На всех станциях.» / “Perfectly. On every station.” The second station plays the same singer. |
| Factual translation error | In `bn.1`, «грибницу» became “roots.” The joke works without that claim. | “Mind the mushroom patch!” Keep the Russian. |
| Caption budget for this review | Five English source lines exceed 48 characters. `quiet-hours.2` has 49, `curtain-call.2` 50, `roof-leak.3` 50, `anonymous.1` 53 and `screen-test.3` 49. The source audit allows 86. | Shorter lines are in the alternates. No timing or cue changes. These counts do not establish browser clipping. |
| Conditional on casting | A black queen’s stunt double would promote on rank one in `screen-test`. The speaking bishop in `kitchen-duty` and the second bishop in `solemn-oath` claim dark squares. | Use «к превращению», cast both bishops on dark squares or take the colour-neutral lines together. Check square parity independently of the piece’s colour. |
| Conditional on mirroring | In `eye-test`, the code assigns the first hand to the outside arm. Swapping the king’s mark switches that arm. | If the blocking always shows the same side, keep the original. Otherwise use the three «один / другой / первый-то» turns together. |
| Address fixed in both greetings | `ru-classic/captures.ru` row 21 and `ru-library/encore.ru` row bq1 originally addressed a variable actor as «здоров». This can be Nell or Agnes. `ru-library/gags.ru` mock1.court.3 may still imply that both performers are women. | The first two now use «Будьте здоровы». For the third, «За двоих не говори» is optional. |
| Russian idiom fixed | `ru-modern/modern-captures.ru` n.r.1 originally rendered English “under risks” as «Под „Факторы риска“». | «Я в списке. В графе „Факторы риска“.» |

## Default settings

The new sketches and capture exchanges have no explicit language, slur or overt sexual action. `nb.0` has the one line I’d proactively change for the default setting. “Any steamy details about the wedding?” can imply gossip about sex. Russian «пару» plays a clean double meaning. In English, “Let’s clear the air about the wedding.” / “But I just got the steam going!” puts the joke in the room with the birch twigs. `kq.1` is low risk. Naming the pea makes the king’s all-night vigil funnier. A wedding, a marital argument and a proposal in the front row are ordinary story material. Keep them.

I checked the default flags in `src/game/options.ts` and looked through the source labels and the actual lines. This was a script and staging review. I did not audition a running game, measure screen wrapping or test runtime access to optional material.

## Verification

I reviewed the three supplied comedy texts privately, focusing on the chapters on dialogue, revision, scene construction, acting and subtext. The [Russian pass](reading.ru) precedes [English adaptation](reading.en). The test was to hear a plausible want in the first line and catch the contradiction by watching the partner. I read the acting sampler, the capture cue table, the prop code and both cast lists to check what the player could plausibly see.

Run `node --import tsx work/critic-russian/check.mjs` from the root. The check overlays the suggestions in memory. It keeps speaker and gesture columns from the scene, checks tuple cardinality and caption budgets, compares interlude wording against the earlier dictionaries and live material, and checks proposed Russian legacy lines for exact repeats after normalization. The optional `--write` regenerates only this directory’s `alternates.ts`. The [last check](checks.log) records measured results. It does not change anyone’s scripts.
