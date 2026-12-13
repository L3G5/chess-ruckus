import type { MoveSpec, Pose } from '../choreography/model'
import { beat, clamp, gestureTime, mirror } from '../choreography/motion'
import { moveVariant } from '../choreography/routines'
import { footSweep } from './acting'

/** Align the widest gesture with the empty diagonal. On a file, lean
 * into the gust to counter the sideways slide of the plinth. */
export function presentKing(spec:MoveSpec,t:number,pose:Pose,bearing:number) {
  if(spec.role!=='k'||spec.captured||spec.special||spec.reduced)return
  const variant=moveVariant(spec)
  if(variant!==5&&variant!==10)return
  const mark=gestureTime(spec.seed,t),s=mirror(spec.seed)
  const turn=beat(mark,.017,.122,.867,.961)
  const diagonal=!Number.isInteger(spec.distance)
  const boot=variant===5
  const pass=boot?1:beat(mark,.019,.082,.687,.788)
  const angle=diagonal?-Math.sin(bearing*2)*.785*turn*pass:0
  const show=footSweep(mark)
  const slide=pose.side*Math.cos(bearing),depth=-pose.side*Math.sin(bearing)
  const fit=(side:1|-1,h:Pose['left'])=>{
    if(side!==s)return {...h,z:h.z-.53*depth-(diagonal?.077*turn:0)}
    if(boot){
      if(diagonal){
        const tuck=.038*beat(mark,.22,.272,.381,.42)
        return {...h,x:h.x+s*(.139*turn-.022*show),z:h.z-.246*turn-tuck}
      }
      return {...h,x:h.x+s*.042*show,y:h.y-.031*show,z:h.z-.106*show}
    }
    const reach=diagonal?s*.041*turn*beat(mark,.15,.282,.664,.737):0
    const tuck=diagonal?.167*turn*beat(mark,.025,.123,.684,.782):0
    return {...h,x:h.x+reach,z:h.z-Math.max(0,.9*depth)-tuck}
  }
  const limit=Math.max(Math.abs(pose.roll),2.45*pose.lift)
  return {pose:{...pose,yaw:pose.yaw+angle,headYaw:pose.headYaw-.42*angle,
    roll:clamp(pose.roll+.918*slide,-limit,limit),left:fit(-1,pose.left),right:fit(1,pose.right)},bearing}
}
