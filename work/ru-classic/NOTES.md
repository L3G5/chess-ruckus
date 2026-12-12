# Russian company and dialogue

## Reading and rehearsal

The writing pass drew on the supplied chapters about character voices, subtext, wordplay and cutting a sketch down to the turn. The comic situation is an understaffed workplace. The pawn wants to get paid and the king wants to be elsewhere.

- I gave all 64 performers a Russian name first. Тихон announces that he never names names and immediately directs listeners to Лен. Бархатка’s one short statement begins with a request for an overture.
- I translated paired lines together, then checked the later replies to jokes seeded on earlier moves. The king puts his promise to stop retreating in writing and later calls for an eraser.
- English idioms sometimes change the setup. In the Russian number for Джулеп, “ноги в руки” leaves two legs unaccounted for. A drunk horse declares perfect pitch. Сопра hears a complete lack of tact, “такта”.
- In the second pass I shortened five single speeches and three exchanges, then reviewed the character voices and strong language. The original script selects speakers and applies content preferences.

## Files and checks

`names.ts` holds the cast list. `rows.txt` is the working list of source lines. The four `.ru` tables group translations by character or by numbered dialogue. An exclamation point on a number marks the stronger language option. Use the source and Russian rows together when editing. Update the row list and check the alignment whenever the source script order changes.

From the repository root, run `node --import tsx work/ru-classic/audit.mjs --list` for the working list, or `--write` to regenerate the runtime dictionary. Without a flag the audit checks the existing result. Run `node --import tsx --test work/ru-classic/classic.test.ts` for the independent runtime check.

The audit and four tests passed on 12 December 2026. Both boards contributed 64 names and 64 bios. All 1,040 spoken lines are present, including 68 rival exchanges, 60 opt-in scripts and every callback. The longest speech is 42 characters. Each immediate exchange is at most 68. These are text measurements. Browser layout belongs to the integration pass.
