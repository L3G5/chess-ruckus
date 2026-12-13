import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The glass rings longer than the metal which holds it in place.
const frameChime:Instrument=(hz,noise)=>clang(hz,noise,236,[
  [434,.34,.032],[1317,.43,.108],[1325,.35,.117],[2513,.25,.064],[3657,.11,.044],
],.21)

// The queens share a music-box tine. The odd pose has no answer.
const copyNote:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,171,[[658,.53,.052],[1318,.37,.037],[4043,.21,.018]],.15)
  let note=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    note+=tau*(658+39*Math.exp(-182*t))/hz
    out[i]+=.51*Math.sin(note)*Math.exp(-46*t)
  }
  return out
}

// Waxed tips spring out in opposite directions, like comb teeth under
// the thumb. The wings make a smaller sound when she tries them on.
const whiskers:Instrument=(hz,noise,band)=>{
  const out=air(hz,207,noise)
  const tickle=band(out,3020,448)
  let left=0,right=0
  const step=.025+noise()*.0025
  for(let i=0;i<out.length;i++){
    const t=i/hz,part=t/step
    const flick=Math.exp(-4.74*(part%1))
    left+=tau*(479+6590*t)/hz
    right+=tau*(1178-4130*t)/hz
    out[i]=(.62*Math.sin(left)+.43*Math.sin(right)+.38*tickle[i]+.118*out[i])*
      (.41+.82*flick)*windowed(t,.091,.112)
  }
  return out
}

// A sneeze in two parts. A narrow squeak gets swallowed by a very noisy
// release. The second, much softer sound comes from the wax sticking.
const sneezePuff:Instrument=(hz,noise,band)=>{
  const out=air(hz,196,noise)
  const teeth=band(out,3827,857),throat=band(out,824,369)
  let nose=0
  const jolt=.042+.0041*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    nose+=tau*(565-285*Math.min(1,t/.061))/hz
    const release=.97*windowed(t,jolt,.031)+.51*windowed(t,.103,.093)
    out[i]=(.21*Math.sin(nose)+.17*out[i])*windowed(t,.031,.024)+
      (.77*throat[i]+.84*teeth[i]+.27*out[i])*release
  }
  return out
}

const waxFlick:Instrument=(hz,noise)=>{
  const out=air(hz,141,noise)
  let note=0
  const rebound=.037+.0038*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    note+=tau*(162+496*Math.exp(-68*t))/hz
    out[i]=(.38*out[i]+Math.sin(note)+.37*Math.sin(1.83*note))*(
      Math.exp(-67*t)+.37*windowed(t,rebound,.016))
  }
  return out
}

export const reflectionSounds={frameChime,copyNote,whiskers,sneezePuff,waxFlick}
