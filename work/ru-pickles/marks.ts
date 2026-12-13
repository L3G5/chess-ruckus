import {accent, beat, ramp} from '../choreography/motion'

export const gap=1.3, radius=.195, rim=.189, cap=.18
export const offer=.252, hush=.358, seat=.475, click=.545, tight=.581
export const listen=.622, away=.668, land=.795

// Coordinates in squares from the king's foot. X is toward the audience.
// The top of the glass goes up to the king and comes back under the lid.
export function preserves(t:number,human:boolean){
  const lift=ramp(t,.159,offer)
  const share=ramp(t,.237,hush)
  const seal=ramp(t,.418,seat)
  const take=ramp(t,.623,away)
  const stow=ramp(t,.677,.741)
  const size=beat(t,.143,.211,.686,.741)
  const seatTap=accent(t,.46,seat,.494)
  const plink=accent(t,.527,click,.564)
  const screw=ramp(t,.486,click)+.293*ramp(t,.555,tight)
  const x=-.033+.027*share-.042*seal+.201*take
  const y=(human?.578:.567)-.163*(1-lift)+.038*accent(t,.191,offer,.31)
    -.023*share+.108*seal-.021*seatTap-.03*plink+.034*take-.285*stow
  const z=.759-.062*lift-.05*share+.014*seal-.172*take-.093*stow

  // Carry the cap tilted on its edge. Swing it level before it meets
  // the thread. The last fraction of a turn flattens the seal.
  const turn=ramp(t,.393,.468)
  const angle=.744*(1-turn)
  const lx=x+.179*(1-turn)
  const ly=y+(rim+.015-.018*screw)*(t>seat?size:1)+.198*(1-seal)+.052*accent(t,.384,.432,.465)
  const lz=.726*(1-turn)+z*turn
  return {size,x,y,z,lx,ly,lz,angle,seatTap,plink,screw,spin:1.92*screw}
}
