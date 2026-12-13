import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,ramp,random} from '../choreography/motion'
import {fork,gap,land,listen} from './marks'

export const tuning:Act=['Hold my note',({p,t,s,spec,victim})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=spec.style==='court'||!spec.style
  const plush=spec.style==='festival'
  const human=!wood&&!plush
  const width=wood?(victim?.295:.325):plush?.3:.31
  const y=plush?.381:.37,z=plush?.097:.1
  const short=Math.max(0,gap-spec.distance)
  const arrive=ramp(t,.034,.219)
  const flair=random(spec.seed,4)
  p.side=p.lift=p.pitch=p.roll=p.yaw=0
  p.left.compact=p.right.compact=true
  p.stretch=1
  if(victim){
    // An attentive ear. A single polite wince. When she tries again
    // the whole bishop answers, right down to the edge of the base.
    const listenIn=beat(t,.038,.224,.314,.37)
    const count=beat(t,.197,.304,.368,.404)
    const one=accent(t,.37,.397,.43)
    const wobble=one-.481*accent(t,.409,.43,.453)+.19*accent(t,.443,.462,.486)
    const brace=beat(t,.397,.459,.497,.518)
    const two=accent(t,.507,.532,.561)
    const tremor=two-.601*accent(t,.549,.566,.583)+.47*accent(t,.575,.594,.611)
      -.308*accent(t,.604,.623,.639)+.186*accent(t,.632,.649,.662)
    const clampEars=beat(t,.478,.54,.681,.75)
    const ring=beat(t,.506,.546,.626,.671)
    const drop=ramp(t,.649,.759)
    p.aim=arrive
    p.forward=-.36*short*arrive
    p.yaw=near*(.242*listenIn+.318*brace+.634*ring+.421*drop)
    p.pitch=.061*listenIn-.19*wobble-.067*brace-.209*tremor-.072*ring+.147*drop
    p.roll=near*(.062*listenIn+.099*wobble-.171*tremor)
    p.stretch+=.052*listenIn+.106*wobble-.094*brace+.151*tremor+.123*ring-.155*drop
    p.lift=.054*arc(t,.37,.43)+.248*arc(t,.507,.652)+.062*arc(t,.653,.728)
    p.headYaw=near*(.374*listenIn+.543*one+.329*brace+.12*ring+.309*drop)
    p.headPitch=.096*listenIn-.264*wobble+.168*brace-.288*tremor+.19*drop
    p.headRoll=near*(.269*listenIn-.315*wobble-.229*brace+(human?.105:.22)*tremor)
    p.lookX=near*(-.681*listenIn+.843*one-.678*brace+.812*ring)
    p.lookY=.137*listenIn+.748*one-.113*brace+.742*ring
    hand(p,near,count,plush?.072:.038,.221,-.089,-.116,'point')
    hand(p,far,listenIn,.021,.048,.042,-.569,'open')
    both(p,one,.071,.101,-.148,-.871,'open')
    both(p,brace,.047,.073,-.14,-.836)
    const ear=plush?.364:wood?.279:spec.style==='modern'?.329:.274
    both(p,clampEars,ear-width,
      (plush?.657:wood?.772:.733)-y,-z,-.026,'open')
    both(p,accent(t,.493,.519,.543),plush?.018:.022,-.017,-.022)
    if(plush){
      hand(p,far,clampEars,.026*tremor,0,0)
      hand(p,near,clampEars,-.012*tremor,0,0)
    }else if(human){
      both(p,clampEars,.009*tremor,0,0)
      if(spec.style==='medieval')hand(p,far,clampEars,.014*tremor,0,0)
    }
    blink(p,one+.763*brace+two+accent(t,.566,.595,.628))
    emote(p,'smug',listenIn)
    emote(p,'shock',one)
    emote(p,'scared',brace)
    emote(p,'oops',ring)
    emote(p,'sad',drop)
    p.scale=1-drop
  }else{
    // The free finger presses a tine, skips clear and returns, twice.
    // The third touch damps the fork. Her head tilts to find the sound.
    const q=fork(t,plush,human)
    const step=ramp(t,.718,land)
    const launch=accent(t,.004,.063,.127)
    const hold=beat(t,.053,.152,.668,.762)
    const conduct=beat(t,.057,.201,.251,.307)
    const play=beat(t,.232,.311,.622,.709)
    const wait=beat(t,.553,listen,.682,.765)
    const nod=accent(t,.816,land,.919)
    const bow=beat(t,.733,.814,.873,.974)
    const tight=plush&&spec.crowded&&spec.photo
    p.aim=beat(t,.008,.126,tight?.812:.718,.902)
    p.advance=clamp(1-gap/Math.max(1,spec.distance))*arrive*(1-step)+step
    p.forward=-.64*short*arrive*(1-step)
    p.lift=.093*arc(t,.054,.218)+.138*arc(t,.718,land)
    p.pitch=-.111*launch-.041*conduct+.04*q.flick-.063*q.pluck+.055*wait+.111*nod
    p.yaw=near*(.329*bow)*(tight?ramp(t,.811,.864):1)
    p.stretch-=.096*launch+.101*nod
    p.headPitch=-.207*conduct+.157*q.pluck-.266*q.flick+.156*wait-.191*bow+.243*nod
    p.headYaw=near*(.529*conduct+.49*play+.318*q.flick+.756*wait+.445*bow)
    p.headRoll=near*(-.209*conduct+.186*q.pluck-.148*q.flick-(.31+.152*flair)*wait+.161*bow)
    p.lookX=near*(-.557*play+.537*q.flick-.865*wait)
    p.lookY=.382*conduct+.42*q.pluck-.676*wait
    hand(p,far,hold,q.x+q.thumb-width,q.y-y,q.z-q.inset-z,.056,'fist')
    hand(p,near,conduct,plush?.09:.069,plush?.021:.19,plush?.138:.097,plush?-.968:-.43,'point')
    hand(p,near,play,(human?.156:plush?.256:.266)-q.x-width+(human?.156:.097)*q.flick,
      q.fy-(human?.081:.143)-y-.18*q.flick,
      q.fz-z-(human?.01:.059)-(human?.236:.206)*q.flick,.765-1.47*q.flick,'point')
    if(plush){
      // Carry the finger round the braids as it comes up and back.
      hand(p,near,accent(t,.062,.114,.168)+accent(t,.701,.735,.768),.032,-.034,.033)
      hand(p,near,bow,.043,-.039,.089,-.716,'fist')
    }
    else hand(p,near,bow,.071,.152,-.138,-.848,'open')
    if(plush||(spec.photo&&wood)){
      const detour=accent(t,.221,.269,.311)+accent(t,.624,.664,.712)
      hand(p,near,detour,.007,-.076,.161)
      hand(p,near,q.flick,plush?-.026:.005,plush?-.119:-.042,plush?.047:.021)
    }
    if(tight)p.headYaw*=1-beat(t,.729,.765,.821,.881)
    hand(p,far,bow,-.131,-.014,.178,-.319)
    blink(p,launch+.69*q.flick+nod)
    emote(p,'smile',conduct+play)
    emote(p,'smug',q.flick)
    emote(p,'oops',wait)
    emote(p,'smug',bow)
  }
  if(spec.photo){
    p.headPitch*=.36
    p.headRoll*=.58
    p.headYaw*=.72
  }
}]
