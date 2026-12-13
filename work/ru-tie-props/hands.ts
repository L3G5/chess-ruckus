import type { Object3D } from 'three'
import { clamp } from '../choreography/motion'
import type { PlayerMark } from '../ru-ensemble-props/marks'

export const right=(a:PlayerMark)=>a.side===1?a.lead:a.trail

/** The tray rests across the two actual palms. Keep it level enough
 * to survive the lurch when the needle skips or the kings blow. */
export function tray(model:Object3D,a:PlayerMark) {
  const p=model.position
  p.copy(a.lead).lerp(a.trail,.5)
  p.x=a.foot.x+clamp(p.x-a.foot.x,-.041,.041)
  p.z=a.foot.z+clamp(p.z-a.foot.z+.018,.28,.307)
  p.y=Math.min(p.y+.029,a.head.y-.414)
  return clamp((a.lead.y-a.trail.y)*a.side*1.45,-.17,.17)
}
