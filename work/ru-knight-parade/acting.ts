import type { Pose, Side } from '../choreography/model'
import { accent, arc, beat, blink, emote, hand, opposite, phase } from '../choreography/motion'

export const crossTips=(t:number)=>beat(t,.305,.439,.471,.556)
export const splits=(t:number)=>beat(t,.489,.602,.627,.708)
export const skiTime=(t:number)=>beat(t,.268,.317,.608,.681)

/** A good start. One tip catches its mate. Both elbows throw the skis apart. */
export function wrongLead(p:Pose,s:Side,t:number,bank:number) {
  const ready=beat(t,.106,.255,.649,.788)
  const glide=beat(t,.126,.214,.304,.367)
  const crossed=crossTips(t),split=splits(t),locked=accent(t,.373,.451,.547)
  const snap=accent(t,.491,.58,.683),landing=accent(t,.702,.794,.898)
  p.aim=.953*ready
  p.roll=.449*bank
  p.yaw=-.342*bank+.188*s*crossed
  p.headYaw=-.306*bank+.109*s*locked
  p.headRoll=-.161*bank+.175*s*locked
  p.headPitch+=.344*crossed-.238*snap+.164*landing
  p.lookX=s*(.962*glide-.984*crossed+.7*snap)
  p.lookY=-.918*crossed+.977*snap
  blink(p,accent(t,.083,.129,.179)+accent(t,.459,.488,.533)+landing)
  emote(p,'smug',glide)
  emote(p,'oops',crossed)
  emote(p,'scared',snap+split)
  emote(p,'smile',landing)
  for(const k of [s,opposite(s)]){
    const stroke=k===s?1:-1
    hand(p,k,ready,.135,.036+.087*glide*stroke,.148+.127*glide*stroke,-.268,'fist')
    hand(p,k,crossed,-.025,-.115-.04*stroke,.081,.336)
    hand(p,k,split,.146,.219+.077*stroke,-.179,-.672)
  }
  p.left.compact=p.right.compact=true
}

export const recoil=(t:number)=>beat(t,.523,.587,.616,.684)
export const upArms=(t:number)=>beat(t,.489,.56,.666,.756)
export const drumTime=(t:number)=>beat(t,.266,.305,.684,.728)
export const rollTimes=[.306,.367,.427,.489] as const
export function stickStrike(t:number,first:boolean) {
  const a=first?rollTimes[0]:rollTimes[1],b=first?rollTimes[2]:rollTimes[3]
  return accent(t,a-.069,a,a+.074)+accent(t,b-.07,b,b+.07)
}

/** A very correct roll. The snare returns the salute. */
export function paradeSalute(p:Pose,s:Side,t:number) {
  const air=arc(phase(t,.116,.789))
  const prep=beat(t,.096,.211,.692,.793),salute=upArms(t)
  const bow=accent(t,.432,.489,.553),snap=accent(t,.489,.56,.643)
  const sting=accent(t,.641,.684,.739),land=accent(t,.699,.791,.923)
  const flourish=beat(t,.139,.204,.403,.467)
  p.aim=.976*prep
  p.stretch+=.13*air
  p.pitch-=.24*air
  p.yaw=s*(.163*flourish-.183*salute)
  p.headPitch+=.178*flourish+.372*bow-.365*beat(t,.489,.56,.686,.739)-.084*sting+.144*land
  p.headYaw=s*(.14*flourish-.113*salute)
  p.headRoll=s*(.185*bow+.119*sting)
  p.lookX=s*(.593*flourish-.977*salute)
  p.lookY=-.896*(bow+flourish)+.873*snap
  blink(p,bow+.9*sting+land)
  emote(p,'smile',flourish)
  emote(p,'shock',snap)
  emote(p,'smug',salute*(1-snap)+land)
  emote(p,'oops',recoil(t)+sting)
  for(const k of [s,opposite(s)]){
    const down=stickStrike(t,k===s)
    hand(p,k,prep,.104,.164-.103*down,.221+.071*down,-.379+.198*down,'fist')
    hand(p,k,beat(t,.071,.154,.206,.262),.019,-.113,-.022)
    hand(p,k,beat(t,.673,.714,.751,.801),.045,-.147,-.045)
    hand(p,k,beat(t,.489,.523,.712,.756),.099,-.089,.089,.214)
    hand(p,k,beat(t,.527,.558,.627,.693),-.013,.343,0,1.202)
  }
  p.left.compact=p.right.compact=true
}
