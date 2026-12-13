import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, clamp, emote, finish, hand, mirror, opposite, ramp, random } from '../choreography/motion'
import { promotionGesture } from '../choreography/timing'
import { gap, grip, knuckle, land, letGo, lock, skid, toot } from './marks'

export const steering:Act=['Driving lesson', ({p,s,spec,t,victim})=>{
  const near=spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far=opposite(near)
  const promotion=spec.special==='promotion'
  if(victim&&promotion)t=promotionGesture(t)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!plush&&!wood
  const busy=spec.crowded!==false
  const flair=random(spec.seed,3)
  const shock=beat(t,.468,.506,.599,.657)
  p.left.compact=p.right.compact=true
  p.stretch=1
  if(victim){
    // He knows just where the driver should be going. He points that
    // way a second time, a fraction too late to change her mind.
    const teach=beat(t,.024,.124,.236,.31)
    const again=beat(t,.289,.374,.416,.462)
    const lean=beat(t,.256,.325,.373,.444)
    const brace=accent(t,.387,.435,.47)
    const swerve=ramp(t,.434,skid)
    const recoil=accent(t,skid,toot,.62)
    const jump=arc(t,.445,.598)
    const flail=beat(t,.437,.512,.579,.636)
    const sink=ramp(t,.63,.746)
    const turn=1.632*swerve+.309*accent(t,.454,skid,.556)-.14*recoil
    p.aim=ramp(t,.022,.134)
    p.yaw=near*(.18*teach-.226*lean+turn+.947*sink)
    p.pitch=-.074*teach-.021*again-.194*jump+.094*recoil
    p.roll=near*(.164*lean-(busy?.246:.341)*jump+.112*recoil)
    p.lift=.161*jump
    p.stretch-=.126*brace+.122*accent(t,.58,.608,.646)
    p.forward=-.086*beat(t,.292,.374,.61,.696)-.055*jump-.21*sink
    p.headYaw=near*(.411*teach+.23*again-.131*lean-.306*jump-.392*recoil)
    p.headPitch=.134*teach+.227*again-.221*jump+.35*recoil
    p.headRoll=near*(.134*teach+.191*lean-.381*jump+.282*recoil)
    p.lookX=near*(-.663*teach+.37*lean-.84*shock)
    p.lookY=-.327*teach-.62*again+.791*jump-.821*recoil
    hand(p,near,teach+again,plush?.097:.024,.312+.062*again,(plush?.025:.154)+.065*again,-.457,'point')
    hand(p,far,teach+again,.003,-.032,-.121,-.382)
    hand(p,near,flail,plush?.024+.05*recoil:.058,plush?.193:.305,plush?-.134:-.221,-.739,'open')
    hand(p,far,flail,.057,.348,-.245,-.458,'open')
    hand(p,near,sink,.031,.085,-.103,-.921,'open')
    if(spec.photo){
      p.headPitch*=.46
      p.headRoll*=.49
      hand(p,near,teach+again,.015,0,wood?-.211:-.108)
      if(wood){
        const clear=ramp(t,0,.046)
        p.headYaw*=.11
        p.headPitch-=.238*clear
        hand(p,near,clear,-.007,-.036,-.308)
        hand(p,far,clear,-.007,-.036,-.275)
        hand(p,near,flail,.002,-.046,.294)
        hand(p,far,flail,-.026,-.048,.215)
      }
    }
    p.scale=1-sink
    blink(p,brace+accent(t,.582,.603,.636))
    emote(p,'smug',teach)
    emote(p,'oops',lean)
    emote(p,'angry',again)
    emote(p,'shock',flail)
    emote(p,'scared',recoil+sink)
    return
  }

  // A careful test of the wheel. She looks straight back at him,
  // checks the wheel once more and takes him at his word.
  const approach=ramp(t,.031,grip)
  const step=clamp(1-gap/Math.max(1,spec.distance))
  const settle=accent(t,.007,.047,.096)
  const hold=beat(t,.022,grip,letGo,.538)
  const little=beat(t,.238,.308,.369,.442)
  const pull=accent(t,lock,letGo,.516)
  const loose=beat(t,letGo,.539,.627,.697)
  const puzzled=beat(t,.536,.589,.631,.723)
  const shrug=promotion?0:beat(t,.736,.815,.867,.961)
  const landBeat=accent(t,.768,.809,.906)
  p.aim=beat(t,.013,.084,.694,.934)
  p.advance=step*approach+(1-step)*ramp(t,.687,land)
  p.lift=.032*arc(t,.031,grip)+.128*arc(t,.687,land)
  p.side=0
  p.stretch-=.089*settle+.096*landBeat
  if(busy&&plush)p.stretch+=.22*arc(t,.687,land)
  p.pitch=-.081*settle-.136*loose+.091*landBeat
  p.roll+=near*(.116*little-.154*pull+.071*shrug)
  p.yaw=near*(1.02*loose+.407*shrug)
  p.headYaw=near*(.285*hold+.329*little-.27*pull-.282*loose+.544*shrug)
  p.headPitch=.317*hold-.532*little+.13*pull-.194*shock+.202*puzzled-.166*shrug
  p.headRoll=near*(-.21*little+.171*pull+.347*puzzled-(.164+.16*flair)*shrug)
  p.lookX=near*(.552*hold-.864*little-.958*puzzled+.712*shrug)
  p.lookY=-.763*hold+1.36*little+.82*shock-.752*puzzled
  if(spec.photo){
    p.headYaw=near*(1.818*hold+.049*loose+.176*shrug)
    p.headPitch*=.31
    p.headRoll*=.56
  }

  // Invert the roll around the base. Both palms track diametrically
  // opposite points right up to the instant the rim slips free.
  const roll=wood?p.roll-.08*Math.sin(p.roll):p.roll
  const lift=finish({...p},'p').lift
  const scale=human?.87:1
  for(const side of [near,far]){
    const k=side*near
    const q=knuckle(t,k,human?.062:plush?.093:.075)
    const x=near*q.x,y=q.y-lift
    const u=x*Math.cos(roll)+y*Math.sin(roll)
    const v=y*Math.cos(roll)-x*Math.sin(roll)
    hand(p,side,hold,side*u/scale-(human?.31:plush?.274:.259),
      v/scale-(plush?.306:.37),q.z/scale-(plush?.097:.1),k*q.angle-.298,'fist')
    hand(p,side,loose,busy?.059:.123,.321+.059*k,-.039,-.684,'open',.105)
    hand(p,side,shrug,.042,.145+.054*k,.06,-1.108,'open')
  }
  hand(p,near,accent(t,letGo,.483,.503),-.032,-.028,-.037)
  hand(p,far,accent(t,.476,.517,.56),.03,-.079,.033)
  hand(p,far,loose,.024,.109,-.126)
  if(spec.photo){
    hand(p,near,accent(t,.033,.087,.154),-.044,-.092,.139)
    hand(p,near,accent(t,.48,.512,.55),.031,-.217,-.173)
    hand(p,near,shrug,.013,-.069,-.139)
    hand(p,far,loose,.034,-.081,-.047)
  }
  // On promotion, leave the new bishop's blessing clear of the
  // wider heads and portrait rims until the costume switches.
  if(promotion&&!human&&spec.promotion==='b'){
    hand(p,mirror(spec.seed),beat(t,.74,.797,.85,.939),.185,-.033,0)
  }
  blink(p,accent(t,.16,.193,.22)+landBeat)
  emote(p,'smile',hold)
  emote(p,'smug',little)
  emote(p,'angry',pull)
  emote(p,'shock',shock)
  emote(p,'oops',puzzled)
  emote(p,'smug',shrug)
}]
