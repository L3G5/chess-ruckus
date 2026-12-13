import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,emote,hand,opposite,ramp,random} from '../choreography/motion'

export const focus=.22, birdie=.315, profile=.441, snap=.5, catchFoot=.588, gone=.631
export const print=.658, catchPrint=.736, land=.795, proud=.857
// In the pawn's travel frame. Keep the front of the lens fixed for the
// instant when the queen's plinth, then the rest of her, goes through.
export const palmY=.512,palmZ=.442,offsetY=.049,offsetZ=.102
export const lensZ=.887
const lensY=palmY+offsetY

export const staffPhoto:Act=['Staff photo',({spec,p,s,t,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court',plush=spec.style==='festival'
  const human=!wood&&!plush,photo=spec.photo,packed=spec.crowded
  const vanity=random(spec.seed,5),surprise=random(spec.seed,7)
  const turn=ramp(t,.008,.124)
  const tall=beat(t,.073,.194,focus,.322)
  const dip=accent(t,focus,birdie,.386)
  const pose=beat(t,.304,.408,.504,.555)
  const flash=accent(t,.482,snap,.534)
  const jerk=accent(t,snap,.533,.57)
  p.left.compact=p.right.compact=true
  p.aim=turn
  p.side=p.lift=p.pitch=p.yaw=p.roll=0
  if(victim){
    // Chin up, chin down. The queen will squeeze into a smaller frame
    // if she must. Her good side is still on show as the feet go first.
    const inspect=accent(t,.133,.235,.308)
    const tilt=accent(t,.352,profile,.501)
    const draw=ramp(t,.517,catchFoot)
    const vanish=ramp(t,.527,gone)
    const flail=beat(t,.507,.552,catchFoot,gone)
    p.scale=1-vanish
    p.stretch=1+(.129+.054*vanity)*tall-.206*dip-.106*pose+.112*flail
    p.yaw=near*(.608*tall-.134*dip+.953*pose)
    p.pitch=-.068*tall+(plush&&photo?.056:.12)*dip-.057*pose-(Math.PI/2)*draw
    p.roll=near*(.056*tall-.056*dip-.121*pose+.114*accent(t,.508,.554,.58))
    p.headYaw=near*(.361*turn-.277*inspect+.072*dip-.337*pose+(human&&photo?.177:.629)*flail)
    p.headPitch=-.268*tall+.504*inspect+.212*dip-.105*pose+.671*flail
    p.headRoll=near*(.229*tall-.308*dip+(.223+.187*vanity)*tilt)
    p.lookX=-near*(.493*turn+.312*pose)
    p.lookY=-.54*inspect-.237*pose+.83*flail
    p.forward=(spec.distance-lensZ)*draw
    // Change the pivot from the board edge to the airborne plinth.
    p.sole=.314*(1-draw)
    p.lift=lensY*draw+.078*arc(t,.511,catchFoot)
    if(plush){
      hand(p,near,beat(t,.087,.147,.532,.586),.044,-.029,-.024)
      hand(p,near,accent(t,.486,.525,.564),-.059,-.056,.037)
      hand(p,far,beat(t,.043,.092,.518,.569),.063,-.015,-.027)
      hand(p,far,ramp(t,.543,.596),.042,-.065,-.064)
    }
    hand(p,near,tall,plush?.115:.052,plush?-.056:.063,-.131,-.32)
    hand(p,far,tall,plush?.164:.051,.34,plush?-.073:.036,-.57,'open')
    both(p,dip,.067,-.081,.047,-.921,'open')
    hand(p,near,pose,.058,-.028,-.082,-.57)
    hand(p,far,pose,plush?.168:.087,.394+.047*tilt,.028,.13-.621*tilt,'open')
    both(p,flail,.089,.094,-.101,-1.391,'open')
    hand(p,near,flail,.073,.083,-.091,-.395)
    blink(p,Math.max(flash,accent(t,.227,.251,.274)))
    emote(p,'smug',tall)
    emote(p,'oops',dip)
    emote(p,'smile',pose)
    emote(p,'smug',tilt)
    emote(p,'smile',flash)
    emote(p,'shock',jerk+flail)
  }else{
    // The camera goes up, then follows the sitter down. Squeeze, brace
    // for a tiny flash and get an entire queen in the bellows instead.
    const ready=beat(t,.025,.142,.652,.731)
    const ask=accent(t,.082,.147,focus)
    const heavy=accent(t,gone,.659,.717)
    const jump=arc(t,.651,land)
    const hold=beat(t,.646,.719,.918,.991)
    const landing=accent(t,.754,land,.857)
    const show=accent(t,.804,proud,.936)
    const check=accent(t,.681,.771,.835)
    p.advance=ramp(t,.654,land)
    if(plush&&packed)p.side=near*.055*beat(t,.67,.71,.734,.78)
    p.aim*=1-ramp(t,packed?.73:.681,.793)
    p.stretch=1-.142*ask+.087*tall-.084*dip+.098*jerk-.167*heavy-.146*landing+.074*show
    p.lift=.056*arc(t,.048,.182)+(packed?.333+.014*surprise:.19+.066*surprise)*jump
    p.pitch=-.05*ask-.07*tall+.072*dip-.108*jerk+.049*heavy
    p.roll=near*(.067*ask-.041*tall+.094*accent(t,.681,.754,land))
    p.headYaw=near*((photo?.052:.492)*ready-.237*tall+.137*pose-(photo?.118:.683)*check+(.049+.161*vanity)*show)
    p.headPitch=-.246*tall+.203*dip-.118*pose-.286*jerk+.396*heavy-.356*check-.126*show
    p.headRoll=near*(.201*ask-.193*dip+.143*pose-.264*heavy+.219*check)
    p.lookX=near*(-.573*ready-.876*check)
    p.lookY=.697*tall-.29*dip-.554*heavy+.759*check
    const factor=human?.87:1
    const x=(plush&&photo?.216:.204)/factor-(human?.31:plush?.274:.259)
    const y=palmY/factor-(plush?.306:.37)
    const z=palmZ/factor-(plush?.097:.1)
    both(p,ready,x,y,z,-.212)
    both(p,ask,0,-.11,.008)
    both(p,tall,0,.075,-.026)
    both(p,dip,0,-.066,-.018)
    both(p,pose,0,.036,0)
    if(photo&&plush)both(p,beat(t,.157,.224,.505,.552),.036,0,.051)
    both(p,jerk,0,.062,-.012)
    // Raise the card above adjacent pieces on a packed board.
    const raise=packed?(plush?.611:.566):.333
    hand(p,far,hold,packed?.019:.107,raise,packed?.044:.075,-.377)
    hand(p,far,check,.012,packed?.083:.079,.037,-.101)
    const catchUp=beat(t,.657,.703,.741,.787)
    hand(p,far,catchUp,packed?-.039:.057,packed?-.019:.099,packed?-.055:.015)
    hand(p,far,show,packed?.002:.012,.085,.011,.18)
    // Lower the mitten around the round felt cheek on the way out.
    if(plush)hand(p,far,accent(t,.921,.953,.991),.077,0,-.014)
    hand(p,near,hold,.032,.038,.017,-.826,'open')
    hand(p,near,show,photo?.01:-.056,.075,photo?-.042:.068,.338,'point')
    hand(p,near,catchUp,packed?-.157:.005,-.138,packed?.034:-.019)
    if(photo){
      // Look past a mounted portrait as the wrist crosses the cheek.
      hand(p,far,hold,packed?.008:.034,packed?.016:.114,.028)
      hand(p,near,catchUp,-.057,-.097,.031)
      both(p,accent(t,.033,.083,.155),.046,-.111,.105)
      if(wood)p.headYaw+=near*.376*beat(t,.633,.67,.721,.773)
      if(plush){
        p.headYaw+=near*(.333*beat(t,.643,.677,.785,.834)-.123*accent(t,.696,.718,.754)+.27*accent(t,.91,.943,.992))
        hand(p,far,accent(t,.65,.691,.726),.081,.004,.031)
      }
    }
    blink(p,Math.max(flash,landing))
    emote(p,'oops',ask+tall)
    emote(p,'smile',dip+pose)
    emote(p,'shock',jerk+heavy+check)
    emote(p,'smug',hold-check)
  }
  if(photo){p.headPitch*=.519;p.headRoll*=.627}
}]
