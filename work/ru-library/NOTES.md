# Move library in Russian

For the library I matched each title and exchange to the movement on screen. In the second capture set the bishop’s gossip grows like the fish in a fishing story. The king collects a tooth with its own little crown. When a pawn imitates the queen, the reply often comes from someone who has already seen the gesture.

I checked both orders of a named encounter and used the original actor names to form headings. A capture label takes the accusative in Russian, so «Пешка берёт коня» and «Конь и пешка» use separate forms. The two original titles “After you” share one key. The en passant animation has its own name in addition to its library entry. The choreography and named-actor gesture files use internal identifiers for poses.

The rehearsal list is in `rows.txt`. The three `.ru` tables use stable clip IDs, ordered piece pairs or a routine, style and cue number. An exclamation point on a cue means that its strong language setting is required. `labels.ts` builds the 228 character, pairing and role labels. The combined dictionary includes 167 distinct additional titles and 372 lines from the 102 second capture scenes and 84 extra physical gags.

From the project root, `node --import tsx work/ru-library/audit.mjs` checks the generated dictionary. Use `--list` for the working list or `--write` to regenerate. The checks in `node --import tsx --test work/ru-library/library.test.ts` passed across 299 original clips in each of four appearances. They measure script coverage and text length. Browser layout and UI wiring are part of the integration work.
