import { accent, beat, ramp } from '../choreography/motion'

// The stem has a ball joint. The mouthpiece stays with the whisperer
// as the bell turns a quarter turn to face the audience.
export const gap = 1.404
export const stem = .204
export const thumb = .062
export const length = .324
export const cover = .558
export const land = .795

export function horn(t:number, plush:boolean, wood:boolean) {
  const size = beat(t,.168,.235,.642,.715)
  const swivel = ramp(t,.376,.474)
  const turn = 1.586*swivel+.093*accent(t,.448,.474,.503)
  const boom = accent(t,.447,.478,.506)+.71*accent(t,.505,.523,.551)
  const muffled = accent(t,.544,cover,.608)
  const fold = ramp(t,.627,.707)
  const hoist = ramp(t,.129,.226)
  const lift = (plush?.636:wood?.659:.704)+.1*swivel+.027*boom-.056*muffled
  const y = lift-.129*(1-hoist)-.235*fold
  const z = .727-.063*swivel-.027*boom-.115*fold-.039*(1-ramp(t,.187,.281))
  const x = .046-.212*swivel+.168*(1-hoist)+.169*fold-.028*beat(t,.513,.54,.621,.646)
  const tilt = .212+.221*swivel+.09*boom-.214*beat(t,.526,.553,.619,.66)
  const radius = 1+.18*boom-.093*beat(t,.539,.554,.617,.66)
  const dx = Math.sin(turn)*Math.cos(tilt)
  const dy = Math.sin(tilt)
  const dz = -Math.cos(turn)*Math.cos(tilt)
  return {x,y,z,size,dx,dy,dz,radius,swivel,boom,fold}
}
