# Carry the parcel to its owner

A fast switch after e4 d5 exd5 on board A moves the receiving board B to the big stage. The [playtest](../critic-bughouse-captain/REPORT.md) found that the parcel was still flying at the miniature, which now showed A. The chess state and the text of the transfer were already correct.

The HUD now owns one receipt per actor, carrying the destination board, colour, arrival deadline and live animation. A board change, pocket rotation or layout resize reroutes the token from its present screen position. A clock shared by the two arcs prevents a switch extending the flight. Reduced motion only moves the outline. Multiple arrivals for a single reserve share that outline until the last relevant receipt expires. Dropping a chosen pawn retires only its receipt. Reset, redo and undo clear all timers. The live announcement still occurs just once, on receipt.

## Verification

- `node --import tsx --test work/room-handoff/deliveries.test.ts` simulates two simultaneous opposite transfers, a pocket rotation, a stale finish, a same-role drop, expiry, reduced motion, an opponent’s delivery and a reset.
- `node work/room-handoff/rehearse.mjs phone full` drives e4 d5 exd5 in a 390 × 844 browser. It switches to B, back to A and again to B within one flight. Repeat with `desktop full ru` and `reduced ru`.
- Measuring over three browser trips initially ran out the 810 ms clock on the software renderer. Sampling the three switches within one rendering cycle passed at both sizes. Each keyframe landed within 0.001 CSS pixels of the target centre. Reduced motion had zero flights. All three showed the correct highlights, with unchanged announcements and no lingering cue.
