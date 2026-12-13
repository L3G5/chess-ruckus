import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, emote, hand, opposite, ramp } from '../choreography/motion'

export const choke=(t:number)=>beat(t,.373,.455,.695,.735)
export const puff=(t:number)=>beat(t,.219,.312,.346,.431)
export const escape=(t:number)=>beat(t,.568,.631,.669,.719)

/** One hand stays firmly over the first curl as the other cheek gives way. */
export function politeHiccup(p:Pose,s:Side,t:number,hold:number,land:number,hic:number){
  const pin=choke(t)
  const tense=accent(t,.126,.207,.289)+accent(t,.478,.555,.622)
  const reach=beat(t,.282,.368,.693,.746)
  const sealing=beat(t,.365,.455,.688,.731)
  const demure=beat(t,.133,.197,.315,.403)
  const flinch=accent(t,.574,.647,.773)
  const fumble=beat(t,.538,.644,.671,.732)
  const red=puff(t),blue=escape(t)
  p.aim=.665*hold
  p.stretch+=.341*hic-.229*hold
  p.pitch-=.352*hic
  p.headPitch+=.292*hic+.096*tense+.149*land+.139*pin
  p.headYaw=s*(.092*red-.087*blue)
  p.headRoll=s*(.103*tense+.139*red-.182*flinch)
  p.lookX=s*(.991*beat(t,.235,.311,.482,.56)-.991*beat(t,.593,.644,.765,.843))
  p.lookY=-.681*hold+.719*tense
  blink(p,.962*(accent(t,.204,.259,.316)+accent(t,.531,.583,.637)+land))
  emote(p,'smug',demure+pin)
  emote(p,'scared',tense)
  emote(p,'oops',red+blue+land)
  emote(p,'shock',flinch)
  // Swat the paper against the valve. Keep the palm facing the audience
  // so the other hand can arrive a moment too late on the opposite side.
  hand(p,s,demure,.064,-.072,-.045,-.32,'fist')
  hand(p,s,reach,.075,-.183,.487,-.387,'fist')
  hand(p,s,sealing,-.035,.212+.004*hic,0,.388,'open')
  const clamp=s===1?p.right:p.left
  clamp.humanOffset={y:.105*sealing,z:-.16*reach}
  hand(p,opposite(s),hold,.018,-.092,.01,-.091,'fist')
  hand(p,opposite(s),fumble,.169,.128,-.127,-1.085,fumble>.75?'open':'fist')
  p.left.compact=p.right.compact=true
}

export const gust=(t:number)=>ramp(t,.389,.524)
export const crow=(t:number)=>beat(t,.513,.588,.625,.705)
export const lean=(t:number)=>beat(t,.549,.693,.701,.774)

/** The marshal calls the turn. His gilded rooster countermands it. */
export function trueNorth(p:Pose,s:Side,t:number){
  const hoist=beat(t,.147,.204,.695,.748)
  const up=beat(t,.182,.246,.688,.727)
  const orders=beat(t,.171,.302,.421,.547)
  const listen=beat(t,.334,.45,.636,.726)
  const snap=accent(t,.477,.524,.604)
  const follow=lean(t)
  const salute=beat(t,.379,.533,.65,.732)
  const slip=accent(t,.708,.795,.913)
  p.aim=.823*hoist
  p.roll=s*(.16*orders+.054*listen-.303*follow+.054*slip)
  p.pitch+=.104*orders-.086*listen+.134*slip
  p.stretch+=.084*orders-.108*snap+.042*follow
  p.yaw=s*(-.208*orders+.316*follow)
  p.headYaw=s*(-.309*orders+.399*listen+.168*follow)
  p.headPitch+=.149*orders-.284*listen+.226*slip
  p.headRoll=s*(.193*orders-.248*listen+.204*follow)
  p.lookX=s*(-.932*orders+1.22*listen+.977*follow)
  p.lookY=.839*listen-.37*slip
  blink(p,snap+slip)
  emote(p,'smug',orders+hoist)
  emote(p,'shock',listen)
  emote(p,'oops',follow+slip)
  hand(p,s,hoist,.241+.019*listen,-.086,.018,-.24,'fist')
  hand(p,s,up,.009,.266+.045*listen-.044*follow,0)
  hand(p,opposite(s),orders,.204,.048,-.039,-1.622,orders>.82?'point':'fist',.104)
  hand(p,opposite(s),salute,.186,.071+.052*crow(t),-.084,-.053,salute>.755?'open':'fist')
  hand(p,opposite(s),follow,.036,-.098,-.044,-.804,t<.699?'open':'fist')
  p.left.compact=p.right.compact=true
}
