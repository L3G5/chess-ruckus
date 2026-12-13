import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, both, emote, glove, hand, opposite, ramp } from '../choreography/motion'

/** Compaction goes well until he finds himself taking the whole road home. */
export function rollRoad(p:Pose,s:Side,t:number,hold:number) {
  const grip=beat(t,.008,.142,.836,.964)
  const press=beat(t,.134,.251,.482,.621)
  const lift=beat(t,.508,.69,.812,.935)
  const rock=accent(t,.533,.63,.813)
  const inspect=beat(t,.569,.688,.807,.948)
  p.aim*=.042
  p.pitch+=.19*hold
  p.stretch-=.173*hold
  both(p,grip,.044,.066-.146*press+.151*lift,.282-.014*lift,-.077,'fist')
  hand(p,s,rock,0,.114,0)
  hand(p,opposite(s),rock,0,-.114,0)
  glove(p,s).grasp=glove(p,opposite(s)).grasp=grip
  p.headYaw=s*(.137*press-.082*inspect)
  p.headPitch+=.162*press-.228*lift
  p.headRoll+=s*.302*inspect
  p.lookX=-s*.89*inspect
  p.lookY=-.833*press-.486*inspect
  blink(p,accent(t,.478,.521,.572))
  emote(p,'angry',hold)
  emote(p,'shock',rock)
  emote(p,'oops',beat(t,.624,.711,.807,.948))
}

/** Before reconsidering the application he checks where his boss is. */
export function approve(p:Pose,s:Side,t:number,air:number) {
  const settle=accent(t,.531,.71,.836)
  const grip=beat(t,.006,.135,.818,.948)
  const stop=beat(t,.017,.123,.327,.495)
  const flip=ramp(t,.371,.573)
  const flick=accent(t,.36,.474,.591)
  const allow=beat(t,.44,.622,.827,.959)
  const glance=beat(t,.217,.322,.41,.538)
  p.aim*=.081
  p.roll=s*(.202*air-.216*settle)
  p.stretch-=.123*settle
  hand(p,s,grip,.081+.048*flick+.011*flip-.037*settle,.341+.134*flick+.061*flip-.095*settle,
    .097-.047*flick+.051*flip,-.16,'fist',-.074*flip)
  glove(p,s).humanOffset={y:-.084*accent(t,.011,.057,.116),z:.037*stop}
  // Keep the other hand unfolded throughout the decision.
  hand(p,opposite(s),grip,.066-.059*flip,.169-.157*flip,-.081+.156*flip,-.099-.771*flip,'open',.066-.131*flip)
  glove(p,opposite(s)).humanOffset={y:-.154*accent(t,.013,.085,.139),z:-.089*accent(t,.33,.47,.576)}
  p.headYaw=s*(.049*grip-.361*glance-.11*allow)
  p.lookX=s*(.651*stop-1.579*glance+.74*flick-.81*allow)
  p.lookY=-.305*stop+.162*glance-.608*allow
  p.headPitch+=.132*stop+.211*settle
  p.headRoll-=s*.194*flick
  blink(p,accent(t,.421,.477,.542))
  emote(p,'angry',stop)
  emote(p,'oops',glance)
  emote(p,'smug',allow)
}
