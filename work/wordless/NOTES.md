# Keeping the silence

A missing reading number originally told the studio to choose a joke. A [playtester saved a wordless capture](../critic-second-night/NOTES.md) and found it had acquired dialogue.

A [wordless performance](../../docs/wordless.jpg) now has one extra bit of public information. The link parameter `wordless=1` carries no text. It applies to staged moves, captures, specials and reactions. The regular actor numbers reconstruct the stock cast. A valid spoken line or published aside takes precedence over the flag. A saved card containing contradictory settings is discarded. The action and props still make their normal sounds. **Try with lines** creates a separate reading. The star and confirmation distinguish it from the original. Photos remain local and the confirmation mentions an omitted photo on a lead, partner or third actor.

## The studio ending

The recorded story stops at the chapter the player selected. Once a matching ending has been delivered, the early chapters can open **Full story**. The matching actor, board, opening and already heard steps all have to agree. Undoing the last move removes that shortcut. The game recording remains private. **Studio version** reconstructs all three public scenes so a story interrupted by a capture can have its middle beat. The closing seed and line match the recorded ending. The first browser run cast Julep as the knight. A second pass carries Brio's public stock number and checks him again after reload. The link never carries the game position, room invitation or portrait.

## Repeat

Run `node --import tsx --test work/wordless/*.test.ts`. The tests include all 54 endings and unsigned seeds on both sides of wraparound. Run `node --import tsx work/wordless/check.mjs` with `RUCKUS_BROWSER` set to chromium, firefox or webkit. All three passed the photo and speech check, both story lengths, changing language, reopening the public link and returning to the private recording. Local proof frames go under `screens/`. Run `node work/wordless/proof.mjs` after Chromium to update the strip. The two Playwright cases also passed.
