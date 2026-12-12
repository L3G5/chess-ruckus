# Writers’ room

## Reading pass

The three supplied Markdown editions in `books_comedy/` informed these choices. The scripts, characters, and examples in this folder are original.

- Scott Dikkers, *How to Write Funny Characters*. Read about character construction and voice, the authority, royal, bureaucrat, romantic, and drunk archetypes, and how to give familiar roles a twist. The piece’s job and secret want should explain its reaction even in silhouette. A knight sees a toast in every clink. An inspector treats the throne like a badly wired rental.
- Scott Dikkers, *How to Write Funny*. Read about subtext, character, shock, absurd physical business, misplaced attention, and revision. The uncomfortable fact here is that sixteen colleagues take a lot of risks for one boss. In a crisis the boss worries about his official portrait. Swearing or a slap should reveal something about the speaker.
- *Funny on Purpose*. Read the sections on taste, the sketch, characters, and stage persona. Give each exchange one concrete premise. Let the audience fill in what just happened on the board. Make it easy to read aloud in a breath and end on the turn.

## Working premise

The game is a terrible summer job. Everyone in the company can see that the leading man is hopeless. Their pay, self-image, and plans for the evening all depend on him surviving.

| Role | What they need | What they do under pressure | Sound of their lines |
| --- | --- | --- | --- |
| Pawn | A permanent position | Pick a fight, find a coworker, talk wages | Confident starts, muttered corrections |
| Knight | Everyone at the afterparty | Toast the wrong horse, try to count straight | Flourishes, affectionate asides |
| Bishop | A scoop | Bless a secret and immediately leak it | Pious opening, appalling specificity |
| Rook | A building that passes inspection | Evacuate, measure, blame the tenant | Clipped notices, deadpan numbers |
| Queen | An audience | Turn an exit into an encore | Musical commands, expensive pet names |
| King | To live to unveil his statue | Delegate the danger, rename his retreat | Royal plural dissolving into a squeak |

## Staging brief

- A scene fits one bubble at a time. A second voice may get the last word. Never make a player wait for the gag to finish.
- The board is the setup. Two pawns face to face can’t go forward or take each other. The funnier answer to a swing and a miss is a job-related excuse.
- Favor rare moves, spectacular upsets, and useful changes of status. Even a funny line gets old if the same knight says it every move.
- Reserve language and cheeky physical business for their respective opt-ins. Give both parties agency in a flirtation. Avoid making a person’s appearance the punchline, especially with a photo attached.
- Preserve identity through captures, drops, and promotion where possible. A genuine callback needs the setup to have played first.

## Implementation and revision

- The public entry point is `index.ts`. Create one `Director` with the initial position or both initial bughouse positions. Stable piece IDs keep the 64 performers in `cast.ts` attached to their original roles through castling, promotion, reserve transfers, and drops. Profile dialogue assumes the original stylized cast. If the costume design changes, review horse, bottle, hat, stage, and building references together with the props.
- `captures.ts` gives all 30 possible ordered taker/victim roles at least five clean choices and a strong-language choice. `rivals.ts` adds 68 named relationships. Their exchanges keep both voices consistent even if the usual winner loses.
- `repertoire.ts` covers opening, movement, returns, adjacent pawns, failed swings, mocking the queen, check, revealed attacks, double check, mate, draws, promotion, en passant, castling, unusual Chess960 castling paths, and bughouse. A missed swing can lead to a rematch or an objection when someone else captures the other pawn. A performer can finish an earlier thought on a later quiet move.
- One scene has up to two beats. The director skips recently crowded turns and never selects the exact same text twice on a continuous game line. Undo clears the director’s memory. The app owns wall-clock scheduling. Speech off can still produce silent stunts. Strong language and cheeky business are separate opt-ins.
- The first pass spoke on 26.3% of simulated plies and occasionally repeated a line later in a long game. Increasing the normal cooldown to three plies, retaining a full set of previously heard lines, and rewriting long or repetitive material brought the normal rate down near 20%. Added a final pass of named relationships and board-aware reactions.

## Verification

Run `node --import tsx work/writers-room/director.test.ts` for the 16 tests. They pass across all Chess960 setups and role capture pairs, with separate checks for content switches, gag continuity, en passant, all promotions, bughouse, check, mate and randomized games. Strict TypeScript checking including unused locals and parameters also passed.

Run `node --import tsx work/writers-room/audit.ts` for a reproducible count, or add `--read` to print six sample game transcripts. The final count was 552 scripts including 185 ordered capture scripts and 68 named relationships. These plus the 64 performers’ four individual spoken hooks provide 1,040 distinct text lines. The longest is 42 characters. The 100-game, 6,918-ply simulation deliberately favored captures and measured opportunities before any additional display throttling.

| Speech | Plies with dialogue |
| --- | ---: |
| Off | 0% |
| Rare | 9.0% |
| Normal | 20.9% |
| Often | 53.5% |
