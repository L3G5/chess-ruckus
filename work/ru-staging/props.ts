import type { MoveSpec, Pose } from '../choreography/model'
import { presentQueen } from '../ru-queen-strings/staging'
import { presentTheatre } from '../ru-queen-theatre/staging'
import { presentInstrument } from './knights'

/** Pose a performer carrying a wide prop once the board has chosen a
 * direction. The advance and destination stay on the original path. */
export function presentProp(spec:MoveSpec,t:number,pose:Pose,bearing:number){
  if(spec.role==='q')return presentTheatre(spec,t,pose,bearing)??presentQueen(spec,t,pose,bearing)
  if(spec.role==='n')return presentInstrument(spec,t,pose,bearing)
}
