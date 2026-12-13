import type {Act} from '../choreography/duet'
import type {MoveSpec,Pose,Side} from '../choreography/model'
import {accent,arc,beat,blink,both,clamp,emote,hand,opposite,phase,ramp,random,wave} from '../choreography/motion'
import {coatAngle,first,gone,height,hiccup,hold,land,left,mark,press,puff,pull,right,salute,second,size,tether,third,tug,uniform,up} from './marks'

// Invert the king's turn and the three different chest proportions.
// Grip the ferrule immediately below the medal, then take it away.
function release(p:Pose,spec:MoveSpec,side:Side,t:number,diagonal:boolean){
  const weight=hold(t)
  if(!weight)return
  const felt=spec.style==='festival',wood=!spec.style||spec.style==='court'
  const size=wood||felt?1:1.07
  const h=1+(p.stretch-1)*(felt?1:wood?.68:.73)
  const q=uniform(Math.min(pull,t)),yank=tug(t)
  const front=q.plugZ+.178
  const x=Math.sin(coatAngle)*front+(diagonal?.061:.141)*yank
  const y=q.plugY+tether(t)-height(t)-.061+.235*yank
  const z=mark(diagonal)-Math.cos(coatAngle)*front-.292*yank
  const yaw=side*p.yaw
  const out=(x*Math.cos(yaw)-z*Math.sin(yaw))*Math.sqrt(h)/size
  const reach=(x*Math.sin(yaw)+z*Math.cos(yaw))*Math.sqrt(h)/size
  hand(p,side,weight,out-(wood?.349:felt?.3:.31),y/h/size-(felt?.381:.37),reach-(felt?.097:.1),
    -1.553+.322*yank,'fist')
}

