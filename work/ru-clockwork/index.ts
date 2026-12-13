import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,emote,hand,opposite,phase,ramp,random,TAU} from '../choreography/motion'

export const catchKey=.213, click=.327, lock=.462, ding=.514, off=.545, dong=.675
export const gone=.733, land=.795, conclusion=.853
const travel=1.467
export const keyY=.543, keyZ=-.687, keyX=.043, crankRadius=.289, pinDepth=.161
export const tilt=.176, rake=.243

// Two half turns with a little backlash as the pawl catches. At the
// end the fist lets go and the handle spins the other way on its own.
export const wind=(t:number)=>.184+Math.PI*(ramp(t,.222,click)+ramp(t,.353,lock))
  -.104*accent(t,click,.342,.371)-.102*accent(t,lock,.479,.512)-TAU*1.21*ramp(t,ding,.614)

export const clockwork:Act=['Wind-up sermon',({spec,p,t,s,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const plush=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const human=!plush&&!wood
  const photo=spec.photo,packed=spec.crowded
  const effort=random(spec.seed,5),bounce=random(spec.seed,6)
  const convert=random(spec.seed,7)>.5
  const first=ramp(t,.241,click)
  const last=ramp(t,.377,lock)
  const aim=ramp(t,.025,.166)
  const lean=accent(t,.22,.291,.364)
  const heave=accent(t,.354,.417,.485)
  const launch=accent(t,.501,.554,.617)
  p.left.compact=p.right.compact=true
  p.side=p.roll=p.pitch=p.lift=0
  p.aim=aim
  if(victim){
    // First, a finger. Then an entire arm, rod straight. The finger
    // gets the last word even when the speaker is airborne.
    const preach=beat(t,human?.022:.051,.171,.248,.303)
    const wag=accent(t,.132,.191,.233)
    const point=beat(t,.281,click,.356,.399)
    const wait=beat(t,.407,lock,.526,.583)
    const fly=ramp(t,.51,.584)
    const spin=ramp(t,off,.707)
    const rise=phase(t,off,.715)
    const chorus=point+wait
    p.scale=1-ramp(t,.607,gone)
    p.stretch=1+.082*preach-(plush?.146:.184)*(first+last)*(1-fly)+.17*launch
    p.yaw=near*(Math.PI*.5*aim+.136*preach-.117*point+.079*wait-TAU*(1.037+.247*effort)*spin)
    p.headYaw=-near*((photo?.316:.569)*aim-.196*chorus-(photo?.298:.891)*fly)
    p.headPitch=.196*preach+.14*lean+.089*heave-(plush?.059:.33)*chorus-.151*fly
    p.headRoll=near*(.087*wag-.083*point+.107*wait)
    p.lookX=-near*(.802*aim-.437*last)
    p.lookY=-.351*preach-.33*lean+.476*chorus+.693*fly
    p.lift=(1.441+.071*bounce)*(1-(1-rise)**1.94)
    p.forward=-.103*ramp(t,.57,.717)
    const high=plush?.408:wood?.384:.365
    const preachHand=preach+chorus
    hand(p,near,preachHand,packed?(photo?.104:plush?.109:.055):.114,high,.009,-.028,'point',.158)
    hand(p,near,wag,.046,.083,.025,-.396)
    hand(p,near,point,.024,.075,.021,-.745)
    hand(p,near,wait,.028,.189,.074,-.264)
    hand(p,far,aim,.057,-.052,-.248,-.264)
    hand(p,far,preach,.022,.131,-.016,-.427,'open')
    hand(p,far,point,.023,.19,-.026,-.718,'open')
    hand(p,far,wait,.027,.287,-.036,-.418,'open')
    if(human)hand(p,far,aim,-.221,-.055,.423)
    both(p,fly,.081,.189,.027,-1.192,'open')
    // Spread the sleeves only once the spinning knob has cleared them.
    if(!packed)both(p,ramp(t,.586,.626),.109,0,0)
    hand(p,near,ramp(t,.57,.622),.034,.173,-.104,.919,'point')
    if(photo)hand(p,near,ramp(t,.518,.549),.042,.006,-.131)
    blink(p,accent(t,.351,.386,.423))
    emote(p,'smug',preachHand+lean)
    emote(p,'angry',heave)
    emote(p,'smile',wait)
    emote(p,'shock',fly)
  }else{
    // Reach right round the outer loop. Hold the hand in world space
    // as the body pumps up and down behind it.
    const step=Math.min(.217,Math.max(0,1-travel/Math.max(.1,spec.distance)))
    const hold=beat(t,.04,catchKey,.483,.568)
    const clear=beat(t,.475,.526,.55,.614)
    const stop=beat(t,.487,.566,.613,.676)
    const listen=beat(t,.522,.611,.634,.711)
    const thump=accent(t,.642,dong,.739)
    const hop=arc(t,.68,land)
    const drop=accent(t,.744,land,.839)
    const idea=beat(t,.779,conclusion,.898,.985)
    const glance=beat(t,.684,.762,.839,.981)
    const question=accent(t,.788,conclusion,.96)
    p.advance=step*ramp(t,.042,.193)+(1-step)*ramp(t,.68,land)
    p.forward=(spec.distance*(1-step)-travel)*beat(t,.017,.166,.68,land)
    p.aim*=1-ramp(t,.722,.807)
    p.stretch=1+.081*hold-(.267+.06*effort)*lean-.125*heave-.158*stop
      -(plush?.209:.294)*thump-.129*drop+.139*idea
    p.lift=.094*arc(t,.047,.186)+(packed?.374:.246+.052*bounce)*hop
    p.pitch=-.054*accent(t,.005,.044,.137)-.149*stop
    p.headYaw=near*((photo?-.021:.458)*hold+(photo?.11:.42)*listen-.219*glance)
    p.headPitch=-.276*hold+.412*lean+.182*heave-.378*stop-.271*listen+.437*thump-.119*idea
    p.headRoll=near*(.186*heave-.197*launch+.154*thump-.134*idea)
    p.lookX=-near*(.662*p.aim-.23*glance-(convert?.08:.74)*question)
    p.lookY=.394*hold-.84*lean+1.023*listen+.745*glance
    // The hub tilts towards the audience and up towards the high
    // camera. Rotate the pin with it, then undo this actor's scaling.
    const u=wind(Math.min(t,ding))
    const v=crankRadius*Math.sin(u)
    const h=crankRadius*Math.cos(u)
    const depth=pinDepth*Math.cos(rake)-h*Math.sin(rake)
    const x=keyX+depth*Math.cos(tilt)-v*Math.sin(tilt)
    const y=keyY+h*Math.cos(rake)+pinDepth*Math.sin(rake)
    const z=travel+keyZ-depth*Math.sin(tilt)-v*Math.cos(tilt)
    const fy=1+(p.stretch-1)*(wood?.68:human?.73:1)
    const width=(human?.87:1)/Math.sqrt(fy)
    const height=fy*(human?.87:1)
    hand(p,near,hold,x/width-(plush?.274:wood?.259:.31),y/height-(plush?.306:.37),
      z/width-(plush?.097:.1),-.63+.474*Math.sin(u))
    if(photo)hand(p,near,accent(t,.04,.115,.206),.087,-.091,.04)
    hand(p,near,clear,.158,-.104,-.154,-.354)
    if(photo){
      // A framed picture projects past the cheeks. Glance at the
      // audience while the fist is down. Turn back as it comes up.
      const aside=beat(t,.287,.342,.372,.427)
      const lookUp=beat(t,.526,.576,.61,.682)
      p.headYaw+=near*(.738*aside+.482*lookUp)
      if(!wood)p.headYaw-=near*(plush?.587:.24)*accent(t,.212,.273,.347)
      if(human)p.headYaw-=near*.163*accent(t,.399,.448,.504)
    }
    hand(p,far,hold,.061,.119,-.123,-.422,'open')
    hand(p,far,lean,.04,.106,photo&&plush?-.107:.105,.271)
    hand(p,far,heave,.049,-.105,.173,-.181)
    both(p,stop,.088,.245,-.139,-.836,'open')
    both(p,thump,.039,.148,-.123,-.198,'open')
    hand(p,near,idea,packed?.085:.136,.224,-.033,-.429,'point',.178)
    hand(p,far,idea,.06,.085,-.073,-.71,'open')
    // Some pawns enjoy having an audience. Others watch in horror as
    // their own hand begins to do exactly what the bishop's did.
    if(!convert){
      p.headYaw+=near*(photo?.228:.51)*question
      p.headRoll-=near*.178*question
      hand(p,far,question,.011,-.123,-.026,.394,'fist')
    }
    blink(p,Math.max(thump,drop,heave))
    emote(p,'angry',hold)
    emote(p,'shock',stop)
    emote(p,'smile',listen)
    emote(p,'oops',thump+glance)
    emote(p,convert?'smug':'shock',idea)
  }
  if(photo){
    p.headPitch*=.479
    p.headRoll*=.57
  }
}]
