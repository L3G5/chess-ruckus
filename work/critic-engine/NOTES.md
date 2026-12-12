# Adversarial engine review

I played both sides through the same rules and search used by the workers. I used short games, exact positions and independent reply enumeration. These measure chess behavior in Node. Browser interaction, audio and visual timing are covered separately in the gameplay review. Search times vary by machine.

## Losing a winning mate

High priority. In the bughouse position `6k1/5ppp/8/8/3q4/8/6PP/3R2RK[BNRn] w - - 0 18`, Hard found R@e8+ with a score of 29,995. Later search bounds kept increasing the score past the engine's maximum of 30,000. With seed 31 at depth two, the CPU ended up playing R@e7 and allowing N@f2#. A negative random preference tightened the search window even though the final score ignores that preference for mating moves.

Keeping the original window for negative preferences fixed the error. Across seeds 31–40, Hard allowed immediate mate in 8 of 10 runs before the correction, Medium in 7 and Easy in none. All three allowed zero immediate mates after the change. Medium and Hard found scores of 29,995 on every retest. The engine team incorporated the fix and a regression test.

I also replayed these positions from generated games. For each old and new move I enumerated every legal reply and all the possible immediate checkmates after it. Only the new moves forced mate in two.

| Game | Seed | Previous move | Winning move |
| --- | ---: | --- | --- |
| Chess960 | 1765717563 | Nb1 | Qg5+ |
| Chess960 | 1152624223 | Ka2 | Qd7+ |
| Classic | 4065514463 | Qc8+ | Bf8 |
| Classic | 3882395821 | Qc5 | Rg1 |

## Rook against a lone king

Medium struggled to convert `8/8/8/8/3k4/8/8/K6R w - - 0 1`. Even with the mate correction, Medium won 4 of 12 games here. The rook often shuffled along the seventh rank while the defending king moved between d6 and e6. A queen from the same square converted all 12 baseline games.

The evaluation in `rook.patch` rewards reducing the defending king's available rectangle, driving that king to an edge and approaching with the stronger king. It applies only to king and rook against bare king in Classic and Chess960. The engine team incorporated this change. On 80 random legal positions with White to move and the white rook present, Medium improved from 52 wins to 80 and Easy from 38 wins to 79. The mean Medium game shortened from 51.9 to 22.3 plies. Medium converted all 12 repeats of the original position and all 40 games against the original defender. A final run against the updated shared source also won all 80 random positions. These empirical samples cannot establish perfect play.

## Short bughouse searches

A separate lower-priority risk appears with crowded reserves. With less than two complete plies, tactical search can miss quiet mating replies. Two examples on Medium and Hard at depth one are B@d5 Qc8# and Bxa1 Rc8#. The latter position offered 23 alternatives avoiding immediate mate. `guard.ts` contains the exact two boards and seed for each case.

The safeguard in `guard.patch` looks for a safe alternative only when the bot has completed less than two plies in bughouse and its chosen move gives up mate immediately. The engine team incorporated it. Both the isolated test and the final shared source found B@a5+ and Bxd2+ respectively. On the local sample of 292 shallow searches, checking the chosen move and looking for a backup where needed took around 0.06 ms at the median and at most 1.65 ms across the original run and retest. Those times are observations rather than a guaranteed bound. Only 3 of 242 shallow decisions at a deliberately reduced 36 ms budget missed an available defense. None of 50 shallow decisions at the default Medium and Hard budgets did. A delivery arriving after a move can create a new threat, so the review evaluates the opponent's reserve at decision time.

## Play and record checks

Before the changes, eight games with Medium White against Easy Black ended in six wins for Medium and two games still running at the 104-ply cutoff. In six Chess960 games at 40 ms per move, all six were still running at the cutoff. Eight games with only the bughouse partner board moving at 36 ms produced two mates within 116 plies. Across eight alternating two-board games at that budget, six reached mate within 128 plies. At the default budgets, four Medium games and two Hard games with alternating boards produced two mates and four games still running after 130 plies. No opening draw, indefinite search or repeated position beyond the second occurrence appeared in this sample. Hard's longest observed move took 510 ms. Simulated alternation does not model the exact timing of two independent humans.

I exported one game from every Chess960 starting index after up to 18 plies, prioritizing all available castles. There were 773 castles in total. Full undo and redo preserved every game record. The local Python chess reference independently parsed all 960 exports and agreed on the starting number and exact final FEN.

Fifty randomized bughouse matches included 1,824 transfers and 1,421 drops. Undo and redo preserved the two complete snapshots, result and move record. Replaying the interleaved board labels and SAN recovered both final FENs. This checks the move text internally. It does not certify compatibility with all external BPGN readers.

## Reproduction

Run from the project root. Intermediate game logs and generated comparison modules live in the ignored `runs/` subdirectory. The Python PGN check uses the optional local reference described in `work/chess/NOTES.md`.

```sh
node --import tsx work/critic-engine/probe.ts
node --import tsx work/critic-engine/standard.ts
node --import tsx work/critic-engine/smothers.ts
node --import tsx work/critic-engine/endgame.ts intermediate 80 random
node --import tsx work/critic-engine/endgame.ts casual 80 random
node --import tsx work/critic-engine/endgame.ts intermediate 12 same
node --import tsx work/critic-engine/records.ts
python3 -B work/critic-engine/read960.py
node --import tsx work/critic-engine/guard.ts
```

The tournament arguments are format, first team level, second team level, game count, ply cutoff and optional milliseconds. Zero uses normal difficulty budgets. The partner format leaves the home board still.

```sh
mkdir -p work/critic-engine/runs
node --import tsx work/critic-engine/tournament.ts bughouse intermediate intermediate 8 128 36 > work/critic-engine/runs/bug-fast.jsonl
node --import tsx work/critic-engine/tournament.ts bughouse intermediate intermediate 4 130 0 > work/critic-engine/runs/medbug.jsonl
node --import tsx work/critic-engine/tournament.ts bughouse strong strong 2 130 0 > work/critic-engine/runs/strongbug.jsonl
node --import tsx work/critic-engine/tournament.ts partner intermediate intermediate 8 116 36 > work/critic-engine/runs/partner-fast.jsonl
node --import tsx work/critic-engine/tournament.ts chess960 intermediate intermediate 6 104 40 > work/critic-engine/runs/960-fast.jsonl
node --import tsx work/critic-engine/tournament.ts standard intermediate casual 8 104 0 > work/critic-engine/runs/mixed.jsonl
python3 work/critic-engine/summary.py work/critic-engine/runs/*bug*.jsonl
node --import tsx work/critic-engine/threats.ts bug-fast medbug strongbug
```
