import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, emote, glove, hand, opposite, ramp } from '../choreography/motion'

/** He speaks to the assembly, then discovers he's the assembly. */
export function addressMeeting(p:Pose,s:Side,t:number,shout:number,point:number) {
  const hold=beat(t,.004,.102,.765,.903)
  const turn=ramp(t,.315,.515)
  const recoil=accent(t,.483,.552,.738)
  // Let both ends read in profile, even from behind the starting rank.
  p.aim*=.213
  const sweep=beat(t,.276,.356,.451,.534)
  const pocket=accent(t,.009,.052,.12)
  // Route the bell under the chin on its way from mouth to ear.
  hand(p,s,hold,-.315+.509*turn+.215*pocket+.166*sweep*turn,
    .093+.061*turn-.236*sweep,.339-.367*turn-.032*sweep+.055*pocket,-.083,'fist')
  hand(p,opposite(s),point,.056,.123+.061*recoil,-.017,-.87,'point',.12)
  // Keep addressing the crowd until the horn squeals. The eyes are
  // already on the offending ear when the eyelids reopen.
  p.lookX=s*(-.51*shout+beat(t,.501,.571,.703,.845))
  p.lookY=-.26*beat(t,.601,.683,.773,.895)
  p.headYaw+=s*(-.135*shout-.134*recoil)
  p.headPitch-=.186*recoil
  p.headRoll+=s*.29*recoil
  blink(p,accent(t,.495,.535,.591))
  emote(p,'shock',recoil)
  emote(p,'oops',beat(t,.613,.697,.788,.911))
}

/** The enormous weight goes straight up. It's the little one that wins. */
export function liftWeights(p:Pose,s:Side,t:number,hold:number) {
  const press=beat(t,.157,.334,.761,.94)
  const lower=beat(t,.548,.719,.825,.958)
  const grip=beat(t,.027,.138,.828,.958)
  p.aim*=.17
  hand(p,s,grip,.17-.026*press,.141+.244*press,-.072,-.09,'fist')
  hand(p,opposite(s),grip,.166-.079*lower,.266-.315*lower,-.064+.184*lower,-.149,'fist')
  glove(p,s).grasp=glove(p,opposite(s)).grasp=grip
  p.lookX=s*(.77*beat(t,.057,.113,.357,.437)-beat(t,.414,.471,.834,.925))
  p.lookY=.26*press-lower*1.19
  p.headYaw=s*(.259*press-.575*beat(t,.375,.553,.794,.943))
  p.headPitch+=.445*lower-.119*press
  p.headRoll+=s*.159*lower
  blink(p,accent(t,.67,.714,.741)*hold)
}
