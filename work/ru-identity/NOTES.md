# Cast continuity in the two human sets

The [roster](roster.md) lists both companies by their original seats. Each line connects the English stage name, Russian display name and two story profiles to one costume and portrait setting. F and M refer to the existing rendering options. The game reads neither a name's spelling nor the content of a user photo to infer a person's identity.

## Cast decisions

I checked all 64 starting figures in each of the two human sets before and after rendering, the classic profiles and rivalries, both era profiles, the named exchanges and the existing personal sound cues. The table lists the changes to the original human cast.

| Performer | Original seat | Setting | Existing evidence |
| --- | --- | --- | --- |
| Bo | A e7 | M | The classic profile and sample use «Шёл» and «купился». Both speakers in Len and Bo's exchange use «выбил». |
| Mae | A f7 | F | Her classic exit uses «потеряла». |
| Una | A h7 | F | Her reply to Winnie uses «одна осталась». |
| Dom | B b2 | M | The classic bio uses «он прочёл» and the exit uses «знал» and «пропустил». |
| Zed | B d2 | M | The classic biography uses «Вышел». |
| Hal | B g7 | M | The medieval biography uses «Растянул». |
| Fay | B h7 | F | The classic exit uses «не сняла». |

These assignments leave 57 performers as originally cast. A Russian job title can have masculine grammatical agreement even where the actor's own speech uses feminine forms. For example, Fay has the title «придворный фотограф». I kept the established casting for speakers with only a title or a nickname to go on. Inky's current casting fits «обвёл» in Hush and Inky's modern exchange, and Julep fits «пропустила» and «выучила» in the exchange with Velvet. No Russian or English rewrites or changes to voice cues are proposed.

## Implementation

* The two human sets look up the unchanged stage name with the same company order and Chess960 appearance keys as the director. Both wardrobe and portrait take their presentation from this single assignment. Canonical seeds retain each person's existing variation. Bughouse actors still carry their original A or B ID.
* A promotion retains the original face, age, complexion, beard and moustache. Previously a bishop or rook consumed one fewer random draw before selecting skin colour, and the new role could change the jaw and facial hair. The new headwear still controls hairstyle, and the new role provides the uniform, insignia, size and voice ending. Geometry caching distinguishes promoted and original actors even when role, presentation, era and seed match.
* The human thumbnails for a promoted speaker in the dialogue history and detached bubbles use the performer's original pawn portrait. The history labels and 3D board still display the current role. The two older sets retain their role-based portraits. Existing photo precedence and recasting remain unchanged.
* Scope covers standard starting companies, Chess960 and Bughouse. A custom partial analysis position can lack the original casting information. Uploaded photos stay local and are never used to adjust the writing or performance.

## Verification

The [unit tests](identity.test.ts) check all 960 layouts, named cast cues, all 32 pawns in four promoted roles and two eras, head geometry sharing, captures, drops and return from promotion. All 59 tests in the command below passed. Both the project typecheck and an independent strict check of this test file passed. The offline packager ran with its output directory redirected here, confirming the stylesheet and portrait token replacement still work.

The [Chromium check](browser.mjs) verifies all 64 names and localized profiles, 512 style and promotion combinations, and all seven corrected Cast panels in both human sets. It applies a synthetic test card to Una, promotes her to queen with gxh1=Q on A, recaptures with Qxh1 and drops her as a pawn on e6 on B. The check confirms her identity, skin, personal seed and photo throughout. Cast panels and game screenshots are in the local screens directory. Use the optional `--staged` argument to preview a regenerated set before copying it into public/art.

The local atlas directory contains six generated WebPs. The four human files are for public/art. Ebony and Fantasy produced byte-identical files and need no replacement. The screens directory holds the initial human sheets for comparison.

Run these checks from the repository root.

~~~sh
node work/art/atlas.mjs work/ru-identity/atlas
node --import tsx --test --experimental-test-isolation=none work/{ru-identity/identity,cast-identity/identity,portraits/portrait,wardrobe/wardrobe,foley/foley,eras/eras,writers-room/director,ru-medieval/medieval,ru-modern/modern,ru-classic/classic}.test.ts
node work/ru-identity/browser.mjs
npm run typecheck
~~~

## Piece set chooser

Run `node work/ru-identity/sets.mjs` to generate [sets.webp](sets.webp). This uses the existing Three.js contact sheet renderer in Chromium. Each tile comes straight from the renderer's uncompressed canvas before one final WebP encoding. It uses the same 2× supersampling, orthographic camera, poses and lights as the larger sheets.

This transparent strip has one row of eight 192px square cells. The underlying cast is always board A. The dark queen is on d8 and the light king on e1. The original full-sheet indices are 27 and 4 respectively. Background sizing is 800% by 100%, with each horizontal position equal to the zero-based column times 100/7 percent.

| Zero-based cells | Set | Left | Right |
| --- | --- | --- | --- |
| 0–1 | court | Black queen | White king |
| 2–3 | medieval | Black queen | White king |
| 4–5 | modern | Black queen | White king |
| 6–7 | festival | Black queen | White king |

The render produced 54,320 bytes at quality 0.93. Comparison against the public full sheets gave a perfect match on every alpha byte. Mean absolute differences in foreground RGB channels were at most 2.087 on the 0–255 scale. See the comparison screenshot in screens/sets-comparison.png and per-tile checks in sets.log.

Run `node work/ru-identity/verify-sets.mjs` to preview both methods in the Russian chooser at phone and desktop widths. This previews the CSS locally in the browser. The inline URI adds 72,451 bytes before compression, 54,406 after gzip when measured alone. Using that URI in the chooser avoids waiting for the four large sheets. The full sheets remain useful in the cast and dialogue panels.

## First images in the cast dialog

Run `node work/art/atlas.mjs`, then `node work/ru-identity/sets.mjs` and `node work/ru-identity/mini.mjs` in sequence after changing the live models. This regenerates the full sheets, chooser strip and six small sheets from the current 3D pieces. A and B have separate human casts. The two carved styles use the same faces on either board.

The 192 transparent WebP tiles are 40 pixels square and add 97,866 bytes before embedding. The preview and full-size sheets share the same CSS grid and face position. Keep the small sheet until the browser can display every row. In tests with network delay a partially received WebP could otherwise show only a few heads. Check with `node work/qa/portrait-delivery.mjs` after a build.
