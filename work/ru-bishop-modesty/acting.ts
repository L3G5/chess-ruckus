import type { Pose, Side } from '../choreography/model'
import { accent, arc, beat, blink, ease, emote, glove, hand, opposite, ramp } from '../choreography/motion'

export const uncover=(t:number)=>beat(t,.313,.42,.654,.741)
export const listening=(t:number)=>beat(t,.429,.529,.603,.681)

/** He is positively deaf. The one ear with other ideas has to be stuffed back in. */
export function hearNoEvil(p:Pose,s:Side,t:number,u:number) {
  p.advance=.232*ramp(u,0,.255)+.768*ramp(u,.566,1)
  p.lift+=.157*arc(u,.555,1)
  const seal=beat(t,.013,.189,.826,.978)
  const listen=listening(t)
  const slip=uncover(t)
  const smack=accent(t,.683,.741,.812)
  p.aim=0
  p.roll=s*(.046*seal-.168*slip+.08*smack)
  p.pitch-=.044*seal
  p.stretch+=-.065*seal+.14*listen-.057*smack
  p.headYaw=s*(.042*seal-.181*slip)
  p.headPitch+=.052*seal-.127*listen+.099*smack
  p.headRoll=s*(-.068*seal-.068*listen+.095*smack)
  p.lookX=s*(.838*slip-.582*smack)
  p.lookY=.345*seal-.534*slip
  blink(p,beat(t,.123,.187,.31,.398))
  blink(p,beat(t,.696,.736,.789,.837))
  emote(p,'smile',seal)
  emote(p,'smug',slip)
  emote(p,'oops',smack)
  for(const side of [s,opposite(s)]){
    const down=side===s?slip:0
    hand(p,side,seal,.113+.004*down,.277-.329*down,-.059+.084*down,.048-.889*down,'fist',-.696)
    const h=glove(p,side)
    h.humanOffset={y:.037*seal,z:-.016*seal}
    h.compact=true
  }
}

export const firstStep=(t:number)=>ramp(t,.374,.507)
export const secondStep=(t:number)=>ramp(t,.523,.653)
export const ratchet=(t:number)=>accent(t,.366,.434,.501)+accent(t,.521,.587,.661)

/** A small monument? For me? Two discreet squeezes add a storey each. */
export function falseModesty(p:Pose,s:Side,t:number,u:number) {
  p.advance=ease(u**1.7)
  p.lift+=.241*arc(u,0,.605)
  const grip=beat(t,.025,.164,.86,.98)
  const gasp=accent(t,.015,.312,.614)
  const admire=beat(t,.366,.572,.817,.959)
  const shake=ratchet(t)
  const nod=accent(t,.71,.782,.877)
  const show=beat(t,.578,.695,.831,.956)
  p.aim=0
  p.pitch+=-.275*gasp+.15*nod
  p.roll=s*(.18*gasp-.04*admire+.058*shake)
  p.stretch+=.048*gasp+.086*show-.092*shake
  p.headYaw=s*(.388*gasp+.403*admire-.397*show)
  p.headPitch+=.117*gasp-.22*admire+.287*nod
  p.headRoll=s*(.157*gasp-.22*show)
  p.lookX=s*(.911*grip-.771*show)
  p.lookY=-.396*grip+.72*admire+.335*show-.739*nod
  blink(p,accent(t,.405,.455,.508))
  blink(p,accent(t,.747,.782,.83))
  emote(p,'oops',grip)
  emote(p,'shock',beat(t,.157,.228,.374,.46))
  emote(p,'smug',admire)
  hand(p,s,grip,.126+.028*gasp+.066*show,.078-.029*shake+.016*gasp,-.023,-.225,'fist')
  glove(p,s).grasp=grip
  hand(p,opposite(s),grip,.038+.049*gasp-.137*show,.066+.129*gasp-.105*show,.036-.038*gasp+.076*show,
    -.72+.457*gasp+2.119*show,'open',-.109)
  p.left.compact=p.right.compact=true
}
