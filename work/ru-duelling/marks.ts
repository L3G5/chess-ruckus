import { accent, beat, ramp } from '../choreography/motion'

export const warm=.134, pinch=.316, pull=.34, steal=.466, settle=.497
export const green=.557, bow=.646, sweep=.682, gone=.771, land=.86
export const gap=1.05

/** Leave the lantern behind the first tug. Catch it a beat later. */
export function curtain(t:number) {
  const tug=ramp(t,pull,steal)
  const bounce=accent(t,.438,steal,settle)
  const catchUp=ramp(t,.383,settle)+.062*accent(t,.462,settle,.533)
  const dip=beat(t,.593,bow,.659,.716)
  const exit=ramp(t,sweep,gone)
  return {tug,bounce,catchUp,dip,exit}
}
