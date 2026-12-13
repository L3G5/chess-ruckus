# Sound in the Move library

Click the speaker or press **M** (the **Ь** key on a Russian keyboard).
The board and player share the sound setting. From a direct link you can
mute before selecting **Play scene**. Enabling sound during playback
resumes the remaining cues at the current speed. The camera, playback
position and keyboard focus stay in place.

**Watch sketch** uses the Cast draft. Returning to Cast keeps the choice
in that draft. Cancel restores the game’s sound and Apply saves the choice
for this game.

Run `node work/ru-speaker/browser.mjs` from the project root. The test uses
the shared Playwright helper in `work/qa/browser.mjs`. It checks English
and Russian, normal and enlarged views, and six emulated screen sizes
from 320×568 to 1280×800. It also checks the preview audio sources and
playhead during a scene at half speed, typing in Search, Cast cancellation
and a replay from the game record with volume set to zero. Screenshots
go to `screens/` under the browser name.
