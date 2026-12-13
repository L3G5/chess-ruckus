# Special moves · Особые ходы

Open the library and press **/**. Try either language in either interface. A move description puts the matching studio routines ahead of related sketches. A complete title or line still opens its own scene.

Откройте библиотеку и нажмите **/**. В русской и английской версиях можно искать на обоих языках. Если помните сам ход, введите его название или запись из партии.

| Try | Попробуйте | First studio results |
| --- | --- | --- |
| `Fischer Random` | `шахматы Фишера` | Four Chess960 castles and the opening shuffle |
| `O-O-O` | `длинная рокировка` | Queenside castle, then the four Chess960 routines |
| `stationary rook` | `ладья остаётся на месте` | Chess960 with the rook staying put |
| `en passant capture` | `взятие пешки на проходе` | En passant, then the short exchange |
| `underpromotion` | `слабое превращение` | Rook, bishop and knight promotions |
| `promote to knight`, `bxa8=N` | `пешка становится конём`, `=К` | Knight promotion |
| `Bughouse` | `шведки` | Delivery and five reserve drops |
| `knight drop`, `N@` | `вброс коня`, `К@f6` | Knight drop |

The [search](../../src/library/find.ts) uses [move descriptions](index.ts) and the [score parser](../game-notation/index.ts). `B · 1… P@e5` can find both a recorded turn and a studio demonstration. Choose the recording to see that exact square and board. The studio uses its own example squares. A plain `exd6` could be an ordinary capture, so specify `exd6 e.p.` for the en passant demonstration.

В разделе **В этой партии** повтор сохраняет доску и поля сыгранного хода. В **Библиотеке** та же анимация показана на примере. Например, по запросу `О-О-О` сначала идёт классическая длинная рокировка. Затем можно посмотреть четыре варианта для шахмат Фишера. В партии они встречаются на обоих флангах.

## Verification

The [tests](search.test.ts) check both colors and both flanks on all 960 [cleared starting ranks](../russian-comedy/variant-positions.ts), plus promotion and drop symbols, dialogue selection and silent browsing. The [browser check](check.mjs) runs a loopback Vite server and selects results with a mouse and emulated touch in Chromium. Logs and screenshots stay local.

```sh
node --import tsx --test --experimental-test-isolation=none work/special-search/search.test.ts work/game-notation/notation.test.ts tests/gallery.test.ts
node work/special-search/check.mjs
```
