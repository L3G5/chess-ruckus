import {accent,ramp} from '../choreography/motion'

export const touch=.275, trim=.373, floor=.5, stop=.556, duck=.663, land=.795
export const halfLength=.914, halfDepth=.107

// In the glass the air runs uphill. Give it time to catch up with
// each adjustment. It bumps the stop and rolls back just a little.
export function bubbleAt(t:number){
  const rise=ramp(t,.192,.318)
  const nudge=ramp(t,.368,.416)
  const cross=ramp(t,.482,stop)
  return .238*rise-.062*nudge+.029*accent(t,.415,.464,.5)-.387*cross
    -.028*accent(t,.506,stop,.587)+.017*accent(t,.578,.603,.642)-.026*ramp(t,.634,.667)
}
