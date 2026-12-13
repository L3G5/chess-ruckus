import type { SetStyle } from '../../src/game/options'
import { restPose, type Role } from '../choreography/model'
import { accent, beat, both, finish, hand, phase, wave } from '../choreography/motion'
import { spectatorPose } from '../ru-spectators'

export const rowTiming={duration:3800, opening:1620, reply:2180}

// Let the second row get the first word in. Everyone in the front row
// then performs the actual bystander's gesture from a capture close-up.
export function frontRowPose(role:Role,style:SetStyle,t:number,seed:number,restYaw=0) {
  return spectatorPose(role,style,phase(t,.206,.972),-1,seed,restYaw)
}

/** One ticket holder tries to see past six very different neighbours.
 * Both actors keep their places and the camera stays perfectly still. */
export function backRowPose(role:Role,style:SetStyle,t:number) {
  const p=restPose()
  if(!(t>.015&&t<.963))return p
  const lean=beat(t,.02,.156,.761,.955)
  const glance=beat(t,.12,.22,.686,.816)
  const ask=beat(t,.055,.185,.327,.445)
  const small=style==='court'||style==='festival'
  p.aim=lean
  p.roll=-.272*lean
  p.headRoll=.176*lean
  p.headYaw=-.34*glance
  p.headPitch=.052*glance
  if(ask>.25)p.face='angry'
  switch(role){
    case 'p': { // Halves the view with a hand, then holds it out for change.
      hand(p,1,ask,.037,.27,.215,.16,'open')
      const change=beat(t,.47,.61,.761,.912)
      hand(p,-1,change,.049,.026,.25,-.528,'open')
      p.pitch=.14*change
      p.headPitch+=.23*change
      p.headRoll+=.22*change
      p.blink=accent(t,.427,.461,.491)
      if(change>.42)p.face='sad'
      break
    }
    case 'n': { // Rocked off balance, then one last buck travels down the row.
      const wobble=wave(phase(t,.081,.321),2)*beat(t,.081,.139,.235,.321)
      const jolt=accent(t,.436,.497,.596)-.58*accent(t,.535,.624,.718)
      const brace=beat(t,.057,.128,.707,.86)
      p.roll+=.108*wobble-.156*jolt
      p.headRoll-=.195*wobble+.161*jolt
      p.pitch=.113*wobble+.15*jolt
      p.blink=accent(t,.445,.49,.555)
      both(p,brace,.091,.045,.109,.129,'open')
      hand(p,-1,wobble+jolt,0,.132,.038)
      hand(p,1,wobble+jolt,0,-.132,.038)
      if(jolt>.18)p.face='shock'
      if(jolt<-.17)p.face='oops'
      break
    }
    case 'b': { // The hand shielding the conversation gets a second hand.
      const whisper=beat(t,.039,.142,.719,.877)
      const seal=beat(t,.462,.533,.733,.863)
      hand(p,1,whisper,small?.068:.006,.172,.189,small?0:.242,'open')
      hand(p,-1,seal,small?.059:-.023,.152,.193,small?0:.31,'open')
      p.headYaw+=.36*seal
      p.pitch=.078*whisper-.192*seal
      p.headRoll-=.245*whisper
      p.blink=accent(t,.415,.456,.492)
      if(seal>.23)p.face='oops'
      break
    }
    case 'r': { // Demonstrates a diagonal. Repeats the answer, in disbelief.
      const point=beat(t,.027,.103,.758,.892)
      const up=beat(t,.114,.267,.337,.475)+beat(t,.489,.567,.737,.863)
      const out=beat(t,.114,.267,.337,.475)+beat(t,.601,.675,.737,.863)
      hand(p,1,point,-.04,.04,.235,.21,'point')
      hand(p,1,out,.198,0,0,-.402)
      hand(p,1,up,0,.23,0)
      p.headYaw+=.491*out
      p.headPitch-=.16*up
      p.blink=accent(t,.44,.463,.495)
      if(t>.495&&point>.42)p.face='shock'
      break
    }
    case 'q': { // Scans the stage, recognises the star, applauds twice.
      const scan=beat(t,.042,.131,.361,.502)
      hand(p,1,scan,.04,small?.433:.406,.21,1.19,'open')
      p.headYaw+=.524*accent(t,.123,.244,.371)
      const fan=beat(t,.475,.553,.777,.874)
      const clap=accent(t,.565,.603,.655)+accent(t,.663,.699,.752)
      both(p,fan,-.059,small?-.066:.026,.165,small?-.482:.437,'open')
      both(p,clap,small?-.119:-.137,0,.072,small?.176:.23)
      p.pitch=.087*clap
      p.headPitch-=.184*fan
      p.blink=accent(t,.411,.44,.472)
      if(fan>.39)p.face='smile'
      break
    }
    case 'k': { // Both hands out to take the crown. Suddenly declines the job.
      const collect=beat(t,.043,.169,.428,.545)
      const refuse=beat(t,.456,.578,.696,.849)
      both(p,collect,-.066,small?-.041:.026,.249,small?-.68:.841,'open')
      both(p,refuse,.096,.19,.104,-.386,'open')
      p.pitch=.116*collect-.189*refuse
      p.headPitch-=.222*collect
      p.headYaw+=.282*wave(phase(t,.55,.747),1.5)*refuse
      p.blink=accent(t,.47,.509,.546)
      if(refuse>.26)p.face='scared'
    }
  }
  if(style==='court'){
    // A carved head stays part of the body, even with a photo installed.
    p.yaw=p.headYaw*.45
    p.headYaw=p.headPitch=p.headRoll=0
  }
  return finish(p,'p')
}
