import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// One real piano attack and a loopable body. G5 is 98 complete cycles
// in an eighth of a second. Its two neighbours have one more and one
// less, so the unison strings beat slightly without a seam in the loop.
const concertKey:Instrument=(hz,noise)=>{
  const out=air(hz,234,noise)
  const shift=noise()*.084
  const partials=[[784,.419],[776,.079],[792,.064],[1568,.224],[2360,.096],[3160,.042],[3960,.03]]
  for(let i=0;i<out.length;i++){
    const t=i/hz
    let tone=0
    for(const [f,g] of partials)tone+=g*Math.sin(tau*f*t+shift*f/784)
    const hammer=.341*out[i]+.263*Math.sin(tau*2491*t)+.192*Math.sin(tau*374*t)
    const attack=.409+.606*(1-Math.min(1,t/.078))**2
    out[i]=tone*attack+hammer*Math.exp(-152*t)
  }
  return out
}

// A little coin merrily flutters in the air. When the king thinks better
// of it and pulls the string, it comes back without a second flourish.
const royalCopper:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,179,[[1194,.41,.066],[2768,.452,.043],[4131,.16,.026]],.15)
  const turn=19+noise()*3
  for(let i=0;i<out.length;i++)out[i]*=.72+.28*Math.cos(tau*turn*i/hz)
  return out
}

const purseString:Instrument=(hz,noise)=>{
  const out=air(hz,121,noise)
  let coil=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    coil+=tau*(214+1381*t/.121+8*noise())/hz
    out[i]=(.218*out[i]+.451*Math.sin(coil)+.193*Math.sin(coil*2))*windowed(t,.058,.06)
  }
  return out
}

// Heavy varnished lid, then a little knock from the music stand.
const fallboard:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,209,[[104,.64,.041],[232,.6,.03],[672,.389,.021],[1781,.26,.011]],.43)
  const latch=clang(hz,noise,118,[[381,.381,.018],[1518,.19,.017]],.218)
  const knock=Math.round(hz*(.043+.0037*noise()))
  for(let i=0;i<latch.length;i++)out[i+knock]+=latch[i]
  return out
}

// The only encore he could afford.
const sleepyPurr:Instrument=(hz,noise,band)=>{
  const out=air(hz,236,noise)
  const breath=band(out,558,252)
  let throat=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const snore=.68+.31*Math.cos(tau*32*t+.36*Math.sin(99*t))
    throat+=tau*(139+59*windowed(t,.134,.121)+11*snore)/hz
    out[i]=(.25*breath[i]+.39*Math.sin(throat)+.157*Math.sin(2*throat)+.12*out[i])*
      snore*windowed(t,.121,.117)
  }
  return out
}

export const recitalSounds={concertKey,royalCopper,purseString,fallboard,sleepyPurr}
