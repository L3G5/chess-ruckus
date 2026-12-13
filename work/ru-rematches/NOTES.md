# A second helping

The [table review](../critic-table-talk/REPORT.md) counted overlapping quotes in 20 of 29 pairs of consecutive Classic games. Edwin's monument came up in ten games. On the board, repeating the same king retreat could exhaust its two quips. I wanted a second game to surprise a player who had just watched the first one.

The books under `books_comedy` suggested two useful constraints. The expectation of grand treatment in *How to Write Funny Characters* led to a king who gives the order to stand up so he can collect his slippers. The discussion of callbacks in *How to Write Funny* made it important to keep promises. The advice in *Funny on Purpose* about genuinely surprising reactions suggested a little detail for the voice of authority. The chair is warm. Who sat on it?

## How it works

[RecentLines](../writers-room/recent.ts) keeps the last 256 source strings of each of the last three games with accepted lines. Each board session keeps that small record in memory. It contains no names or photos. A reload clears it. The same entry represents Russian and English. Undo and redo restore the actual transcript before the next game starts.

A rematch favours the least recently heard choice in the current scene. Either half of the dialogue can mark the script as familiar. First apply rating, roles, availability and the current match's filters. The library has its own choice of take. Invitations, replays, games with chatter off and speech refused by a busy stage don't affect the selection. A current story, named character or returning courier with a pending callback can finish. A new anecdote can pick a different script for the same role. The king now has ten possible one-square return lines, including «Трон тёплый. Кто сидел?» and «Всем встать! Я за тапочками.»

## Rehearsal

Run `sh work/ru-rematches/compare.sh` to simulate short games and longer matches with the same moves, timing and random streams. Use `python3 work/ru-rematches/compare.py long --details` to show any remaining collisions. The comparison below uses the same 20-pair catalogue on both sides with the eight new king lines already installed. The earlier review used the two-line retreat pool.

| Match sample | Same quote in adjacent games, history disabled | Three games of history |
| --- | ---: | ---: |
| Classic, 30 long | 19 / 29 | 0 / 29 |
| Chess960, 30 long | 13 / 29 | 0 / 29 |
| Bughouse, 30 long | 17 / 29 | 0 / 29 |
| Classic, 40 short | 17 / 39 | 0 / 39 |
| Chess960, 40 short | 21 / 39 | 0 / 39 |
| Bughouse, 40 short | 27 / 39 | 0 / 39 |

These are measured samples at the default frequency. A sole available line or an exhausted scene can still repeat. At maximum frequency one adjacent pair per variant repeated a line across the 40 shorter games. The default 90 long games gave 1,486 accepted utterances or conversations in 5,873 half-moves, compared with 1,496 without this preference. The number of personal openings fell from 119 to 104. Their callbacks went from 70 to 59. Longer anecdotes had 104 openings and 42 endings, compared with 106 and 44. All 44 newly written two-person capture conversations started during the capture.

The [browser check](board.mjs) ran twice in each of Chromium, Firefox and WebKit, including a fresh page load. It covers undo, redo, a Russian replay, English on the next board, a declined offer, a change of cast and four different readings under one fixed random draw. The test checks that the quotes stayed out of session and local storage.
