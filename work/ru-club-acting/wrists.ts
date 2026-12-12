import type { Pose, Role, Side } from '../choreography/model'
import { glove, ramp } from '../choreography/motion'

// Eye height above each glove pivot on the two wooden and toy rigs.
const eyes: Record<Role,number> = { p:.261, n:.362, b:.313, r:.244, q:.34, k:.398 }

/** Route raised hands around the temples or in front of the cheeks.
 * The shorter forearms on the board still need room for extended fingers. */
export function wrists(p:Pose,side:Side,role:Role) {
  for(const s of [-1,1] as const) {
    const h=glove(p,s)
    const eye=eyes[role]-.239*Math.max(0,p.headPitch)
    const raised=ramp(h.y,eye-.394,eye-.233)
    const front=ramp(h.z,.012,.139)
    const out=s*h.x
    const temple=(1-ramp(h.z,.089,.159))*raised
    h.x+=s*temple*Math.max(0,.121-out)
    h.z+=front*raised*Math.max(0,.411-h.z)
    h.roll-=s*temple*Math.max(0,s*h.roll+.18)*.854
    h.scale-=raised*.123
  }
  p.yaw-=side*.106
  const inside=glove(p,side)
  inside.x-=side*.066*ramp(side*inside.x,-.131,-.01)
}
