import type { SetStyle } from '../../src/game/options'
import type { MoveSpec, Pose } from '../choreography/model'
import { accent, beat, hand, mirror, opposite } from '../choreography/motion'

export function doubleToast(spec:MoveSpec){
  return spec.role==='n' && spec.captured==='n' && !spec.interlude && !spec.encore && !spec.special && !spec.reduced
}

/** Human hands grip the stems further back than the carved mitts. Reach for
 * the partner's rim in three axes. By the second tap the lower knight has
 * already started drifting sideways, so follow with the wrist. */
export function presentToast(source:Pose,t:number,bearing:number,seed:number,victim:boolean,style:SetStyle) {
  if(style==='court'||t<=.31||t>=.70)return source
  const side=victim?opposite(mirror(seed)):mirror(seed)
  const pose={...source,left:{...source.left},right:{...source.right}}
  const first=accent(t,.415,.468,.498)
  const second=accent(t,.499,.525,.575)
  if(style==='festival'){
    // Plush arms stretch with the whole body, so only trim their height
    // and account for the lateral drift between strikes.
    hand(pose,side,first,victim?.011:-.01,victim?-.013:.007,-.001)
    hand(pose,side,second,victim?-.029:.025,victim?-.024:.011,.001)
    return pose
  }
  hand(pose,side,first,victim?.006:-.006,victim?.006:-.019,.026)
  hand(pose,side,second,victim?-.03:.03,victim?.005:-.011,.027)
  // Keep the high wrist out of the lower knight's smile on the recoil.
  if(victim)hand(pose,side,accent(t,.468,.496,.525),0,.018,.074)

  // First they look at each other. After the first tap, share a smile
  // with the audience just before the lower knight loses their balance.
  const turn=beat(t,.31,.44,.559,.70)
  const aside=beat(t,.465,.505,.548,.62)
  pose.headYaw-=Math.sin(bearing)*((victim?.99:.83)*turn+.28*aside)
  pose.headPitch+=(victim?.10:-.23)*turn
  return pose
}
