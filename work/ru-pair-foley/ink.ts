import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The wood arrives first, the rubber bends down after it. Compress
// the resonance with the pawn, then let a puff of air out at the rim.
const timeClock:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,217,[
    [211,.691,.025],[389,.37,.032],[812,.813,.014],[2290,.47,.009],[3982,.26,.006],
  ],.54)
  const rim=band(air(hz,217,noise),1357,680)
  let p=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    p+=tau*(119+102*Math.exp(-53*t))/hz
    out[i]+=.879*Math.sin(p)*Math.exp(-33*t)+.24*windowed(t,.027,.021)*rim[i]
  }
  return out
}

const wetInk:Instrument=(hz,noise,band)=>{
  const out=air(hz,168,noise)
  const top=band(out,3857,1482)
  const variation=.989+noise()*.031
  for(let i=0;i<out.length;i++){
    const t=i/hz
    let x=0
    // Three small pockets of air close and reopen as the stamp peels.
    for(let j=0;j<3;j++){
      const u=t-[.002,.021,.053][j]
      if(u<0)continue
      const pitch=[362,663,877][j]*variation
      const wave=Math.sin(tau*pitch*(u+6.35*u*u))
      x+=Math.exp(-u*76)*(.85*wave+.36*top[i])*(1-j*.12)
    }
    out[i]=x
  }
  return out
}

const inkPop:Instrument=(hz,noise,band)=>{
  const out=air(hz,155,noise)
  const loose=band(out,543,278)
  const fizz=band(out,3800,1498)
  let p=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    p+=tau*(211+523*Math.exp(-46*t))/hz
    out[i]=Math.exp(-46*t)*(.51*loose[i]+Math.sin(p)+.58*Math.sin(2*p))+
      .216*windowed(t,.027,.027)*fizz[i]
  }
  return out
}
export const inkSounds={timeClock,wetInk,inkPop}
