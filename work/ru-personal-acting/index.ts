import { restPose, type Pose, type Role, type Side } from '../choreography/model'
import { clamp } from '../choreography/motion'
import type { Era } from '../eras'
import { perform, type Name } from './actor'
import { court } from './court'
import { medieval } from './medieval'
import { modern } from './modern'

const shows={court,festival:court,medieval,modern}

/** Actors look towards side × π/2. Both keep their part at the handoff.
 * The return is a separate, stationary performance by the original lead. */
export function personalPose(
  name:string,era:Era,role:Role,part:0|1,beat:0|1|2,t:number,side:Side,seed:number,
):Pose {
  const show=shows[era]
  if(!show||!Object.hasOwn(show,name)||!Number.isFinite(t)||part===1&&beat===2)return restPose()
  const track=show[name as Name][beat===2?2:part]
  return perform(track,era,role,part,beat===2,(beat===1?1:0)+clamp(t),side,seed)
}
