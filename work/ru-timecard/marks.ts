import type { MoveSpec, Pose, Side } from '../choreography/model'
import {accent, beat, finish, ramp} from '../choreography/motion'

export const show=.232, lift=.368, press=.459, squash=.5, peel=.605, drop=.664, land=.795
export const gap=.892, grip=.349
export const crush=(t:number)=>beat(t,press,squash,.533,peel)
export const pull=(t:number)=>beat(t,.537,peel,peel,drop)
export const floorHit=(t:number)=>accent(t,.627,drop,.709)

// The stamp moves straight down, gets stuck in the wet ink, then
// returns to the same pocket. Distances use the rook's base as origin.
export function handle(t:number,spec:MoveSpec){
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  const ready=ramp(t,.07,show)
  const up=ramp(t,.247,lift)
  const hit=ramp(t,.418,press)
  const out=ramp(t,peel,.703)
  const putAway=ramp(t,.708,.821)
  const swing=beat(t,.312,.438,peel,.687)
  const y=wood?.77:plush?.821:spec.style==='medieval'?.829:.802
  const pressDepth=wood?.266:plush?.412:.267
  const top=y-pressDepth*crush(t)+.18*pull(Math.min(t,peel))
  return {
    x:.407+.051*ready-.287*swing+.041*accent(t,.211,.288,.398)-.051*putAway,
    y:.393+.16*ready+.724*up+(top+grip-1.277)*hit-.624*out-.196*putAway+
      (spec.photo&&(wood||plush)?.069:0)*beat(t,.292,.36,.407,press),
    z:.19+.049*ready+.1*up+(.313+(plush?.099:0))*swing-.142*putAway,
  }
}

export function hold(p:Pose,t:number,side:Side,spec:MoveSpec){
  const w=beat(t,.028,.112,.706,.833)
  if(!w)return
  const wood=!spec.style||spec.style==='court'
  const plush=spec.style==='festival'
  // Undo the current body lean to keep the fist wrapped around the
  // spindle on every rig, even while the rook checks what is stuck.
  const q=handle(t,spec)
  const scale=1+(p.stretch-1)*(wood?.68:plush?1:.73)
  const x=side*q.x, y=q.y-finish({...p},'r').lift, z=q.z
  const roll=wood?p.roll-.08*Math.sin(p.roll):p.roll
  const pitch=wood?p.pitch-.08*Math.sin(p.pitch):p.pitch
  const across=x*Math.cos(p.yaw)-z*Math.sin(p.yaw)
  const along=x*Math.sin(p.yaw)+z*Math.cos(p.yaw)
  const up=y*Math.cos(pitch)+along*Math.sin(pitch)
  const palm=side===1?p.right:p.left
  palm.x=w*((across*Math.cos(roll)+up*Math.sin(roll))*Math.sqrt(scale)-side*(wood?.307:plush?.3:.31))
  palm.y=w*((up*Math.cos(roll)-across*Math.sin(roll))/scale-(plush?.381:.37))
  palm.z=w*((along*Math.cos(pitch)-y*Math.sin(pitch))*Math.sqrt(scale)-(plush?.097:.10))
  palm.roll=side*w*(1.21+.217*beat(t,.31,.41,.591,.653))
  if(w>.25)palm.gesture='fist'
}
