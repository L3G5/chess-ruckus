# First visit to the Russian performances

I launched the production build locally from its bare home page in fresh Chromium contexts with the default settings and Medium opponent. I used the board controls, record, library, visible text and accessibility labels. The first visits preceded reading the README. I used no direct links, saved game, forced outcomes, game globals or injected moves.

## Main finding

The board and library made Russian performances easy to find. Returning to **a specific exchange from one's own game** was less reliable. The opening line sometimes has a replay icon in **Moves → Banter**. For other exchanges there is neither a replay action nor a move number. The latest move may already have changed by the time a reply appears.

| Stock game | What a player sees | What recovers it |
| --- | --- | --- |
| ru-RU, 360×800. 1.e4 e5 2.Nf3 Nf6 3.Nxe5 d6 | The knight offers a pancake. The pawn asks how to get it off. The two lines are present under Реплики. Tapping either line does nothing. | Replay **3.Nxe5** from Ходы to get «Первый блин» with Брио and Бо. Searching **блинчик** in the library finds the right script, with Физз and Мэй in this sample. |
| en-US, 360×800. 1.e4 c5 2.d4 cxd4 | Dot asks how she looks on camera. Sal mentions a crown filter. The exchange appeared while the latest move already read 2…cxd4. Both lines are plain text in Banter. | **2…cxd4** replays a silent handshake. **2.d4** has the dialogue. Switching languages on that replay preserves Dot and Sal. |
| ru-RU, 1366×768. 1.h4 Nc6 2.h5 e6 | Бо gets a desk job. Мэй tells him to get off the chess clock. The first line under Реплики has a play icon. | Tapping the icon opens the correct two-person «Работа сидя» with the two lines heard so far. |

The README's **Moves → Banter** guidance describes a play icon on the opening line of a two-person scene. Personal sketches behave that way. The two exchanges in the first rows above require guessing the associated move. A useful fallback would be a play button marked with the move number and notation beside the first accepted line when a turn has no dedicated sketch replay. This would preserve the existing staged reactions and partial stories. The pre-game opening line has no associated move.

The silent pat-a-cake reaction to 1…e5 in the first sample was reachable through the latest move and **Смотреть реакцию · Ладушки**. No marker in the move list distinguished it from an ordinary move.

## What worked

- ru-RU opened in Russian, en-US in English. Each home page exposed the language switch immediately. On the phone, the Russian navigation labels are **Сцены** on the board and **Сценки** inside the library. On desktop, the board label is **Библиотека**.
- **Library → Sketches** opened the first of 28 anecdotes automatically on both screen sizes. The starting Antics tab also played a short gag on entry. There was no need to play through a game to unlock the library.
- Typing **На бис** in the English library ranked *Curtain Call* first. Switching to RU in the scene changed the caption and the script. Tapping line three resumed at that line. These controls let a player revisit a scene even when it rarely appears in a game.
- **Сценки → В три хода** showed 18 titles and three selectable endings. The search box on a Russian phone found a missed exchange from a single remembered word.

## Evidence

The local trace (`trace.log`) records actions and player-facing labels. Its one locator timeout came from a background language button sharing the dialog's accessible name. A direct tap on the visible dialog button worked.

- Phone record (`screens/ru-m3-record.png`), its lines (`screens/ru-m3-banter.png`), after tapping the first line (`screens/ru-m3-line-tap.png`), the actual capture replay (`screens/ru-m3-replay.png`) and the search result (`screens/ru-found-blin-reply.png`).
- Camera setup (`screens/en-phone-d4-second.png`), reply (`screens/en-phone-d4-last.png`), archive (`screens/en-phone-banter.png`), latest move (`screens/en-phone-replay.png`), preceding move in Russian (`screens/en-phone-d4-replay.png`) and its English version (`screens/en-replay-same.png`).
- Personal sketch in the record (`screens/ru-wide-banter.png`) and the direct replay (`screens/ru-pending.png`).
- Desktop sketch (`screens/en-sketch.png`), Russian phone sketch (`screens/ru-sketch.png`), Cyrillic search in English (`screens/en-find-ru.png`) and playback from line three (`screens/en-picked-ru-line3.png`).

## Five fresh openings

As a separate spot check I opened five more 360×800 phone contexts with fresh storage, keeping the default Medium opponent. I waited for the computer after 1.e4, played 2.d4 and waited for the response before inspecting the record. Four of the five logs contained a two-person exchange in addition to the opening remark. One of those four provided a direct replay from Banter. These are observations from a single opening, too few to estimate a general probability.

| Trial | Locale | Reply to e4, then to d4 | Additional exchange | Replay beside first line |
| --- | --- | --- | --- | --- |
| A (`screens/a-banter.png`) | ru-RU | e5, exd4 | Дот and Бо discuss using a crown as a chair | No |
| B (`screens/b-banter.png`) | en-US | e5, exd4 | Dot and Bo, same exchange | No |
| C (`screens/c-banter.png`) | ru-RU | c6, d5 | Only the queen's opening quip | None expected |
| D (`screens/d-banter.png`) | en-US | e5, exd4 | Dot and Bo, same exchange | No |
| E (`screens/e-banter.png`) | ru-RU | c5, cxd4 | Дот and Сэл play in the snow | Yes (`screens/e-play.png`), with working return (`screens/e-back.png`) |

**Герои → Смотреть сценку** also worked on the phone. The route opens a poster (`screens/ru-cast-preview.png`), then **Смотреть** starts playback (`screens/ru-cast-active.png`). **К героям** preserved the selected piece (`screens/ru-cast-back.png`).

## Repeating the check

From the project root, run `node --import tsx work/critic-discovery/visit.mjs --rebuild`. It serves a local production build on port 5611 in one Chromium process. The console accepts a sequence of ordinary browser actions. The following repeats the phone trial and writes screenshots and a text trace in this directory. Initial casting, lines and CPU replies vary.

```text
new ru-RU phone sample-opening | tap 197 436 120 | tap 198 369 3650 | tap 161 435 130 | tap 162 371 7220 | tap 179 687 300 sample-record | button Реплики | wait 280 sample-banter | text 660
quit
```
