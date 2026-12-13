# Royal carriage

An impatient passenger hails a cab. The driver dips, takes her hand and lifts her aboard. She spots the crowd and lets go so she can wave with both hands. He makes his turn. She carries on waving in midair and checks where the carriage went. He lands and checks his empty hand.

Suggested exchange for this performance, with the knight speaking first.

| Speaker | Русский | English |
| --- | --- | --- |
| Knight | Держитесь, Ваше Величество! | Hold on tight, Your Majesty! |
| Queen | А махать чем? | Then how am I supposed to wave? |

## Direction and reading

I read the local editions before blocking. The sketch section in *Funny on Purpose* suggested giving the two people one recognizable activity and a quick exit. The Royal in *How to Write Funny Characters* suggested a woman who can survive the loss of her carriage more easily than the loss of her audience. The physical comedy section in *How to Write Funny* suggested letting that priority cause the fall. Her crown stays level while the driver lists and the square drops away.

The [matchup review](../critic-matchups/REPORT.md) and its phone strip (`../critic-matchups/screens/m-court-focus-nxq.png`) showed the knight parked in the air with one hand up. The new silhouette has the passenger facing out, both hands waving above her shoulders, over the sharply tilted driver. He mimes steering with his reins. The existing chess figures do all the work in this scene.

## Action time and sound suggestions

| Fraction | Movement | Suggested sound |
| --- | --- | --- |
| .065 | His first jump | Hoof on felt |
| .174 | She hails him | |
| .330 | Gloves meet | Soft glove |
| .354 | He bends with the weight | Start a rising flourish |
| .439 | The last supporting hand comes free | Cut the flourish |
| .500 | Both hands go up and the driver banks away | Quick skid |
| .563 | She hangs on for one last wave | A pause |
| .621 | She looks down | |
| .664 | Her base hits the board | Muted bump |
| .749 | He lands in her square | Usual knight landing |
| .823 | He studies his empty hand | |

I supplied these marks to the integrator. This folder contains the action, tests and review tools. The lines and audio hooks belong to the shared production.

## Rehearsals

- The first pass joined the near hands using a shared mark in the frame of the move. The two torsos pitched through the lift. The first renders in `screens/rough-*.png` showed a synchronized descent and a clipped wrist during the exit.
- The second pass sent the knight down early. The camera catches the queen enjoying a few beats at full size after losing her grip. The carved muzzle, the fantasy sleeves and the photo mounts needed separate clearances. The driver now waits to finish the L until the waving arm can clear his path.
- A ring of tall spectators left the fantasy queen too little room to raise her arm. She first leans and jumps a little earlier between them. The crowded pickup happens higher and the queen keeps full scale through .58. The open board gives her until .669 and a small rebound.
- On the phone, the reset button covered up to seven pixels of the queen's fingertips. The lower peak and quicker bank restore room above her hand. The `screens/final-phone-*.png` strips and `screens/stage-*.png` close-ups are the final views. The other images retain earlier rehearsals. The ignored `.cache` directory holds pose drafts, geometry logs and sampled data.

## Reproduction

Run from the repository root. The renders use Chromium and software WebGL on loopback with external requests blocked. The browser helpers adapt the dance review tools. The geometric tests adapt the door scene's triangle sampler.

```sh
d=work/ru-carriage
mkdir -p "$d/.cache" "$d/screens"
export TMPDIR="$PWD/$d/.cache"
node --import tsx --test --experimental-test-isolation=none "$d/carriage.test.ts" work/choreography/choreography.test.ts
node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --types 'node,vite/client' "$d"/*.ts
sh "$d/local.sh" final
node --import tsx "$d/crowd.ts"
node --import tsx "$d/crowd.ts" --photo
DENSE=1 SET=festival node --import tsx "$d/crowd.ts"
node "$d/library.mjs"
TAG=stage ZOOM=1 DESKTOP=1 node "$d/review.mjs" court modern festival medieval
node "$d/buttons.mjs"
node "$d/inspect.mjs"
SHOW=1 node "$d/photos.mjs"
TAG=final-live node "$d/live.mjs"
PHOTO=1 TAG=final-live-portrait node "$d/live.mjs"
TAG=close SHOW=1 node "$d/live.mjs" '' hats
TAG=dense DENSE=1 PHOTO=1 node "$d/live.mjs" '' hats
```

## Results and limits

All fourteen focused tests passed. Four check the cab ride and ten exercise the common choreography. The separate strict TypeScript check of this directory passed. The library probe scrubs twelve points in each performance at 390 × 844 and 1280 × 840. The hand projection check samples the wave every .003 action units in a 340 × 201 preview. The closest sampled point cleared the reset control by 3.04 CSS pixels. The enlarged views use the library's stage and lens.

The live controller completed 48 captures, then the same 48 with both portraits attached. They cover six legal positions, both seats and all four sets. Each pass sampled 1,200 poses and verified the survivor on the capture square. The denser portrait run adds 680 poses with a full ring of taller spectators. No sampled frame triggered a portrait or spectator warning. The two reaching gloves touched throughout the sampled pickup with up to .0327 square of overlap along the travel axis. The depth sampler saw at least .0179 square of separation between the performers outside that grip.

The live checks look for shared bins of mesh vertices at intervals of 1/60 square. The separate triangle sampler looks at depth on a .007-square grid. It found a narrow clearance of .0018 square between the fantasy queen and a superposition of neighbouring silhouettes. That is close enough to warrant another check if the hats or arm rig change. The samples can miss intersections between frames. A glove or cuff still brushes the wearer's own coat as the arms tuck, especially on the human figures. Portraits turn nearly edge-on while boarding. Ebony's knight relies on the bank and open hand to signal surprise. He has no animated expression.

Only synthetic portrait markers and local test games were used. A physical phone, network play and the mixed soundtrack were outside these checks.
