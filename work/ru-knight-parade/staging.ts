import type { MoveSpec, Pose } from '../choreography/model'
import { moveVariant } from '../choreography/routines'

/** Present the crossed tips and the drumhead to both seats. */
export function presentParade(spec:MoveSpec,_t:number,pose:Pose,_bearing:number){
  if(spec.role!=='n'||spec.special||spec.reduced||spec.captured)return
  const v=moveVariant(spec)
  if(v===1||v===8)return {pose,bearing:0}
}
