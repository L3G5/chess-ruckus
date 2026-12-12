# Double acts

I read the performance and animation material in *Funny on Purpose*, the scenes and dialogue sections in *How to Write Funny Characters*, and the discussion of timing and subtext in *How to Write Funny*. I then read the 68 rivalries, the cast profiles, and the Medieval and 21st century variations. Those texts suggested a useful rehearsal test. With the captions covered, can a viewer still tell which employee wants a chair, which wants a raise and which wants a crown?

## Marks and beats

The library calls `sampleConversation(role, partner, seed, t, answering, side, name?)` once per actor. Both use the same seed and normalized time. Keep the centers one square apart. The lead takes the left mark and uses +1. The answering actor uses −1 on the right. Set each actor's bearing toward the other. Use their own first names in the last argument. A role and seed select a suitable performance for unnamed stand-ins.

- The lead gathers breath before .08, holds the main gesture through .40, then gives the floor away. The second speaker begins to react during the setup.
- The second speaker answers around .50–.79. The eyes, listening posture and opposite arm of the lead stay active. The big hand gestures use the arm facing the edge of the stage.
- A flinch, pause and reaction occupy the last fifth of the scene. The answering actor keeps a small private gesture. Bo checks once more for a chair. Sal stays on camera. Each track eases back to rest by the end.
- `lines.ts` casts all 64 actors in 32 named gesture choices. Some share choreography with different inflections. Lou attempts a stunt. Dot and Sal echo one another with two kinds of wave. Brick points out the same scuff twice. Velvet wants to fill the house. Edwin poses for the sculptor. A shared take number leaves the main gesture intact and varies timing, emphasis and reactions.
- `index.ts` supplies listening, the last reaction and the turn toward the partner. The carved horses have their own opposed stances. Full bearing with a local turn puts them on their marks while preserving readable three-quarter profiles on the other three sets.

## Rehearsal and checks

Run from the project root.

- `node --import tsx work/double-acts/conversation.test.ts` checks every named pair, stationary marks, replay, mirroring, the beat change, clean gestures and several individual bits.
- `node_modules/.bin/tsc --noEmit --skipLibCheck --strict --moduleResolution Bundler --module ESNext --types node,vite/client --target es2022 work/double-acts/*.ts` checks this folder including the development probes.
- `node --import tsx work/double-acts/clearance.ts 0 2 3 7 43` measures visible mesh vertices for each set on 101 frames per take. A positive horizontal gap between actors' hands and heads means they clear each other on the sampled frames. The sweep uses the default companies, body geometry and camera elevation. It excludes uploaded photo disks and does not prove clearance at all times or for every imaginable seed.
- `node work/double-acts/render.mjs Dot/Sal Pip/Vee Lou/Jem Len/Bo Brio/Julep Hush/Inky Brick/Bolts Velvet/Oswald Edwin/Inky Albie/Encore` starts a temporary localhost preview and uses the integrated library theatre to save seven stills per row under `screens/`. Set `SEED` and `STYLES` to change the take number and comma-separated sets. The sheets use .167, .303, .421, .534, .67, .791 and .895.

During review I lowered Pip's hands and Len's open palm to show their eyes. I shortened the reach of Encore's bow, kept the king on his plinth, and pulled Velvet's hand inward after a close call with Oswald. The initial camera test measured only the local head angle. The corrected test includes the torso and bearing. The four tests and the strict TypeScript check passed.

The final sweep sampled 137,360 paired frames across 68 rivalries, five seeds and four sets. The table reports minimum measured separations in board squares.

| Set | Hand to opposite head | Head to head | Hand to opposite hand | Hand above board |
| --- | ---: | ---: | ---: | ---: |
| Ebony | .2028 | .2174 | .0664 | .1143 |
| Fantasy | .1283 | .1355 | .1111 | .0659 |
| Medieval | .3608 | .4808 | .3054 | .0811 |
| 21st century | .3614 | .4689 | .3066 | .0826 |
