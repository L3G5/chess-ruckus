import type {Act} from '../choreography/duet'
import {accent,arc,beat,blink,both,emote,hand,opposite,phase,ramp,random} from '../choreography/motion'

export const offer=.181,toss=.218,caught=.318,one=.368,two=.444,three=.5
export const split=.572,heel=.63,gone=.736,land=.749,crunch=.839

// The two feet and the queen follow the same score. At each downbeat a
// straight leg reaches the floor. Leave the rest of the leap to the dancer.
export const stocking=.292,boot=.36
export function steps(t:number){
  const lift=ramp(t,.282,.353)
  const first=arc(t,one,two),second=arc(t,two,three)
  const jump=1-(1-phase(t,three,split))**2-phase(t,split,heel)**2
  const kick=beat(t,.512,split,.582,.622)
  const run=arc(t,heel,.685),last=arc(t,.685,gone)
  const scale=1-ramp(t,.641,gone)
  return {lift,first,second,jump,kick,run,last,scale}
}

export const ponyParade:Act=['Who’s the pony?',({p,s,t,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const wood=!spec.style||spec.style==='court', soft=spec.style==='festival'
  const gusto=random(spec.seed,7), bow=random(spec.seed,9)
  const {lift,first,second,jump,kick,run,last,scale}=steps(t)
  const cue=accent(t,.325,one,.404)+accent(t,.407,two,.47)+accent(t,.472,three,.532)
  const high=beat(t,.493,.554,.592,.642)
  const pass=arc(t,toss,caught)
  p.left.compact=p.right.compact=true
  p.side=0
  if(victim){
    // A royal summons. Toss the treat and wait, chin up, to be carried.
    const call=beat(t,.047,.158,.202,.267)
    const fling=accent(t,.151,toss,.272)
    const ready=beat(t,.216,.302,.367,.421)
    const stare=beat(t,.368,.429,.48,.533)
    const step=first-second+run-last
    const dash=ramp(t,.596,.67)
    const wind=accent(t,.467,three,.542)
    p.aim=ramp(t,.027,.157)
    p.yaw=near*(.346*p.aim-.544*call+.22*ready+.159*stare-.267*kick-.248*step+.524*dash)
    p.pitch=-.046*call-.128*ready*(1-ramp(t,.331,one))+.112*second-.043*kick+.162*run
    p.roll=near*(.051*call-.121*pass+.144*step+.117*kick)
    p.headPitch=-.246*call-.425*ready+.924*stare-.219*kick+.236*dash
    p.headYaw=near*(.357*p.aim+.389*call-.422*pass+.446*stare+.317*kick-.693*dash)
    p.headRoll=near*((.17+.19*bow)*ready-.231*stare+.131*step+.43*kick)
    p.lookX=near*(-.867*call-.468*pass-.752*kick)
    p.lookY=.664*call+.93*ready-.965*stare+.448*kick
    p.stretch=1+.064*call-.122*fling+.083*lift-.174*wind+.019*kick-.186*accent(t,.602,heel,.659)
    p.scale=scale
    p.lift=scale*((stocking+boot)*lift+.17*arc(t,.292,one)+.164*first+.193*second+(1.114+.102*gusto)*jump+.266*run+.261*last)
      +.321*(1-scale)
    p.forward=-.287*(1-scale)
    hand(p,near,call,.052,.031,soft?.117:.164,-.297)
    hand(p,near,fling,soft?.026:.011,soft?.097:.195,soft?-.118:-.042,-.208)
    hand(p,near,pass,.046,soft?-.046:.093,-.055,-.952,'open')
    hand(p,far,call,.141,.228,.039,-.116,'point')
    both(p,ready,.118,.055,-.087,-1.362,'open')
    hand(p,near,stare,.104,.061,-.114,-1.188,'open')
    hand(p,far,stare,.072,-.104,.14,-.64,'point')
    both(p,wind,.014,-.064,-.123,-.17)
    // The hands try to put a stop to the feet. Both lose.
    hand(p,near,high,.24,.369,-.244,-.235,'open',.148)
    hand(p,far,high,.218,.358,.152,-.688,'open',.151)
    hand(p,near,dash,.087,.034,.052,-.578)
    hand(p,far,dash,.035,-.009,-.117,-1.03)
    hand(p,near,step,-.002,.047,.136)
    if(soft){
      p.side=-near*.111*accent(t,.157,.225,.271)
      p.headYaw-=near*.453*fling
      both(p,beat(t,.144,.193,.268,.306),.008,-.074,0)
      hand(p,far,accent(t,.176,.223,.252),-.058,-.033,-.014)
      both(p,beat(t,.654,.684,.713,.736),.084,-.074,-.046)
      both(p,accent(t,.485,.516,.561),.136,0,0)
      const farHand=far>0?p.right:p.left
      const nearHand=near>0?p.right:p.left
      farHand.x+=far*(.103*beat(t,.032,.078,.224,.272)+.149*accent(t,.593,.63,.663))
      nearHand.x+=near*(.068*beat(t,.076,.154,.239,.264)+.069*accent(t,.597,.63,.651))
    }
    hand(p,far,step,.011,-.064,-.148)
    blink(p,Math.max(ready,wind))
    emote(p,'smug',call+ready)
    emote(p,'oops',stare)
    emote(p,'angry',wind)
    emote(p,'shock',jump+dash)
  }else{
    const squat=accent(t,.003,.079,.143)
    const climb=phase(t,.083,.261),descent=phase(t,.64,land)
    const catchIt=beat(t,.133,.274,.333,.389)
    const play=beat(t,.264,.337,.587,.68)
    const flourish=beat(t,.481,.559,.602,.694)
    const liftOff=accent(t,split,.626,.719)
    const stop=accent(t,.718,land,.795)
    const bite=accent(t,land,crunch,.919)
    const startle=beat(t,split,.611,.748,.808)
    const chew=accent(t,.811,crunch,.867)+.63*accent(t,.866,.89,.926)
    const show=beat(t,.637,.736,.898,.994)
    const inspect=beat(t,.774,.847,.91,.991)
    p.advance=.346*ramp(t,.093,.309)+.654*ramp(t,.627,land)
    p.aim=beat(t,.023,.133,.895,.991)
    p.lift=(1-(1-climb)**2)*(1.374+.091*gusto+.063*pass+.078*first+.069*second+.153*liftOff)*(1-descent**3.28)
    p.yaw=near*(.602*catchIt+.312*play-.461*flourish+1.27*show)
    p.pitch=-.116*squat+.168*catchIt+.074*cue-.041*flourish+.081*bite
    p.roll=near*(.122*catchIt+.122*cue-.059*flourish+.117*chew)
    p.headYaw=near*(-.421*catchIt+.207*play+(soft?-.193:.253)*flourish-.301*show+.286*startle+.412*chew)
    p.headPitch=.35*catchIt+.51*play-.619*flourish-.541*startle-.043*stop-.251*bite+.221*chew
    p.headRoll=near*(-.152*catchIt+.147*cue+(.213+.207*bow)*flourish-.197*inspect)
    p.lookX=-near*(.853*catchIt+.597*play-.378*show)
    p.lookY=-.827*catchIt-.541*play+.531*flourish+.962*startle-.45*bite
    p.stretch=1-.156*squat+.083*catchIt-.092*cue+.098*flourish-.159*stop+.114*bite-.098*chew
    hand(p,far,catchIt,.103,.104,-.172,-.528,'open')
    hand(p,near,catchIt,.059,-.108,.292,-1.321)
    hand(p,near,play,soft?.113:.05,.049,.28,-.643)
    hand(p,near,cue,.048,-.113,.031,-.312)
    hand(p,near,flourish,soft?.148:.085,.222,-.125,.121)
    hand(p,far,play,.078,.069,-.017,-.779)
    hand(p,far,flourish,soft?.136:.009,.237,-.102,-.241,'point')
    if(soft&&spec.photo)hand(p,near,beat(t,.335,.386,.49,.525),.112,0,0)
    hand(p,near,show,.073,.047,-.108,-.216)
    hand(p,near,startle,.173,.004,-.158,-.543,'open')
    hand(p,near,bite,.117,.111,.158,-.521,'open')
    hand(p,far,inspect,soft?.047:.169,.103,.08,-1.192,'open')
    hand(p,near,accent(t,.578,.603,.647),-.109,-.264,-.206)
    blink(p,Math.max(stop,chew))
    emote(p,'smile',catchIt)
    emote(p,'angry',play)
    emote(p,'smug',flourish)
    emote(p,'shock',startle)
    emote(p,'kiss',bite)
    emote(p,'smile',inspect)
  }
  if(spec.photo){
    p.headPitch*=.523
    p.headRoll*=.474
    p.headYaw*=.692
    if(wood&&!victim){
      const away=beat(t,.112,.16,.892,.985)
      const back=far>0?p.right:p.left
      back.z-=.308*away
      back.y-=.108*away
    }
  }
}]
