import type {Frame} from '../../src/art/stage'
import type {MoveSpec} from '../choreography'
import {beat,mirror} from '../choreography/motion'

export function arrival(frame:Frame,spec:MoveSpec,t:number,trial:number[]){
  const [aim,turn,out,z,lift,nod=.5]=trial
  const s=spec.propSide??mirror(spec.seed),p=frame.pose
  const f=beat(t,.018,.094,.657,.823)
  const facing=frame.bearing??0
  const rotation=p.aim*Math.sin(facing)
  p.aim*=1-f
  p.yaw+=(aim*rotation+turn*s)*f
  p.headYaw+=nod*rotation*f
  const main=s<0?p.left:p.right
  main.x+=s*out*f
  main.z+=z*f
  main.y+=lift*f
}
