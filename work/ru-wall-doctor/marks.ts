import type { SetStyle } from '../../src/game/options'
import { accent, arc, beat, ramp } from '../choreography/motion'

export const press=.298, first=.342, second=.423, jump=.492, release=.573, thud=.667, land=.795

// Local measurements in squares. X points towards the audience, Z towards
// the patient. The bell pivots at the centre of its flat, cold surface.
const fitting={
  court:    {gap:.940,  radius:.193, y:.37,  angle:.801},
  festival: {gap:1.132, radius:.232, y:.339, angle:.769},
  modern:   {gap:1.003, radius:.210, y:.39,  angle:.794},
  medieval: {gap:1.003, radius:.210, y:.393, angle:.793},
}

export function exam(t:number,style:SetStyle='court'){
  const {gap,radius,y,angle}=fitting[style]
  const wood=style==='court',plush=style==='festival'
  const pulse=.74*accent(t,.315,first,.381)+accent(t,.397,second,.461)
  const coil=accent(t,.451,.487,.511)
  const airborne=arc(t,jump,thud)
  const kick=beat(t,jump,.552,.58,thud)
  const stretch=1+.126*pulse-.113*coil+.056*accent(t,jump,.53,.618)-.151*accent(t,.653,.681,.722)
  const pitch=-.236*kick
  const lift=.449*airborne
  const back=.111*kick
  // Match the chest point on the turned wood, the soft costume or
  // the clothed torso. All three rigs preserve volume as they breathe.
  const height=1+(stretch-1)*(wood?.68:plush?1:.73)
  const tilt=wood?pitch-.08*Math.sin(pitch):pitch
  const sole=.326*Math.sin(-pitch)/Math.sqrt(stretch)-.001*Math.cos(pitch)*stretch
  const width=radius/Math.sqrt(height)
  const x=width*Math.sin(angle)
  const z=width*Math.cos(angle)
  return {
    pulse,coil,kick,pitch,stretch,lift,back,gap,
    depth:x, height:lift+Math.max(0,sole)+y*height*Math.cos(tilt)-z*Math.sin(tilt),
    reach:gap+back-z*Math.cos(tilt)-y*height*Math.sin(tilt),
    angle,tilt,
  }
}

// The fingers lose the bell on the third beat. It stays on the wall
// until the line pulls tight, then springs back into the upturned palm.
export function bell(t:number,style:SetStyle='court'){
  const q=exam(Math.min(t,release),style)
  const touch=ramp(t,.191,press)
  const catchIt=ramp(t,release,.653)
  const pop=arc(t,release,.653)
  const warm=beat(t,.618,.678,.793,.866)
  const rub=accent(t,.672,.705,.731)-accent(t,.731,.759,.789)
  const away=1-touch+catchIt
  const depth=q.depth*(1-away)+(.114-(style==='festival'?.103:.049)*warm+.008*rub)*away
  const reach=q.reach*(1-away)+(.52-.008*warm+.016*rub)*away-.051*pop
  const height=q.height*(1-away)+(.446+.029*warm+.036*rub)*away+.078*pop-.099*accent(t,.184,.236,.29)
  const angle=q.angle+(.697+.193*rub)*away
  // The festival mitten grips underneath the bell.
  const tuck=style==='festival'?beat(t,.179,.249,.593,.659):0
  const stem=.035-.143*tuck
  const handle=.164+.043*tuck
  return {depth,reach,height,angle,tilt:q.tilt*(1-catchIt),warm,rub,stem,handle}
}
