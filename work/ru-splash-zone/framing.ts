import type {MoveSpec} from '../choreography/model'

export function isSplashZone(spec:MoveSpec){
  return spec.role==='n'&&spec.captured==='b'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Extra marks on the wide board for a fixed caption. Each row locates
// the arc of ice, the collapsing brim or an edge of the fountain in
// board squares [path fraction, height, optional X and Z offsets].
export const splashPath:readonly (readonly [number,number,number?,number?])[]=[
  [.23,2.59],[.48,2.74],[.7,2.62],[.86,2.34],[.82,1.79],
  [1,1.05],[1,1.78],[1,2.34],
  [1,1.91,.53],[1,1.91,-.53],[1,1.91,0,.53],[1,1.91,0,-.53],
]
