# Out in the Yard

The actors share one clock. The order in [BEATS.md](BEATS.md) and [index.ts](index.ts) is the same. Each collection has seven sketches and each sketch has three readings. A row starts with the opening speaker. Zero is the pawn doing the trick and one is the other pawn or the queen. The next two strings are the opener in Russian and English, then the reply in Russian and English.

## Writing

I read the sketch chapter of Joe Randazzo’s *Funny on Purpose*, the subtext chapter of Scott Dikkers’s *How to Write Funny* and the dialogue chapter of his *How to Write Funny Characters* before drafting. I also used Randazzo’s animation notes when writing the physical beats. Each scene starts with someone wanting something quite specific. The goalie is desperate for a chance to impress a parent. The tiny ice judge wants to live through the award ceremony. The frog wants to stay out of school.

I checked the existing swings, royal impressions, Russian captures, live exchanges, serials, trios, anecdotes and finales. The six pure mime pieces are rocker, blink, ladushki, frog, whirligig and yawn. The roly-poly doll rocks on its own base. The clapping game ends the way Russian children play it, with fluttering palms landing on their heads. The frog princess mixes a folk-tale transformation with the familiar fairy-tale kiss.

The first Russian reading is in first.ru. The next three passes are draft.bilingual, second.bilingual and final.bilingual. Rebuild index.ts with python3 work/ru-street/rehearse.py. Choose an older reading by passing its local filename. The ice judge uses the Russian school scale where five is the top mark. The English wordplay turns a question about safety into a warning about thin ice. Both actors get to open in every sketch. The lines allow pawns and promoted queens of any gender.

## Verification

The 42 exchanges have 168 distinct spoken strings. The longest Russian and English turns measured 31 and 32 characters respectively. The longest complete exchanges measured 55 and 61. The checks compare wording without punctuation or case, treating ё and е as equal, against the existing collections. The handoff covers text and action direction. Animation, props, mixing and full-game playback are separate integration work.

Run from the project root with Node 22. All three tests and the strict TypeScript check passed.

```sh
node --import tsx --test --experimental-test-isolation=none work/ru-street/street.test.ts
./node_modules/.bin/tsc --target ES2022 --module ESNext --moduleResolution bundler --types node,vite/client --strict --noEmit --skipLibCheck work/ru-street/street.test.ts
```
