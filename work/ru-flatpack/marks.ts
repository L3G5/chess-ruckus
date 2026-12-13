import {accent,arc,beat,ramp} from '../choreography/motion'

export const grip=.246,first=.332,second=.435,pop=.5,open=.576,fold=.624
export const peek=.657,shut=.707,seat=.775,land=.795,echo=.867
export const mark=1.094,apart=1.173,thread=.537,boxHeight=.349
export const stride=(t:number)=>.983*ramp(t,shut,seat)+.017*ramp(t,seat,land)
export const twist=(t:number)=>accent(t,.259,first,.396)+accent(t,.384,second,.489)
export const rebound=(t:number)=>arc(t,.631,.684)
export const flatten=(t:number)=>beat(t,.524,open,seat,land)
export const bounce=(t:number)=>1-.123*accent(t,.593,fold,.652)+.083*accent(t,.623,peek,.687)

// Hold opposite ends of one shaft. Even the fingers rise with the hop.
// Keep the grip low enough to clear portraits while the wings turn.
export function handle(t:number){
  const up=ramp(t,.138,.206)
  const jerk=accent(t,.351,.389,.426)
  const back=accent(t,.277,first,.387)
  const stuck=accent(t,.388,second,.492)
  const wind=twist(t)
  const reach=.308+.019*back+.014*stuck-.031*jerk
  return {x:.421+.009*jerk,y:.318+.124*up+.081*jerk-.067*back-.087*stuck,
    reach,far:apart-reach-thread,spin:1.476*wind-.315*jerk}
}