export const inflation:Act=['I dub thee',({p,s,t,victim,spec})=>{
  const near=spec.cameraSide?(victim?opposite(spec.cameraSide):spec.cameraSide):s
  const far=opposite(near)
  const felt=spec.style==='festival'
  const diagonal=!Number.isInteger(spec.distance)
  const pomp=random(spec.seed,5),nerve=random(spec.seed,11)
  const turn=ramp(t,.022,.161)
  const bow=accent(t,.071,.156,.235)
  const down=press(t)
  const one=accent(t,.193,first,.304)
  const two=accent(t,.312,second,.4)
  const three=accent(t,.398,third,.475)
  const saluteMe=salute(t)
  const tugAt=accent(t,.479,pull,.556)
  const firstBank=accent(t,.535,right,.627)
  const secondBank=accent(t,.606,left,.708)
  p.side=0
  p.left.compact=p.right.compact=true
  if(victim){
    // The applicant bows, asks for a little more, then assumes
    // the full dignity of office with the oath hand already up.
    const more=beat(t,.188,.258,.291,.359)
    const chest=puff(t)
    const proud=beat(t,.269,.407,.506,.569)
    const puffed=accent(t,.213,.276,.332)+accent(t,.332,.374,.422)
    const surprise=beat(t,.508,.541,.571,.599)
    const wheel=beat(t,.539,.579,.655,.723)
    const fall=phase(t,.655,gone)
    const rattle=wave(phase(t,.552,.735),2.5)
    p.aim=turn
    p.stretch=1-.096*bow+.395*chest+.026*puffed-.034*tugAt+.069*firstBank+.174*secondBank-.238*ramp(t,.681,gone)
    p.yaw=near*(coatAngle*turn-.125*bow+.224*more+1.493*firstBank+.158*secondBank+1.336*fall)
    p.roll=near*(.126*bow-.104*more+.047*puffed-.476*firstBank+.409*secondBank-.515*fall)
    p.pitch=.343*bow-.108*more-.035*puffed-.242*firstBank+.317*secondBank-.389*fall
    p.lift=tether(t)+(.938+.117*nerve)*ramp(t,pull,.593)
      +.257*arc(t,.578,.678)-.216*ramp(t,.624,.686)+.423*arc(t,.667,gone)+.26*fall
    p.forward=.346*accent(t,.565,.635,.699)-(diagonal?.324:.141)*firstBank-.467*fall
    p.side=near*(-.165*firstBank+.338*secondBank-.18*fall)
    p.scale=size(t)
    p.headPitch=.306*bow+.283*one-.211*more+.244*two-(.234+.092*pomp)*proud+.343*tugAt-.316*firstBank+.296*secondBank
    p.headRoll=near*(.178*bow-.193*more+.316*puffed-.126*saluteMe+.317*firstBank-.456*secondBank+.258*fall)
    p.headYaw=near*(.341*bow+.42*more+.714*proud-.226*tugAt+.344*surprise-.214*firstBank+.556*secondBank)
    p.lookX=near*(-.494*more+.578*one+.532*saluteMe-.951*tugAt-.885*firstBank+.939*secondBank)
    p.lookY=-.431*bow-.955*one+.912*more-.955*two+.749*saluteMe-1.213*tugAt+.961*firstBank-.991*secondBank
    both(p,bow,.064,-.058,-.131,-.831)
    both(p,chest,.253,.101,-.143,-.213)
    hand(p,near,more,.079,.183,-.044,-.494,'point')
    hand(p,far,more,.041,.046,-.075,-.683,'open')
    hand(p,near,saluteMe,.042,.19,-.017,.063,'open',.118)
    hand(p,far,saluteMe,.014,.028,-.031,-.911)
    both(p,surprise,diagonal?-.054:.085,.043,-.086,-1.251,'open')
    hand(p,near,wheel,.116,.139+.132*rattle,.214,-.777,'fist')
    hand(p,far,wheel,.116,.139-.132*rattle,.214,-.777,'fist')
    both(p,fall,.124,.211,-.038,-.836,'open')
    blink(p,Math.max(bow,one,two))
    emote(p,'smile',bow+more)
    emote(p,'smug',proud)
    emote(p,'shock',surprise)
    emote(p,'scared',wheel+fall)
  }else{
    const crest=accent(t,.043,up,.251)+accent(t,first,.302,second)+accent(t,second,.389,third)
    const scold=beat(t,.044,.144,.177,.222)
    const strain=one+two+three
    const inspect=beat(t,.378,.442,.498,.548)
    const surprise=beat(t,pull,.562,.586,.65)
    const ears=beat(t,.589,.646,.735,.792)
    const leap=arc(t,.618,land)
    const step=ramp(t,.625,land)
    const approach=clamp(1-mark(diagonal)/Math.max(.01,spec.distance))
    const thud=accent(t,.739,land,.848)
    const wise=beat(t,land,.845,.917,.986)
    const hic=accent(t,.861,hiccup,.956)
    p.aim=turn*(1-ramp(t,.915,.995))
    p.advance=approach*turn*(1-step)+step
    p.lift=height(t)+(diagonal?.537:.232+.084*pomp)*leap+.093*arc(t,.877,.932)
    p.yaw=near*(.483*p.aim+.127*scold-.121*strain+(felt&&diagonal?.478:-.17)*inspect+.249*surprise+(diagonal?.938:.334)*leap+.626*wise)
    p.roll=near*(-.097*secondBank+.144*hic)
    p.pitch=-.102*secondBank-.063*wise+.159*hic
    p.stretch=1+(.099+.05*pomp)*crest-.173*strain-.094*inspect+.089*surprise-.052*ears-.191*thud+.073*wise-.216*hic
    // The felt base narrows for the instant it passes the two neighbours.
    if(diagonal&&felt)p.stretch+=.126*leap+.305*beat(t,.659,.692,.721,.749)
    p.headPitch=.238*scold+.196*crest+.284*strain+.272*inspect-.518*surprise-.371*ears+.212*thud-.163*wise+.439*hic
    p.headRoll=near*(.14*scold-.185*one+.173*two-.139*three+.243*inspect-.144*surprise-.29*firstBank+.277*secondBank-.234*wise+.252*hic)
    p.headYaw=near*(.261*scold+.271*down+.438*inspect+.364*surprise+.453*firstBank-.377*secondBank+.314*wise)
    p.lookX=near*(-.747*scold+.239*down+.388*inspect-.734*tugAt+.883*firstBank-.957*secondBank+.318*wise)
    p.lookY=-.872*crest-.752*inspect+.891*surprise+.911*ears-.443*thud+.397*wise-.96*hic
    hand(p,near,scold,.062,.112,.107,-.827,'point')
    hand(p,far,scold,diagonal?.035:.097,.037,-.178,-.89)
    hand(p,near,one+two,.018,-.123,.027,-1.144)
    hand(p,far,crest,diagonal?.064:.138,.119,-.061,-.249,'fist')
    hand(p,far,down,.072,-.099,-.104,-.722,'fist')
    release(p,spec,near,t,diagonal)
    hand(p,far,surprise,diagonal?-.042:.141,.231,diagonal?-.256:-.088,-.751,'open')
    both(p,ears,felt?.144:.029,felt?.298:.399,-.134,.027,'open')
    if(diagonal&&felt)hand(p,far,beat(t,.139,.214,.708,.76),-.045,-.045,-.047)
    if(felt){
      both(p,accent(t,.567,.614,.663),.048,-.153,-.069)
      if(diagonal){
        hand(p,near,beat(t,.518,.568,.603,.655),-.021,-.026,-.051)
        hand(p,near,accent(t,.723,.762,.791),-.041,-.028,-.063)
        hand(p,near,accent(t,.876,hiccup,.942),-.063,-.093,-.018)
      }
    }
    both(p,thud,.109,-.089,-.041,-.969)
    hand(p,near,wise,.05,.163,-.016,-.412,'point')
    hand(p,far,wise,.087,.022,-.061,-1.12)
    both(p,hic,.078,.166,-.146,-.87,'open')
    blink(p,Math.max(strain,ears*.82,thud,hic))
    emote(p,'angry',scold+strain)
    emote(p,'smug',inspect)
    emote(p,'shock',surprise)
    emote(p,'scared',ears)
    emote(p,'smug',wise)
    emote(p,'oops',hic)
  }
  p.lookX=clamp(p.lookX,-1)
  p.lookY=clamp(p.lookY,-1)
  if(spec.photo){
    p.headRoll*=.34
    p.headPitch*=victim?.176:.33
    p.headYaw*=.37
  }
}]
