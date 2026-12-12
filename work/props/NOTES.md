# Stage props

I read the local Markdown editions of *Funny on Purpose*, *How to Write Funny Characters* and *How to Write Funny* before choosing the props. I used three ideas from the sections on timing, archetypes and physical humor. Give each character a job, let the object expose a weakness, then time the payoff against the actor's expectation. For instance, the pawn appears to finish lunch intact until the bun takes a second bounce. The knight can keep a bottle upright during a somersault but spills an ordinary toast.

## Repertoire

| Actor | Routines | Props |
|---|---|---|
| Pawn | Filing a grievance, Lunch break | Sealed envelope and a bouncing sandwich bun |
| Knight | To your health, Chasing the cork, Bottle service | Tipped goblet, flying cork and a carefully balanced bottle |
| Bishop | Collection plate, Breaking news | Runaway coin, opposing semaphore flags |
| Rook | Stop right there, Level check | Raised traffic sign, drifting spirit level bubble |
| Queen | Curtain call, Behind the fan | Roses that shed a petal, eleven folding fan blades |
| King | Travelling incognito, By royal decree | Sunglasses that slide down his nose, unrolling parchment |
| Knight takes knight | Double toast | Two gold goblets sharing the capture's clink times |

## Runtime and review

One StageProps instance belongs to each stage. Add its root to the scene, clear it before each frame, update after posing each mover or capture partner and refreshing the actor's world matrices, and dispose it with the stage. Prop assemblies are lazy, reusable and sampled at the normalized movement time. The shared lighting materials belong to the figure renderer. The prop code never changes a figure or stores a reference to an old actor. Reduced motion, special moves and all unlisted performances leave the prop stage clear.

Run the deterministic tests with `node --import tsx --test --experimental-test-isolation=none work/props/props.test.ts`. A test covers all 72 regular routines on the carved and fantasy figures, checking repeatability, show and hide behavior and suppression. Another checks two-actor drawing order and disposal. For browser contact sheets with all four figure styles, run the following from the project root.

```sh
node work/props/review.mjs 'final?times=.341&size=90&pitch=29&seed=42&color=b&file=A:b8' 'board?times=.419&size=82&pitch=54&seed=42&color=w&file=A:g1'
```

The local review pages render the actor in place to compare silhouettes. The sheets in the ignored proofs folder cover various poses, seeds, camera angles, piece colors and all four sets. Inspection caught open fingers crossing the sign, plate and fan, and the bottle neck passing too close to a turned horse. Corrections include closed grips in the choreography, a sign handle, a deeper fan pivot and a counter-tilt during the barrel roll. Projected overlap remains possible in crowded games, especially when viewing a knight from behind.
