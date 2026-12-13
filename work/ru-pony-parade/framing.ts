import type {MoveSpec} from '../choreography/model'

// Share the camera used for aerial knight encores. In particular, leave
// the queen’s full crown in frame on the high kick over a crowded rank.
export function isPonyParade(spec:MoveSpec){
  return spec.role==='n'&&spec.captured==='q'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced&&!spec.cheeky
}
