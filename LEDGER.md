# Chess Ruckus · work ledger

## 12 December 2026

### Starting point
The workspace contained a brief and three comedy books, with no application code. The original material stays outside version control. The GitHub CLI account check succeeded with network access. Publish to a fresh repository and enable Pages when there is a verified playable build.

### Game direction
Use a static TypeScript application with Three.js and an off-thread chess engine. This keeps the board, photos, and play against the computer inside the browser and runs on ordinary static hosting. Aim for a playable opening screen, with setup one click away. Treat comedy as part of play. Gags should have time to land, but never hold the player's next move hostage.

### Parallel work
The writers' room, choreography and chess agents are working in their own folders under `work/`. The first two use the supplied texts to develop original dialogue and physical comedy. Stable actor identities start on a particular board and square. Identity survives capture, promotion and a trip to the other board. Keep language and mature gags separately opt-in.

### Art direction
Build articulated toy-like pieces and a carved board in 3D. Use a painted fantasy sky and valley to frame the action. The first original landscape has a bright, quiet center and darker edges that leave the game legible. The art log records the prompts and asset locations.

### First board and cast
A reusable mesh builder now bakes the painted shapes for every rigid part. Heads, gloves and brows stay independently poseable. An initial desktop render showed the front king crossing into the next rank and a washed-out team. Raising the camera from 49 to 54 degrees, adapting head pitch to depth and adjusting light, silhouettes and shading separated the pieces. Simplifying tiny forms reduced the initial triangle count by roughly 28%. The offline workshop in `work/art/` allows a close look at every role.

### A more realistic set
The user asked for less toy-like pieces. Preserve the expressive first set as an option and introduce a more natural one as the default. A softly lit study and a maple and walnut material atlas support this direction. The same rules, puppetry and writing work in both styles.

### Game state and validation
The match tracks three game types, individual pocket identities, interleaved move history, Chess960 castling targets, export and multi-board undo and redo. The rules agent reported 173,175 positions compared with an independent reference without mismatches, and ran two CPU workers in a built Chromium test. The choreography tests cover 72 named move variants and all 30 ordered legal attacker and victim combinations. Full browser integration tests still to come.

### Cast expansion
The user specifically requested medieval characters, present-day people and ebony chessmen. Keep the ebony set as the opening scene. Two new Astra agents are building sculpted portraits and articulated costumes around a shared head and arm coordinate system. All four sets will use the same move contracts and selectable photos.

### Dialogue and sound pass
The final writers’ room count is 1,040 distinct lines and 68 named rivalries. Its simulation voiced about 21% of turns in normal mode. The foley agent's 834 generated clips stayed below clipping, with Chromium and Firefox checks for mute, resume and overlap. A first HUD screenshot also caught an intermittent blank playing surface on a cold texture cache. Asset loading now explicitly invalidates idle views.

