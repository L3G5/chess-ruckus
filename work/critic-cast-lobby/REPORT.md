# Finding your place

These probes reproduce a first visit, choosing and photographing a player, local partners, two friends against bots, and four connected browsers. They use a disposable loopback address with external requests blocked. Run the scripts with Node at the project root. Screenshots stay local.

## What the rehearsal turned up

- A change of language during cropping used to discard the image. The current editor preserves the canvas, scale and pan. A preview from Cast uses that draft and returns to it. See [the independent assertions](../russian-comedy/casting-browser.mjs).
- Pasting the invitation into the address bar of an open game used to do nothing until reload. The page now watches its fragment. An open editor can finish before a pending invitation appears. Cancelling the invitation makes its link usable again. Another room cannot take over an active table.
- The shared tip about White on A and Black on B could describe the two bots. The lobby now labels both of your actual chairs with a board and color. See [invitation checks](../multiplayer/invites.mjs).
- The four-seat handoff changed the lower tray to the next player even if the camera stayed still. The near and far cards now move with the board. Only the player on turn can drop. The [handoff test](../multiplayer/seats.mjs) sends two pawns of opposite colors from A to B and plays both through the trays. It checks for clipped buttons and headings in both phone orientations.

These are browser viewports. They do not test real phones or independent networks.
