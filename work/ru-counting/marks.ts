import {arc,beat,ramp} from '../choreography/motion'

export const close=.155, nod=.244, feet=.313, shut=.352, hop=.393
export const whisper=.451, peek=.498, caught=.539, bothPeek=.593
export const slam=.641, spring=.694, land=.795, last=.873

// Match the two performers to the same square, even during the jump.
export const stop=1.135
export const run=(t:number)=>ramp(t,.692,land)
export const distance=(t:number)=>stop*(1-run(t))
export const hide=(t:number)=>1-ramp(t,.612,.686)
export const blind=(t:number)=>beat(t,.302,shut,.403,whisper)+beat(t,.598,slam,.655,spring)+beat(t,.761,land,.822,last)
export const bounce=(t:number)=>.159*arc(t,shut,hop)+.074*arc(t,hop,.422)
export const height=(t:number,wood:boolean,felt:boolean)=>{
  const bishop=wood?1.284:felt?1.348:1.311
  const king=wood?1.509:felt?1.49:1.411
  return bishop+(king-bishop)*ramp(t,slam,spring)+bounce(t)
    +.227*(1-ramp(t,.219,feet))+.664*arc(t,slam,land)+.128*ramp(t,.91,.945)
}
