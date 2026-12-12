# Review at the board

Read the supplied books locally before drafting. In Funny on Purpose I concentrated on taste and the sketch questions in chapters 3 and 5. In How to Write Funny I read the material on subtext, shock, and misplaced focus. In How to Write Funny Characters I read the material on comic contrast, the royal, the trickster, the bureaucrat, the drunk, and dialogue. No quotations, borrowed gags or uploads.

I read all 60 optional exchanges in ru-after-dark and all 90 standard ones in ru-captures. For each opening I looked for a person with something to gain or lose. I covered the reply and asked what the most obvious response would be. If the reply was predictable, I tried having the partner care about something much smaller, or get caught doing what they just denied. I kept the Russian situation and wrote for an English ear.

I used ru-staging/CUES.md, ru-captures/BEATS.md, the staged actions and prop code, and the six sets of rehearsal pictures in ru-props/screens for a timing check. Looked at the knight scenes in Court, bishop and rook in Modern, pawn and queen in Festival, king in Medieval. The reply normally comes at .5 in src/game/capture.ts. The second squash and the last tap come later. The contact sheets show choreography, not final captions.

The first read was of index.ts at 01d8b039cdbc. The second at 832b2c3af2f0 included an improved pancake cover story. I did not edit the author's files.

## First read

Keep the pawn giving away two separate squash, the sauna gift from the whole office, the lapsed swan, the giveaway baby's key, the noisy floor, the carousel kiss, the cuckoo alibi and the gilded horse. Protect the third spoon clack. At least three existing Russian queen lines assume a female speaker. A male pawn can promote and still play that role with his original appearance. Other references to relatives can stay. An offstage spouse says nothing about the speaker's gender.

The language switch should pay off in a character's frustration, shock or malice. The cheeky switch can cover discreet flirtation or inventive misconduct. With the baby, the only joke should be on the adults. Keep the content selector for cheeky lines separate from scene.flirt. As reviewed, src/art/show.ts disables interlude when that physical flirt is active.

## Final review

I reread the revised 60 after the author added final-reading.log. The reviewed file's SHA-256 was 478d88ad2ed6e1320a428a8b7112557cf91d9148bf2f89e25ce2a95a394d6a78. The revised snoring and tax jokes are keepers. I kept the new queen swap in pb. A better ending for kq emerged when I watched the end of the gesture. The queen makes the offer and the king hides the one object that could end their time together.

The optional replacements live in suggestions.ts. Running the two commands below from the repository root checked them against the existing cast, dialogue and other options without changing the author's table. Each line in check.txt lists pair, switch, first speaker and the four caption lengths. The full comparison passed all 240 captions and the standalone strict typecheck passed.

```sh
node --import tsx work/critic-after-dark/check.ts
./node_modules/.bin/tsc --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2023,DOM --types node,vite/client --strict --isolatedModules --skipLibCheck work/critic-after-dark/{check,suggestions}.ts
```

For the final cut I shortened rr's English question from 37 to 31 characters. I tested the complete table with suggestions applied in memory. Timing observations use existing choreography and stills. I did not run the live selector, the history, or a phone layout.
