# Keeping one's place

The [playtest](REPORT.md) found the same problem from a shared capture and a manually chosen slap. Going around a comparison restored the seed, cast and moment. The text went back to the default reading for that seed. Keyboard focus could stay fifteen places behind the selected row.

A comparison now remembers each routine's reading. **T** goes to the next one, **Shift+T** goes back around the same family, and the previous arrow retraces comparisons. The number beside **Compare** refers to the routine within the family. The number beside the speech balloon refers to the dialogue. A search stays open even when the compared routine is outside its results. Leaving for a new take or typing a new search clears this short history. The list advances keyboard focus with its selected item and allows room for the focus outline.

The search field now mentions props. Each era can have its own version of a scene. An exact quotation or title missing in the current set can point to another one. The offer is a button so simply typing will never change the cast. The lookup is built lazily on an empty result, then reused while the viewer is open. A copied preview now includes either `lang=en` or `lang=ru`. Opening a link honors its language for that visit. Only an explicit language switch updates the saved preference.

## Verification

- [Lookup checks](followup.test.ts) exercise alternate titles, the material allowed by the humor controls and every cast-specific quiet-move quote in both languages. Exact titles and quotes are intentional. Partial searches still apply to the active cast.
- [Browser rehearsal](../russian-comedy/tickets-browser.mjs) in Chromium, Firefox and WebKit checks three captures, two manually chosen exchanges, the copy target, alternate sets, one handoff from an exact quote to another take, keyboard focus on row 16, ten comparisons in a filtered list and the return to the snowball. The board stays on Ebony. The first Firefox pass flagged a one-pixel crossing of the lower list edge. A wider scroll margin cleared it.
- [Playwright regression](../../tests/game.spec.mjs) keeps the comparison round trip, new cast suggestion and arrow-key sequence in the normal release suite. The separate ensemble test also exercised 40 exchanges in both languages across ten viewport sizes.

Screens in the original report are local review material. The small-screen tests use emulated viewports. A physical mobile keyboard could take up different space.
