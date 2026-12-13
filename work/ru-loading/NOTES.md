# Getting to the first move

## A busy connection service

The two teammates in the public Bughouse test got matching files in both rounds. On the next four-player test, a guest timed out. Chromium reported HTTP 522 while opening the signaling WebSocket. A copy on localhost saw the same response from the service.

Previously a single 20-second timer started while the game was downloading the optional multiplayer code. A guest can now spend up to a minute fetching the module, then has a fresh 20 seconds for registration and another 20 seconds to contact the host. A failed module download has its own reload message in both languages. A guest gets two automatic retries on an unavailable service before the game starts. A late successful registration cancels the pending retry.

- `node work/ru-loading/delayed.mjs` passed in Chromium, Firefox and WebKit. The simulated module took 23 seconds. The reply came 10 milliseconds after the service timeout, and negotiation took 19 seconds. The original attempt reached the host.
- The retry tests in `work/ru-return` cover duplicate notices and leaving the room.
- Four independent Chromium profiles joined the local copy using the public service. The host and two guests recovered on their own. One guest used Reconnect after the automatic retries ran out. The last guest was in at 180 seconds. Both boards played, the seats held across a rematch, and all four records matched. Room codes and network addresses are omitted from the record.

## Cache the company between rewrites

A cold download of one large entry script took 92 seconds on the observed Pages connection. The build now preloads several smaller independent files. Shared dialogue helpers live separately from the capture collection so importing other sketches does not pull in every capture. Offline export remains a single document.

```sh
for variant in before beforechanged current currentchanged
do
  node --import tsx work/ru-loading/trial.mjs "$variant"
done
node work/ru-loading/speed.mjs before current
```

The comparison uses the same source with and without the split. The changed version alters one punctuation mark in a capture in memory. The server sends gzip and lets the browser cache assets between visits. The timer stops at the visible New Game button. Numbers below are individual Chromium samples during development of the next five captures. Results depend on bandwidth, caches, CPU and load.

| Condition | Before | Split |
| --- | ---: | ---: |
| 128 KiB/s per file, 120 ms delay, first visit | 6.78 s | 3.45 s |
| Same, revised line | 6.29 s | 1.51 s |
| Shared 256 KiB/s, 120 ms latency, first visit | 5.32 s | 5.29 s |
| Same, revised line | 3.69 s | 1.82 s |
| Compressed JS for first visit | 840 KiB | 849 KiB |
| Compressed JS for revised line | 700 KiB | 217 KiB |

The first pass grouped translations with shared motion functions and caused most files to change. The next round retained the board and movement, then the dialogue helper extraction also kept the main animation bundle. A changed capture line now fetches the entry, script and theatre while keeping the existing board, moves, sound, animation, cast, sketches and Three.js.

For inspecting dependencies, `node work/ru-loading/modules.mjs` writes the module graph and `node work/ru-loading/tree.cjs --list` lists the names in the initial bundle.

## On the published site

The new local production build connected all four profiles through the public service in 107 seconds after several HTTP 522 responses. A separate Pages run finished downloading the four games in sequence in 114 seconds. Its host met four consecutive HTTP 522 responses before registration succeeded. All three guests took seats and the match began at 281 seconds. Both boards played. All four profiles kept their seats for round two and saved identical records. The timed join and recovery results are from separate browser profiles on one computer. Connections between networks can differ.
