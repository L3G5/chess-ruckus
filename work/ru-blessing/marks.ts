import { accent, arc, beat, phase, ramp } from '../choreography/motion'

export const fit=.337, tug=.397, release=.409, loose=.445, catchAt=.52, land=.749
export const radius=.465, tube=.046
export const grip=.387, heel=Math.sqrt(radius*radius-grip*grip)

// A hoop turning about its diameter. The two marks for the gloves
// are just below the equator, so the customer can see over them.
export function fitting(t:number,plush:boolean,human:boolean) {
  const up=ramp(t,.201,fit)
  const take=accent(t,fit,.375,.411)
  const yank=ramp(t,.37,.444)
  const airborne=ramp(t,.405,.452)
  const retract=ramp(t,.419,.469)
  const drop=phase(t,.456,catchAt)**2
  const spring=arc(t,catchAt,.56)
  const stuck=ramp(t,.496,catchAt)
  const twitch=accent(t,.581,.603,.629)-.7*accent(t,.624,.641,.678)
  const tilt=1.36-.235*up+.16*take
  const pitch=-tilt*(1-airborne)+.052*spring
  const bank=(.679-.316*up)*(1-airborne)+.061*spring+(human?.023:.043)*twitch
  const z=(.703+.068*up+.024*take)*(1-retract)+.017*drop
  const elbow=plush?.314:human?.374:.315
  const y=1.058-.047*up+.042*take+.376*yank-(1.387-elbow)*drop+.051*spring+.009*twitch
  const size=ramp(t,.116,.18)
  // A flexible halo opens over the helmet then snaps tight. The broad
  // Festival face and portrait need the full opening until .51.
  const opening=1+(plush?.154:human?.054:0)*beat(t,.218,.295,.393,.451)
  const snug=opening-(plush?.179*ramp(t,.51,.526):(human?.031:.107)*stuck)
  return {pitch,bank,z,y,snug,size,twitch}
}

export function hold({pitch,bank,z,y,snug}:ReturnType<typeof fitting>,side:number){
  const d=-grip*side*Math.sin(bank)
  return {
    x:grip*Math.cos(bank)*snug,
    y:y+snug*(d*Math.cos(pitch)+heel*Math.sin(pitch)),
    z:z+snug*(d*Math.sin(pitch)-heel*Math.cos(pitch))
  }
}
