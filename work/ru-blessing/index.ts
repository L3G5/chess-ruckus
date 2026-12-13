import type { Act } from '../choreography/duet'
import { accent, arc, beat, blink, both, clamp, emote, hand, opposite, phase, ramp, random } from '../choreography/motion'
import { catchAt, fit, fitting, hold, land, loose, release, tug } from './marks'

export const blessing:Act=['Bless the round', ({p,t,s,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const busy=spec.crowded!==false
  const bow=beat(t,.206,fit,.36,.415)
  const surprise=accent(t,.368,tug,.458)
  const recoil=accent(t,.404,loose,.495)
  const fall=phase(t,.462,.558)
  const ask=beat(t,.547,.621,.645,.716)
  const charge=accent(t,.005,.057,.124)
  const pride=beat(t,.086,.185,.327,.404)
  const flourish=random(spec.seed,4)
  const height=.036*random(spec.seed,1)
  p.left.compact=p.right.compact=true
  if(victim){
    // A salesman rises with his customer. He keeps both thumbs hooked
    // under the hoop, even when his customer unexpectedly straightens.
    const rise=phase(t,.034,.215)
    const pick=ramp(t,human?.046:.063,.18)
    const offer=accent(t,.09,.138,.18)
    const letGo=ramp(t,.408,.458)
    const flail=beat(t,.409,.452,.477,.514)
    const squeeze=ramp(t,.477,.518)
    const hoop=fitting(t,plush,human)
    const {twitch}=hoop
    const lastGrip=t<=release?hoop:fitting(release,plush,human)
    const squash=accent(t,catchAt,.561,.597)
    const check=beat(t,.525,.578,.612,.658)
    const glare=ramp(t,.619,.677)
    const turn=ramp(t,.415,.482)
    p.aim=ramp(t,0,.103)
    p.yaw=near*((1.166+.238*flourish)*turn-.147*twitch-.324*glare)
    p.pitch=0
    p.stretch=1-.089*charge-.125*squash+.057*twitch
    p.lift=((1.204+height)*(2*rise-rise*rise)-.221*ramp(t,.392,.441))*(1-fall**2)+(busy?.129:.182)*arc(t,.558,.624)
    p.scale=1-ramp(t,.653,.735)
    p.headYaw=near*(.393*pride-.28*bow-.396*surprise+.241*flail-.661*glare)
    p.headPitch=-.209*pride-.231*surprise-.427*recoil+.491*check-.317*glare
    p.headRoll=near*(.185*pride-.263*bow+.19*recoil+.324*twitch)
    if(spec.photo){
      p.headYaw*=plush?.115:.38
      p.headPitch*=plush?.049:.25
      p.headRoll*=.43
    }
    p.lookX=near*(.795*pride-.676*bow-.915*glare)
    p.lookY=.678*pride+.827*recoil-.933*check+.531*glare
    for(const side of [near,far]){
      const grip=hold(lastGrip,near*side)
      hand(p,side,pick*(1-letGo),grip.x-(wood?.295:plush?.3:.31),
        grip.y-(plush?.381:.37)-.022,grip.z-(plush?.144:human?.115:.132),-.286)
      hand(p,side,offer,side===near?.015:.083,-.016,side===near?.117:.143)
      hand(p,side,flail,busy?.217:.289,.256,-.063,-1.41,'open')
      hand(p,side,squeeze,(plush?-.072:human?-.044:-.023)+.005*twitch,
        (human?-.121:-.113)+.012*twitch,(human?.058:plush?-.013:.011)+.012*twitch,-2.74+.247*twitch,'open')
    }
    blink(p,accent(t,.363,tug,.433)+squash)
    emote(p,'smug',pride)
    emote(p,'angry',surprise)
    emote(p,'shock',letGo)
    emote(p,'oops',check)
    emote(p,'sad',glare)
    return
  }

  // The first bow is for the fitting. After a pause he repeats it,
  // exactly as politely, although the salesman is clearly occupied.
  const rise=phase(t,.063,.217)
  const fly=arc(t,.064,.237)
  const start=ramp(t,.133,.336)
  const withdraw=beat(t,.365,.421,.471,.554)
  const check=beat(t,.401,.467,.538,.594)
  const step=ramp(t,.426,.608)
  const arrive=ramp(t,.625,land)
  const down=phase(t,.65,land)
  const landing=accent(t,.73,.765,.829)
  const after=beat(t,.732,.801,.876,.961)
  const courteous=bow+ask
  const extra=accent(t,.772+.061*flourish,.858,.934)
  // The last few centimetres put the helmet inside the hoop. Keep
  // the broad muzzle clear of the near thumb as the knight pulls out.
  const reach=(plush?.272:spec.style==='modern'?.23:human?.146:.089)*beat(t,.291,.333,.357,.396)
  const gap=(plush?1.89:1.631)+.185*withdraw-.684*step-reach
  const advance=clamp(1-gap/Math.max(1,spec.distance))
  p.advance=advance*start*(1-arrive)+arrive
  p.aim=beat(t,.029,.184,.655,.834)
  p.sole=.337*(1-beat(t,.064,.151,.706,land))
  p.lift=(1.676+height+.094*fly+.048*surprise+(plush?.072:0)*bow-.058*ask)*(2*rise-rise*rise)*(1-down**3)
  p.pitch=-.127*charge+.184*fly+(wood?.872:.812)*courteous-.231*surprise+.144*check
  p.side=near*(.061*fly+.048*check-(plush?.096:.022)*bow)
  p.roll=near*(.191*fly-.194*surprise)
  p.stretch=1-.165*charge-.067*bow-.115*landing+.064*extra
  p.headPitch=.223*fly+(plush?-.18:.149)*bow-.153*surprise+.533*check+.387*ask+.136*landing
  p.headYaw=near*(.254*pride-.219*bow+.52*check+.29*ask)
  p.headRoll=near*(.361*surprise-(.17+.227*flourish)*check+.186*ask+.245*after)
  p.lookX=near*(.68*pride-.627*check)
  p.lookY=-.724*check-.581*ask
  if(spec.photo){
    p.headYaw*=.48
    p.headPitch*=.37
    p.headRoll*=.61
  }
  both(p,courteous,wood?.078:.008,-.072,-.204,-.227)
  both(p,surprise,.151,.162,-.264,-.879,'open')
  hand(p,near,check,.013,-.044,-.147,.431)
  hand(p,far,check,.037,.14,-.246,-.467)
  const room=plush||(wood&&spec.photo)
  hand(p,near,after,room?.093:.048,.205+.091*flourish*extra,
    wood?.087:-.108,-.097-.293*flourish*extra,'point')
  if(wood){
    hand(p,near,beat(t,.411,.429,.451,.47),.128,-.12,.086)
    hand(p,far,check,.11,-.106,.159)
    if(spec.photo)hand(p,near,beat(t,.727,.761,.914,.976),.046,-.043,.127)
  }
  blink(p,charge+.84*bow+landing)
  emote(p,'smile',pride)
  emote(p,'shock',surprise)
  emote(p,'oops',check)
  emote(p,'smug',ask)
  emote(p,'smile',after)
}]
