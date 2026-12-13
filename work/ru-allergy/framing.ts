import type {MoveSpec} from '../choreography/model'

// Her plinth briefly becomes the highest point in the shot. Keep the
// same room above the crowd as the airborne knights and the launched rook.
export function isAllergy(spec:MoveSpec){
  return spec.role==='b'&&spec.captured==='q'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}
