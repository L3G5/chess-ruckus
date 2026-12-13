import type { MoveSpec, Pose, Side } from '../choreography/model'
import { accent, beat, gestureTime, mirror } from '../choreography/motion'
import { moveVariant } from '../choreography/routines'
import { supportFromBehind } from './acting'

/** Keep the moving base on its scored track. The medal chain passes
 * along the diagonal, while the compass travels ahead of the chest. */
export function presentOrders(spec:MoveSpec,t:number,pose:Pose,bearing:number) {
  if(spec.captured||spec.special||spec.reduced)return
  const variant=moveVariant(spec)
  if(variant!==2&&variant!==7)return
  const mark=gestureTime(spec.seed,t)
  const weight=beat(mark,.034,.153,.824,.953)
  const s=mirror(spec.seed)
  // The replay camera can show a diagonal from the side. Its hands
  // need the same wide grip as a horizontal walk across the library.
  if(Number.isInteger(spec.distance)||Math.abs(Math.sin(2*bearing))<.02) {
    const across=Math.sin(bearing),offset=pose.side
    const tuck=(side:Side,h:Pose['left'])=>{
      if(variant===2){
        if(side!==s)return h
        const fall=beat(mark,.506,.594,.704,.759)
        return {...h,x:h.x-s*(1-across*across)*.069*fall}
      }
      return {...h,x:h.x-Math.cos(bearing)*offset*.35,z:h.z+across*offset*.67}
    }
    return {pose:{...pose,left:tuck(-1,pose.left),right:tuck(1,pose.right)},bearing}
  }
  const yaw=Math.sin(2*bearing)*(variant===2?-.783:.783)*weight
  const close=supportFromBehind(mark)
  const fit=(side:Side,h:Pose['left'])=>{
    if(variant===2)return side===s?{...h,z:h.z-.119*weight-.081*beat(mark,.424,.531,.654,.748)}:h
    // Pull in both elbows as the base reaches the middle of the gap.
    // Unfold the pointing arm on the far side of the neighboring crowns.
    const grip=side===s
    const shift=grip?.123:.151*beat(mark,.166,.284,.433,.576)+.029
    const midpoint=beat(mark,.05,.128,.778,.902)
    const x=(h.x-side*shift*midpoint+pose.roll*.38)*(1-close)
    const press=beat(mark,.449,.564,.64,.71)
    const inward=grip?.264:.221-.027*press+.047*accent(mark,.518,.571,.616)
    const point=beat(mark,.197,.308,.467,.568)
    const depth=grip?-.103-.036*close:.014+.124*point-.073*press
    return {...h,x:x-side*inward*close,
      y:h.y-(grip?0:.092*point),z:h.z+depth*midpoint,scale:h.scale*(1-(grip?.14:.38)*close)}
  }
  return {pose:{
    ...pose,yaw:pose.yaw*(1-weight)+yaw,headYaw:pose.headYaw-yaw*.056,
    stretch:pose.stretch+(variant===7?.299*close:0),
    roll:variant===2?pose.roll:pose.roll*(1-.94*close),
    pitch:variant===2?pose.pitch*.22:pose.pitch,
    left:fit(-1,pose.left),right:fit(1,pose.right),
  },bearing}
}
