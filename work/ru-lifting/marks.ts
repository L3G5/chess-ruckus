import type {MoveSpec} from '../choreography/model'
import {accent,arc,beat,ramp,random} from '../choreography/motion'

export const flex=.232,stoop=.315,hoist=.424,first=.487,back=.532,second=.577
export const toss=.652,slip=.787,land=.864
export const mark=.978
export const advance=(t:number)=>.928*ramp(t,.689,.837)+.072*ramp(t,.795,land)
export const wipe=(t:number)=>accent(t,.412,first,back)+accent(t,back,second,.653)
export const polish=(t:number)=>beat(t,.367,.426,.645,.711)
export const splash=(t:number)=>beat(t,.444,.495,.783,.846)

// The queen and the bottom of the rook travel as a unit. The palm
// slides under the rim as the tower tips, then both settle together.
export function carry(spec:MoveSpec,t:number){
  const lift=ramp(t,stoop,hoist)
  const bounce=accent(t,.411,.453,.509)
  const down=accent(t,second,.616,toss)
  const wrist=ramp(t,.614,.681)
  const release=ramp(t,.688,.775)
  return .169*ramp(t,.261,.345)+(.758+.047*random(spec.seed,9))*lift
    -.082*bounce+.071*wipe(t)-.106*down+.154*wrist+.334*arc(t,toss,.776)-.467*release
}

// In the travelling actor's upright coordinates. The pole extends
// out of the grip as the cotton head reaches the far edge of the square.
export function mop(t:number){
  const push=wipe(t), swish=beat(t,.448,.52,.549,.619)
  return {x:.099-.05*push+.011*swish,z:.693+.423*push,
    wristX:.422+.026*push,wristY:.585-.054*push+.018*swish,wristZ:.266+.263*push}
}
