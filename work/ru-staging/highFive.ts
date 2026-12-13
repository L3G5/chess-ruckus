import type { SetStyle } from '../../src/game/options'
import type { MoveSpec, Pose } from '../choreography/model'
import { beat, hand, mirror, opposite, random } from '../choreography/motion'

export function highFive(spec:MoveSpec){
  return spec.role==='p' && spec.captured==='p' && !spec.special && !spec.reduced &&
    !spec.encore && !spec.interlude
}

/** The partners face each other briefly. Counterturn the heads to keep
 * their expressions visible and share the reach between the two hands. */
export function presentHighFive(source:Pose,t:number,bearing:number,seed:number,victim:boolean,style:SetStyle){
  const contact=beat(t,.343,.474,.506,.571)
  if(!contact)return source
  const pose={...source,left:{...source.left},right:{...source.right}}
  const turn=(1-pose.aim)*contact
  pose.aim+=turn
  pose.headYaw-=turn*bearing
  const side=victim?opposite(mirror(seed)):mirror(seed)
  // Half of the variation in the stopping distance in choreography/captures.
  const reach=(random(seed,1)-.5)*.014
  const forward=style==='court'?.01+reach:style==='festival'?-.015+reach:.086+reach/.87
  hand(pose,side,contact,0,victim?.033:-.033,forward)
  return pose
}
