# Earlier repertoire

I read the working Russian tables for the classic company, both eras, and the move library. Selected exchanges were checked against their English cues, the named actor pairings, strong-language flags and the two-board roster. There are many successful rewrites. The payroll goose, the guard personally greeting each stone, the announcer’s missing bell and the exhausting «Бом!» routine, the publicity stunt filmed for the safety video, Lena making the scanner noise herself and the finger that has already repented all sound specific to this cast.

The [suggestions](alternates.ts) give a full Russian and English reading. For older files the keys use the exact source table IDs. Each array alternates RU and EN, beginning with Russian. Use the Russian fields for a dictionary-only update. The English originals are also dictionary keys. Replacing those upstream involves updating their source and regenerating the corresponding dictionary. Follow the original deck’s audit when choosing a change. For biographies, the array preserves the whole profile in source order.

## Decisions that matter

* **Stable performance and variable performers.** A queen can use feminine verbs even when the HUD says «ферзь». The actor is in character. The generic address «будь здоров» is a different case. A particular pawn or bishop can be a woman. Classic captures 21 and library encore bq1 were both changed to «Будьте здоровы» during the review. The spoken Russian «Будьте здоровы, золотце!» still has the queen’s teasing warmth.
* **Library gag mock1.court.3.** The answer «Одной из нас уж точно» can work if the queen is referring only to herself, but it invites the wrong inference when the pawn is male. «За двоих не говори» makes the queen cut off somebody impersonating her. This is a precaution, secondary to the two greetings.
* **Modern captures n.r.1.** «Я есть в списке. Под „Факторы риска“» leaves the English heading convention untranslated. The updated «Я в списке. В графе „Факторы риска“.» gets the rider announced as an actual hazard.
* **Already corrected by the time of this report.** Classic rivals 1 originally moved the deluxe tour into the speaker’s bedroom. The current line ends at home as the English intended. Modern moves.k.4 originally sounded like the CEO asking whether he resembled his boyfriend. The current «У меня добрый вид? Исправить!» solves it. The alternatives offer a kitchen tour with lunch and an unapproachable boss, strictly as options.

## A separate check on human costumes

At review time, `src/art/player.ts` chose human hair and clothing for pawns by file parity and colour. I compared the starting squares supplied by `companyFor` on both bughouse boards with first-person dialogue, gendered past forms and direct address. Costume does not determine a character’s gender. These are continuity risks for editors who intend presentation and speech to coincide. A cast-level choice of presentation or the neutral readings below would both work. For a text-only change, I would keep the original proper names and English lookup keys.

| Pawn and seat | Where the spoken or written form is specific | A way to take gender out of the line |
|---|---|---|
| Bo, A e7 | Classic profile «Шёл», «купился», and both speakers in rivals 14 use «выбил». | «Ищет сидячую работу по объявлению.» and «„Перспектива продвижения“. Заманили.» Replace both turns in 14 together. |
| Mae, A f7 | Classic exit «потеряла». | «Ой. А мой номерок где?» |
| Una, A h7 | Classic rivals 25 «одна осталась». | «Так я теперь и есть вся группа.» |
| Dom, B b2 | Classic bio «только он прочёл» and exit «Я знал, что страницу пропустил». | «Читает даже мелкий шрифт в договоре.» and «Так и есть. Страницы слиплись.» |
| Zed, B d2 | Classic bio «Вышел». | «После ночной смены заступает в дневную.» |
| Hal, B g7 | Medieval retinue bio «Растянул». | «Третью осаду ест одно печенье.» |
| Fay, B h7 | Classic exit «не сняла». | «А крышка-то на объективе!» |

Inky occupies A f8. His existing «обвёл» in Hush.Inky fits his current presentation. The neutral alternative is optional. The named Julep exchange in the modern deck also fits. A cast photograph can depict anyone, so the robust choice for a rotating generic script is a noun, a question or a present-tense verb. No reason to remove all gendered language from a named actor’s story.

## Lower-priority changes

| File and row | Editorial judgement |
|---|---|
| Classic captures 2 | The English teacher has already trained the pupil. The Russian present «учу» sounds odd after a successful take. Asking for a mark in a grade book gives the student an agenda. |
| Classic captures 72 | «Ещё по одной? / Овации» is a strained phrase. Bringing in a farewell song makes the chorus take the knight’s drinks order. Keep “round of applause” in English if preferred. |
| Classic captures 132 | The Royal escort choreography dips both actors and only one rises. «До первого падения» lets the guest find out why the queen wants a short dance. “Just the dip” remains a strong English option. |
| Classic captures 156 | «На одной ставке» might mean sharing a single salary. «На равных» is more idiomatic. “Equal footing” and “our foot” tighten the English pun. |
| Medieval Velvet.Julep | «Дальше само вышло» better fits a past tumble than «Дальше само пойдёт». The original can also be read as a prediction. |
| Medieval Jo.Val | «Сушу внаём» is a good echo of Val’s profile. A shorter offer to rent a plot reads more easily by itself. |
| Modern promotion.b.0 | «Ой. Всем.» is grammatical with an implied «слышно». Asking who else is listening sounds a little more panicked. |
| Modern slap.3 and captures n.b.2 | «В замедленном» without a noun feels clipped. A slow-motion replay is an ordinary sports term. |
| Modern Quill.Clem | «Это сколько в подписчиках?» is comprehensible. «А это сколько новых подписчиков?» gives a clearer motive. |
| Library encore qq1 | «Отражение» followed by «она» implies a former employee. If the player does not see her, «Уволилось» makes the impossible employee the reflection itself. |

I found no unexpected explicit language in the default lines I read. Strong expressions have their own entries. Older church jokes, tavern banter and casualties remain part of the fictional court. I would resist removing them by association. The optional flirting rows belong to their existing options. The strongest new need for a default-language change is the English wording of the bathhouse interview in the new captures.

One more rotating pair deserves a look in both languages. Medieval captures n.p.0 calls every knight «Сударь» / “Sir” and genders the imaginary second pawn too. «Вам, право, хватит.» / «Это вы вдвоём решили?» keeps the double vision and works even if Julep takes Nell. This is distinct from the same address in classic rivals 26, which is specifically for Fizz. The classic generic «владыка» in captures 18 also leans male, though as a church title it has a better excuse. A title-free variant is included. Retain “Your Grace” in English.
