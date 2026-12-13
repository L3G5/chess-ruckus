import { accent, beat, ramp } from '../choreography/motion'

export const show=.278, catchAt=.388, corner=.475, snap=.604, again=.706, land=.795
export const gap=1.14, long=.784, short=long/2, pin=.021
export const handle=.539, tip=.324

// Height and depth of the pin in squares, measured from the inspector’s
// base. A stop at ninety degrees lets the short leaf hang in the air.
export function rule(t:number,human:boolean){
  const present=ramp(t,.146,show)
  const fold=beat(t,.409,corner,.555,snap)
  const back=ramp(t,.648,again)
  const pocket=ramp(t,.728,.816)
  const jerk=accent(t,.563,snap,.65)
  const rattle=accent(t,.683,again,.745)
  const size=beat(t,.099,.188,.748,.818)
  const angle=Math.PI*(-1+ramp(t,.172,show)+.5*(fold+back+pocket))
  const bank=-.244*(1-present)+.086*jerk+.054*rattle-.427*pocket
  // Tip the scale upward on the answer so the corner also reads down a file.
  const tilt=.191+.541*fold+.139*back
  const z=.642-.058*(1-present)-.055*jerk-.116*accent(t,.637,.675,.718)-.165*pocket
  const y=(human?.485:.397)+.064*(1-present)+.122*accent(t,.159,.224,show)+.042*jerk+.025*fold+.078*back-.153*pocket
  const x=.457+.083*fold+.027*back+.036*jerk
  return {x,y,z,size,bank,tilt,angle}
}

// The long and short leaves sit on opposite sides of the hinge washer.
// Local X runs along a leaf and +Z comes out of the face of the rule.
export function grip(q:ReturnType<typeof rule>,knight:boolean,back:number){
  const angle=q.bank+(knight?q.angle:0)
  const reach=q.size*(knight?tip:-handle)
  const h=reach*Math.sin(angle)
  const depth=q.size*(knight?pin:-pin)-back
  return {
    x:q.x-h*Math.sin(q.tilt)+depth*Math.cos(q.tilt),
    y:q.y+h*Math.cos(q.tilt)+depth*Math.sin(q.tilt),
    z:q.z+reach*Math.cos(angle)
  }
}
