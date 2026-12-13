import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// One breath into the giant glove. The five folded fabric fingers pop
// open at different tensions, leaving a squeak in the smallest one.
const foamHand:Instrument=(hz,noise,band)=>{
  const gust=air(hz,214,noise)
  const hiss=band(gust,1730,913)
  let phase=0
  for(let i=0;i<gust.length;i++){
    const t=i/hz,k=Math.min(1,t/.127)
    phase+=tau*(214+319*k*k+39*Math.sin(t*71))/hz
    gust[i]=(.17*Math.sin(phase)+.5*hiss[i])*windowed(t,.093,.092)
  }
  for(const [j,mark] of [.064,.083,.102,.12,.149].entries()){
    const start=Math.round(mark*hz),base=495-j*61+noise()*17
    for(let i=start;i<gust.length;i++){
      const t=(i-start)/hz
      gust[i]+=(.67+j*.21)*Math.exp(-87*t)*Math.sin(tau*(base*t+1.3*(1-Math.exp(-t*117))))
    }
  }
  return gust
}

// A distant metal tube snaps into a stop. The little inner sections
// get shorter, the intervals between the clicks get closer.
const micSlide:Instrument=(hz,noise,band)=>{
  const out=air(hz,185,noise)
  const wire=band(out,2390,441)
  for(let i=0;i<out.length;i++)out[i]=.39*wire[i]*windowed(i/hz,.072,.072)
  for(const [j,mark] of [0,.053,.091,.114].entries()){
    const strike=clang(hz,noise,69,[[612+183*j,.4,.01],[1877+241*j,.6,.019],[3313,.26,.007]],.38)
    const start=Math.round(hz*mark)
    for(let i=0;i<strike.length;i++)out[i+start]+=strike[i]*(.29+.24*j)
  }
  return out
}

// A thump heard through the open microphone, a tile, and a dry grille rattle.
const micTile:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,197,[
    [87,1.2,.031],[173,.78,.028],[296,.46,.014],[709,.42,.033],[1417,.41,.012],[3138,.31,.008],
  ],.4)
  const ring=clang(hz,noise,60,[[1341,.51,.012],[2246,.36,.011],[3071,.19,.006]],.5)
  for(const [i,delay] of [.009,.021,.037].entries()){
    const start=Math.round(delay*hz)
    for(let j=0;j<ring.length;j++)out[j+start]+=ring[j]*.7/(i+1)
  }
  return out
}

// A tiny pluck starts on the flower. A softer harmonic lands a fifth
// higher. Leave enough space to hear two soft beats in the pawn's chest.
const petals:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,222,[
    [587,.68,.057],[1176,1,.026],[1763,.51,.037],[2351,.29,.011],[3922,.27,.004],
  ],.41)
  const fluff=band(air(hz,222,noise),3660,701)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=.23*windowed(t,.041,.04)*fluff[i]+.077*windowed(t,.104,.1)*Math.sin(tau*2940*t)
  }
  return out
}

const quickHeart:Instrument=(hz,noise,band)=>{
  const out=air(hz,213,noise)
  const flutter=band(out,284,219)
  const second=.089+noise()*.006
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const first=Math.sin(tau*t*(162-333*t))+.52*Math.sin(tau*t*235)
    const echo=Math.sin(tau*t*(183+42*t))+.61*Math.sin(tau*t*306)
    const a=windowed(t,.034,.034),b=windowed(t,second+.028,.031)
    out[i]=a**2*first+.87*b*b*echo+.41*(a+b)*flutter[i]
  }
  return out
}

// Air pockets arriving through the neck of a tilted glass. Each
// bubble rings higher as it clears the liquid, then damps abruptly.
const lastSip:Instrument=(hz,noise)=>{
  const out=new Float32Array(Math.round(hz*.233))
  for(const [j,mark] of [0,.036,.108,.131,.167].entries()){
    const delay=mark+.008*Math.abs(noise())
    const base=[273,423,327,481,678][j]+31*noise()
    const start=Math.floor(delay*hz)
    let phase=0
    for(let i=start;i<out.length;i++){
      const t=(i-start)/hz
      phase+=tau*base*(1.67-.79*Math.exp(-t*37))/hz
      out[i]+=(Math.sin(phase)+.24*Math.sin(phase*2.03)+.1*noise())*
        Math.min(1,t*570)*Math.exp(-t*73)*(1-j*.089)
    }
  }
  return out
}

export const matineeSounds={foamHand,micSlide,micTile,petals,quickHeart,lastSip}
