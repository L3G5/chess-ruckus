import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, both, emote, hand, opposite, wave } from '../choreography/motion'

/** The inspector gives the order to descend. Only the machinery obeys. */
export function inspectLift(p:Pose,s:Side,t:number,hold:number,land:number) {
  const up=beat(t,.015,.123,.389,.495)
  const down=beat(t,.394,.503,.621,.698)
  const doubt=beat(t,.532,.649,.696,.788)
  const panic=beat(t,.645,.739,.79,.941)
  // Keep the inspector plumb over the steel load table.
  p.aim*=.104
  // On touchdown keep the elbows of the human sets close to the uniform.
  p.left.compact=p.right.compact=true
  p.pitch*=1-beat(t,.061,.126,.675,.773)
  hand(p,s,up,.123,.297,-.032,-.183,'point',.127)
  hand(p,s,down,.094,-.096,.017,-2.982,'point',.089)
  hand(p,opposite(s),hold*(1-panic),.015,.024,.036,-.99,'fist')
  both(p,panic,.049,.335,-.025,-.13,'open',.075)
  p.headPitch+=-.263*up+.493*doubt-.192*panic
  p.headYaw+=s*(.24*up+.264*down)
  p.headRoll+=s*(.184*doubt-.175*land)
  p.lookX=s*(.752*up+.98*down)
  p.lookY=.93*up-down-.91*doubt
  emote(p,'angry',hold)
  emote(p,'smug',up)
  emote(p,'oops',doubt)
  emote(p,'shock',panic)
  blink(p,accent(t,.75,.79,.844))
}

/** A couple of neat courses. One last brick for the middle. */
export function layBricks(p:Pose,s:Side,t:number,u:number,hold:number) {
  const balance=beat(t,.015,.135,.846,.962)
  const toss=accent(t,.51,.607,.735)
  const loose=beat(t,.605,.652,.731,.805)
  const duck=accent(t,.73,.79,.886)
  const strain=beat(t,.736,.804,.863,.955)
  const rock=wave(u,1.5)
  const impact=beat(t,.701,.78,.85,.925)
  // Spread the arms early and alternate the catches with the three hops.
  p.aim*=.055
  hand(p,s,balance,.113+.032*rock-.032*impact,.046-.061*rock+.235*toss-.071*impact,.081,-1.027,'fist')
  hand(p,opposite(s),balance,.113-.036*rock-.028*impact,.055+.089*rock-.094*toss-.124*strain,.081,-1.027,'fist')
  p.headYaw+=s*(.191*rock+.12*toss)
  p.headPitch+=.126*hold-.44*toss+.238*duck
  p.headRoll+=s*(-.176*rock+.178*duck)
  p.lookX=s*(rock*.873+.39*toss)*(1-.77*loose)
  p.lookY=Math.max(toss,loose,strain)
  emote(p,'angry',hold)
  emote(p,'smile',toss)
  emote(p,'shock',loose)
  emote(p,'oops',strain)
  blink(p,duck)
}
