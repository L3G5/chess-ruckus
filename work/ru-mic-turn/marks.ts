import {accent,beat,ramp} from '../choreography/motion'

export const up=.225, offer=.332, touch=.414, flip=.425, turn=.478, slap=.575, hide=.627
export const away=.704, land=.795
export const gap=1.38, length=.345, foam=.119, flag=.168

// Pitch the whole instrument through the reporter's fist. Pull the grip
// forward first, so the red end clears the chin on its way back.
export function interview(t:number,plush:boolean,wood:boolean) {
  const draw=ramp(t,.132,up)
  const present=ramp(t,.247,offer)
  const push=ramp(t,flip,turn)
  const brake=accent(t,.462,turn,.504)
  const hit=accent(t,.557,slap,.603)
  const tuck=ramp(t,.582,hide)
  const size=beat(t,.155,up,.651,away)
  const offset=(.052+(wood||plush?0:.026)*beat(t,.264,offer,.439,.461))*(.36+.64*size)
  const x=.076+.083*(1-present)-.028*tuck
  const y=.372+.109*draw+.057*present+.024*push-.049*hit-.149*tuck
  // These are distances along the diagonal measured from the bishop.
  // Leave room for a projecting portrait, even in the overhead view.
  const start=wood?.596:.574
  const out=plush?.588:wood?.578:.659
  const back=plush?.749:wood?.769:.72
  const fold=plush?.599:wood?.546:.523
  const z=.343+(start-.343)*draw+(out-start)*present+(back-out)*push+(fold-back)*tuck
  const angle=.42-(plush?.783:.98)*draw+(plush?1.227:1.58)*present
    -(plush?1.66:1.902)*push-.058*brake+(plush?.768:.647)*tuck
  const dy=size*Math.cos(angle), dz=size*Math.sin(angle)
  return {size,x,y:y+(plush?.033:0),z,angle,dy,dz,push,tuck,offset}
}
