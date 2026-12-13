import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The leather fold's in-breath squeaks on just one side.
const pumpShoe:Instrument=(hz,noise,band)=>{
  const out=air(hz,208,noise),crease=band(out,996,186)
  const bends=13+noise()
  let leather=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    leather+=tau*(244+84*Math.sin(tau*bends*t)+574*t)/hz
    out[i]=(.48*crease[i]+.19*Math.sin(leather)+.1*Math.sin(3.04*leather)+.071*out[i])*
      (.66+.34*Math.cos(tau*bends*t))*windowed(t,.098,.11)
  }
  return out
}

// When the king sits down, two hinged plates bottom out and the
// concertina blows a short note through a reed in the valve.
const airPump:Instrument=(hz,noise,band)=>{
  const out=air(hz,197,noise),puff=band(out,941,424)
  const stop=clang(hz,noise,144,[[113,.75,.041],[337,.46,.027],[984,.23,.018]],.26)
  let whistle=0
  const breakAt=.084+.007*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    whistle+=tau*(243+142*Math.min(1,t/breakAt))*(1+.04*Math.sin(124*t))/hz
    const reed=.35*Math.sin(whistle)+.24*Math.sin(whistle*2)+.079*Math.sin(whistle*3)
    out[i]=(stop[i]??0)+(.218*out[i]+.48*puff[i]+reed)*windowed(t,breakAt,.096)
  }
  return out
}

const rankPin:Instrument=(hz,noise)=>clang(hz,noise,229,[
  [1176,.58,.084],[2346,.24,.047],[3172,.32,.061],[4771,.137,.041],
],.14)

// The lip makes a hollow pop as the medal comes unstuck.
const valvePop:Instrument=(hz,noise)=>{
  const out=air(hz,112,noise)
  let seal=0
  const wobble=98+14*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    seal+=tau*(191+815*Math.exp(-wobble*t))/hz
    out[i]=(.98*Math.sin(seal)+.4*Math.sin(1.99*seal)+.33*out[i])*Math.exp(-51*t)
  }
  return out
}

// A leaky balloon complains first in one register, then another. Let
// it slip back below the note each time the intrepid pilot turns.
const airSquawk:Instrument=(hz,noise,band)=>{
  const out=air(hz,239,noise),airway=band(out,2597,1534)
  let pitch=0
  const shift=.073+noise()*.004
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const bend=.516+.492*windowed(t,shift,.173)
    const leak=Math.sin(tau*(54-48*t)*t)
    pitch+=tau*(666*bend+113*leak+14*noise())/hz
    const body=.5*Math.sin(pitch)+.31*Math.sin(2*pitch)+.072*Math.sin(3*pitch)
    const envelope=.277+windowed(t,.102,.139)*(.73-.26*leak)
    out[i]=(body+.54*airway[i]+.07*out[i])*envelope*Math.min(1,t*41,(.239-t)*22)
  }
  return out
}

export const pumpSounds={pumpShoe,airPump,rankPin,valvePop,airSquawk}
