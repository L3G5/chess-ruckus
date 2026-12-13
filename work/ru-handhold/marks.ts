import type {MoveSpec} from '../choreography/model'
import {accent, arc, phase, ramp, random} from '../choreography/motion'

export const catchBar=.337, strain=.365, snap=.512, bump=.675, land=.749
export const bar=.273, grip=.022, crown=.384, strap=.288

// Lengths in squares. Measure the swing from the vertical. In the
// audience's view the two fists stay a handspan in from the corners.
export function journey(spec:MoveSpec,time:number) {
  const t=Math.min(time,snap)
  const plush=spec.style==='festival'
  const wood=!spec.style||spec.style==='court'
  const busy=spec.crowded!==false
  const arm=plush?1.018:wood?.953:.927
  const depth=plush?.315:.291
  const yank=ramp(t,.369,.477)
  const swing=ramp(t,.381,.568)
  const load=accent(t,catchBar,strain,.417)
  const effort=random(spec.seed,4)
  const angle=(busy?.51:.738+.095*effort)*swing
  const sin=Math.sin(angle),cos=Math.cos(angle)
  const step=busy?.357:.072
  const travel=(busy?.125:.974)*swing
  const lift=step-.055*load+((busy?.498:.848)+.028*effort)*yank
  const high=lift+(arm+crown)*cos+strap
  const ahead=travel-(arm+crown)*sin
  // The knight sinks at the first tug, then hauls his fist up high.
  const reach=.567+.049*load+.019*yank
  const height=(busy?1.539:1.292)-.066*load+(busy?.138:.404)*yank
  const loose=ramp(time,snap,.606)
  const fall=phase(time,.55,bump)
  const rebound=arc(time,bump,.727)
  return {arm,depth,load,yank,angle,high,ahead,lift,travel,reach,height,loose,fall,rebound}
}
