# The two human casts

## Reading and rehearsal

I read the relevant chapters in the three supplied Markdown books, then worked from the existing scripts, costume workshop notes and both rendered portrait sheets. The new dialogue is original.

- Scott Dikkers, *How to Write Funny Characters*. Chapters 6 to 8 and 10 informed the pairings. An actor wants something even when standing still. The opposition often has exactly that thing. Len wants his pay, Jem wants a victory and Bo would settle for a chair.
- Scott Dikkers, *How to Write Funny*. The chapters on subtext, character, misplaced attention and revision informed the jokes. When the king sees a threat, his first question can be why his job is already on the careers page. The board supplies the bad news.
- Joe Randazzo, *Funny on Purpose*. The sketch, character, editing and animation chapters informed the timing. Let the first line describe the speaker’s problem, pause, then let a much shorter reply make things worse. A raised hand or the damage on the board can do half the work.

## Two performances

**Medieval** takes place in a court that spent its wages on a statue of the king. Len is owed half a goose and has been feeding both halves. Port went to the tavern with a horse and lost at dice. His horse won him. Brick knows the stones of the castle by name. The second board follows the traveling fair, including a vendor selling chips off the statue. The period is playful. Modern office references and jokes about the knight having four legs are out.

**21st century** takes place at the company gala. A knight in a helmet wants a spot in the highlights. A bishop in a headset confirms the stunt made it into the safety video too. The temps are fighting for promotion and the CEO is trying to disconnect. The partner board is the regional office. The two boards share the broadcast and can exchange staff.

All 64 actors in each performance have their own bio and audition line. Named pairings retain the same lead speaker when the other player wins the encounter. A rewrite can replace one beat, a line and reply, or a line and its eventual callback. The 3D human figures have bare hands, so both casts have their own optional hand-kiss material.

## Integration

Use `new Director(initial, undefined, style)` from `work/writers-room/index.ts`. The default is `court`. Both `court` and `festival` use the original cast and scripts. The new modules supply revised data before the director decides who, if anyone, speaks. They never roll for extra opportunities.

`retinue.ts` and `staff.ts` provide the profiles. `medieval.ts` and `modern.ts` provide the main action and named encounters. The corresponding capture files cover all 30 ordered pairs and the optional flirtations. The director still owns the timing, mute, gesture, language and cheeky switches, undo, identity and repeat history.

The number beside an edit in `dub` is the zero-based slot in the matching source array. The first entry pairs with the first speaker of that slot. The second, if present, is either the reply or a later callback according to the original cue. If the source arrays are reordered, review the corresponding edits for intent. The tests compare speaker, reply, callback and language flags throughout.

## Checks and results

Run `node --import tsx work/eras/eras.test.ts` from the project root. The ten tests cover both full companies, duplicate lines, bubble lengths, controls, the 30 capture pairs, switching actors on either side of a rivalry, callbacks, undo, promotion, transfers and seeded games with the same moves and dice in all four styles. The original director tests and strict TypeScript checks also passed.

| Performance | Revised scripts out of 552 | Revised capture scripts out of 185 | Revised named duets out of 68 | New spoken lines relative to Ebony |
| --- | ---: | ---: | ---: | ---: |
| Medieval | 235 | 80 | 36 | 462 |
| 21st century | 288 | 101 | 32 | 520 |

Each performance has 1,040 distinct lines including the four spoken hooks for each actor. Four new lines occur in both human casts, giving 2,018 distinct lines across the whole game. Bios are counted separately. The longest line is 42 characters. The review caught repeated text, overlong bubbles, a leftover empty tow lot and several references to the original figures’ gloves.

I replayed the seeded 100-game sample from `work/writers-room/audit.ts` for each performance. Across 6,918 plies the director offered dialogue on 0 with speech off, 626 on rare, 1,449 on normal and 3,701 on often. All styles gave the same counts. These are opportunities before the on-screen cooldown. I checked the scripts against the costume renders and read the generated game transcripts. I did not run an in-browser timing or listening test in this folder.
