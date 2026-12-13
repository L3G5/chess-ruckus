import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// Six thin overlapping petals. Fold them back with a faint pluck from
// the bent stem. The last petal has time to brush the one next to it.
const petalFlip:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,188,[[488,.45,.018],[732,.3,.043],[1267,.27,.017]],.106)
  const silk=band(air(hz,188,noise),3125,1647)
  for(const [j,time] of [.009,.023,.039,.061,.093,.127].entries()){
    const at=time+noise()*.003
    for(let i=0;i<out.length;i++){
      out[i]+=silk[i]*windowed(i/hz,at,.008+j*.002)*(.96-j*.119)
    }
  }
  return out
}

// Two overlapping breaths at the back and tip of the nose. As the mouth
// closes the bright one wins. A short pitch bend catches in the throat.
const snivel:Instrument=(hz,noise,band)=>{
  const out=air(hz,178,noise)
  const lip=band(out,738,389),nose=band(out,3497,1545)
  let pitch=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.178
    pitch+=tau*(126+129*x+6*Math.sin(t*155))/hz
    const inward=Math.min(1,12*t,Math.max(0,(.159-t)*45))
    const catchBreath=windowed(t,.107,.034)*(.12*Math.sin(2*pitch)+.17*Math.sin(5*pitch))
    out[i]=inward*((1-x)*1.76*lip[i]+(x+.31)*nose[i])+catchBreath
  }
  return out
}

// A tiny valve squeaking shut just as he manages to hold it in.
const noseHold:Instrument=(hz,noise,band)=>{
  const out=air(hz,142,noise)
  const mouth=band(out,1438,395)
  const base=478+noise()*33
  let pitch=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.142
    pitch+=tau*base*(1+.65*x+.17*Math.sin(x*8))/hz
    out[i]=windowed(t,.062,.062)*(.32*Math.sin(pitch)+.28*Math.sin(2*pitch)+.17*mouth[i])
  }
  return out
}

// The sneeze has three parts. The initial closing consonant opens into
// a broadband jet. The nasal vowel trails behind as the queen takes off.
const ahChoo:Instrument=(hz,noise,band)=>{
  const out=air(hz,239,noise),low=band(out,732,375),high=band(out,3286,1836)
  let pitch=0
  const tuning=1+noise()*.037
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.239
    const pop=Math.exp(-t*137)
    const jet=windowed(t,.039,.039)+.44*windowed(t,.095,.084)
    const hum=windowed(t,.137,.102)**.8
    pitch+=tau*tuning*(128+193*Math.exp(-12*Math.abs(t-.072))+9*Math.sin(t*69))/hz
    const voice=.43*Math.sin(pitch)+.41*Math.sin(2*pitch)+.23*Math.sin(3*pitch)+.08*Math.sin(6*pitch)
    out[i]=(.73*pop+1.48*jet)*(high[i]+.29*out[i])+.72*jet*low[i]+hum*(voice+.45*low[i]*(1-x))
  }
  return out
}

export const roseSounds={petalFlip,snivel,noseHold,ahChoo}
