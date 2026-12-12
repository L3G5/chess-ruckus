# The last laugh after the last move

I would change the knight promotion, the school visit and the parcel first. The old endings ask us to believe a pawn has no ears, work out an offstage family tree and laugh at the existence of boots. The revised characters have more urgent problems. The itch has lasted the whole game. The pupil has used this accomplice before. The recipient who tried to refuse a checkmate now insists on a second one.

[The proposed pairs](pairs.json) use the existing IDs and **one-based dialogue line numbers**. Each entry is a Russian and English pair. Apply all entries in a given scene together, especially the first and fifth lines of the parcel. The file covers 19 turns in 12 scenes. No speakers, directions, titles, or other fields change. [The optional telephone take](alt.json) is separate. I would keep the original for a first release.

## The 17 scenes

Time marks below use the stage clock. A mark of 4.25 means a quarter of the way through the fifth line. A is the left actor. B is the right one.

| ID | Decision | Reason and physical test |
| --- | --- | --- |
| mate-p | Keep the payoff, adjust 2–4 | The king expects to certify his defeat. The pupil wants an alibi. A formal «на приёме» makes asking a monarch for an excuse slip even cheekier. The original three lines fixed the pawn's sex. The reversed Modern pawn is Art, who has a beard. Either actor can now interrupt the signature at 2.19. The four sour strokes from 4.31 do the rest. |
| mate-n | Replace 5 | At 1.43 we already see whose eyes are covered. Repeating that fact through 4.68 squanders three lines. The threat to land on the king gives him an excellent reason to let go. He does, at 4.27. The king keeps his headgear on in every set. |
| mate-b | Replace 2 and 5 | Agnes can deliver the boast. The old English lost the checkmate. The king’s revenge is specific and petty. A glorious diagonal is now a hallway rug. The shears make three cuts at 4.25, 4.48 and 4.71. The gift remains imaginary, so avoid claiming a strip actually falls away. |
| mate-r | Optional 5 | Double charges are ordinary. Pricing the corner in thrones makes the king’s choice to get mated sound almost prudent. The two coin sounds precede the reverse slide at 4.30. Keep the original if the paired coin sounds are meant to illustrate a literal double fare. A rook controls the same line regardless of distance. The proposed turn is the movers' route, never a legal escape offered after mate. |
| mate-q | Keep the joke, 2 and 5 only for flexible casting | “I stand by every word” is the best translated setup in the group. Protect it. The note opens at 2.1, the queen points at 4.23 and the king finally keeps his word at 5.52. If this role always goes to a starting queen, keep the original courtly address too. A promoted pawn may retain a male identity. The alternate exchanges work for either actor. |
| smother | Keep Russian, adjust English 2 and 5 | «Я третью остановку выхожу» is precisely the kind of everyday voice worth translating. Three stops build the pressure. “Keep the change” grants a tip before any payment. The correction now means that the king himself is the fare to pass along. The strap stays in his hand, the knight springs over the crowd at 2.19, B reaches out at 4.33, and there is no coin sound. |
| scholar | Replace 5 | Both fingers point to the same accomplice at 2.30 and 4.27. Naming the bishop makes the target legible even on a phone. «Опять» reveals a practiced imposture. The audience can now tell a parent from a teacher, and any bishop could play Dad. The bishop really did cover f7 in the rehearsal. |
| fool | Replace 5 | “Seven” after “six more” invites arithmetic. The king now orders three more defeats as calmly as ordering breakfast. He counts exactly three times at 4.20, 4.43 and 4.66. The first two moves are a real two-move mate. The egg timer is the king's private estimate. |
| hatch | Replace 2 and 5 | Russian «мечтал» pinned a promoted pawn to one sex. A human pawn has ears. Pawns really cannot go backwards. This silly extension of the rule explains why both hands reach behind the ears as soon as the pawn becomes a knight. The heel beats at 4.32, 4.56 and 4.80 sell how long the itch has lasted. Keep this for an actual knight promotion that delivers mate. |
| castle | Optional 5 in Russian only | The domestic word order «Нашему кровать беру» sounds like somebody out shopping for the family. Keep “king-size”. Three hand spans follow the first thump and the final measurement follows the second at 4.25. The rook has to be the castling rook giving check. No claim about how many squares the king traveled is needed in Chess960. |
| double | Keep | The singer saves the highest register for his own defeat. The added ring at 4.45 and the director covering one ear are the joke. More text would compete with the voice. Use when two pieces actually give check at mate. |
| rush | Replace 1 and 5 together | Establish the boots before B tries to give the parcel back. Once the signature is proved at 3.27, the king starts bargaining for another mate. The package lands at 4.33 and he tests it against both sides of his base. No need to show a boot or introduce a second package. This requires a bughouse drop from the other board. |
| quiet | Replace 5 | The new business partners immediately agree to split the proceeds of a drawn game. This converts the spectator's first coin at 4.68 into proof of a deal. The old caption told us there were tips before the first one arrived. Keep B motionless. |
| repeat | Keep | Spectacles are visible from the opening frame, so the discovery at 3.24 cannot be the payoff. The extra walk is the secret. Their steps converge at 5.22. Protect this gentle ending as a change of pace. Repetition concerns the position, and the kings can mime walking even when the last movers were knights. |
| fifty | Keep | The two hands vanish behind backs at 4.30 and the double dive starts at 4.72. Leave the pie intact. A ridiculous personal interpretation of “take” works in both languages. The game engine still needs to count pawn moves as well as captures when determining the result. |
| bare | Keep | The literal «материал» works in English too. The tear at 4.18 and the waltz accents at 4.47, 4.63 and 4.79 give the men a much better evening than they expected. Avoid saying only kings remain. A knight survives in the example. |
| resign | Keep, alternate available | «Зин, слышала?» gives a relationship in two words. The second offering of the phone at 5.68 already supplies an extra laugh. The alternate makes it the loser's wife on the line first. Remove the name for that reading, so he can plausibly ask whose wife is listening. He ducks at 5.83 when the other wife needs proof. Both versions require that the resigning king be on the right. |

