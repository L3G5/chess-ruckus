# Exploring the move library

I tested the production build identified as `b157f5e` on a loopback server with Playwright Chromium. I started from the game board without instructions, then checked board Help and the library section of the README. Russian touch viewports included 360 × 740, 360 × 640, 640 × 360 and 568 × 320. English keyboard checks used 1300 × 830. These are emulated phones. I made no claims about physical devices, virtual keyboards or other browsers. The screenshots below are from this build.

**First priority** is keeping a chosen performance while someone explores. I could see and share an exact take if I remembered to copy it first. Two ordinary navigation paths made me lose it.

## P1 · Compare forgets a deliberately chosen exchange

1. Open `?clip=pxp&set=court&take=1342193860&line=5&lang=ru`. At 360 × 640, pause at 43% and note the 6/8 exchange in «Тайное рукопожатие».
2. Tap «Сравнить» three times. The sequence goes through «Камень, ножницы, зарплата» and «Я за вами», then back to «Тайное рукопожатие».
3. The original pose, cast, seed and slider position survive. The exchange is now **5/8**. Copy produces `?clip=pxp&set=court&take=1342193860&lang=ru`, without the chosen line. Before (`screens/cap-before.png`) · After (`screens/cap-after.png`)

I reproduced this both after changing the speech button manually and by opening a link. Ten comparisons from the mosquito scene (`screens/shareland.png`) with `?clip=slap-clap&set=court&take=1091505123&line=4&lang=ru` also lost 5/6 and returned on 4/6 (`screens/cycle-return.png`). The ordinary Previous arrow after a comparison rerolls the cast, starts playback and discards the paused position. Pressing Compare in filtered results also clears the search. From a single match for `snow`, T opened Mittens on a String at 05/48.

**What works**. The speech control can cycle back. The copy button correctly opens the chosen clean exchange as a still. Under Sketches → Bughouse, I changed the exchange to 1/8, then switched between Return visit and First visit. Both links retained the explicit line and seed. A saved board exchange also has a route through Moves → Banter.

**Recommendation**. Keep each manually chosen line with its own routine during a comparison sequence. Restore it when the sequence returns. Different routines may have different counts. Leave Another take free to randomize. A small Return action on a comparison could also restore the originating query and paused position. Avoid saving every autoplay frame.

## P1 · Keyboard focus disappears and Enter jumps to an old scene

From the board, press L, /, Tab twice, Enter, then Right fifteen times. The empty search spans 555 entries. The highlighted result and player show **16/555, Is anybody in?**. Browser focus is still on **First day**, whose top edge is now 194 CSS pixels above the viewport. Enter immediately starts a new performance of **01/555**. Reproduced twice. Invisible focus at 16 (`screens/keyboard-scrolled.png`) · After Enter (`screens/keyboard-return.png`)

When focus starts on a list row, have the focused row follow the selected row on keyboard navigation. Keep focus on playback controls or the query field when navigation started there. Enter from a typed search already moves focus to playback. That route worked, as did Esc back to the board. Preserve those paths.

## P2 · Searching a remembered title can silently hide a different set’s script

At 360 × 740 open Герои → В паре → Ферзь → Бархатка. Changing the preview set changes the actual sketch. Each of these exact titles was found in its own set. Entering the modern or medieval title in Ebony returned zero. The English desktop searches behaved the same way.

| Preview set | Russian title | English title |
| --- | --- | --- |
| Эбен or Фэнтези | Первое прощание | My First Farewell |
| Средневековье | Тянем верхнее до | Holding High C |
| XXI век | Апчхи в эфире | A Sneeze on Air |

Same query with XXI век (`screens/cast-active.png`) · With Эбен (`screens/cast-missing.png`)

Board Help mentions that different eras have different sketches. The empty search gives no hint that changing a seemingly visual setting will recover a title. If a query has zero matches in the current set and an exact title or line match elsewhere, offer that set as a single action. Respect humor settings and wait for the player to choose. Avoid duplicating Ebony and Fantasy entries.

## P2 · Sharing and returning depend on discovering the copy control

During playback the copy control resembles a list count with a small copy glyph. I found it useful. Copied on a phone (`screens/copy.png`) · Reopened in landscape (`screens/shareland.png`). However, after opening that 5/6 Russian link and selecting Another take, the browser address still contained the old seed and line. The in-player copy button correctly gave the new seed. Closing and reopening the library from the board returned me to 01/48. The address still described the original incoming scene. A browser bookmark could therefore reopen a different performance.

I also copied an English preview of Arpeggio. The link was `?clip=q11&set=court&take=445735324` with no language. Opening it in the Russian session produced Арпеджио at 5/6. A copied Russian link explicitly included `lang=ru` and reopened in Russian on an English browser. English sender (`screens/translated.png`) · Russian recipient (`screens/translated-back.png`)

Treat these as design choices to clarify. If sharing should preserve the sender’s language, include `lang=en` symmetrically. Promote the existing copy action for saving a take. A single optional last explicitly viewed preview on reentry would support returning without requiring a clipboard. Preserve the normal fresh opening and avoid automatic playback on the board. A full favorites system looks premature.

## P3 · Make existing discovery controls easier to find and touch

- The phone search prompt (`screens/search.png`) mentions a name, move or line. The existing index also found `конь на лыжах`, `слон в варежках`, `пешка с рупором`, `ладья с кирпичами`, `балалайка` and `компас`. The query `снежок` found the snowball routine while снег (`screens/object-search.png`) gave zero. Include objects in the field hint or one example in the empty state. No extra catalog is needed.
- At 360 × 640 and 568 × 320, Compare measured 77 × 15 CSS pixels. The corresponding Bughouse continuation action measured 103 × 15. At 568 × 320 the six adjacent piece filters were each 19 × 36. Compact moves (`screens/landmove320.png`) · Compact continuation (`screens/land-bughouse.png`). A tap at the center worked. These are precision risks. Expand the hit area into unused space and keep targets distinct. Compact landscape otherwise kept the player and list usable.
- Another take visibly varied posing in a Rivals pair while preserving that pair’s text. Take A (`screens/duet0.png`) · Take B (`screens/duet1.png`). The numbered speech button changes exchanges in other sections. Sketches has a script button to jump to lines. Phone users see symbols with few clues about these differences. Keep those existing controls and improve their labels where room permits. Avoid repeating overlays, unsolicited new lines or automatic rerolls while comparing.
