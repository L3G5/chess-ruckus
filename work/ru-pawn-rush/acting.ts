import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, both, emote, hand, opposite } from '../choreography/motion'

/** The dancer is determined to finish the turn, come what may. */
export function rehearsal(p:Pose,s:Side,t:number,air:number,land:number,recover:number) {
  const arms=beat(t,.023,.172,.808,.942)
  const high=beat(t,.167,.344,.585,.719)
  const caught=beat(t,.701,.779,.868,.971)
  hand(p,s,arms,.088,.178+.255*high,.011-.087*high,1.095*high-.43,'open')
  hand(p,opposite(s),arms,.068-.007*high,.159+.053*high,.01-.082*high,-.661+.53*high,'open')
  // Find the loose bow over the forehead before the landing.
  p.lookY=beat(t,.539,.607,.815,.94)
  p.headRoll+=s*(.212*air-.28*caught)
  p.headPitch-=.248*land+.132*recover
  blink(p,accent(t,.703,.755,.812))
  emote(p,'smug',air)
  emote(p,'oops',caught)
}

/** Two hands prise open a narrow seam. The doors come free in the rush. */
export function elevator(p:Pose,s:Side,t:number,hold:number,land:number) {
  const grip=beat(t,.014,.17,.864,.982)
  const squeeze=beat(t,.046,.188,.31,.497)
  const wrench=beat(t,.344,.53,.781,.918)
  const look=beat(t,.68,.785,.808,.907)
  p.lookX=s*beat(t,.581,.658,.815,.924)
  p.lookY=-.77*beat(t,.516,.693,.816,.913)
  p.aim*=.072
  both(p,grip,.057,.134,.125,-.135,'fist')
  both(p,squeeze,-.18,-.071,.151)
  both(p,accent(t,.046,.119,.191),0,-.039,.072)
  both(p,accent(t,.31,.39,.49),0,-.019,.079)
  // Let the loose panel roll across the fist in front of the face.
  hand(p,s,beat(t,.491,.611,.719,.776),0,-.041,.108)
  hand(p,s,beat(t,.528,.638,.695,.768),-.064,0,0)
  hand(p,s,look,.039,.057,.013,.405,'fist')
  hand(p,opposite(s),look,.008,.019,.009,-.46,'fist')
  p.stretch-=.142*land
  p.headYaw+=s*(.263*look-.166*squeeze)
  p.headRoll-=s*.191*look
  p.headPitch-=.249*hold+.109*land
  blink(p,accent(t,.662,.721,.782))
  emote(p,'scared',hold)
  emote(p,'smile',wrench)
  emote(p,'oops',look)
}
