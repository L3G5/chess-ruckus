# Quiet movement review

The twelve jumps used to share one forward path and one launch arc. Each named routine now determines the travel. A knight can turn before leaving its file, bank through two changes of lead, float at a corner while pointing, or dive late after a vertical takeoff. The flip and barrel roll lift their turning centres to clear a neighbour's crown. The other pieces also change pace, lean, altitude and stride. A narrow line keeps diagonal bases on course. Long slides carry some speed through a hesitation.

The sampled clock, seed channels and hand sockets still align with the props. Move names, durations, capture routines and reduced motion are unchanged.

## Measurements

Run `node --import tsx work/movement-variety/measure.ts` from the project root. Add `--pairs` to see the four closest pairs per role. Use the same seed for all variants. For every pair, compare the three-dimensional base positions at 81 points between 8% and 88% of the clip. The table reports the median root mean square distance across the 66 pairs per role in units of one square. This excludes the visual effects of face, hands, prop, costume and orientation except where rocking lifts the base.

| Role | Distance moved | Forward paths before | Forward paths after | Median before | Median after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pawn | 1 | 5 | 12 | .153 | .242 |
| Knight | √5 | 1 | 12 | .150 | .457 |
| Bishop | √8 | 2 | 12 | .088 | .471 |
| Rook | 3 | 5 | 12 | .203 | .494 |
| Queen | 3 | 3 | 12 | .133 | .493 |
| King | 1 | 7 | 12 | .123 | .235 |

At seed 43 the nearest pair within each role differed by at least .110 square RMS. These values quantify the paths. Camera angle and frame rate can still hide differences, particularly on a short move. The test suite covers forward-path variety, knight clearance and speed on long diagonals at a nominal 30 fps.

## Browser checks

- `node work/movement-variety/render.mjs` renders all 72 routines as native-resolution crops from the game board. To specify roles, set and seed use e.g. `node work/movement-variety/render.mjs nk festival 0`.
- `node work/movement-variety/clearance.mjs 43 0 248 68772 12 44` checks the default library view at 633 × 310 and 275 × 164. The script updates camera and actor matrices without drawing every frame to WebGL. It tests the actual mesh vertices whenever the box bounds approach an edge or the board. For the c4 to e5 jumps it compares moving vertices against a simplified royal profile 1.365 squares tall on d4 and d5.
- Artifacts stay in the ignored `screens/` directory. The 49-frame sweep covered all 72 routines, four sets and six seeds at each aspect ratio. The final sample found no clipped figures or props, no board penetration beyond .001 square, and a minimum knight margin of .0578 square. This probe covers a representative jump and the default framing. It cannot guarantee every angle, position or frame between samples.
