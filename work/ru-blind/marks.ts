import { accent, beat } from '../choreography/motion'

export const latch=.222, shut=.33, light=.37, wave=.445, reply=.495, lock=.604,
  spring=.614, top=.68, encore=.725, land=.795
export const gap=1.352, width=.766, stepAt=.704
export const peekAt=(t:number)=>beat(t,.044,.168,.21,.292)
export const duckAt=(t:number)=>beat(t,.221,.342,.588,.681)
export const sidestep=(t:number)=>.062*peekAt(t)+.084*duckAt(t)+.042*accent(t,.656,top,.712)

export function shade(t:number) {
  const drop=beat(t,.235,shut,spring,top)
  const knock=accent(t,.302,shut,.356)-.34*accent(t,.33,.356,.389)
  const tug=accent(t,.574,lock,.639)
  const kick=accent(t,.656,top,.712)
  const size=beat(t,.117,latch,.686,.742)
  const height=.044+.70*drop+.032*knock+.057*tug+.026*kick
  const lit=beat(t,.343,.386,.591,.632)
  return {size,height,lit,drop,tug,kick,knock}
}

// Marks in the travel frame. Y is measured from the board. Positive X
// points towards the player. The stopper and the fist share this mark.
export function pull(t:number) {
  const {drop,tug,kick,knock}=shade(t)
  return {x:.223+.022*(1-drop),y:1.069-.64*drop-.047*knock-.064*tug+.046*kick,z:.537+.032*(1-drop)}
}

export function rail(t:number){
  const {kick,tug}=shade(t)
  return {x:.435,y:1.376+.047*kick-.018*tug,z:-.017}
}
