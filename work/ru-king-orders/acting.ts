import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, emote, glove, hand, opposite, ramp, wave } from '../choreography/motion'

/** He has to keep saluting, even when his own decorations bow for him. */
export function medalSalute(p:Pose,s:Side,t:number,u:number) {
  const present=beat(t,.018,.171,.808,.956)
  const salute=beat(t,.073,.184,.866,.973)
  const brass=accent(t,.279,.365,.468)
  const brace=accent(t,.373,.456,.543)
  const tug=accent(t,.472,.551,.714)
  const bow=accent(t,.49,.623,.761)
  const bounce=accent(t,.662,.754,.911)
  const watch=beat(t,.31,.41,.707,.819)
  p.aim=0
  p.roll=s*(.093*present-.121*brass-.269*bow+.051*bounce)
  p.pitch+=.046*brass+.246*bow-.059*bounce
  p.stretch+=.074*present-.208*bow
  p.yaw=-s*(.161*present-.124*bow)
  p.headPitch+=-.121*salute+.216*brass+.368*tug-.112*bounce
  p.headYaw=s*(.298*watch-.122*bow)
  p.headRoll=s*(-.059*salute-.229*tug+.166*bounce)
  p.lookX=s*(.923*watch+.068*present)
  p.lookY=.376*salute-.96*watch-.301*bow
  blink(p,accent(t,.554,.612,.683))
  emote(p,'smug',salute)
  emote(p,'oops',beat(t,.327,.374,.46,.537))
  emote(p,'scared',beat(t,.487,.538,.636,.747))
  // The medal rack is in the opposite hand from the salute. It sinks
  // twice before he tries to raise the entire chain one more time.
  hand(p,s,present,.142-.029*brass-.11*bow,.459-.076*brass+.068*brace-.098*tug+.063*bounce,
    .016+.021*wave(u)-.055*bow,.131-.24*tug,'fist')
  glove(p,s).grasp=present
  hand(p,opposite(s),salute,.03-.012*watch,.464-.046*tug,-.09-.025*watch,
    .991+.088*tug,'open')
  glove(p,opposite(s)).humanOffset={y:-.021*salute,z:.067*salute}
  p.left.compact=p.right.compact=true
}

const correction=(t:number)=>ramp(t,.621,.733)
// At the narrowest point of a diagonal the handle slides behind the dial.
export const supportFromBehind=(t:number)=>beat(t,.221,.332,.626,.741)
export const pressing=(t:number)=>beat(t,.52,.621,.755,.858)
export const angleAtPress=(t:number)=>1.79*(1-correction(t))

/** The king's solution to a faulty compass is to move north himself. */
export function royalBearing(p:Pose,s:Side,t:number,u:number) {
  const grip=beat(t,.013,.145,.847,.98)
  const insist=beat(t,.075,.189,.407,.528)
  const dizzy=beat(t,.222,.318,.49,.627)
  const reach=beat(t,.461,.592,.777,.921)
  const pin=pressing(t)
  const nod=accent(t,.742,.819,.91)
  const track=wave(t,3.76,-.11)*dizzy
  p.aim=0
  p.pitch*=1-grip
  p.roll=s*(.14*wave(u)-.095*pin)
  p.headPitch+=.151*grip+.126*dizzy-.153*pin+.191*nod
  p.headYaw=s*(.328*track-.252*reach)
  p.headRoll=s*(.183*wave(u)+.255*track+.091*reach)
  p.lookX=s*(.861*track-.65*reach+.498*correction(t)*grip)
  p.lookY=-.755*grip+.185*track+.552*nod
  blink(p,accent(t,.447,.481,.527))
  emote(p,'smug',grip)
  emote(p,'shock',dizzy)
  emote(p,'angry',reach)
  emote(p,'smug',beat(t,.73,.763,.871,.962))
  hand(p,s,grip,.008,.034,.275,-.14,'fist')
  glove(p,s).grasp=grip
  // The free hand proclaims a course, then follows the red point
  // clockwise. Work in the dial's plane so the last nudge follows an arc.
  const theta=angleAtPress(t)
  const x=.143*Math.sin(theta)+.18
  const y=.143*Math.cos(theta)*.78+.082
  const z=-.143*Math.cos(theta)*.624+.346
  hand(p,opposite(s),insist,.047,.158+.058*dizzy,.015,-.155,'point')
  hand(p,opposite(s),reach,x-.31,y+.012*(1-pin)-.044*accent(t,.761,.806,.893),z-.052*(1-pin),1.792,'point')
  glove(p,opposite(s)).humanOffset={y:-.018*reach,z:.016*reach}
  p.left.compact=p.right.compact=true
}
