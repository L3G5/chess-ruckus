# Sketches review

**Verdict** — The retested library passes. No release blocker remained in this review. The most important change was making Escape leave the script and enlarged view without letting a closed player retain keyboard control of the board.

## Findings verified after changes

| Priority | Reproduction and impact | Retest evidence |
| --- | --- | --- |
| High | On the curtain-call link, open the script, press Escape and F, open the script and press Escape again. Chromium used to close the dialog with a noncancelable event. ArrowRight from the game then started another sketch out of sight. | The script closes, the next Escape restores the list, and closing the dialog clears the player. See esc-fix-1.png, esc-fix-2.png, checks.log. Slash also opens a visible search field from the enlarged script in slash-fix.png. |
| Medium | Searching the exact first sketch title previously put a queen move first in both languages. The first line of bit-home also matched the title and lost its exchange number. | Both title searches open a-curtain-call. The Russian bit-home opener selects exchange zero. All 878 checks passed. Castling and en passant searches include the related sketches. |
| Medium | The right-hand bishop in Страшная клятва and Дежурство used to stand on a light tile while the joke depended on its dark-square restriction. | The actor stands on e5. Compare oath-festival.png with oath-fixed.png or kitchen-duty.png with kitchen-fixed.png. |
| Medium | Selecting a new exchange in nxq-story and changing the set silently reverted the text while keeping the same frame. The poster also used to reveal the reply. | The chosen line survives the switch to Modern at 61% and survives a copied link. The poster shows only the setup. See nxq-fixed-poster.png, nxq-fixed-modern.png, checks.log. |

## Performance and remaining polish

1. The roses in На бис provide a visual count before the final line. The two queens' change of expression is easy to read at 1×. On the 390-pixel poster the Watch button overlaps the roses. See esc-fix-2.png. Playback clears the button. A slightly different poster frame with a clear lower center would help.
2. Па-де-де has the strongest silhouette in the Festival set. The knight turns away on the count, the queen leans into empty space, and the horse looks back before the last answer. See dance-2.png through dance-5.png. The crown and raised hoof occupy most of the small stage, which makes this work on a phone.
3. The fish-lunch exchange in Нос к носу gives the listener a useful recoil. The actors are small on a wide, short desktop window. A closer view for paired pawns would make the eyes easier to read. See near-en-reply.png.
4. On mobile the current line is visible with a small script counter. The adjacent speech icon hides the existence of eight exchanges behind a tooltip that touch users rarely see. Showing the exchange number separately from the line count would make this collection easier to explore.
5. A set change during playback restarts the scene, or returns to the poster under reduced motion. Pausing first retains the playhead. Switching language keeps the performance running. This distinction is easy to miss.

## Scope and evidence

- Headless Chromium with Playwright, using the real Vite application. Tested desktop 1280×800 and 1280×600, touch 390×844, 667×375 and 320×568. All four sets were exercised.
- The three sweep JSON files cover all 28 anecdotes and one selected take in each of the 15 publicly available short groups. At each line the browser checked the caption, the geometry of the preview and the available space. The sweeps predate the two staging fixes. Separate retests covered both changed sketches.
- Search checks used the complete catalogue with the opt-ins enabled. They covered 88 titles, 250 anecdote lines and 540 short lines in the two languages. Each title had to come first. Each short line had to return the correct exchange within its clip. The browser verified the private sixteenth group was absent by default and after a direct URL, visible when opted in, and unshareable.
- Actual-speed samples included the opening sketch, the dance, the fish-lunch exchange, the private piano exchange and the knight capture. Queue advancement, loop, scrubbing, frame steps, script jumps, language changes, speed, reduced motion and clipboard round trips were exercised. Audio checks used the browser's running context and active source count, plus zero active sources at mute. This review did not evaluate speaker output, live-match exchanges, Safari, Firefox or physical phones.
- Run `node work/critic-stage/serve.mjs` and then `node work/critic-stage/checks.mjs` in a second terminal from the repository root to repeat the focused checks. The first timeout in session.log came from the initial harness waiting for an advancing match clock behind a modal. The harness now waits for the game object. No application exception was observed.
