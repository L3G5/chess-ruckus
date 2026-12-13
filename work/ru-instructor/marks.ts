import { accent, beat, phase, ramp } from '../choreography/motion'

export const grip=.155, lock=.407, letGo=.47, skid=.515, toot=.565, land=.795
export const radius=.261, rubber=.039, gap=1.398

// The driver starts with a short correction, then hauls hard in the
// opposite direction. Preserve the rim speed when both hands leave it.
export function steeringAngle(t:number) {
  const little=.446*ramp(t,.224,.301)
  const hard=1.602
  const velocity=2*hard/(letGo-lock)
  const u=phase(t,lock,letGo)
  const coast=Math.max(0,t-letGo)
  return little-hard*u*u-velocity*coast*(1-1.48*coast)
}

// Ground coordinates from the driver's base. X is towards the audience,
// Z is along the move and Y is the height of the centre of the horn.
export function wheel(t:number) {
  const release=ramp(t,letGo,.534)
  const wobble=accent(t,.519,toot,.612)
  const fall=ramp(t,.619,.695)
  return {
    angle:steeringAngle(t),
    pitch:-.62+.134*release-.13*wobble-.69*fall,
    yaw:1.208+.316*release,
    x:.073+.024*release,
    y:.452+.172*release+.049*wobble-.351*fall,
    z:.614+.091*release-.04*fall,
    size:beat(t,.054,grip,.628,.69),
  }
}

// Opposing marks on the rim, rotated through the same three axes
// as the mesh. Keep the palm just behind the visible leather surface.
export function knuckle(t:number,side:number,back:number) {
  const q=wheel(Math.min(letGo,t))
  const u=side*radius*Math.cos(q.angle),v=side*radius*Math.sin(q.angle)
  const depth=v*Math.sin(q.pitch)-back*Math.cos(q.pitch)
  return {
    x:q.x+u*Math.cos(q.yaw)+depth*Math.sin(q.yaw),
    y:q.y+v*Math.cos(q.pitch)+back*Math.sin(q.pitch),
    z:q.z-u*Math.sin(q.yaw)+depth*Math.cos(q.yaw),
    angle:q.angle,
  }
}