### First playable publication
The user requested a live MVP for feedback. The first production build compiled, with 52 individual checks passing across seven suites. Automatic review rejected an attempt to create a repository against the workspace before publication review. I checked the entire existing Git history (only the ignore file), enumerated the resulting static files, checked for book, local and personal paths, and made an isolated release commit. The new public repository is [L3G5/chess-ruckus](https://github.com/L3G5/chess-ruckus). The 23-file build is on `gh-pages` at `369b1cc`. GitHub reported the page built and the live HTTP check returned 200. No private input, local photo or book files were published.

### First adversarial game tests
A low angle could put a queen over the square behind her. The drag highlight and the actual move had different rules about which destination won. A shared resolver fixed the reported move, and the critic passed a 144-view sweep of starting pieces and moves. The critic also found a partner bot playing a stale plan after a delivery, redo disappearing while pondering, and the partner board leaking clicks. The engine now rethinks when material arrives, the second board waits during a takeback, and a full-screen backdrop catches clicks. The partner now delivers the expected knight-drop mate in the reported fixture.

### Release verification and game reviews
After a successful live HTTP check, repeated requests from the development network timed out. A separate check compared all 23 files with GitHub’s reported Pages commit by Git blob ID. Chromium loaded that exact build under the project URL path, played e4, received e5, and opened the record and game options. The live site has no server-side chess service. The browser runs the computer on its own.

An adversarial engine review found that a random opening preference could make a search bound appear better than a provable mate. Correcting the bound resolved the reported misses, including four mate-in-two positions. The review also found repeated rook moves in won endgames. Rewarding a smaller area for the lone defending king improved Medium from 52 to 80 wins in 80 sampled positions. Short bughouse searches now check for an opponent’s immediate mate before spending a move. Replaying all 960 starts through the independent reader and undoing and redoing 50 bughouse games produced the expected positions.

### Giving each performance room
The first live feedback was that the moves looked too similar. A real-time clock now eases through capture contact, with the sound cues using its inverse. A separate lens frames the actors for a close view and returns to the player's prior orbit. The two changes can be switched off independently. The full-motion close-ups worked on pawn, knight and rook captures, including a long capture and a narrow phone. Reusing a canvas when restarting bughouse now resets its WebGL unpack state.

The movement library uses the same models and motion samplers as the game. It offers named routines, paired captures, antics and variant moves, with a camera, speed control, timeline and game-record replay. An additional staging pass differentiates the capture performances, and a prop artist is working on physical objects held by the live hand joints. The new dialogue sets include distinct biographies for both human casts. The writing audit counted 2,018 distinct lines across the sets.

### First library release
GitHub Pages built `ee98706`. Its 23 file hashes matched the tested release. The library shipped with 126 clean clips and three extras behind the cheeky switch. A physical prop system now attaches objects to the hands for 13 moves and the two knights' toast. A 31-case gameplay retest covered castling, promotion, checks, bughouse transfers, camera controls, undo and a complete game. Direct HTTP checks reached the live page, although requests from a separate headless browser sometimes timed out before loading the site.

### What looked too similar
Side-by-side samples confirmed that every knight move had the same basic jump. Several other pieces relied on small changes of expression. The revised routines each have a distinct forward path, and the game deals all twelve quiet routines per role before repeating one. Sampling six seeds for the four casts identified hands, hats and a flying cork that needed more room. The adjusted camera kept the sampled quiet-move geometry in the desktop preview. A wider camera turn for file captures separates the two faces. The present-day set now has its own desk and player portraits.

### Replay, pacing and privacy
Opening the library 16 times on Chromium evicted the main WebGL board. The preview now releases its discarded canvas, passing 30 consecutive open and close cycles. The camera orbits the performers without changing their poses. Actual move replays use the recorded lines and can show a reaction after the landing. The archive, replays and results all respect the current language and comedy switches. The browser critic verified six replay cases, two independent content gates and photo removal. The computer now gives a speaker time for a line, and a capture pauses an unfinished exchange until the wide view returns.

### Rendering cost
On software rendering, full board redraws dominated the cost even with a short frame submission time. Repaint now limits redrawing to the changing area on slow devices and reduces the drawing buffer only while tracking a capture. Seven buried wooden surfaces no longer draw. The measurements in [work/performance/README.md](work/performance/README.md) show about 3 to 25–26 frames per second on the opening pawn move and about 3 to 8–9 during camera tracking on the tested SwiftShader setup. All 66 sampled images matched full draws at the same resolution. Physical graphics hardware was not measured.

### A repeatable browser pass
The new Playwright suite passed twice. It exercises real keyboard and pointer input, CPU replies, Chess960 castling, live partner play, uploaded photos, mobile touch and the library. The next 25-file release passed 77 unit checks, a TypeScript build and the production smoke test at the project subpath. The build emitted a size warning for the shared Three.js bundle, 144 kB compressed.

### The second take
GitHub published the new quiet movement and performance work as `f3abd8b`. The live page responded with its current bundle references, and the release check matched all 25 files. A frequent pawn capture was still always the same handshake. We added [a second scene for every ordered capture pairing](work/encore/BEATS.md), with a different exit, dialogue and foley. Both actors and the take seed influence the first choice. Repeated pairings alternate on each board. The cheeky option also permits a knight and queen variation.

The gallery now has 156 clean entries and three opt-in extras. The new dialogue includes 90 clean and 12 strong exchanges. In total 18 capture routines use live props, including the carpet, a clapperboard, a camera and a pocket watch. The new sound score includes original mechanical clicks, pitch slides and springs. The offline stereo check rendered 1,194 clips at a peak of −5.7 dBFS.

The actor comparison ignored hand poses, faces, props and audio. The sampled movement and exit tracks remained distinct across all sixty clean duets. The preview camera follows the approach, then settles at contact. The geometry test sampled four casts, six seeds, desktop and phone sizes and 31 timestamps for each of the 159 entries. Adjusting the lens fixed the remaining edge clipping in those samples. Individual positions and manual camera changes can still hide a gesture.

### Links and controls
A viewer can copy a clean library link with just the clip ID, cast and seed. Opening a link leaves the game behind it untouched. Tests checked that query parameters cannot opt into mature scenes. The seven browser flows and 88 unit tests passed. The production smoke test now follows a link to a particular take as well as playing a game.

An independent [Firefox and Chrome playtest](work/critic-user/NOTES.md) found a keyboard focus leak behind the enlarged Bughouse board and a layout collision at exactly 6:5. We made the background controls inert during enlargement, restored the keyboard cursor to the correct side on a new game, and refreshed its square after undo. The retest completed a keyboard-only Bughouse sequence including a drop, also on Firefox. An endgame test caught a paused board waiting to redraw after losing focus to the result dialog. A paused frame now redraws when invalidated, with no advance of either clock. Both partner-mate cases passed on rerun.

### Public release
The final adversarial pass completed 31 scenarios without a failure. GitHub Pages built `23e1e1f`. All 25 published files matched the local build byte for byte. The smoke test served that build at the project path, played the opening, opened the library and followed a link to [Red carpet inspection](https://l3g5.github.io/chess-ruckus/?clip=rxq-encore&set=medieval&take=42). We keep the source in a separate history from the static site and leave the reading material, private inputs and temporary test output out of both.

### Watching a conversation
The published source is on `main`. An isolated install of the first snapshot produced byte-identical files. We heard from playtesting that a viewer could miss a gag while a shared page opened. A link now waits at a representative pose and plays from the beginning on request, so the first gesture also unlocks browser audio. A chosen exchange travels only as an optional index into the clean edition.

The book of named rivalries used to depend on two specific people meeting by chance. [Rivals](work/double-acts/NOTES.md) now stages all 68 as two-person scenes in the library. The second line waits until the retort. We mixed the two voices on opposite sides of the stereo image. The actors have 32 individual speaking gestures plus role-based listening, so different conversations can share physical beats. Search works across the current cast and permitted exchanges. Play list can run a search or group of clips in order.

The [review](work/critic-rivals/NOTES.md) found that search could play an unrelated list after changing sets, illustrated the overlap in the en passant camera and uncovered rows too short for wrapped names. Changes covered those issues, castling notation and prioritizing character names. The six-seed lens test found four kings crossing the top of the frame in Rivals. Lifting the lens for royal pairs fixed those samples.

### Seeing the right actor
[Portrait tests](work/cast-identity/NOTES.md) reproduced 14 unique thumbnails for a team of 16 in Chess960 position 0. We now use each player's original cast identity to assign their sculpt, thumbnail and chosen photo through all 960 layouts. The partner board gets its own two human portrait sheets. The existing four main sheets stayed byte-identical. [Phone caption checks](work/phone-captions/NOTES.md) led to a short horizontal caption above crowded positions where the screen allows it. A tap on a piece still dismisses dialogue immediately.

### Special moves
The gallery originally put example promotions and castles near the middle for filming. The special examples now use legal ranks, and tests match all 16 playable special scenes to moves accepted by the engine. Two further clips show the Chess960 shuffle and Bughouse delivery. The library includes standard castling on each side, a direct swap, both stationary cases and a long Chess960 crossing. We separated the five reserve drops and four promotion finishes through movement and sound. The offline mixer checked 1,350 stereo samples including paired voices and underpromotions. The measured peak was −5.7 dBFS.

### Rivals release
GitHub Pages published `fb4d2d4`. All 27 files matched the verified build. The release has 228 scenes by default plus three opt-in scenes. The 104 unit tests and nine Playwright flows passed. The final camera pass sampled 343,728 views across 231 clips, four casts, two screen sizes, six seeds and 31 times. No geometry crossed the tolerance at the sampled default camera settings. The [ceremony notes](work/ceremonies/NOTES.md) describe the new gestures and how to compare the poses.

### Why different moves still looked alike
A fresh [playtest](work/perception/NOTES.md) measured five familiar pawn animations on a phone viewport. The pawn was about 20 pixels wide. The short clips ran for 785 to 929 milliseconds, then the playlist stayed on the same idle pose for 1,240 milliseconds. For that sample, 57 to 61 percent of the time between starts showed the idle pawn. A change of programming language would leave those timings and gestures intact.

Ordinary moves in the library now last at least 1,680 milliseconds. A playlist waits 360 milliseconds at rest between them. A single screening finishes the move, then returns to a selected pose. A manual seek to the end holds the landing. Comma and period step through the performance. **Compare** keeps the cast, timing and camera angle when paused and cycles through different routines for the same roles. Selecting the current move or pressing **V** opens an instant replay, including the exact variation from play.

### Camera choices during a game
Slow motion and auto-zoom on captures remain separate. Added two independent options for other moves and paired antics. Both start off. The camera checks sightlines against the pieces on the board, including the tall back row. A king standing in front of the queen in the phone test prompted that change. The director also chooses a nearby onlooker and the close-up clears any unrelated caption. A player's selection or manual camera movement ends an optional reaction close-up immediately.

The [reaction camera](work/qa/reactions.mjs) passed nine scenarios. [Walking and replay](work/qa/quiet.mjs) passed 13, covering both sides, fast and reduced motion, a long move, promotion, Chess960 and a reserve drop. [Replay checks](work/critic-library/replay.mjs) covered ten positions and retained the dialogue, actors and original take. The 31 adversarial game scenarios passed, including a two-board match where both teams used their reserves.

### Characters on stage
The [four new routines](work/pratfalls/NOTES.md) bring each paired gag to three clean variations, dealt once each before a repeat. A new set of [84 exchanges](work/gag-lines/NOTES.md) follows their timing, including 12 with separately gated strong language. The acting manager loses paperwork from a red briefcase. A swaggering pawn has a cane and shades. The queen offers roses to a pawn and keeps the bouquet. The [prop notes](work/props/NOTES.md) describe the staging.

Solos lets players see and hear both Bughouse companies in any game mode. The 64 characters each have a four-line audition and a wordless voice. Speaking gestures are shared across the cast. Ordinary dialogue now uses those gestures during play. Added sound for the two sarcastic claps, a returning glove, the borrowed crown and two involuntary bows. The offline mix covered 1,374 general clips and 512 named performances. The highest peak was −5.7 dBFS. Native audio checks ran on Chromium, Firefox and WebKit. The WebKit test first failed to launch. Four temporary packages matched the Ubuntu package index checksums, and an isolated copy of Playwright 1.58.2 matched the available Firefox and WebKit builds. Nothing was installed system-wide. No physical phone was available.

### Verifying the larger library
The browser drew 299 entries, including the three opt-in extras, without a WebGL error. Tests sampled 444,912 poses across both viewport sizes, four sets and six seeds. No sample at the default camera exceeded the framing tolerance. A player can still orbit behind a piece or zoom past the edges. At the smallest tested viewport, 280 × 420, the library scrolls vertically. The 120 automated tests and 11 Playwright flows passed.

GitHub Pages built `e5d7266`. All 27 files in the published tree matched the tested production bundle. We served it at the project path and played an opening, opened instant replay, compared a capture, browsed Solos, tried the new slap, watched a named exchange and searched the catalogue. Those checks passed on Chromium, Firefox 146 and WebKit 26.0. Direct HTTPS requests to the Pages domain timed out from this environment during verification. The HTTP 200 from the browser tests was for the matching local copy.

### A single file for offline play
The Pages domain remained unreachable from this machine, so I added an optional [offline build](work/qa/offline.mjs). It puts the chess engines, renderer, fonts, art, library and third-party notices in a single 4.89 MB HTML file. The game keeps a shared worker URL alive for the lifetime of the page. A small worker test showed that releasing it immediately could leave WebKit using the fallback search while requests were being intercepted.

The [file test](work/qa/portable.mjs) played 1. e4 against the computer in Classic and Bughouse, verified replies from both Bughouse workers, checked the four portrait sheets, compared two pawn routines and copied a link. The link points at the public game and omits the local file path. Chromium and Firefox ran in offline mode. Playwright's WebKit offline switch blocked even file navigation, so we blocked HTTP and HTTPS requests directly. No browser attempted a network request. The normal site build is unchanged.

### Making performances bigger on the screen
Published `31d066e` on Pages. Press F in the library or a game replay to set the list aside. The first attempt gave portrait phones more empty squares. Measuring the cast and props at 31 positions per take let the camera follow a long move and settle on a capture. The [playtest](work/critic-enlarge/REVIEW.md) measured a 56% increase in the height and width of the actors in Red carpet inspection at 390 × 844. The camera ran through 889,824 views in a separate geometry check, including points between samples. No vertex crossed the clipping tolerance. Moving Play scene out of the way also cleared the four landscape retests. New backgrounds match the rooms in the game. The standalone build now weighs 5.02 MB.

All 120 automated tests, 12 Playwright flows and 31 adversarial scenarios passed. The published tree contains the same 29 files we tested. The site build and standalone file passed the game, replay and library tests in Chromium, Firefox and WebKit. Mobile testing used emulated devices.

### Portrait paths
The New game portraits disappeared only after bundling. The browser resolved a CSS variable relative to the stylesheet, asking for assets/art instead of art at the project root. The preview host returned an HTML document with status 200 for missing images. I moved the relative URL directly onto the thumbnail and added a [build test](work/qa/art.mjs) that verifies the menu requests and decodes every image. All 16 files passed in Chromium, Firefox and WebKit at the Pages path. No art, font, photo or character file requires a separate host.

### Next round
The new comedy work began at 18:17 UTC on 12 December. Set aside at least four hours for writing in Russian, adapting into English, staging, playtesting and revision. The [comedy journal](work/russian-comedy/NOTES.md) records the work. Translation of the existing scripts and of the interface is a separate task. For multiplayer, support both local and invited players. The user wants four human seats in Bughouse and a two-person team against two bots. Retain single-player play as the default.

### A table for two or four
The local game now tracks who may play on each board independently of which one fills the screen. This lets two people pass a device back and forth, four take turns in Bughouse, or two team up against two live computer players. A captured piece keeps its identity through deliveries, drops and takebacks. The camera can turn automatically after each move.

The [seat tests](work/multiplayer/seats.test.ts) covered moves on both boards, including promotion on B, a two-way delivery and mate. In a [browser playthrough](work/multiplayer/local.mjs) I tried both team sizes, replayed the transfer, switched the boards on narrow and landscape screens and checked both bots replied. The twelve existing browser flows passed too.

### Invite links and recovery
GitHub Pages serves static files, so the game uses browser data channels for online rooms. The host verifies the match. Only the host runs the bots in cooperative Bughouse. Peers exchange seat assignments, game actions, turn counters, results and animation seeds. Photos and individual comedy settings stay in the browser. I added a same-profile connection through BroadcastChannel, same-tab recovery and rematch votes. A first reload test exposed a guest giving up before the host was ready. A fresh room announcement plus continued local discovery fixed it.

I played [real browser matches](work/multiplayer/online.mjs) through the public connection service with separate browser profiles. In four-seat Bughouse I submitted simultaneous moves, sent a pawn between boards and replaced the person on B. The clients agreed on the position and animation seeds. The team case exercised both bot workers, the 960 case included castling and all three variants reached a unanimous rematch. Host and guest reloads passed with and without the service. The [multiplayer notes](work/multiplayer/NOTES.md) cover limitations. The isolated build passed 131 tests, all 16 image loads and a network-free offline check.

### Simultaneous promotion
A four-client review found a dropped promotion when the other board moved while the choice was open. I narrowed the waiting condition to unplayed moves on the player's own board and to results. On a second run all four clients saw bxa8=Q with a single press. I also kept pending handoffs, board switches and results through settings changes. A local four-player result labels the winning board after you switch to the other one.

The independent playthrough found two more edge cases. Switching to B after an early takeback now wakes up its bot, and a guest whose host closes the room can still study the record without a misleading Resign button. BPGN and PGN now count rematches. A second browser pass confirmed the fixes.

### Русский / English
I separated the language switch from both of the content switches. The board, setup, captions, history, invitations, names, help and library can change language while the same match and camera remain in place. Cast and script keys stay consistent when a piece is promoted or sent across boards. Both languages are indexed, so a Russian search for «ладья берёт ферзя» and RxQ find the same performances. Shared previews can carry the selected language. The browser stores the player's own language choice and the game includes Cyrillic fonts.

The translators produced 2,977 different keys across the original cast, eras and library. An editorial pass fixed an awkward line by the modern king and restored the meaning of an older exchange about directions. [Language checks](work/localization/language.test.ts) cover bilingual search, keyboard layout and optional dialogue. A [browser walk](work/localization/read.mjs) checked the game, setup, cast and library, including 320 px and 390 px portrait layouts and a landscape phone. A second multiplayer review also confirmed the view follows a guest who reconnects to a different seat after their old one was reassigned.

### A third way to take each piece
Each ordinary pairing now draws from three different physical scenes, using the same match history as undo and replay. [The new scripts](work/ru-captures/index.ts) started in Russian and have English adaptations. The 30 additions have 90 exchanges, two acting tracks apiece and 30 individual sound scores. I kept the “wait your turn” and television antenna scenes entirely in mime. The other 28 got new props, including a falling pancake, a concertina and a nesting doll. The capture camera makes room for headwear and the taller jumps.

I tried [all 30 legal positions](work/russian-comedy/captures.test.ts) with the three dialogue choices, checked 540 audio mixes and screened every library entry. The measured preview sweep found no clipping in the sampled poses at normal and enlarged sizes. A [contact sheet](work/russian-comedy/stills.mjs) helped select stills that put the object and the actor's reaction in the same frame.

### Keeping the actors recognizable
The independent Russian read found seven performers whose acting and dialogue didn't match their portraits. The [cast audit](work/ru-identity/NOTES.md) checked 64 actors on the two human sets and the 960 starting layouts. The performer now keeps their face when promoted, including after a capture, a Bughouse transfer and a drop. I regenerated the four human portrait sheets.

I also tested Pages over a very slow connection. One large background request failed while the application and fonts loaded. Opening setup should be reliable even then. The eight portraits in the Piece set chooser now travel together with the stylesheet. All other images are in the same Pages project. The fully embedded offline version includes the larger portraits too.

### A stage for anecdotes
[Twenty-eight original sketches](work/anekdot/index.ts) now open in the library with props, timed dialogue, a bilingual transcript and a jump to any line. Each one starts with a physical problem, from a wardrobe on the wrong staircase to a chess clock passed between two sleepy kings. I wanted the user to get a complete little story without interrupting a live chess game. The second shelf has 16 situations and 135 two-line exchanges. By default, 15 situations and 120 exchanges are available. A stronger language setting and a separate gesture setting govern the rest.

Both casts play to the same clock. Each language has its own text, and the sound uses props and vocal gestures. [Playback tests](work/russian-comedy/readthrough.mjs) exercised the two languages, jumping between lines, switching sets, audio and responsive layouts. The new camera measurements covered 44 previews at a time in four styles and eleven seeds. We fixed a line boundary error and a repeated Escape problem that only showed up with multiple panels open.

An [independent playtest](work/critic-stage/REPORT.md) also caught two dark-square bishops on the wrong colour and a capture reply that got spoiled on the poster. We fixed the staging and delayed the answer. WebKit could leave the Russian link completely blank after downloading both font subsets. The game now asks for each alphabet separately and can start with system fonts in under half a second of waiting for type. [Boot tests](work/qa/first-paint.mjs) tried normal, rejected and permanently pending font promises in Firefox, Chromium and WebKit. All nine cases reached the Russian performance.

### Acting during a real game
I put the 135 shorter pieces into the director's normal choice of material. An act must make sense for the move and pass the existing frequency, language and gesture settings. A caption and its reply share the cast, timing, poses and music. The two sides of the exchange get separate sound buffers so an intervening close-up can hold back a reply. In the game record you can now play the conversation with the actual two participants. The solo move replay leaves the punchline for the dialogue.

Tests reached [all 135 exchanges](work/russian-comedy/exchanges.test.ts) through legal moves. [The browser rehearsal](work/russian-comedy/board.mjs) ran a play from each of the 16 situations, changed language and sets, and replayed a live conversation from the game record. Chromium, Firefox and WebKit all passed. A shorter physical reach keeps hands apart on adjacent squares. In the theatre I moved the play button clear of the roses, brought the paired pawns closer to the camera and added the exchange count to the speech button.

The live review caught three issues that unit tests missed. Closing a quick result could resume the punchline. Two local players using automatic board rotation lost the close-up they requested. The carved royal pieces and rooks hid their eyes in the wood at steep camera angles. I let the epilogue finish the scene at the two faster settings, deferred rotation through a close-up, and set the inlays on shaped wood just ahead of the projecting collars. The castling and shuffle samples went from zero of 224 eyes to 223 visible. Across 560 sampled sight lines no eye center was blocked by its own carved head. [The theatre test](work/russian-comedy/inlays.mjs) also looks at the result in profile.

### When the player gets to write the ending
I gave each role [three short stories](work/ru-serials/index.ts) with a choice of three endings. The same actor carries a predicament through a match. A waiting piece can have a second look at its prop if the board is quiet. The finish depends on the chess. Kings can get checked and everyone else can get taken. In the library a button or **T** switches between endings. A replay from **Moves → Banter** preserves the cast, the moves and how much of the story the player heard.

[Legal position tests](work/russian-comedy/serials.test.ts) reached all 54 endings. I used [90 simulated games](work/russian-comedy/balance.ts) to check that more complete stories would fit without raising the amount of chatter much. In normal mode there were 47 three-part stories, up from 31. Dialogue offers went from 22.5% of moves to 22.8%. A [browser rehearsal](work/russian-comedy/chapter-browser.mjs) checked the library and the board in Chromium, Firefox and WebKit.

A second reader caught a handful of lines which contradicted what the actors were doing. A playtester found that the game remembered lines it had declined and that Bughouse could briefly show the same character on both boards. I separated accepted chapters from ordinary dialogue suggestions and gave a drop priority over its own departure animation. [The delivery test](work/critic-chapters/courier.mjs) includes immediate drops from both seats and two identical-looking pawns.

### Three speaking parts and a quieter invitation
Twelve [new comedies](work/ru-trios/index.ts) bring three actors together. Of their 70 speaking turns, the Chess960 knights imitate two deliberately. The pawns can travel to the other Bughouse board. A replay can offer a related sketch and takes the player back to the same move afterwards. It is always a separate performance, so a five-line story never has to hold up a game. I tested the invitations on [twelve legal sequences](work/russian-comedy/trio-positions.ts) and checked the casts in all 960 starting lineups.

A camera review showed that the clock, doll, prompter and pigeon sometimes appeared back to front. The gestures now respect both seats at the table. In the theatre the objects stay in the same place as the viewer walks around them. A second sweep of 1,458 sampled views found no backwards-facing props. The knight now holds the concertina and spoons where the audience can see them. At a stop, the software renderer returns to full resolution to show small details like the ice creams. [Browser tests](work/russian-comedy/trio-browser.mjs) cover dialogue, language changes, sound, the three names, a script jump, the links from the game and six small screen layouts.

### Let the audience see the answer

The original approach to slow motion let the first line appear only after an actor left the scene. A [timing pass](work/russian-comedy/cinema.test.ts) now reserves both lines together. The answer comes on contact in all 90 of the new exchanges. Reduced motion, fast moves, check, quiet mode and online Bughouse keep their own pace. Turning off automatic zoom still lets the pieces speak. A skipped joke stays skipped.

I also reworked the late physical reveals for the pawn's spare zucchini and the king's pea. Both are visible at full size for over a third of a second. A live test on three browser engines checked [30 captures and their replays](work/russian-comedy/take-browser.mjs). The critic's small-screen review exposed a rook disappearing behind its own words. Reserving the paths of the moving pieces fixed the overlap in all 360 wide shots in that review.

### When the two kings finally get to talk

After the game, **Watch finale** offers one of [17 original scenes](work/ru-finales/index.ts) written first in Russian. The same cast takes a curtain call. A discovered mate credits the actual checking piece. An underpromoted knight keeps the pawn's identity. On board B in Bughouse a winning delivery gets its own joke. The [director](src/game/finale.ts) handles a resignation without a first move as well.

I used [a second reading](work/critic-finales/REPORT.md) to make the English and Russian endings fit what we see, then checked the [17 finishes](work/russian-comedy/finales.test.ts) with legal play. [Browser trials](work/russian-comedy/finale-browser.mjs) in Chromium, Firefox and WebKit covered 88 lines, both languages, actor identities, a last-move replay and the way back to the result.

The multiplayer critic caught three bugs outside the theatre. Tapping the language button could miss it during a reduced-motion game. Opening the game record and clicking Undo could also send the click to the main game and undo two turns. A seat changing hands could leave a player without a rematch button. I fixed all three. Two new Playwright scenarios exercise the invitation, resignation, rematch, Fool's Mate and one-click undo. In an extra test four tabs played a Bughouse drop mate and voted for a new game.

### Give the pieces permission to misbehave

Added [60 new Russian exchanges](work/ru-after-dark/index.ts) with English versions and [a second reading](work/critic-after-dark/REPORT.md). Each of the 30 capture stories has three clean scripts, one optional sharper exchange and one optional cheeky one. Defaults stay clean. Rating a line separately from the gesture let the captured piece keep performing its part. [Tests](work/russian-comedy/optional.test.ts) check all four combinations, both speakers, both languages and what the record, search results and replay can show. The copy button briefly kept the preceding selection’s state after a search. It now waits for the new line selection. An optional take stays private.

The two [silent captures](work/ru-pantomime/NOTES.md) now have their own physical payoffs. The line jumper crosses both arms over the stolen spot. The king learns how a television antenna feels. A [phone review](work/critic-bands/REPORT.md) found the opening caption could cover a far-rank performer. The camera now takes the destination into account when setting aside reading space, and waits briefly for an actor to get out of the way. A [keyboard and touch review](work/critic-result/REPORT.md) also led to fixes in the finale controls on short screens.

### Let the pawns get caught in the act

Added [14 paired routines](work/ru-street/BEATS.md) to live play and the library, giving each kind of prank ten physical variations. A snowball can become a crumpled flag of surrender. A pawn tries to pass off a bread ring as a monocle. [The second reading](work/critic-yard/REPORT.md) helped trim the three Russian and English exchanges for each action. [Hands](work/ru-street-acting/NOTES.md), [props](work/ru-street-props/NOTES.md) and [sound](work/ru-street-foley/NOTES.md) follow the same cues in both languages.

A [browser run](work/russian-comedy/yard-live.mjs) took every new act from board to game record to replay. I fixed a crowded pair of Russian library tabs at 320 px, kept the props audible during silent takes and ran the [42 readings](work/russian-comedy/yard-browser.mjs) in Chromium, Firefox and WebKit.

### Keep the board playable on a slow connection

The live rehearsal of the snowball scene led to a second image issue. The high-resolution wood arrived 82 seconds into the Chromium run and 98 seconds into the WebKit run on the test connection. Under [a deliberately stalled download](work/qa/timber.mjs), the opening board showed two identical mean luminance values of 49. Both halves of the wood map were being sampled before their pixels existed.

I added a small [procedural grain](src/art/finish.ts) in the same arrangement of maple and walnut. It is available on the first frame and remains usable if the transfer fails. The full texture can replace it while a second renderer is open. With the request paused, all three engines now measure 82 for the dark squares and 204 for the light squares. With the photo in place the values are 81–82 and 205–206. There is no extra download.

### Send postcards from the other board

Staged [twelve Russian and English sketches](work/ru-variants/BEATS.md) with [ten moving props](work/ru-variant-props/NOTES.md), two mimes and [a shared stereo score](work/ru-variant-foley/NOTES.md). The knight’s delivery comes with a pail of oats. A king's three bows convince a sunflower that three days have passed. The [dialogue review](work/critic-variants/REPORT.md) helped the captions match the reveals.

[Castling and drop invitations](src/library/variants.ts) are optional in the move record. The performance remembers the actual actors on either board. I checked [both colors in every Chess960 layout](work/russian-comedy/variants.test.ts), the latest trip of a pawn returning from promotion and the [return path to the correct board](work/russian-comedy/variant-live.mjs). A separate library shelf makes all twelve stories available without arranging a game.

Repeated visits exposed an old WebKit limit. The browser counted discarded preview canvases and eventually disconnected the oldest board. The library now reuses one renderer while releasing the cast, photos, controls and scene on close. The [36-visit test](work/russian-comedy/surface.mjs) left the two Bughouse boards and one preview connected in all three browsers.

### 12 Dec, 22:47 UTC · The board gives the cast its cue

Added [72 Russian and English jokes](work/ru-club/BEATS.md) based on twelve positions. A pair of doubled pawns share a train ticket. A pinned knight has been on his feet so long the pedometer thinks he has walked five versts. Each exchange has its own [pantomime](work/ru-club-acting/NOTES.md) and [sound cues](work/ru-club-foley/NOTES.md). The library can find a reading by an exact short reply. The [director](work/writers-room/club.ts) reads moves and visible squares without asking the chess engine. I tested false alarms and both colors, including which previous move counts in a two-board game. [Simulating 120 games](work/russian-comedy/NOTES.md) kept speech to 22.9 percent of moves at normal frequency. The 207 live duets share the same archive and replay controls.

### 12 Dec, 23:04 UTC · Leave room for the answer

The [repertory review](work/critic-repertory/REPORT.md) caught a common interruption. Choosing the next piece silenced both speakers. I let an exchange finish during selection, protecting the destinations and moving the line into the title area on a crowded drop. At brisk speed the [120 scripted games](work/russian-comedy/NOTES.md) went from 309 unread replies to three. Fewer conversations start at that pace because another can still be in progress. [Chromium, WebKit and Firefox](work/russian-comedy/reading.mjs) kept the selected square and destinations readable.

The [camera survey](work/camera-survey/REVIEW.md) compared every Chess960 start from both sides. At 64° every human badge center cleared the nearest actors. At 58° the two other casts passed two head taps which had previously selected the wrong pieces. These angles now apply on reset, handoff and a new game. An angle set by hand stays in place when changing costumes.

The [multiplayer review](work/critic-tables/REPORT.md) found that a Firefox tab could reload without the host or guest noticing for about 95 seconds. In browsers supporting [Web Locks](work/tab-recovery/README.md), closing a local tab now releases the seat promptly even with every goodbye lost. All 18 two-player reload tests passed. The three four-player runs continued through nine moves, reloads, resignation, rematch and mate on B. The expanded partner board handles Tab and B. Reserve summaries identify each piece for assistive technology, turns and announcements follow the visible board, and the Russian check label stays clear of the help button.

### 12 Dec, 23:23 UTC · Borrowed faces and a firm grip

The [close-up review](work/critic-appearance/REVIEW.md) found an open back on the photo frame, duplicate eyes and hats flattening with a duck. The [new mounts](work/appearance/NOTES.md) passed front and back checks for 768 combinations of actor, promotion and costume. The helmet, head and base stay in proportion through a missed slap. Full-size badges remain in play, with smaller enamel insets in the library. The forgetful pawn now grasps the iron by its handle and releases it on the last line. The rehearsal test checks the grip through all five parts of the story.

### 12 Dec, 23:43 UTC · Let the cast get to know one another

A quiet move can now start one of [192 new personal scenes](work/russian-comedy/personal.ts). A teammate answers. If the original actor sticks around, there may be a third line a few moves later. The [bilingual review](work/critic-personal/REPORT.md) read each scene with that last line hidden and I adopted or adapted 30 edits. The pawn selling a corner flat calls the missing walls a selling point. In the medieval cast, nobody dares disturb the fly hiding a negative on the royal pay decree.

The [rehearsal](work/russian-comedy/personal-report.mjs) found named appearances beyond the opening in 107 of 120 games, up from 65. The first two lines of a scene play together. A later retort requires the original piece and an accepted first exchange. A capture or a promotion ends the opportunity. The record only gives away lines the audience got to hear. [Motion](work/ru-personal-acting/NOTES.md) and [sound](work/ru-personal-foley/NOTES.md) use the individual part and the production.

In the library, go to Cast and switch between Solos and With a friend. Each person has one role as a guest as well as their own number. Searching for either name finds the pair. The [casting test](work/russian-comedy/casting-browser.mjs) also caught an unfinished photo crop disappearing during a language change. The same canvas now keeps the exact crop and zoom. A draft portrait can go onstage straight from setup and come back to the same seat, without starting the game.

### 13 Dec, 00:00 UTC · Which seat is mine?

The [lobby playtest](work/critic-cast-lobby/REPORT.md) found a tip that could name the bots as your team. Your card now shows both human seats in two-against-bots, and names the right teammate for each of four players. The same invitation can open again in the current tab. A pending invite waits for you to finish editing a portrait.

On one screen either reserve tray can now be active. Rotating the board turns the player names and trays with it. Passing the turn leaves them alone unless the board also turns. In [the two-pawn rehearsal](work/multiplayer/seats.mjs), White and Black both dropped a pawn from the other board. The pieces kept their names across undo, redo and manual camera changes. Shorter screens also exposed two narrow nameplates in the Festival set.

### 13 Dec, 00:16 UTC · Give the two kings separate memories

The [new drop repertoire](work/ru-couriers/index.ts) adds 104 short scenes to the original eight. A knight has an appointment with the barber. A rook brings the tenants. A queen learns what the court is wearing. Checking drops address the opposing king. When a promoted piece reappears as a pawn, its own king can notice the difference.

The [rules rehearsal](work/critic-crossing/NOTES.md) compared 2,544 board snapshots with an independent implementation. A three-drop return can cross two different kings, so [the casting code](src/game/couriers.ts) follows the actual piece, role, board, king and script. An interrupted attempt can try again. In the same 40 games, appearances by the original generic delivery fell from 110 to 12. [Acting, feedback and results](work/russian-comedy/NOTES.md) include the timing of the 38 continuations.

The library has 535 entries by default and four more with the extra gestures on. In Sketches, Bughouse has its own shelf. Return visit and First visit connect the matching rows. In the scoresheet the same buttons only connect real entries from this match. Cyrillic О-О-О and Л:Ф both work in search.

### 13 Dec, 00:24 UTC · Play in Russian with the keyboard

A [Russian-language playtest](work/critic-russianplay/REPORT.md) found a silent correction of invalid Chess960 numbers after a switch of color. Keep the text, explain the range in the selected language and take the player back to the field. Give each room seat a distinct spoken label, restore focus when changing tabs or editing a photo, match the phone’s «Сцены» button, and explain that a Bughouse resignation stops both boards. Describe the wordless voices and the library sections affected by the chatter switch. A private clip outside a new filter still identifies itself as private.

[Regression checks](work/critic-russianplay/review.mjs) passed in Chromium, Firefox and WebKit. The language in a direct link comes first, then the saved player preference. A fresh profile whose browser language is Russian now starts in Russian. On a Russian keyboard Б and Ю step through a film and the key marked with a period opens search.

### 13 Dec, 00:41 UTC · Let the whole board join in

The five new reactions to check each have a separate mate ending. Some players put up a hand in class, someone else tries to disappear and the king has a cheat sheet. [The notes](work/russian-comedy/NOTES.md) cover acting, sound, 40 bilingual exchanges and the 120-game rehearsal. Search **вся доска** or **whole board** in the library. The 545 standard entries include all ten group scenes. Four other entries depend on optional grown-up gestures.

The [four-player rehearsal](work/critic-friends/NOTES.md) also exposed a view bug when resigning on board B. Use the actual camera side for both reserves and clear the selection. [A retest](work/critic-friends/ending.mjs) in Chromium kept the correct labels and pieces through the result and a language change.

### 13 Dec, 00:56 UTC · Do the glasses actually touch?

The [visual review](work/critic-fidelity/REPORT.md) found a gap at the very moment the knights clink glasses. Match the rims in three dimensions, turn the faces toward the audience and take a wooden knock out of the [double toast](work/ru-toast/NOTES.md). The rehearsal covered 384 contacts. Ebony kept its existing grip.

In [Hot Off the Press](work/ru-newspaper/REPORT.md) the bishop follows three pictures with a red pencil. Now the sleeve stays behind the newspaper. The pencil point and the red line meet. A sweep across four sets and eight takes found no unintended page contact in 19,232 poses. The [gesture rehearsal](work/ru-unfold/NOTES.md) separated the rooks’ cuffs on the way out of folded arms, kept the bishop’s smile visible as he polishes his halo, and shortened two reaches in the finales. Screens for all three reports can be regenerated locally with the scripts alongside them.

### 13 Dec, 01:12 UTC · Ask for a pawn, save the game

Both online Bughouse formats now allow two-way requests for a piece or a pause. The first guest joins the host’s team. In a full lobby two guests can arrange a swap by agreement. The count on a crowded reserve opens a full list, including local names and pictures. In [the four-player drill](work/critic-friends/signals.mjs) a request in Russian reached a partner playing in English. The partner answered with a pawn without losing their selection. The drop on c6 blocked check.

I first tested with several tabs. Then the [separate browser profiles](work/multiplayer/NOTES.md) caught an error during the handshake. Our network library turned an absent request into an explicit null. We now omit empty fields and test the actual binary encoding. A second live run passed with four people and again with two people against the computer.

### 13 Dec, 01:22 UTC · Give everyone a face on the first visit

The [slow connection test](work/critic-load/REPORT.md) caught 16 empty seats for more than two seconds. Embed [192 small portraits](work/ru-identity/NOTES.md) and replace each sheet only after it decodes. Keep the set picker, player badges and title usable with artwork blocked. The first screen offers a retry if the game files go missing. Chromium, Firefox and WebKit passed [the delivery test](work/qa/portrait-delivery.mjs) with requests held back, failed and restored.

For [the two human sets](work/ru-materials/NOTES.md), give hands and faces the same light. Separate cloth, metal and hair. Render the new portraits from the same meshes. In a software benchmark the extra detail cost about 4% on full redraws. Skipping idle redraws on slow renderers cut the measured wait for the Cast dialog from up to 716 ms to 11–13 ms in the same four-set exercise.

### 13 Dec, 01:36 UTC · Test the jokes against what the audience sees

The king’s slippers and pillow gave away the end of his visit on the library card. A pawn asking for a raise sounded too much like the older routine. His new retort uses his own king’s boast. I revised [84 beats and four cards](work/critic-dialogue/NOTES.md), checked all 2,102 beats for language conflicts and [rehearsed each anecdote in both languages](work/russian-comedy/editor-browser.mjs). Chromium, Firefox and WebKit displayed all 250 tested captions inside their panels.

### 13 Dec, 02:04 UTC · Can the audience see the joke?

The [camera audit](work/critic-sight/REPORT.md) found that a fixed mark on the diagonal often missed the place where the actors actually stopped. Aim at the two actors and their meeting point. When one foreground neighbour is still in the way, let that piece quietly make room. In [1,840 desktop views](work/ru-angle/NOTES.md) the number of scenes with more than a quarter of a body hidden fell from 46 to 10. No bystander covered half an actor. In 120 games the silent reaction appeared on 21% of captures across seats and sets.

The [bishop](work/ru-mop/NOTES.md) now chooses the clear hand before arguing with the upstairs rook. The two knocks follow it in stereo. The [pawn's gift](work/ru-zucchini/NOTES.md) gets a lower scoop so the queen and a neighbour at e3 have room. The 576 mop trials and 112 zucchini trials found no further contact with neighbours in those scenes. The [six bilingual front row scenes](work/ru-spectator-reel/NOTES.md) give the bystanders proper speaking parts in the library. This brings the default library to 551 titles, with four more behind the gesture setting.

### 13 Dec, 02:25 UTC · Keep the right move and seat

A [first-time player](work/critic-discovery/NOTES.md) tried to replay a knight's offer of a pancake by tapping the words under **Реплики**. Nothing happened. Another exchange ended after the next move, so the last-move button opened a different sketch. Group recorded lines by turn. Tap either line to watch that exact cast and title. For a silent prank, put a second button under the move. [Checks](work/ru-replay/NOTES.md) covered the recordings in both languages, focus on return, photos, humor gates and board B. Updated the two README images from the game.

The [live browser checks](work/critic-publicroom/NOTES.md) finished games in both Bughouse lineups, Classic and Chess960. A Firefox guest sometimes lost its route to a Chromium host after refreshing. Reconnect detected a service failure even when the service was up. [Separate the failures](work/ru-return/NOTES.md), retry a failed data channel and show the steps to keep the same seat. Resuming the host's original tab first restored all four players, including the two named pawns in B Black's reserve. Both before and after more drops, all four exported game records matched.

### 13 Dec, 02:53 UTC · Read the board, see the wave

The [visual review](work/critic-fidelity/REPORT.md) found a pale white crown, disappearing bishop cuts and a suitcase that looked glued to the knight. [Carve the cut to the actual wood profile](work/ru-ebony/NOTES.md), shade the recesses and give the modern broadcasters a [pale bridge over the hair](work/ru-headphones/NOTES.md). All 144 white head samples in eight opening arrangements gained local contrast. Rerendered the full portraits, the set chooser, all 192 small portraits and the README opening. The new headset adds 0.14% to the triangle count of the modern opening. Both casts keep the previous draw count.

The [suitcase](work/ru-luggage/NOTES.md) takes the train on its own wheels. A blue cuff makes the white palm visible. At the first wave in the enlarged Medieval check scene the glove went from 64% visible to 98%. At the wheel sound the knight's badge is clear. For the [quiet moves](work/ru-sleeves/NOTES.md), guide the pawn's punch past his eyes and the bishop's finger to his lips. The polishing hand has to clear the headset as well as an optional photo.

A fresh chess review found a [partial Redo](work/critic-rules/redo.mjs) that woke a bot and discarded the next teammate's move. In local Bughouse against bots the view now follows the next recorded human turn. The second Redo restored all five plies after a 2.2 second pause. Four human players keep their previous board behavior. A [check ending in a draw](work/critic-rules/draws.mjs) could also trigger a checkmate announcement and celebration. Repetition, insufficient material and a fifty-move draw now give the ordinary check reaction and draw result. Actual checkmate still takes precedence after 100 half-moves. The earlier [room recovery](work/ru-return/NOTES.md) update passed on Pages with two and four players.

### 13 Dec, 03:14 UTC · Wait for the landing

The [sound review](work/critic-acoustics/NOTES.md) caught a cork that popped before it took off, a missed slap a third of a second early in slow motion and a capture that kept sounding while the player was reading history. Score each move against its own gestures. [Separate the board, player and menu](work/ru-resume-audio/NOTES.md) so you can pause the board, watch a different sketch and still hear the original landing. A [speaker in the player](work/ru-speaker/NOTES.md) works with M or Ь. All three browsers kept the correct audio and pose through three interruptions in one capture. The 72 quiet routines produced distinct scores at the same duration in six takes.

The [rules review](work/critic-rules/NOTES.md) found that a bot following the opening book could overlook its partner's mate in one. Prefer the decisive delivery when already visible. Both colors found it in every trial across the three difficulty levels, 72 in total. The partner still has to play the drop while it’s available. A separate check against a reference agreed on 271,128 legal Chess960 king moves.

### 13 Dec, 03:25 UTC · More than one game

Repeatedly switching between Bughouse and Chess960 left an extra renderer attached to the small board on each visit. [Keep one renderer](work/critic-long-play/REPORT.md), clear all its actors and photos and leave the hidden drawing buffer at one pixel. Release the old player’s event handlers and detach its canvas, which was keeping a whole previous cast alive. In the Chromium tests, the last two identical visits used the same number of buffers, textures and programs. All seven tagged partner photos and all eight replay textures were released. Applying a new set from the keyboard now restores both the highlight and the square announcement.

A [rendering trial](work/ru-flow/NOTES.md) changed some edge pixels when I cut out the center of the moulding. I kept the wood and skipped just the pixels covered by squares. The middle of the Fantasy capture took 46.1 ms instead of 72.3 ms in the software renderer. The three browsers agreed with their reference frames in 1,368 comparisons. The [pawn high five](work/ru-staging/NOTES.md) now lands palm to palm in the two human casts as well as the carved ones.

The opposing knight used to disappear just as his face changed. A [short rehearsal](src/art/jump.ts) measures the top of the moving mesh and its props before the first frame. Anchor the near edge and let the lens open only if the far jump needs it. In [1,392 launch and return trials](work/critic-cuts/land.mjs), 1,124 trajectories would have crossed the top edge. The new framing kept every sampled pose inside. All 32 manual controls and restoration checks passed.

### 13 Dec, 03:45 UTC · Two kings at a loose end

Let the way the game ended determine the last joke. The [two kings](work/ru-ties/NOTES.md) can argue over wet paint, a skipping record, an indestructible birthday candle or a wallet with one tenant. A [draw routine](work/russian-comedy/ties.ts) can play when the game ends. Most positions also keep a chance of a quieter ending. A draw delivered with check always gets the right draw scene when the performances are on. The optional longer finale stays available.

Time the [actors](work/ru-tie-acting/NOTES.md), [objects](work/ru-tie-props/NOTES.md) and [sounds](work/ru-tie-foley/NOTES.md) together. Play all three identical skips, but let the entire cast anticipate the third one. The needle and the wick are small in the full-board view. The player offers a closer look and preserves the chosen joke during a change of cast. It also preserves the actual kings and surviving witnesses in a replay.

[Four legal endings](work/russian-comedy/ties-live.mjs) led to the right pictures, lines and links in Chromium, Firefox and WebKit. The [player test](work/russian-comedy/ties-browser.mjs) covered the 16 new exchanges in both languages. Four seeds, all four sets and both zoom levels passed the framing check. The 96 stereo mixes finished cleanly.

### 13 Dec, 03:52 UTC · A returning guest

Repeated Firefox guest reloads sometimes left the room paused at connection setup. Renewing the host registration let the guest back in but risked interrupting everyone else. Instead, [keep the registration](work/critic-return/NOTES.md) and give each remote guest a separate browser document on the host. Retire an attempt that never opens. Retain the earlier route if the host cannot start the helper and the manual recovery controls if a direct connection still fails.

With the integrated code a Firefox guest returned as B Black in 3.67 seconds. The other two connections stayed in place. After two drops and two captures, all four records agreed and both reserve pawns were back in order. Two Firefox-hosted reloads and one WebKit-hosted reload also passed. Each host released all the connection documents on exit. These were separate browser profiles on a single machine using one network.

### 13 Dec, 04:05 UTC · A pawn in a tutu

A critic could see the different paths and still had trouble telling ordinary pawn gestures apart at game size. Give the [speaker and weightlifter](work/ru-pawn-weight/NOTES.md) and the [dancer and commuter](work/ru-pawn-rush/NOTES.md) four different outlines and a clear reversal. Put the seven [new sounds](work/ru-pawn-foley/NOTES.md) on the same gesture clock. The small phone preview cut off a door when it came off its hinges. Back up for just this clip. All 72 walks now fit in the framing sweep at six seeds in every set.

Some players remember the joke but lose the title. Add [visual terms in both languages](work/ru-move-words/index.ts) for the 72 moves, 90 captures and 40 antics. Give exact titles and quotes priority. A search for мат used to find unrelated entries containing шахматы or материал. The new [checks](tests/gallery.test.ts) cover those matches as well as mixed-language queries with dialogue disabled.

An [image trial](work/critic-entry/REPORT.md) showed that the apparent repeat transfers came from the browser cache. The Modern and Fantasy links did fetch an unnecessary 46,160 bytes of background art before their chosen scenery. Use a selector that waits for the set. Delaying the rest of the board art left a plain background on a slow connection for as long as 2.8 seconds after closing a preview, so keep that art ready. The last [four-player run on Pages](work/critic-return/NOTES.md) restored Firefox in 3.91 seconds, with all four records in agreement.

### 13 Dec, 04:20 UTC · Eyes on the other actor

The [art critic](work/critic-human/REPORT.md) could see the helmets, but the eyebrows of every near Medieval pawn disappeared under the brim. Let [the pawns look up a little](work/ru-eyeline/NOTES.md). Both seats now see all the brow samples in the opening and six moves later. Actors follow each other and five troublesome props with their eyes. The first upward glance hid some pupils under an eyelid. Make the upper lid follow the cornea. All 20,736 test rays cleared the skin, with no unexpected occlusion by the lids.

In the player, [give the queen’s curls](work/ru-hair/NOTES.md) different contours, let the [tailoring](work/ru-tailoring/NOTES.md) fold at the elbow and tuck the neck inside the jaw. [Close the fingertips](work/ru-palms/NOTES.md) and model the thumb and palm as one surface. All 556 sampled hand transforms matched. The opening board kept its draw count with 128 fewer triangles. Three engines agreed on contact in the high-five. The 182,016-pose hand and sleeve check found no active crossings, including with photos. Rebuild the human portrait sheets, set picker and cast thumbnails from the revised models. There are still small angular highlights on a tight thumb bend, a slight elbow join in a few poses and visible facets in the hair at very high magnification.

### 13 Dec, 04:39 UTC · Two boards in motion

The [timing critic](work/critic-fps/NOTES.md) saw the partner board repaint the entire cast while only its first pawn moved. On Chromium with SwiftShader, reusing its still areas brought simultaneous Modern moves from about 6 to 20 animation callbacks per second. Keep the idle pose steady while the pointer changes squares too. The partner board needs a preserved color buffer. Tracked captures still rely on full redraws.

[Looking for stale marks](work/ru-tiles/NOTES.md) uncovered a separate trail left by the ice cream and stork. Include every serial prop in the bounds. All 2,880 story frames now match a full draw in the Chromium check. The Firefox comparison found occasional first-frame pixel differences. The same variation also appeared between repeated full draws with the optimization bypassed. Keep the smoothing and document the control.

### 13 Dec, 04:57 UTC · The lift goes down without him

The [move critic](work/critic-wide-moves/REPORT.md) found the queen's two musical gestures just 1.9 pixels apart at phone size after subtracting the base movement. Keep the travel and change what the performers are trying to do. The [before and after comparison](docs/quiet-moves.jpg) uses the same legal game, seed, clock and view for each row.

Give the rook [a lift and a load of bricks](work/ru-rook-lift/NOTES.md), then [a roller and a form to approve](work/ru-rook-bureau/NOTES.md). The queen's [scarf and balalaika](work/ru-queen-strings/NOTES.md) need room to swing and her [masks and popcorn](work/ru-queen-theatre/NOTES.md) need an audience. Turn her shoulders for a crowded diagonal. Some crowns can still hide a hand for a moment. The popcorn is easiest to see in the player.

The [rook](work/ru-rook-foley/NOTES.md) and [queen](work/ru-queen-foley/NOTES.md) have 19 new instrument sounds between them. Check the loudest 10 ms of each accent against the hand motion at five speeds. All four sets passed the camera checks with seven seeds. The extended sleeve test limits hand offsets to the performers who use them.

After publishing the two-board changes, [two profiles on Pages](work/critic-publicroom/team.mjs) traded requests and dropped a pawn on each board against the computer. One player used Russian and the other English. The BPGNs agreed both before and after a rematch. This check used local profiles on one machine.

### 13 Dec, 05:10 UTC · Orders from the king

The four [king routines that relied on open hands](work/critic-wide-moves/REPORT.md) now have things to go wrong. A medal ceremony and a compass test his [authority](work/ru-king-orders/NOTES.md). A felt boot and an umbrella test his [courage](work/ru-king-weather/NOTES.md). Put the decisive gesture on the library poster. The same gestures play at board scale. Keep the original route, tempo and landing. All [nine sounds](work/ru-king-foley/NOTES.md) are synthesized locally.

The ceremony and weather sweeps covered 101,120 and 30,208 crowded poses, respectively. A denser diagonal pass found a fleeting contact between the Fantasy boot and a neighbour. The king now draws his wrist in on the recoil. Rechecked those 5,728 poses. A crown can still briefly hide the compass from the far side. Seven takes of the entire move shelf passed both camera sizes. All four king clips played and searched in Chromium, WebKit and Firefox with matching sound. All 557 tests passed locally.

The previous eight moves also passed on Pages, including both languages, the four speeds, sound and enlarged view. All 34 files matched the local build.

### 13 Dec, 05:21 UTC · The floor replies

Both listening gestures used to hide most of the business behind the bishop's head. On one diagonal [a red ear trumpet and a loose halo](work/ru-bishop-ring/NOTES.md) put the answer beyond his shoulders. The other two sketches play [hypocrisy and false modesty](work/ru-bishop-modesty/NOTES.md) with mittens and a miniature gold statue. The plate, semaphore, spin and zipper keep their earlier performances. All four new moves have [sound](work/ru-bishop-foley/NOTES.md), a preview pose and search terms in both languages.

Black's optional close view clipped the edge of the bell and halo at phone size. Widening just these two shots cleared 44,352 sampled frames. The library sweeps for the two pairs covered 45,248 and 22,800 poses. The first full suite caught an older open-palm expectation for b3. The sleeve test now measures both brush strokes, the change in grip and the two turns of the hoop while keeping the arm limits. All 563 tests passed. A far neighbour can briefly hide part of the hand. Cloth detail is clearest in close-up.

All 34 public files from the previous round matched the tested build. The four king scenes passed on Pages, including stereo samples and both language searches.

### 13 Dec, 05:35 UTC · Ski patrol

The [wide shot](docs/quiet-moves-2.jpg) compares the last twelve revised ordinary moves at the same six instants on a 390 px phone screen. After the gallery critic saw the knight's muzzle swallow the hand signal, give him skis and sticks, [a drum with a mind of its own](work/ru-knight-parade/NOTES.md), [two paper horns and a weather vane](work/ru-knight-hiccup/NOTES.md). Put the [four snare strokes](work/ru-knight-foley/NOTES.md) on the frame each mallet meets the drum. In both languages search by what the audience remembers, including `horse on skis` and `лошадка с петухом`.

The two pairs passed 61,824 and 164,352 sampled jumps among neighbouring pieces. The first framing clipped a ski pole and the longer paper curl in the optional close shot from the far side. Give the four routines separate margins. Keep the pan and landing. Check the library in two sizes, ten takes and four sets. The full suite also caught a pursed-lip expression reserved for opt-in scenes. The knight now looks worried before a hiccup. All 570 tests passed. Chromium, WebKit and Firefox agreed on the four scores.

The previous four bishop scenes also passed on Pages, with all 34 files matched. Start the next [writing pass](work/ru-quiet-lines/BRIEF.md) by asking which remarks would still make sense if the prop disappeared. The strongest ones should depend on what just happened.

### 13 Dec, 05:56 UTC · The boot forgot the foot

The previous release passed on Pages with matching hashes for all 34 files. After eleven hours and 39 minutes of the Russian-first pass, give all 72 ordinary moves a line someone could infer from the business on screen. Three writing groups and a [separate reader](work/critic-asides/REVIEW.md) tried 288 jokes in each language. «Валенок, стой! Ты куда без ноги?» makes sense even with the king's hand inside it.

[Three trials](work/ru-quiet-lines/NOTES.md) measured how much room to give the new writing. One in four competing openings cost too many story endings. Give one in eight to a visible prop, keep running stories, and make both prop readings easy to see directly in the library. Options for an acted turn now use named fields. An existing numbered link keeps its line. An unnumbered ordinary move defaults to a joke about that move.

576 tests and the separate writer checks passed. A test with a photographed pawn in Chromium, Firefox and WebKit reopened the accepted line in a clean public preview. An editor tested the library and found two ways to lose one's place. Compare and keyboard navigation are next.

### 13 Dec, 06:12 UTC · The missing fifth exchange

[An adversarial library test](work/critic-tickets/REPORT.md) found that returning from Compare could forget a chosen line. Keep a short comparison history. Use the previous arrow to come back, **Shift+T** for the reverse order and a count for the number of routines available. A result can leave the visible list during a comparison, so keep its original search. Move keyboard focus with the current row.

[Tests in three browsers](work/critic-tickets/FOLLOWUP.md) brought a shared performance back to the same text and time after three or ten comparisons. All 432 cast-specific ordinary move quotations found their correct alternatives in Russian and English. A new title suggestion changes only the preview set. Both languages now travel with copied previews. The previous release's 34 files matched Pages, including the new prop jokes in the public player.

### 13 Dec, 06:38 UTC · A door, a dance and a signature

A [silent review](work/critic-matchups/REPORT.md) found three central gestures hidden by the same long hover. The pawn now knocks twice. The rook offers an ear. A knight falls out of a dip when he takes the applause. The queen signs while the king keeps a second panel folded. The position of nearby pieces, the set, portraits and the viewing side now affect how they reach and land. [Phone frames](docs/three-captures.jpg) show all three.

The [18 exchanges](work/ru-pair-lines/NOTES.md) and their English versions use the same event clock as [the sounds](work/ru-pair-foley/NOTES.md). Game replays kept both lines in all four sets in three browsers. The first run caught a late king landing and redundant search keywords. After the fixes the dry attacks tracked the gestures and all 144 stereo mixes passed. One new dialogue made it into the normal sample of 8,814 half-moves. The library makes the unusual encounters available on demand. The previous public build passed the 34-file comparison.

### 13 Dec, 06:50 UTC · While you were reading

A [multiplayer review](work/critic-table/NOTES.md) left Moves open during mate. The host saved a PGN ending after 2.g4 with an asterisk. The score now follows the room. Late moves show up in gold even on the other Bughouse board. The animation and the speakers wait for you. Exports include the host-confirmed result and round number. Local four-player results name the decisive board. Russian shared play reads «На одном устройстве». The turn indicator is visible from the first move.

All [twelve tab runs](work/critic-table/VERIFICATION.md) passed in three browser engines. The touch test exported identical PGNs on both sides of the interruption. [Lobby checks](work/rejoin-signs/NOTES.md) recovered a guest's swapped seat, declined a fresh tab in the full room and explained the effect of starting with an outstanding exchange. All 34 files of the preceding capture release matched Pages and four stereo performances passed there.

### 13 Dec, 07:18 UTC · Getting four players to the table

An HTTP 522 on the fourth seat also occurred with a local copy using the public connection service. [Separated three waits](work/ru-loading/NOTES.md) for downloading, registration and contacting the host. A late reply keeps the original guest. All three browsers passed the simulated 62-second join. Four independent profiles played through the service after several failures and one manual retry. Their exported records agreed after a rematch.

Split the large entry module and separated the capture dialogue collection from helpers used by other sketches. In the development sample, changing one line went from 700 to 217 KiB of JavaScript on a return visit. The first visit costs about 1% more code. The standalone file still contains the whole game.

### 13 Dec, 07:31 UTC · Getting back to the right seat

The [public four-player rematch](work/ru-loading/NOTES.md) passed despite four HTTP 522 responses during registration. The next [phone review](work/critic-room-phone/REPORT.md) found a saved host offered a guest button while host recovery was out of view. Moved host recovery to the fixed footer and gave Enter the same behavior. Disconnected guests no longer see stale seat checks or a promise that their seat will automatically open. The board distinguishes a closed room from a pause.

The partner board's team control was sitting on the corner rook in short landscape windows. Moved both controls into the header and restored the seat exchange arrow at 320 pixels. The [browser check](work/critic-room-phone/partner.mjs) reached all 64 squares across eleven screen sizes in both languages.

### 13 Dec, 07:43 UTC · The bishop’s last two words

The red passenger handle, carousel, royal wave, hiccup and folding speech give [five first captures](docs/five-captures.jpg) their own silhouettes and [sound cues](work/ru-pair-foley/NOTES.md). [Eleven pairings](work/ru-pair-lines/NOTES.md) gained 66 Russian exchanges with English adaptations. A replay and translation check on each new performance passed in all three browser engines.

A promotion test caught a missing crease. The pawn now finishes the speech and takes its existing photo into the new role. The [corner review](work/ru-labels/NOTES.md) found a camera turn could crop the hat or photo before the board returned. The camera pans toward corners a little earlier. Both wide and close views cleared 1,152 promotion cases each. The caption width change removed all 765 split names from the Chromium sample, including «Портвейн».

### 13 Dec, 08:05 UTC · Same Wi-Fi, one guest at a time

The public rematch took several retries while the connection service returned HTTP 522. Added [direct play](work/room-direct/NOTES.md) for friends on the same network. Create a room without reaching the service or invite a nearby guest into an existing room. The host sends each person a private link, then pastes their reply. The original host still owns the moves and seats.

The in-browser checks passed both Bughouse lineups, Classic and a Chess960 swap castle with the service blocked. The four-player test survived a guest reload and a host reload with fresh invitations. The same computer ran independent profiles. Two copies of Firefox or two copies of WebKit failed in the initial transport trials, so the help recommends Chrome on both ends. The ordinary invite stays the default.

### 13 Dec, 08:34 UTC · The driving lesson and five more captures

Verified all 42 public files of the Wi-Fi build. Two Chromium profiles finished a direct game on Pages through checkmate and a rematch. Two physical machines remain untested.

The [next six duets](docs/six-captures.jpg) give the actors a physical reason to answer back. The pawn's driving instructor discovers the problem with reversing. The rook receives a house call, the back row overhears two bishops, a halo changes owners, two queens fight over a light and a building inspector trims one storey. Wrote [36 bilingual exchanges](work/ru-radio-six/NOTES.md), scored the actions and tested both the short and the long replies.

The theatre review found 14 late exchanges in 43 new pair readings in longer games. Checking captures now start the exchange on approach and can cue the chorus at landing. Six checking positions in Chromium kept the exact setup and answer through replay, link and language change. Firefox also passed all six ordinary captures. The [camera change](work/ru-angle/NOTES.md) cleared eight obstructed props in 624 views. The gallery understands searches like «пешка за рулём» and “two whispering bishops”.

### 13 Dec, 08:49 UTC · On the next board

The six-capture update reached Pages. The public rehearsal eventually matched all six soundtracks, dialogue and searches. One earlier cold start received HTTP 503 for the CSS file containing the portraits. The page now retries that sheet once. A persistent failure offers a bilingual reload, preserving a Wi-Fi invitation until the app is ready to show it. [The delivery checks](work/qa/portrait-delivery.mjs) exercised early and late 503s, two failed requests, reload, private fragment removal, 192 previews and the large sheets in Chromium, Firefox and WebKit.

The [text review](work/critic-table-talk/REPORT.md) found repeats across games. Added [short-lived history](work/ru-rematches/NOTES.md) and eight bilingual quips on a king's return. Among 210 game records at normal frequency, none of the consecutive pairs in the same sample and chess variant shared a line. Three pairs in the short, most talkative setting did. Browser rehearsals in all three engines confirmed that replay, undo, redo, a language switch and a different cast leave the right choices available.

### 13 Dec, 09:30 UTC · The king’s secret

The rematch and stylesheet release reached Pages. The 42-file comparison and all 192 miniature portraits passed with the high-resolution sheets held back.

An [independent viewing](work/critic-final-pairs/REPORT.md) guided ten new capture performances. [The royal box](docs/the-royal-box.jpg) includes a folding ruler, an interview, two over-loud shushes and a bishop ringing in tune. [Four kings and a doorman](docs/royal-captures.jpg) give the king a place to store a secret, a roll-down hiding place, an unexpected lift and an attempt to hide behind a pawn. The rook’s [stamp](docs/timecard.jpg) now lands on the applicant and briefly picks it up.

The [writers](work/ru-balcony/NOTES.md) added 60 Russian exchanges with English versions. All 30 first takes now have six readings per pair across the casts, with four to hear in any one set. The [sound rehearsal](work/ru-pair-foley/NOTES.md) passed 1,200 stereo mixes. The [camera checks](work/ru-angle/NOTES.md) caught a second pawn in front of the bishop’s microphone. Adjusting the spectator cue cleared the view in both the full game and crowded Bughouse.

A separate first-time player review found two problems to follow up. A copied game replay can lose its line even when that line exists in the public script. Three consecutive pawn captures can also look surprisingly similar in a full game.

### 13 Dec, 09:44 UTC · Two boards, one delivery

The eleven revised captures and 60 bilingual exchanges reached Pages. All 42 files matched and all five new king and doorman scenes played offline.

A [Bughouse rehearsal](work/critic-bughouse-captain/REPORT.md) completed the four-person and two-against-bots lineups. The same photo pawn crossed the boards twice. The four exports agreed. With the boards sharing a device, switching during a capture could put the delivery cue over the wrong board. The [new receipt](work/room-handoff/NOTES.md) follows its intended reserve through switches and rotations. The phone and desktop tests now land on the right destination three times in one flight. Reduced motion follows with just the outline. A second playtest finding concerns arrivals while watching a replay, which will need a visible return cue.

### 13 Dec, 09:54 UTC · When the same pawn takes twice

The delivery fix passed the clean tests and 18 browser cases. In a second rehearsal, three games covered the shared table, four online seats and two friends against bots. The four-player game completed 14 half-moves, the second online game 15. The participants’ records agreed. All 42 files matched Pages.

An [adversarial playtest](work/critic-first-night/NOTES.md) found three consecutive silent pawn captures hard to tell apart. Now the high five sends a pawn flying, the winner of rock-paper-scissors unfolds a double shift and a queue jumper takes the whole velvet barrier along. [Twelve frames](docs/three-pawns.jpg) compare the three takes. The [stereo tests](work/ru-pair-foley/NOTES.md) checked the snap and two paper flicks against a stretched animation. Chrome and WebKit matched the expected playback, including 0.25×. A desktop screenshot caught the edge of a post under a caption with zoom disabled. The corrected version passed the phone and desktop views.

### 13 Dec, 10:08 UTC · A notice during the replay and a missing script

The three pawn takes reached Pages. The 42 deployed files matched the build. All five replay checks matched the offline stereo mix on Firefox. On a fresh public visit, the cast script returned HTTP 503. Another visit passed all five clips in Chrome. A single missing script could still strand somebody on the welcome page.

The initial module now gets one automatic retry before play begins. A reload alone worked on Chromium and Firefox. WebKit remembered a missing dependency, so the retry uses a fresh path for a failed import. [Startup tests](work/qa/entry-retry.mjs) on all three engines passed with each of the ten initial scripts failed in turn. A persistent failure left the manual retry and an unread invitation intact. Errors after the board opens leave the game alone.

A [header in the library](work/room-replay/NOTES.md) now shows the next move, an incoming piece, requests, the result or a reconnect action while the board is paused. The test initially expected the wrong team to win after A Black resigned. The display correctly gave B Black’s team the win. All four profiles exported the same record. Classic, Chess960 and two friends against bots also passed.

### 13 Dec, 10:16 UTC · Which floor is that?

The live replay header and startup recovery reached Pages. All 42 files matched. The build passed 702 automated checks and 18 browser cases.

The [second take](work/russian-comedy/NOTES.md) now has another 120 Russian exchanges, each with an English adaptation. [Four of them](docs/second-takes.jpg) put a knight on the radio, a bishop on TV, a queen in a cloud of perfume and a king on the dance floor. Each new pair joined the existing pool. In a 180-game simulation the Normal setting spoke on 24.6% of moves. Six legal captures per browser kept both lines from the board through replay and sharing. Old numbered links kept their readings.

A separate art review identified a stiff collar, hovering lapels, oversized heads and red trim poking through a guard’s breastplate. The first proportion test improved posture without losing the actors’ eyes at phone size. Costume and pose experiments will follow.

### 13 Dec, 10:32 UTC · Which pawn said it?

The 120 new second-take exchanges are live. All 42 files matched the build. The opening script was slow enough to time out on one visit here. Two subsequent browser runs opened all four sample links with the correct scripts. The red-carpet checks now cover both the first flying-carpet joke and the original, explicitly numbered entrance.

The [first-night playtest](work/critic-first-night/NOTES.md) uncovered a real sharing bug. The castle lost a line and its pawn neighbour lost the whole point of an earlier slap. A [reproduction](work/copy-voice/NOTES.md) now keeps the original speakers and lines on a studio board. Checked 4,868 readings, then opened the two reported clips in fresh Chromium, Firefox and WebKit profiles. Black actors use the far rank when leading a studio pawn move or castle. Porting the scene still leaves photos and room details behind.

### 13 Dec, 10:52 UTC · The fitting room

Sharing the original cast and lines passed 716 automated checks and 18 browser cases. All 42 published files matched the build. Both examples played in both languages from Pages.

The [gallery review](work/critic-gallery/NOTES.md) led to new [costumes](docs/costumes.jpg) for all twelve roles in Medieval and 21st century. Heads sit lower. Coats lift separately at each shoulder, elbows fold with the hand, and a guard’s tabard ends inside the breastplate. The [fitting tests](work/atelier-fit/NOTES.md) followed over 220,000 points around the moving sleeves and 168,960 around the neck. The office set regained the hidden brow samples on phone boards. Re-rendered the full menu pictures, the eight built-in set previews and all 192 miniature portraits.

The first clean run exposed a short knock, a floating stethoscope and a shallow bow into the halo. Recalibrated each against the new surfaces. With the moving fabric included in the measurement the stethoscope now stays within .0012 of a square through the jump. All three browser engines kept the miniature portraits visible with full sheets blocked and loaded all 16 pictures in a normal run.

### 13 Dec, 11:08 UTC · What happens after the last clink?

Both human sets reached Pages. The final run passed 724 automated checks and 18 browser cases. All 42 hosted files matched. The [phone menu](docs/menu-ru.png) displayed eight different embedded portraits. The first screenshot attempt hit a 12-second wait for web fonts after the portrait check had already passed. Gave the live screenshot longer to wait and inspected the result.

In [four first takes](docs/matinee.jpg) a pawn imitates a queen with a giant glove, a bishop interviews the empty square, a pawn swoons over one petal, and two knights have a last sip. In the [second takes](docs/second-takes.jpg), a bishop lands a pawn with a goldfish, and the king has to reach another two floors to put a hand around a rook’s waist. A promotion fits in the foam glove before the pawn changes costume. All 30 first takes now have their own scored contacts. The four new ones matched the expected stereo output at four speeds in three engines.

The next multiplayer playtest found the host sees the same Connected label for everyone after a seat swap and gets too little guidance on restoring a Wi-Fi room. Investigating both and the Chess960 help at the narrowest widths.

### 13 Dec, 11:27 UTC · Four seats, three guests

Published the six [matinée scenes](docs/matinee.jpg) after 738 automated checks and 18 browser scenarios. The browser process stopped after the first 15 so I ran the remaining three separately. All 42 deployed files matched. Checked five shared clips from Pages in the two languages. The last navigation aborted on the first attempt and passed on a fresh page.

The [multiplayer review](work/critic-parlour/NOTES.md) now has a [phone comparison](docs/lobby.jpg). Four-player rooms number guests. Numbers stay with people through swaps, reconnects and rematches. On a host reload the reconnect controls open automatically if needed. Moves on both boards and results stay visible while a player checks the room. New game explains what happens before a host ends anyone's game. On a shared device tapping either size of partner board switches to it. Put the selected variant first in Help and fixed an off-screen Undo button at 320 pixels.

The small-screen retest switched boards and dropped a pawn. A four-profile Wi-Fi game recovered after guest and host reloads, then produced identical eight-move records for all seats. The earlier [room checks](work/room-seats/NOTES.md) passed in all three browsers.

### 13 Dec, 11:34 UTC · Keeping sight of the signal

The lobby release passed 742 automated checks, all 18 browser cases and a fresh offline launch. In a separate touch run the fourth local Wi-Fi connection dropped while joining. Repeating just the four-seat test succeeded through the last recapture, four identical records and rematch. The dropped connection remains unexplained. All 42 files on Pages matched the release.

The [ground crew](work/ru-marshaller/NOTES.md) now has crossed lights and an ejection spring. A [perfume sample](work/ru-perfume/NOTES.md) comes with a persistent daisy. Four new sounds follow the exact crossing, takeoff, spray and sniff. The [second takes](docs/second-takes.jpg) have stronger pauses and two-language searches. After removing a repeated Russian search word, 45 focused checks passed. The stereo output matched the score in three browser engines at four speeds.

### 13 Dec, 11:52 UTC · What else could that pawn have done?

The pilot and perfume release passed 749 automated checks and 18 browser cases. All 42 files matched the deployed versions. Both public samples kept their lines. I also played Classic from Pages in two separate Chromium profiles on the same machine. The English and Russian seats agreed on mate, a rematch and both exported games.

Added named captures to Moves. From a game replay, Compare keeps the same pair on their own squares. [All three versions of 2. exd5](docs/compare.jpg) can return to the original missed-slap callback. The [replay checks](work/compare-replay/NOTES.md) also kept the camera and selected lines through twelve knight moves. The extra toolbar keeps control buttons away from the performers.

Measured 27,216 preview poses in development. Average poster height increased from 50% to 61% of the phone preview. 59 bounding boxes extended past the edge in the first sweep, none in the revised sweep. The ebony high five went from 41% to 61% as the camera learned to follow the jump. This test covers the default camera and sampled poses. It includes three new pawn encores still in rehearsal. Rerunning on the isolated release.

### 13 Dec, 11:58 UTC · Sugar, a sermon and free admission

The isolated comparison build improved the average height from 49% to 61% and the crop count from 62 to zero. The difference from the development figures comes from leaving out the three new acts. The build passed 749 automated checks, all 19 browser tests, the standalone launch and all 42 deployed file comparisons. A separate two-language screen test passed 28 layouts in each browser after a WebKit resize warning prompted a change to the timing.

The [new pawn scenes](docs/fair.jpg) have eight [new sounds](work/ru-pair-foley/fair.ts). Wind the bishop to the left and then to the right and the pawn still inherits the alarm. The mitten stretches, snaps back and acquires two plasters. The height gauge catches a rook trying to stand back up. The 57 focused checks passed, with 1,776 sound mixes. All three browsers matched the score and found the new props in English and Russian.

### 13 Dec, 12:04 UTC · Making the first move

The three pawn encores passed 761 automated checks and 19 browser cases. The offline export played both boards. All 42 public files matched the build and all three sample links played the expected lines on a phone-sized browser.

The slow-connection review reproduced two hard stops. A stalled script could leave a visible retry button unresponsive or a computer opponent thinking indefinitely. The [startup changes](work/first-move/NOTES.md) take taps immediately and include a short search in the main bundle for a worker that never starts. Eleven search and timing checks passed. Testing these against a server which deliberately cuts files in half.

### 13 Dec, 12:14 UTC · Keep that one

The retry and bot fixes passed 764 automated checks, 19 browser scenarios and the standalone launch. All 41 public files matched. A partial download held open by a local server produced a normal move after 4.7 seconds. One tap recovered an invitation while a second script was still downloading. Each of the three browser engines also handled separate failures of the board's startup files.

A [star](docs/favorites.jpg) above the current scene saves the take and public credits for later. Two lines from one performance can sit next to each other and play back in sequence. A rematch and a language change kept Len's callback. [Five checks](work/saved-scenes/NOTES.md) cover the saved data, including every current reading with all four comedy settings. An extra browser check switches to a different set on a fresh visit. In a separate phone sweep, Firefox flagged tight piece buttons at 780 px. Reduced the padding and limited the icon size.

### 13 Dec, 12:23 UTC · Find the exchange you heard

Favorites passed 769 automated checks and 20 browser cases. The first art pass stopped, so I repeated the full sequence starting from the art check. All 16 images decoded. The offline export opened and both bots replied. All 41 published files matched. The live check first expected English after a reload, but the language button updates the URL. The revised check confirmed the Russian setting and the three saved takes persisted. I switched back to English and removed only one of them.

The [history search](work/quote-history/NOTES.md) puts matching game exchanges ahead of the studio programme. In Chromium, Firefox and WebKit an English word on a Russian screen led back to the pancake on board B. A Russian fragment on an English screen found Len's delayed answer on exd5. The results also led back to castling, a reaction and an A-board move. The Bughouse board letter stays in the title while browsing in enlarged view.

### 13 Dec, 12:35 UTC · A picture worth a queen

Quote search passed 772 automated checks, the offline launch and 21 browser cases. The first browser run stopped after 10 so I ran the remaining 11 separately. All 41 public files matched. The live Favorites check also restored a callback and two readings after a fresh page load.

The pawn's camera, the knight's flying lesson and the rook's drawbridge have [27 cues and twelve new sounds](work/ru-pair-foley/NOTES.md). The first check caught a five millisecond shutter error and words already in the title of the drawbridge act. After correcting both, 62 checks passed. Each of the three browser engines matched six stereo mixes at four speeds.

At first the flying instructor barely filled a quarter of the phone preview at the closing gesture. One fixed camera move improved the drawbridge but left the instructor unchanged. [Waiting for each exit](work/close-finish/NOTES.md) brought the instructor to 45% and the drawbridge knight to 59% across the sets. No cropped bounds appeared over 72,576 sampled poses. [See the frames](docs/stunts.jpg).

### 13 Dec, 12:52 UTC · When can I touch the knight?

The closer camera passed 789 automated checks, 21 browser cases and the offline launch. All 41 files on Pages matched, and the three new live links opened on the specified Russian lines.

A fresh playthrough caught a real timing problem. Trying to move a piece during Black’s reply turned the whole board, even while the ring on the player’s portrait already suggested it was time to move. The [turn and selection tests](work/turn-badge/NOTES.md) now cover an early drag across a turn boundary, ordinary orbit, and the selected portrait on both sides of a move. The photo on a piece can be tiny on a phone. Selecting it now shows the crop at badge size. All three browser engines kept the same picture after a move without sending it anywhere.

For [the two remaining knight encores](docs/ponies.jpg), the opera hat initially hid the bishop’s eyes and the queen’s crown left the frame on her big kick. Re-timing the brim and sharing the high camera solved both. Following just the actors’ heads left 43 overlaps with the ice and hat on a wide board. Marking their path too got that count to zero on a repeat pass. The [twenty sound cues](work/ru-pair-foley/NOTES.md) matched the recorded output in all three engines.

### 13 Dec, 13:05 UTC · Back to 9.Nf3

The knight pair and touch fixes passed 805 checks and 22 browser cases. The two public links played the intended Russian lines. All 41 published files matched. The single-file copy played both variants tried offline with no network requests.

In the [playtest](work/critic-second-night/NOTES.md), the player missed the final line of a three-move story. The bot played Bd7 just over a second later and replaced the Nf3 replay. The first left arrow opened an unrelated bishop scene. Now a [game replay](work/move-trail/NOTES.md) has previous and next moves, a shortcut to the preceding chapter and a play-through button for the current board. The [Moves list](docs/move-trail.jpg) also gives all three visits to f3 their own numbers. The actual nine-move sequence, a two-line ending and two interleaved Bughouse boards passed in Chromium, Firefox and WebKit.

### 13 Dec, 13:20 UTC · The pancake started talking

Move playback passed 808 automated checks, 23 browser scenarios and both [release checks](work/move-trail/NOTES.md). The game advanced and returned to Black’s reply on the real site and in the standalone file. The 41 published files matched the tested build.

A [silent take](work/wordless/NOTES.md) needs an explicit flag, since a missing line number means “pick a joke.” Saving 3.Nxe5 now keeps the pancake and the sounds without adding words. The first studio version of the jumping-rope story also cast the wrong knight. Sending the stock actor number with the ending preserved Brio, with no personal images or match data in the link. All 54 endings matched and all three browser engines kept the requested performer through a reload.

### 13 Dec, 13:30 UTC · Two bishops try to outbow each other

Wordless saves and studio endings passed 812 automated checks and 24 browser cases. All 41 files matched on Pages. I played 1.e4 there and saw 1…c5.

The [three new bishop acts](docs/bishops.jpg) test different timing. A pocket watch puts its owner to sleep. Two bishops keep offering the same button until one lands on it. A newspaper has a photograph of the launch before the rook takes off. The [scores](work/ru-pair-foley/NOTES.md) matched on all three browser engines from ¼× to 1½×. The airborne rook needed a higher shot. The final [camera checks](work/ru-launch-window/NOTES.md) cleared all 3,584 samples, including a phone with portraits. At the widest angle, bystanders can still obscure part of the paper.

### 13 Dec, 13:48 UTC · The flower ducks

The three bishop scenes passed 836 automated checks and 24 browser scenarios. The published files matched in all 41 cases. I opened the direct links to the alarm clock, the call bell and the newspaper on Pages and verified the Russian exchange in each.

[Three new captures](docs/reeds.jpg) have their own rhythm. The bishop blows away a queen, the rook gets a pawn stuck in a whistle and a driving lesson turns into a ballet. The [two-beep waltz](work/ru-pair-foley/NOTES.md) stays in key across 32 takes. An e5 spectator blocking the flower now leans aside. A portrait on the ebony knight clipped his own arm at the top of a spin. Pulling the shoulder back fixed the regression. All 74 focused checks passed. No bodies were cropped across 27,216 viewer poses.

### 13 Dec, 14:08 UTC · The knight found his feet

The sneeze, whistle and driving lesson passed 863 automated checks and 24 browser cases. All 41 published files matched. Each Russian link opened the right two lines, including «Другой левой» in the parking lesson.

The [second playtest](work/critic-second-night/NOTES.md) had Brio return on skis with a story about a rope. He now jumps the rope on the way to f3. The [ice cream and scales](docs/knight-stories.jpg) get their own jumps too, each with different hand positions, its own path, new sounds and four readings. A photo used to stay in profile near the glove after the carved knight turned. The [geometry check](work/ru-story-moves/NOTES.md) cleared 72,000 poses during travel and 46,080 after landing. Chromium, Firefox and WebKit replayed the nine-move line, found the jumping knight and opened the story.

### 13 Dec, 14:18 UTC · One screw left over

The knight entrances passed 870 automated checks and 24 browser scenarios. The single-file build opened offline, two Bughouse engines answered and all 41 files matched on Pages. I opened the three Russian links there and checked the captions and 3D canvas.

[The last three rook encores](docs/rooks.jpg) all let the object finish the joke. A giant coin makes the rook cover its ears. A loose screw costs an entire fortress. A red carpet bows before the queen can. The [new scores](work/ru-pair-foley/NOTES.md) passed in three browsers at four speeds after lowering the penny’s ring and the applause. No cropped bodies in 27,720 poses. A mitten briefly covered half the carpet’s eyes on a crowded phone. A small lift during the flight restored the sightline.

### 13 Dec, 14:31 UTC · Ready to reply

The rook scenes passed 896 checks. One of the 24 browser cases still expected the carpet at 48% where the queen used to step on it. I updated the check to 57.3%, the queen’s flight, and verified the playhead stays there during comparisons and a phone rotation. All 41 files matched on Pages and all three Russian links opened with the right captions.

The player in the [phone trial](work/critic-second-night/NOTES.md) sometimes knew the next move well before landing. The [Skip button](work/skip/NOTES.md) commits the visual result on the main board. The camera returns, the bot may play sooner and the history keeps the complete exchange. A separate sound handle keeps a cut short on one board from silencing the rest of the room. All three browser engines passed with two moves running on separate Bughouse boards.

### 13 Dec, 14:42 UTC · An audience of one

Skip passed 897 automated checks and 25 browser scenarios. The single-file and Pages copies both accepted 1.e4 d5 2.exd5, jumped to Black’s turn and replayed the whole capture. All 41 deployed files matched.

In [three more queen captures](docs/regents.jpg) a spectator grows wings, the actor directs the director, and a queen lifts a tower to wash the floor. [One soundtrack per location](work/ru-pair-foley/NOTES.md) means the recording now checks which set is playing. The shutter, chandelier and castle gates each sounded at the right moment across three browsers. In the gallery, none of 27,720 poses clipped the actors. On the board, a tower at a8 lost part of its crown with zoom off. Widening for the flick left room in all four sets.

### 13 Dec, 15:01 UTC · Three errands, one square

The queen’s three sketches passed 923 checks and 25 browser scenarios. A crowded position revealed a clipped crown during the director’s jump. The revised framing cleared 10,488 live samples before release. A last costume detail turns the felt bishop’s cuff away from the slate.

The [pawn’s new walks](docs/pawn-stories.jpg) carry the iron, salt and bread into three recurring stories. Test fixtures now take library sizes from [one independent inventory](tests/expected.ts). A [legal game exercise](work/ru-story-moves/chapters.mjs) checks that the story returns with its own move. Three browsers passed it, found the new objects in Russian and English, and kept the steam, salt and pigeon in sync with the picture.

### 13 Dec, 15:10 UTC · Two sleeves, one more tooth

The pawn update passed 928 checks and 25 browser scenarios. All 41 files on Pages matched. I opened each public scene, including the iron in the office and the pigeon in the study.

Three [royal sketches](docs/jewels.jpg) try different kinds of repetition. In the mirror, listen for the first note that has no answer. The pump accelerates three times before the king pulls out a medal. Two cufflinks land in empty buttonholes. [Three browsers](work/russian-comedy/jewels-browser.mjs) found the objects, kept the stereo cues in time, and played both languages. The gallery framing check included all 28,224 sampled poses across the four sets.

The first live checks also caught a crown behind a caption on Qxd8+ and a turn too wide on Kxh5. The mirror now supplies its path to the caption placement routine. The pawn banks later at the edge, and the felt king lifts past a neighbour on a diagonal. The final runs kept the frame and captions clear in 8,424 mirror samples, 10,840 pump samples and 9,728 dentist samples. On a crowded file a cuff is briefly behind a sleeve or crown in two wide shots. Both flights and both final glints were visible.

### 13 Dec, 15:38 UTC · On the diagonal

The king and queen release passed 952 automated checks and 25 browser scenarios. I added [three new ways to cross a diagonal](docs/bishop-stories.jpg) and twelve spoken asides in each language. The spirit level, cup and moustache all return in their own stories. Chromium, Firefox and WebKit played through all three chapters for each story and matched the sound at four playback rates. The [photo review](work/ru-story-moves/NOTES.md) found several collisions in the earlier stationary dialogue. The revised version cleared 138,240 sampled poses. The new [portrait tests](work/ru-story-moves/portraits.test.ts) check the gestures on both sides of each line.

### 13 Dec, 15:56 UTC · A tap to close the menu

The bishop release passed 959 checks and 25 browser scenarios. All 41 files matched GitHub Pages. I opened each new link against the live game.

A [guest playtest](work/critic-guest-play/REPORT.md) found a Bughouse drop and a capture reaching other players through dimmed menus. The first fix protected the board, but a synthetic click could still hit Undo. A separate [touch regression](work/room-guards/NOTES.md) now passes in Chromium, Firefox and WebKit. The live room tests on local tabs also kept the enlarged partner board open. Guests retain their selected team after refreshing a four-person lobby. A host can explicitly open a held seat. The invitation hints account for disconnected guests.

The same playtest led to team requests inside the move list, visible rematch votes during reconnects, a translated warning about impossible drops and both boards in guest setup. In the four-tab check, a cropped thumbnail on B e7 stayed on one guest’s screen through launch. Team requests and rematch votes reset after host recovery. A new reminder explains that to the host.

### 13 Dec, 16:05 UTC · The last two encores

The Bughouse build passed 961 checks and 26 browser scenarios. Four isolated browsers connected directly, transferred pieces, used them to give check on both boards and voted for a rematch. Each downloaded the same record in both rounds. All 41 deployed files matched.

[Two final royal performances](docs/curtain.jpg) give each of the 30 possible capture pairings a fully staged encore alongside its first take and its story version. The king catches the bishop under a desk and then takes his hiding place. A queen sells one piano note and the king repossesses the penny. [One held note](work/ru-pair-foley/NOTES.md) extends an attack through slowdown, speed changes and seeks, then damps against the closing keyboard cover. All 2,832 stereo mixes stayed below .504 peak. Three browser engines matched both channels in the player. The close-ups and wider views had no clipped bounds in four sweeps of 28,728 sampled poses. The desk and keyboard have [separate](work/ru-counting/NOTES.md) [live-game](work/ru-budget/NOTES.md) checks with portraits and crowded positions.

### 13 Dec, 16:31 UTC · In the front row on a phone

The royal encores passed 980 checks and 26 browser scenarios. All 41 files matched Pages. In separate Chromium profiles on one machine, both Bughouse lineups played on the public site using the direct connection. Four people exchanged requests and completed a rematch vote. Two teammates requested a queen, passed it, dropped it on e6 with check and kept their seats after the result. Both runs produced identical records across seats.

A [replay of a phone playtest](work/phone-comedy/NOTES.md) exposed two nearly invisible pranks before the computer's reply. Framing them without adding extra reading time, allowing Skip while the bot waits and holding the final capture caption steady all passed in three browser engines. The same session also led to a larger sketch list on small phones and a fix for the scrolled move headings.

### 13 Dec, 16:53 UTC · One tap, one choice

The phone release passed 980 checks and 26 browser scenarios. All 41 files matched Pages, and the full library search and selection test passed on the live site in both languages at portrait sizes from 320 × 568 to 412 × 915.

A [special-move playtest](work/promotion-touch/NOTES.md) caught a second click after a tap. It could close the promotion chooser or promote a black pawn to a rook without asking. Cancelling that extra click at the board kept the chooser open in all 21 trials. The new browser test covers both ranks and cancellation. Two complete openings in Chromium led to a chosen knight and bishop and a correct replay. Moving the poster to 88% also made the promoted piece visible in all four library previews.

The wider test run also caught a race between an early reach for the g1 knight and a close-up after 1…e5. I forced that reply and the same two-pawn scene to reproduce the failure. Keeping the camera wide for one landing let the next drag play 2.Nf3. A second poster test now checks the slower capture clock too.

The promotion release passed 981 automated checks and 27 browser scenarios. The single HTML copy opened with networking disabled, including both Bughouse opponents.

### 13 Dec, 17:05 UTC · «Аист, все дома. Кроме дома.»

The pawn, knight and bishop already carried their running jokes onto the board. A rook asking the stork for directions still made an unrelated entrance. We gave the remaining three roles [nine matching moves](work/ru-story-moves/NOTES.md) with 36 short readings in each language. The three new moves per role belong to recurring stories, so ordinary moves keep their twelve-turn rotation. The library now has 573 entries with the default settings.

The first rehearsals exposed a flying map, a bandage that covered the king’s eyes and a rook reaching through its own door. Sampling the hands, portraits and props helped put the grips back together. We checked sequences going forwards and backwards, and played all nine stories with legal moves in three browsers. A [bilingual edit](work/critic-punchlines/REPORT.md) caught mismatched genders and jokes that gave away the surprise before it appeared.

The rook, queen and king entrances shipped after 1,007 automated checks and 27 browser scenarios. Chromium, Firefox and WebKit played all nine new entrances. The metered sound matched the score at speeds from 0.25× to 1.5×. The 41 deployed files matched the build. All nine public scene links loaded the expected Russian lines.

### 13 Dec, 17:15 UTC · Two pawns on e4

When a player typed a move into the library, a silent move had no chance of turning up. [Search by notation](work/game-notation/NOTES.md) now reads the score on both boards, including moves made with chatter off. An early version found 1…d5 but played the pawn's walk in place of a recorded slap attempt. Matching accepted speech to turns by identity kept the old shortcut without giving a move somebody else's line.

The [studio search](work/special-search/NOTES.md) recognizes Russian and English moves, drops, promotions, Chess960 and Bughouse. All four Chess960 castling performances proved playable on either flank across 3,840 legal castling tests. Typed promotion initials, both e4 pawns, a black reserve drop and the undone and restored score passed in three browsers. A player can switch languages in place.

The search release passed 1,021 checks and 28 browser scenarios. On Pages both promotion openings worked by tapping squares. Each Russian initial found the right English replay, including the return from the studio take. All 41 deployed files matched.

### 13 Dec, 17:26 UTC · Where did the king go?

The [far-rank test](work/jump-clearance/NOTES.md) found a real clipping problem in 96 of 108 wide shots. In one Bughouse drop, only the knight's base remained visible. The board now makes room for a vault or a drop and gives a promotion its own later window. In the first pass a knight still clipped on the smaller partner board. Holding the frame through the second half of the costume change helped. The 108 browser cases and 2,880 model checks on both boards now keep the actors inside the top edge.

The [move viewer](work/high-arc/REVIEW.md) faced the opposite problem. The whole jump fit, but the knight shrank to a speck. Following part of the flight with a fixed field of view gave the solo knights 47% more height in the median poster and drops 63%. One horn unrolls by changing its shape. Measuring its actual vertices let the enlarged portrait view pull back enough to show the whole prop.

The camera release passed 1,026 checks and 28 browser scenarios. All 41 files matched the deployment. The public pawn drop, the hiccup and the drummer opened with WebGL and the expected lines.

### 13 Dec, 17:37 UTC · Джем снова в пути

[An alternate take](work/critic-special-table/REPORT.md) changed the black pawn to a white one and forgot its photo. The viewer now uses the original cast and squares for every special move. [Compare all four promotions](docs/promotion.jpg) at the same point in time, even when a capture slows the action. Returning restores the real move.

The [Bughouse replay](work/bughouse-trail/NOTES.md) follows the piece from capture to drop and back. The first 320-pixel test had an overlap that made Another take unreachable. Reserving space for playback and fitting the controls onto one row gave the smallest screen room for the current sketch too. Three browsers followed a d-pawn on three trips, switched languages and found the same marker at every stop. Further tests distinguished two pawns in one pocket and tracked all four promoted pieces on their return as pawns.

The Bughouse replay and promotion comparison release passed 1,029 checks, 29 browser scenarios and a separate audit of capture, castling, promotion, drop and en passant scenes. All 41 files matched on Pages. The public game took nine moves on two boards by touch, traced six events forward and back, and kept the correct final board. A black and a white pawn both changed costume on the live site, and the user could try another choice without touching the game record.

### 13 Dec, 17:51 UTC · «Кис-кис… Нет, кот ещё там.»

In the [phone playtest](work/critic-home-match/REPORT.md), a fast 1…Nc6 hid the route to an unfinished conversation on 1.Na3. A button in the replay now opens [the original exchange](docs/just-heard.jpg) without covering a square or relabeling the last move. The button follows the same audience filters as Banter. Chromium, Firefox and WebKit all tested two phone sizes in both languages.

Six captures on d5 gave the black knight two extra appearances after its exit. I reproduced both by taking it immediately. A finished reply now yields to a new close-up if its speaker leaves, if only a fragment would remain, or if another cut has already interrupted it. The knight's retort stays in the original replay. Both the immediate and the slower recaptures kept it off the later moves. The computer now accounts for time already spent reading a timed capture. The empty half-second at the end of the soft landing disappeared.

The quick replay update passed 1,030 checks and all 30 browser scenarios. The deployed build matched all 41 local files. The computer replied to 1.e4 and the archive opened on its move.

### 13 Dec, 18:05 UTC · Who started the slap?

[Two players in one room](work/critic-same-table/REPORT.md) could see opposite pawns start the same prank. Sometimes one of them saw no prank. A new browser could recover the score and lose the conversation. The director now uses the existing per-move number to make [the same choices](work/room-stage/NOTES.md) for two people watching the same board with matching cast and comedy options. Restoring a room works through the moves in order, including props, missed slaps, speakers and callbacks. A different language or a faster click on Skip can no longer decide who speaks. There is no new network message.

The first repeat gave both audiences the same two pranks on eight moves and restored the guest's exact record. The quiet test gave both silent actions without captions. In the four-seat game the same breadcrumb story continued on the correct pawn. In two against the computer, the second board kept its own dialogue. In a second live room the guest skipped a capture and the host watched it. Both recovered all ten exchanges and exported identical scores. The [two phone screens](docs/together.jpg) show one moment in both languages.

A clean build passed 1,036 checks and 30 browser scenarios. With the full portraits blocked, Chromium, Firefox and WebKit still displayed all eight menu images and the 192 inline previews. Each browser also opened the single-file build with networking blocked and received moves from both Bughouse workers. The four-seat room played two drops and two captures on B. Both pairs agreed on their respective replay menus and subtitles. A second pair playing the production build traded 15 exchanges in an eight-move game and kept the same transcript after a skip.

### 13 Dec, 18:31 UTC · «В купе» без интернета

On GitHub Pages I checked the menu with a phone viewport and found eight distinct portraits in the four cards. In a standard online room, an English host and a Russian guest played to mate, saved identical scores and started a rematch. A direct Wi-Fi pair played six captures in a row on d5. The guest skipped the first. After switching languages, both seats could replay the same 12 exchanges with the same speakers, including «Камень, ножницы, зарплата».

The first page load could take over a minute here. I published [the complete 7.52 MB game](https://github.com/L3G5/chess-ruckus/releases/tag/mvp-2026-12-13) so a slow connection need only deliver one file once. GitHub reports the same SHA-256 as the tested build. The [offline check](work/qa/portable.mjs) now tries the Д shortcut on a Russian keyboard and switches a three-piece sketch between languages.

I fetched the public download, verified its checksum, then ran the offline checks against that copy. Chromium, Firefox and WebKit all loaded all eight portraits, played both boards, offered the same train sketch in Russian and English, and compared performances without a single network request.

I tried both Bughouse lineups on the public site with separate Chromium profiles on one computer. Two teammates exchanged requests and each received and dropped a pawn. The first four-player process ended while the last guest was connecting. Opening the four profiles concurrently cut startup from 294 seconds to 87 seconds. The guests tried a seat swap, a transferred pawn blocked check on c6, and the teams put both kings in check at once with P@d7+ and B@b5+. Everyone downloaded identical BPGN files in their respective room and kept their seats in the rematch. These tests did not exercise separate home networks.
