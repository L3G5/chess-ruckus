import type { Pose, Side } from '../choreography/model'
import { accent, arc, beat, blink, ease, emote, hand, opposite, phase, ramp, wave } from '../choreography/motion'

export const listen=(t:number)=>beat(t,.327,.50,.552,.61)+beat(t,.61,.70,.742,.795)
export const answer=(t:number)=>accent(t,.742,.8,.904)

/** The quickest gossip on the board. The tiles have an answer of their own. */
export function eavesdrop(p:Pose,s:Side,t:number,u:number) {
  p.advance=ease(1-(1-u)**2.38)
  p.pitch+=.235*arc(u)-.31*accent(u,.347,.607,.94)
  p.lift+=.17*arc(u,0,.57)
  const carry=beat(t,.011,.138,.881,.99)
  const ask=listen(t)
  const reply=answer(t)
  const nosy=beat(t,.099,.204,.355,.471)
  const jump=beat(t,.731,.796,.854,.967)
  const more=beat(t,.577,.692,.734,.79)
  p.aim=0
  p.headRoll=s*(-.234*nosy-.494*ask+.308*reply)
  p.headYaw=s*(-.174*nosy-.131*ask+.23*reply)
  p.headPitch+=.212*ask-.279*reply
  p.lookX=s*(.86*carry-1.62*jump)
  p.lookY=.38*nosy-.89*ask+.79*jump
  blink(p,accent(t,.453,.511,.557))
  blink(p,accent(t,.659,.715,.75))
  emote(p,'smile',carry)
  emote(p,'smug',ask)
  emote(p,'shock',jump)
  hand(p,s,carry,.176-.03*reply,.264-.104*ask+.083*reply,-.066,-.426,'fist')
  hand(p,opposite(s),carry,.039+.067*ask+.055*jump,.026+.202*ask+.08*more+.404*jump,
    -.085+.093*jump,-1.031+.748*jump,jump>.16?'open':'point')
}

export const buff=(t:number)=>wave(phase(t,.147,.427),2)
export const hoop=(t:number)=>phase(t,.548,.891)*2

/** His halo has come loose. Never miss a turn, never lose your smile. */
export function polishHalo(p:Pose,s:Side,t:number,u:number) {
  p.advance=ramp(u,.241,.821)
  p.lift+=.277*beat(u,0,.266,.775,1)
  p.roll=.169*s*wave(u,1.2)*arc(u)
  const up=beat(t,.011,.138,.877,.989)
  const polish=beat(t,.024,.163,.394,.483)
  const drop=ramp(t,.424,.579)
  const catchIt=accent(t,.498,.58,.674)
  const wobble=beat(t,.529,.61,.845,.938)
  const shine=buff(t)
  const spin=wave(hoop(t))*wobble
  const pride=beat(t,.634,.721,.87,.985)
  const turnIn=.5*wobble*(1+wave(hoop(t),1,.25))
  p.aim=0
  p.headYaw=s*(.199*polish+.232*catchIt-.175*pride)
  p.headPitch+=-.209*polish+.223*catchIt-.205*pride
  p.headRoll=s*(.082*shine+.167*catchIt-.18*spin)
  p.lookX=s*(.823*up-.87*pride)
  p.lookY=.63*polish-.851*catchIt+.289*pride
  blink(p,accent(t,.411,.461,.494))
  emote(p,'smile',up)
  emote(p,'shock',beat(t,.414,.486,.592,.653))
  emote(p,'smug',pride)
  hand(p,s,up,.108+.258*drop+.013*spin-.177*turnIn,
    .583-.302*drop-.054*catchIt+.077*spin+.033*shine,-.09+.069*shine,
    -.335+.328*drop,drop>.38?'point':'fist',-.166*drop)
  hand(p,opposite(s),up,.026+.148*catchIt+.033*wobble,.064+.289*catchIt+.185*wobble-.112*spin,
    -.056+.035*catchIt,-.788+.521*spin,drop>.33?'open':'fist')
}
