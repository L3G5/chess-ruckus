import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A wide rubber flange sticks to the square before the air escapes.
const conePlop:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,193,[[157,.57,.044],[293,.39,.019],[642,.21,.013]],.244)
  const rim=band(air(hz,193,noise),2156,1271)
  let tube=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    tube+=tau*(152+417*Math.exp(-21*t)+42*Math.sin(66*t))/hz
    out[i]+=windowed(t,.038,.038)*(.47*Math.sin(tube)+.42*rim[i])+
      windowed(t,.126,.042)*.19*rim[i]
  }
  return out
}

// A reversing horse. The buzzer droops by half a step when he sits down.
const ponyReverse:Instrument=(hz,noise,band)=>{
  const out=air(hz,139,noise)
  const clatter=band(out,2480,1084)
  let pitch=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    pitch+=tau*880*(1-.057*Math.max(0,(t-.091)/.048))/hz
    const pulse=.48*Math.sin(pitch)+.25*Math.sin(3*pitch)+.09*Math.sin(5*pitch)
    out[i]=Math.min(1,91*t,44*(.139-t))*pulse+.34*clatter[i]*windowed(t,.012,.011)
  }
  return out
}

// The cone plays the bass line. A short squawk in the attack clears
// before the horn settles, leaving room for the two upper parts.
const waltzBass:Instrument=(hz,noise,band)=>{
  const out=air(hz,229,noise),brass=band(out,603,312)
  let horn=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    horn+=tau*146.83238*(1+.19*Math.exp(-86*t))/hz
    const note=.53*Math.sin(horn)+.48*Math.sin(2*horn)+.24*Math.sin(3*horn)+.13*Math.sin(4*horn)
    const tongue=Math.min(1,124*t)*Math.exp(-14*t)
    out[i]=tongue*(note+.17*Math.sin(9*horn)*Math.exp(-62*t)+.91*brass[i]*Math.exp(-37*t))
  }
  return out
}

// A pair of plucked strings, D and F sharp. Detune only the noise at
// the bridge. Both back-up beeps have already established the dominant.
const waltzStrings:Instrument=(hz,noise,band)=>{
  const out=air(hz,185,noise)
  const wood=band(out,2918,1293)
  const string=(a:number)=>Math.sin(a)+.37*Math.sin(a*2.002)+.18*Math.sin(a*3.005)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const pick=Math.min(1,261*t)*Math.exp(-19*t)
    out[i]=pick*(.5*string(587.32954*t*tau)+.41*string(739.98885*t*tau)+wood[i]*Math.exp(-121*t))
  }
  return out
}

export const valetSounds={conePlop,ponyReverse,waltzBass,waltzStrings}
