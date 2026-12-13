import {beat} from '../choreography/motion'
import type {MoveSpec,Pose,Side} from '../choreography/model'

/** Choose the hand opposite the upstairs neighbor. Keep it fixed through
 * the camera move, even if the player subsequently takes over the view. */
export function mopSide(spec:MoveSpec,from:number,to:number,yaw:number): Side|undefined {
  if(spec.reduced||spec.special||!spec.interlude||spec.role!=='b'||spec.captured!=='r')return
  const dx=(to&7)-(from&7),dz=(from>>3)-(to>>3)
  return dx*Math.cos(yaw)-dz*Math.sin(yaw)<0?1:-1
}

/** The bishop speaks over one shoulder. Hold the mop high enough to show
 * the second knock over the crowd without putting it through the belfry. */
export function rap(pose:Pose,t:number,side:Side,bearing:number){
  const f=beat(t,.018,.094,.657,.823)
  if(!f)return
  const turn=pose.aim*Math.sin(bearing)
  pose.aim*=1-f
  pose.yaw+=(.20*turn+.17*side)*f
  pose.headYaw+=.50*turn*f
  const grip=side<0?pose.left:pose.right
  grip.x-=side*.01*f
  // Keep the handle tucked while passing the back rank, then extend it
  // for a higher second knock just in front of the bishop's chin.
  grip.z-=(.045+.058*beat(t,.164,.241,.39,.452))*f
  grip.y+=.12*f
}
