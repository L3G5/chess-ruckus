import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The propeller catches on three sputtering cylinders. Increase blade
// speed under the same harmonic rattle for both ends of the barrel roll.
const biplane:Instrument=(hz,noise,band)=>{
  const out=air(hz,238,noise)
  const wake=band(out,725,380)
  let cycle=0
  const speed=46+1.6*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    cycle+=tau*(speed+137*t+6*Math.sin(tau*10*t))/hz
    const blade=(.5+.5*Math.sin(cycle))**6
    const exhaust=Math.sin(2*cycle)+.47*Math.sin(3*cycle)+.23*Math.sin(5*cycle)
    const cough=.73+.27*Math.cos(cycle/3)
    out[i]=(blade*wake[i]+.52*exhaust)*cough*Math.min(1,35*t,(.238-t)*18)
  }
  return out
}

// A whistle in a strut crosses the listener. Top speed is just before
// the aircraft is inverted, then the pitch drops as it flies away.
const strutWhistle:Instrument=(hz,noise,band)=>{
  const out=air(hz,232,noise)
  const gust=band(out,1180,760)
  let phase=0
  const bottom=431+noise()*14
  for(let i=0;i<out.length;i++){
    const t=i/hz
    phase+=tau*(bottom+666/(1+Math.exp(61*(t-.112))))/hz
    const tone=Math.sin(phase)+.086*Math.sin(2*phase)
    out[i]=(tone+.31*gust[i])*windowed(t,.116,.116)**1.84
  }
  return out
}

// Fabric bunches unzip, then all six panels catch the wind at once.
// Follow with the short, low pressure pulse inside the open silk.
const silkChute:Instrument=(hz,noise,band)=>{
  const out=air(hz,223,noise)
  const rim=band(out,2648,1214),chest=band(out,215,148)
  const hit=.062+noise()*.004
  for(let i=0;i<out.length;i++){
    const t=i/hz,u=Math.max(0,t-hit)
    const flap=(.49+.51*Math.sin((152-264*t)*t))*windowed(t,.039,.039)
    const drum=Math.sin(tau*(146-182*u)*u)+.49*Math.sin(tau*248*u)
    out[i]=rim[i]*(.5*flap+windowed(t,hit,.022))+
      (drum+.47*chest[i])*Math.min(1,197*u)*Math.exp(-22*u)
  }
  return out
}

// A rope snaps taut under the pupil's weight, then twangs again as
// the second stirrup follows the first.
const stirrups:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,229,[[786,.45,.064],[1206,.28,.036],[3161,.31,.041]],.28)
  for(const [j,at] of [0,.072].entries()){
    const start=Math.round(at*hz),tone=246+72*j+noise()*11
    for(let i=start;i<out.length;i++){
      const t=(i-start)/hz
      const phase=tau*(tone*t-2*Math.exp(-56*t))
      out[i]+=(Math.sin(phase)+.36*Math.sin(3*phase)+.18*Math.sin(5*phase))*Math.exp(-32*t)*(j?.61:1)
    }
  }
  return out
}

export const airshowSounds={biplane,strutWhistle,silkChute,stirrups}
