import type {Routine} from '../choreography/routines'
import {accent,arc,beat,blink,emote,hand,opposite,ramp,wave} from '../choreography/motion'

// One professional bark. A squeaky ball rolls by. The placard changes
// jobs too: the guard has turned it into a bat for playing fetch alone.
export const woof=.178,serve=.246,bat=.466,receive=.711,second=.849
export const skipBack=(t:number)=>arc(t,bat,receive)
export const guard:Routine=['Coast is Clear',851,({p,t,s,land})=>{
  const duty=beat(t,.024,.144,.853,.986)
  const yap=accent(t,.081,woof,.259)
  const pitch=arc(t,serve,bat),spring=skipBack(t)
  const swing=accent(t,.369,bat,.552)
  const pad=accent(t,.614,receive,.764),after=arc(t,receive,second)
  const proud=beat(t,.697,.806,.879,.979)
  p.aim=p.faceFront=duty
  p.advance=.102*ramp(t,.079,.214)+.237*ramp(t,.277,.443)+.622*ramp(t,bat,receive)+.039*ramp(t,.732,second)
  p.side=s*(-.095*pitch+.202*spring+.031*after)
  p.lift=.054*arc(t,.087,.214)+.075*arc(t,.281,.435)+.437*spring+.066*after
  p.pitch+=.195*yap-.122*pitch+.316*spring+.112*pad-.109*proud
  p.roll+=s*(-.179*pitch+.276*spring-.118*after)
  p.stretch+=.127*yap-.143*swing+.116*spring-.137*pad+.077*proud
  p.headYaw+=s*(.132*yap-.27*pitch+.226*spring+.258*proud)
  p.headRoll+=s*(.121*swing-.174*spring+.288*proud)
  p.headPitch+=-.227*yap-.133*pitch-.214*spring+.128*proud
  p.lookX=s*duty*(.84-1.734*ramp(t,serve,bat)+1.729*ramp(t,bat,.641))
  p.lookY=.469*pitch+.883*spring-.576*proud
  hand(p,opposite(s),duty,.144+.046*yap-.081*swing,.076+.104*yap+.058*pitch-.079*swing,
    .11+.167*swing,.441-.775*swing,'fist')
  hand(p,s,duty,.112+.041*spring,.039+.112*pitch+.251*spring-.048*pad+.071*proud,
    .151+.073*spring,-.873+.351*spring,'open')
  emote(p,'angry',yap)
  emote(p,'shock',pitch+.69*swing)
  emote(p,'smile',spring+proud)
  blink(p,.94*swing+.91*pad+.35*land)
}]

// The bird has a delivery for the building. The building has other
// ideas. First escape in three quick hops, then turn the map upside down.
export const beak=.172,veer=.324,invert=.521,back=.725,point=.828
export const mapFlip=(t:number)=>ramp(t,.339,invert)
export const flutter=(t:number)=>wave(t-.081,5.63)
export const express:Routine=['Change of Address',882,({p,t,s,land})=>{
  const show=beat(t,.025,.17,.879,.988)
  const first=arc(t,.163,.282),next=arc(t,.281,.388),third=arc(t,.387,.487)
  const rush=first+next+third
  const study=beat(t,.185,.321,.438,.583)
  const turn=arc(t,.34,.552)
  const brake=accent(t,.473,.552,.638)
  const escape=arc(t,.578,.794)
  const excuse=beat(t,.614,.797,.896,.993)
  p.aim=p.faceFront=show
  p.advance=.133*ramp(t,.159,.282)+.163*ramp(t,.282,.388)+.203*ramp(t,.388,.487)+.501*ramp(t,.578,.79)
  p.side=s*(.071*first-.077*next+.082*third-.177*escape)
  p.lift=.094*rush+.273*escape
  p.pitch+=.129*rush-.205*brake+.228*escape+.065*land
  p.roll+=s*(.106*first-.121*next+.113*third-.207*turn+.23*escape)
  p.stretch+=.064*rush-.155*brake+.091*escape
  p.headYaw+=s*(-.287*show+.491*study+.551*escape)
  p.headPitch+=-.263*show+.426*study-.078*excuse
  p.headRoll+=s*(.311*turn-.144*brake+.071*rush)
  p.lookX=s*(-.888*show+1.624*study+1.614*escape)
  p.lookY=.962*show-1.727*study
  hand(p,s,show,.091+.055*turn,.059+.052*study-.087*escape,.15+.091*turn,
    -.314-.92*turn,'fist')
  hand(p,opposite(s),show,.111+.082*excuse,.103+.183*excuse+.071*rush,
    .11-.035*excuse,-.46-1.066*excuse,excuse>.317?'point':'open')
  emote(p,'scared',show)
  emote(p,'oops',brake)
  emote(p,'smug',excuse)
  blink(p,.97*brake+.748*accent(t,.263,.291,.335))
}]

