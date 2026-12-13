import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, both, emote, glove, hand, opposite } from '../choreography/motion'

/** The soprano has promised the house a happy ending. Even the prop must smile. */
export function premiere(p:Pose,s:Side,t:number,air:number) {
  const play=beat(t,.014,.148,.87,.988)
  const laugh=beat(t,.079,.196,.285,.427)
  const grieve=beat(t,.292,.426,.579,.75)
  const insist=beat(t,.538,.69,.868,.99)
  const flick=accent(t,.536,.626,.707)
  const tip=accent(t,.669,.727,.824)
  p.aim=0
  p.pitch-=.129*air
  p.stretch+=.089*air
  p.roll=s*(.045*laugh-.042*grieve+.028*tip)
  p.headYaw=s*(.157*laugh-.134*grieve-.046*insist)
  p.headPitch+=.237*grieve-.144*laugh-.12*insist+.12*tip
  p.headRoll=s*(.101*laugh-.115*grieve+.171*tip)
  p.lookX=s*(.83*laugh-.895*grieve-.88*flick)
  p.lookY=.46*play-.88*grieve
  blink(p,accent(t,.26,.317,.354))
  blink(p,accent(t,.634,.69,.746))
  emote(p,'smile',play)
  emote(p,'sad',grieve)
  emote(p,'angry',flick)
  emote(p,'smug',insist)
  hand(p,s,play,.12,.002+.365*laugh+.238*insist,.019+.015*grieve,-.127+.282*laugh,'fist')
  hand(p,opposite(s),play,.121,.006+.348*grieve+.247*insist-.16*flick,
    .021+.01*laugh,-.138+.276*grieve-.41*flick+.137*insist,'fist')
}

export const clap=(t:number)=>accent(t,.184,.28,.353)+accent(t,.372,.492,.597)

/** Both hands are occupied. Applaud with the two buckets. */
export function ovation(p:Pose,s:Side,t:number) {
  const hold=beat(t,.011,.146,.865,.987)
  const hit=clap(t)
  const pop=beat(t,.486,.576,.74,.861)
  const scoop=accent(t,.684,.795,.897)
  const up=beat(t,.101,.18,.324,.416)
  p.aim=0
  p.pitch-=.061*hold+.019*pop
  p.stretch+=.053*pop-.068*hit
  p.headYaw=s*(.12*up-.19*pop+.24*scoop)
  p.headPitch+=.17*hit-.353*pop+.418*scoop
  p.headRoll=s*(.16*up-.189*pop+.177*scoop)
  p.lookX=s*(.42*up-.51*pop+.49*scoop)
  p.lookY=-.79*hold+1.76*pop
  blink(p,accent(t,.253,.281,.329))
  blink(p,accent(t,.481,.531,.567))
  emote(p,'smile',hold)
  emote(p,'shock',pop)
  emote(p,'oops',scoop)
  both(p,hold,.137-.137*hit,-.017+.014*up+.003*hit+.006*pop-.024*scoop,
    .129+.147*hit+.009*scoop,-.189,'fist')
  for(const h of [p.left,p.right])h.compact=true
  glove(p,s).y+=.019*pop
}
