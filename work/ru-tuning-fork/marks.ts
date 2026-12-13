import {accent,beat,clamp,ramp,TAU} from '../choreography/motion'

export const first=.355, second=.493, damp=.557, listen=.624, away=.702, land=.864
export const gap=1.325, radius=.043, half=.135, bend=.302, tip=.699

// The yoke stays rigid. A load on the end of each tine bends the free
// length by u²(3−u)/2. Carry the same curve through to the fingertip.
export function flex(y:number){
  const u=clamp((y-bend)/(tip-bend))
  return u*u*(3-u)/2
}

function ring(t:number,press:number,release:number,stop:number){
  if(t<release)return -ramp(t,press,release)
  const u=(t-release)/(stop-release)
  return -Math.cos(2.5*TAU*u)*Math.exp(-2.28*u)*(1-ramp(u,.69,1))
}

export function fork(t:number,plush:boolean,human:boolean){
  const up=ramp(t,.138,.24)
  const size=beat(t,.157,.229,.648,away)
  const draw=ramp(t,.591,.684)
  const pluck=accent(t,.31,first,.381)+accent(t,.437,second,.521)
  const flick=accent(t,first,.382,.433)+accent(t,second,.519,damp)
  const vibrate=.068*ring(t,.314,first,.454)+.084*ring(t,.451,second,damp)
  const angle=.298*(1-up)+.059+.142*flick-.032*pluck+.304*draw
  const x=.021+.132*(1-up)+.089*draw
  const y=.329+.057*up+.027*flick-.114*draw
  const z=.42+(human?.157:plush?.209:.194)*up+.023*flick-.092*draw
  const thumb=human?.039:.024
  const inset=human?.022:.052
  const touch=.538
  const edge=-half-vibrate*flex(touch)
  const fy=y+touch*Math.cos(angle)-edge*Math.sin(angle)
  const fz=z+touch*Math.sin(angle)+edge*Math.cos(angle)
  return {angle,size,x,y,z,thumb,inset,fy,fz,vibrate,pluck,flick}
}