// Each attempt to wipe the board leaves another print. The last one
// comes off on the hand. One eye checks that nobody saw.
export const brushAt=.212,dab=.387,scrub=.523,stuck=.661,peel=.796
export const dabAt=(t:number)=>accent(t,.32,dab,.445)+accent(t,.464,scrub,.573)+beat(t,.59,stuck,.711,peel)
export const panelAt=(t:number)=>beat(t,.225,.341,.743,.844)
export const wrench=(t:number)=>accent(t,stuck,.748,peel)
export const prints:Routine=['The Clean Hand',873,({p,t,s,land})=>{
  const hold=beat(t,.019,.158,.875,.994)
  const clean=dabAt(t),pull=wrench(t)
  const present=accent(t,.101,brushAt,.318)
  const carry=panelAt(t)
  const middle=ramp(t,.401,.501),last=ramp(t,.546,.647)
  const through=2-middle-last
  const dirty=beat(t,.737,.814,.896,.994)
  const wipe=arc(t,.282,.45)+arc(t,.448,.586)+arc(t,.59,.715)
  p.aim=p.faceFront=hold
  p.advance=.31*ramp(t,.108,.311)+.207*ramp(t,.336,.453)+.144*ramp(t,.477,.593)+.339*ramp(t,.686,.795)
  p.side=s*(.138*present-.074*wipe-.177*pull+.091*dirty)
  p.lift=.143*arc(t,.14,.278)+.041*wipe+.19*arc(t,.686,.795)
  p.pitch+=.177*clean-.218*pull+.155*dirty+.034*land
  p.roll+=s*(.19*present-.074*wipe-.231*pull+.272*dirty)
  p.stretch+=-.097*clean+.174*pull-.111*dirty
  p.headYaw+=s*(-.197*hold+.376*dirty-.089*wipe)
  p.headPitch+=.149*hold-.253*pull+.036*clean
  p.headRoll+=s*(.143*present+.111*clean-.316*dirty)
  p.lookX=s*(-.72*hold+.331*clean+1.536*dirty)
  p.lookY=-.71*hold+.386*pull+1.168*dirty
  // Follow the marks across the panel. Stay on the front side between
  // touches, then tug both hands in the same direction when it sticks.
  hand(p,opposite(s),hold,.059+.059*carry-.051*pull,.042+.082*present-.063*carry+.043*pull-.037*dirty,
    .291+.216*carry+.081*pull+.026*dirty,-.364-.497*present,'fist')
  hand(p,s,hold,.123-.334*carry-(.173+.061*through)*clean+.051*pull,
    .026-.106*carry+.087*(middle-last)*clean+.043*pull+.073*dirty,
    .141+.303*carry+(.011+.091*through)*clean+.081*pull,-.592+1.446*clean-.156*dirty,'open')
  emote(p,'smug',present)
  emote(p,'angry',wipe)
  emote(p,'scared',pull)
  emote(p,'shock',dirty)
  blink(p,.661*clean+.884*accent(t,.749,peel,.843))
}]
