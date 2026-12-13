import { accent, beat, ramp } from '../choreography/motion'

export const open=.278, sweep=.493, snap=.565, press=.633, again=.746, land=.795
export const gap=1.416, height=.449, bevel=.31
const shutter=1.355
const c=Math.cos(bevel),s=Math.sin(bevel)

// Positive X comes toward the audience. The usher and the prop
// use the same folding axis, measured from the usher's base.
export function chair(t:number){
  const drop=beat(t,.203,open,.526,snap)+beat(t,.591,press,.712,again)
  const recoil=accent(t,snap,.576,.591)+accent(t,again,.758,.773)
  const end=accent(t,.261,open,.307)+accent(t,.611,press,.676)
  const angle=shutter*(1-drop)-.112*recoil-.051*end
  const size=beat(t,.133,.201,.74,.783)
  const x=.163+.092*(1-size),z=.717-.114*(1-size)
  const y=height+.05*(1-size)
  return {size,x,y,z,angle}
}

export function cushionEdge(t:number,plush:boolean,wood:boolean){
  const {x,y,z,angle}=chair(t)
  const a=Math.sin(angle),b=Math.cos(angle)
  const reach=(wood?.389:plush?.395:.375)+(plush?.099:wood?.092:.062)*a
  const above=(plush?.166:wood?.15:.107+.035*a)*b-.049*a
  const front=reach*b-above*a
  const across=plush||wood?.136:.221+.016*a*b
  return {x:x+c*front-across*s, y:y+reach*a+above*b, z:z-s*front-across*c}
}
