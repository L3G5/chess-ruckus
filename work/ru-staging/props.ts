import {moveVariant,rotationSize} from '../choreography/routines'
import type { MoveSpec, Pose } from '../choreography/model'
import { presentQueen } from '../ru-queen-strings/staging'
import { presentTheatre } from '../ru-queen-theatre/staging'
import { presentKing } from '../ru-king-weather/staging'
import { presentOrders } from '../ru-king-orders/staging'
import { presentBishop } from '../ru-bishop-ring/staging'
import { presentModesty } from '../ru-bishop-modesty/staging'
import { presentKnight } from '../ru-knight-hiccup/staging'
import { presentParade } from '../ru-knight-parade/staging'
import { presentInstrument } from './knights'

/** Pose a performer carrying a wide prop once the board has chosen a
 * direction. The advance and destination stay on the original path. */
export function presentProp(spec:MoveSpec,t:number,pose:Pose,bearing:number){
  if(!spec.captured&&!spec.special&&!spec.reduced&&spec.variant!==undefined&&moveVariant(spec)>=rotationSize(spec.role))return {pose,bearing:0}
  if(spec.role==='b')return presentBishop(spec,t,pose,bearing)??presentModesty(spec,t,pose,bearing)
  if(spec.role==='k')return presentKing(spec,t,pose,bearing)??presentOrders(spec,t,pose,bearing)
  if(spec.role==='q')return presentTheatre(spec,t,pose,bearing)??presentQueen(spec,t,pose,bearing)
  if(spec.role==='n')return presentKnight(spec,t,pose,bearing)??presentParade(spec,t,pose,bearing)
    ??presentInstrument(spec,t,pose,bearing)
}
