import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The first polite tap is bare. A cupped hand makes the last clap deep
// enough to bring the balcony into it, with two replies from the ceiling.
const balcony:Instrument=(hz,noise,band)=>{
  const out=air(hz,232,noise)
  const palm=band(out,701,521),fingers=band(out,2889,1493)
  const root=177+noise()*18
  const slap=(t:number,i:number)=>{
    const delay=Math.round(hz*t)
    if(i<delay)return 0
    const age=(i-delay)/hz
    return (.58*palm[i-delay]+.73*fingers[i-delay])*Math.exp(-122*age)+
      Math.sin(tau*root*(age-.095*age*age))*Math.exp(-47*age)*.53
  }
  for(let i=0;i<out.length;i++){
    out[i]=slap(0,i)+.61*slap(.011,i)+.22*slap(.074,i)+.12*slap(.151,i)
  }
  return out
}

// Three short feather strokes. The downstroke pushes air and the tips
// catch on the return, just out of step with the body of the wing.
const primaries:Instrument=(hz,noise,band)=>{
  const out=air(hz,234,noise)
  const down=band(out,338,263),tips=band(out,2719,1628)
  const first=.05+noise()*.003
  for(let i=0;i<out.length;i++){
    const t=i/hz
    let wave=0
    for(let j=0;j<3;j++){
      const center=first+.066*j
      wave+=(1-.21*j)*(2.1*down[i]*windowed(t,center,.038)+
        .47*tips[i]*windowed(t,center+.013,.024)*(.78+.22*Math.sin(tau*101*t)))
    }
    out[i]=wave
  }
  return out
}

// Brass chain on a lamp, then three little drops ringing in succession.
const crystals:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,234,[[401,.66,.047],[618,.34,.038],[1325,.26,.056]],.24)
  for(const [j,tone] of [1820,2380,2780].entries()){
    const at=Math.round(hz*(.012+j*.043+noise()*.004))
    const prism=clang(hz,noise,119,[[tone,.48,.048],[tone*1.73,.14,.021]],.07)
    for(let i=0;i<prism.length;i++)out[i+at]+=prism[i]
  }
  return out
}

// Both leaves swing out. Each hinge has its own stiffness.
const doubleDoor:Instrument=(hz,noise,band)=>{
  const out=air(hz,235,noise),dust=band(out,832,615)
  let bass=0,high=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    bass+=tau*(195+264*t+21*Math.sin(158*t))/hz
    high+=tau*(317+134*t+38*Math.sin(116*t))/hz
    const left=windowed(t,.094,.084),right=windowed(t,.148,.081)
    out[i]=.5*Math.sin(bass)*left+.45*Math.sin(high)*right+
      .21*dust[i]*(left+right)+.26*Math.sin(2*bass)*left*left
  }
  return out
}
export const ovationSounds={balcony,primaries,crystals,doubleDoor}
