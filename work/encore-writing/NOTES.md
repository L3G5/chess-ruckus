# Encore dialogue

The second capture routines share one cast of voices across all four sets. A pawn needs wages, a knight has impeccable party manners and unreliable balance, a bishop wants news, a rook enforces rules, a queen expects an audience, and the king always has someone to do the hard part. Each exchange gives both pieces a speaking part. The character marked `other` is the one going off the board.

## Reading and rehearsal

I read relevant passages of the three supplied Markdown books. Scott Dikkers’s *How to Write Funny Characters* informed the choices of what each performer wants and what embarrasses them. *How to Write Funny* informed the work on subtext and misplaced attention. Joe Randazzo’s *Funny on Purpose* informed the decisions to stick to one joke per exchange and cut after the laugh. All dialogue is original.

I worked from the movement plan in [BEATS.md](../encore/BEATS.md), checked the motion code, and reviewed the Festival preview sheets for captures by pawns, knights and bishops. In live games the bubble appears after the action. A line can explain a gesture the player just saw. The other speaker can answer even from offstage.

My favorite is the king admiring the first tooth while the knight asks if they’re done. The king has just realized he needs a pair of cufflinks. The more delicate joke is the knight splashing a bishop. The bishop’s excuse for staying put depends on the head shake also looking like a refusal. I rewrote the first beat to describe the shake because it is easy to miss.

## Verification

Run `node --import tsx work/encore-writing/encore.test.ts`. The four tests cover the full table, the language switch, actual casting through the game director with speech enabled and muted, and duplicate detection across all existing repertoires and performers. A separate check of the library’s script selection and speaker order passed for all 768 combinations of set, language setting and available duet. Neither test renders the browser UI.

The table has 90 clean exchanges and 12 optional strong-language exchanges. The 204 lines are distinct even after ignoring case, spacing and punctuation. The longest bubble has 36 characters. The longest pair totals 64.
