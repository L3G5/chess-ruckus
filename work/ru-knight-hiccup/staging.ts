import type { MoveSpec, Pose } from '../choreography/model'
import { moveVariant } from '../choreography/routines'

/** Open the shoulders to the audience for both arms of the blower and
 * both ends of the vane. The travelling base still follows the move. */
export function presentKnight(spec:MoveSpec,_t:number,pose:Pose,_bearing:number){
  if(spec.role!=='n'||spec.special||spec.reduced||spec.captured)return
  const v=moveVariant(spec)
  if(v===6||v===9)return {pose,bearing:0}
}