## Check procedure

I read the local chapters about sketch construction and animation in *Funny on Purpose*, subtext and misplaced focus in *How to Write Funny*, and dialogue in *How to Write Funny Characters*. I applied those ideas to the characters' intentions and what the viewer could already see. No text or jokes from those books enter these files.

I inspected all 17 reversed Modern contact sheets, two Court knight sheets and the Festival throne sheet in the acting folder. I compared them with the acting marks, prop directions, score events and the casting roster. A still sheet establishes where a hand or prop is at the selected moment. It cannot establish subtitle wrapping, the subjective pace of the final player or audience laughter. The voices use wordless accents. These are caption and performance judgments.

[The checker](check.mjs) substitutes the pairs in memory. It requires the exact same longer-language character count for every replacement and compares both versions of every beat and sound event at 1× and 2×, with extra pauses on the second pass. It runs the existing normalized duplicate check across the stage collections and the four dictionaries, plus the 17 example positions. The full run adds the existing acting, prop and sound suites. The primary run (`check.log`, local rehearsal) passed 26 of 26 tests including 170 stereo renders. The optional take (`alt.log`, local rehearsal) passed four of four script and position tests with the schedule and sound comparison. This verifies the submitted examples. It does not exercise a future selector against arbitrary player positions.

The checker restores the [earlier draft](before.json) in memory. Run the following from the repository root.

~~~sh
TMPDIR="$PWD/work/critic-finales" TSX_DISABLE_CACHE=1 node --import tsx work/critic-finales/check.mjs --full
TMPDIR="$PWD/work/critic-finales" TSX_DISABLE_CACHE=1 node --import tsx work/critic-finales/check.mjs --alt
~~~
