import { Group, Matrix4, Vector3 } from 'three'
import { halfPi } from '../../src/art/sculpt'
import { beat, opposite, ramp } from '../choreography/motion'
import { make, reveal, sides, type Props } from '../props/frame'
import { blossom, bulb, flacon, hose, nozzle } from './glass'
import { pressure } from './index'
import { mist } from './mist'

export const perfumeProps:Props={shared:root=>{
  const rig=new Group()
  root.add(rig)
  const bottle=make(rig,flacon),pump=make(rig,bulb)
  for(const side of sides){
    const flower=make(bottle,blossom)
    flower.position.set(side*.182,-.286,0)
    flower.rotation.y=side*halfPi
  }
  const spout=make(bottle,nozzle,'metal')
  spout.position.y=.135
  const cord=hose(rig),spray=mist(rig)
  const back=new Matrix4(),palms=new Matrix4()
  const a=new Vector3(),b=new Vector3(),target=new Vector3(),lip=new Vector3()
  bottle.name='Bottle'
  pump.name='Bulb'
  spout.name='Nozzle'
  return (queen,knight)=>{
    const {s,t}=queen
    const size=beat(t,.116,.212,.633,.695)
    rig.visible=t>.116&&t<.744
    if(!rig.visible)return
    rig.position.copy(queen.foot)
    rig.position.y=queen.floor
    rig.rotation.y=Math.atan2(knight.foot.x-queen.foot.x,knight.foot.z-queen.foot.z)
    rig.updateMatrix()
    back.copy(rig.matrix).invert()
    palms.multiplyMatrices(back,queen.root.matrix)
    // Even the tiny bottle and pump grow from inside the closed fist.
    bottle.position.copy(queen.palm(opposite(s),.01+(queen.human?.011:.016)*size,.014+.018*size)).applyMatrix4(palms)
    pump.position.copy(queen.palm(s,.01+.018*size,.014+.014*size)).applyMatrix4(palms)
    bottle.position.z+=.203*size
    // Let the loop clear the tailored cuffs as it unfolds.
    bottle.position.z+=(queen.plush?.015:.063)*(1-size)*ramp(size,.026,.222)
    pump.position.y+=.024*size
    pump.position.z+=.023*size
    pump.rotation.x=.218
    const squeeze=pressure(t)
    reveal(bottle,size)
    pump.visible=bottle.visible
    pump.scale.set(1+.139*squeeze,1-.472*squeeze,1+.118*squeeze).multiplyScalar(size)
    a.set(0,.135,-.116).multiplyScalar(size).add(bottle.position)
    b.set(0,.272,0).multiply(pump.scale).applyQuaternion(pump.quaternion).add(pump.position)
    cord(a,b,size)
    // Aim through the brass aperture. The fragrance takes over once
    // the knight turns, drifting after the fleeing customer.
    target.copy(knight.head).applyMatrix4(back)
    target.y+=.061+.086*ramp(t,.43,.503)+.243*ramp(t,.505,.632)
    target.x=-.039*s
    target.z-=(queen.plush?.583:queen.human?.299:.497)
    a.copy(bottle.position)
    a.y+=.135*size
    // A short aisle sends the perfume up first, clearing the muzzle
    // and the raised portrait even when the actor turns to look.
    const short=1-ramp(target.z-a.z,.244,1.03)
    target.y+=.43*short+.217*ramp(t,.502,.566)
    target.z=Math.max(a.z+.29,target.z)
    b.subVectors(target,a)
    const pan=1-ramp(t,.547,.597)
    spout.rotation.set(-pan*Math.atan2(b.y,Math.hypot(b.z,b.x)),pan*Math.atan2(b.x,b.z),0,'YXZ')
    lip.set(0,0,.17*size).applyQuaternion(spout.quaternion).add(a)
    b.copy(knight.head).applyMatrix4(back)
    spray(t,s,lip,target,b,!queen.human)
  }
}}
