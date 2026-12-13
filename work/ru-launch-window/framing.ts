import type {MoveSpec} from '../choreography/model'

// The same high framing as the airborne knights leaves room for the
// rook over the far rank and holds the front page through the last look.
export function isLaunchWindow(spec:MoveSpec){
  return spec.role==='b'&&spec.captured==='r'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}
