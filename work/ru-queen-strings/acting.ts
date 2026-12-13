import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, emote, glove, hand, opposite, ramp, skips, wave } from '../choreography/motion'

/** Each downstroke crosses the strings at the top of a hop. The recovery
 * comes around the outside of the bridge, with a longer windup for three. */
export function strum(p:Pose,s:Side,t:number,u:number) {
  const play=beat(t,.024,.141,.901,.987)
  const strokes=ramp(t,.167,.289)-ramp(t,.298,.393)
    +ramp(t,.396,.51)-ramp(t,.519,.612)+ramp(t,.626,.728)
  const wind=accent(t,.487,.596,.676)
  const reset=accent(t,.276,.346,.417)+accent(t,.49,.564,.644)
  const shake=accent(t,.679,.727,.758)-.97*accent(t,.758,.789,.818)
    +.67*accent(t,.818,.842,.864)-.39*accent(t,.864,.882,.906)
  const stop=beat(t,.611,.677,.909,.999)
  const stroke=.133-.266*strokes+.057*wind
  const note=skips(u,3)
  const listen=beat(t,.688,.734,.856,.953)
  p.aim=0
  p.pitch*=1-stop
  p.stretch+=(1-p.stretch)*stop
  p.roll=s*(.077*wave(u,3)*play*(1-stop)-.195*shake)
  p.headRoll=s*(.164*wind-.375*shake)
  p.headYaw=s*(.142*play+.184*listen)
  p.headPitch-=.021*play+.179*note+.196*listen
  p.lookX=s*(.52*play-1.38*listen)
  p.lookY=-.73*play+.63*wind
  blink(p,accent(t,.536,.614,.688))
  emote(p,'smug',play)
  emote(p,'shock',listen)
  emote(p,'oops',beat(t,.847,.891,.917,.985))

  // Rotate both wrists back through the shoulder tremor. The instrument
  // holds its angle while the crown makes two increasingly small swings.
  const a=s*p.roll,co=Math.cos(a),si=Math.sin(a)
  const x=.199+.105*reset+.098*wind+.206*stroke
  const y=.467+.842*stroke+.038*reset
  hand(p,s,play,x*co+y*si-.311,y*co-x*si-.37,.329-.449*stroke+.055*reset,
    .85+.37*strokes-a,'fist',-.147)
  glove(p,s).humanOffset={y:-.01*play,z:.012*play}
  hand(p,opposite(s),play,.314*co-.533*si-.31,.533*co+.314*si-.37,.207,-.24+a,'fist')
  glove(p,opposite(s)).grasp=play
}

/** The farewell is ceremonial. The wind gets a vote on how long it lasts. */
export function balconyWave(p:Pose,s:Side,t:number,u:number) {
  const greet=beat(t,.018,.155,.881,.988)
  const flourish=beat(t,.16,.225,.239,.307)
  const snap=beat(t,.273,.431,.483,.632)
  const pull=accent(t,.426,.563,.695)
  const stumble=accent(t,.512,.623,.734)
  const grab=beat(t,.56,.719,.887,.98)
  const flap=wave(u,2.35)*greet
  const flutter=wave(t,6,-.10)*grab
  const see=beat(t,.266,.355,.603,.785)
  p.aim*=.113
  p.roll=s*(.157*snap-.231*stumble+.154*grab)
  p.yaw=s*(.14*flap+.058*pull-.137*grab)
  p.headYaw=s*(.266*see-.157*grab)
  p.headPitch+=.01*greet-.326*snap+.102*grab
  p.headRoll=s*(.098*flourish-.265*pull+.183*stumble-.134*grab)
  p.lookX=s*(.878*see+.337*grab)
  p.lookY=.929*snap-.827*grab
  blink(p,accent(t,.572,.626,.683))
  emote(p,'smile',greet)
  emote(p,'shock',beat(t,.38,.468,.601,.729))
  emote(p,'oops',grab)
  emote(p,'smug',beat(t,.813,.873,.917,.989))
  // The loose hand flings out for balance, then catches the same corner.
  hand(p,s,greet,.108+.028*flourish+.032*snap-.041*pull-.25*grab,
    .318+.051*flourish+.116*snap-.157*pull-.257*grab+.026*flutter,
    .039+.019*flourish-.095*snap+.059*pull+.193*grab,-.213+.549*flourish-.617*pull+.39*flutter,'fist')
  hand(p,opposite(s),greet,-.11-.242*grab,.098+.065*pull-.103*accent(t,.543,.623,.728)-.045*grab+.026*flutter,
    .085-.095*pull+.15*grab,-.757+.391*flutter,'fist')
  hand(p,opposite(s),pull,.161,.082,-.028,-.027,t<.597?'open':'fist')
}
