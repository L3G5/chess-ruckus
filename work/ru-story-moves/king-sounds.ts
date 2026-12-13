import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// “Check!” in a clipped reed register. The king tries to answer in the
// very same rhythm, an octave down, while the bird imitates his jump.
function lesson(high:boolean):Instrument{
  return (hz,noise,band)=>{
    const out=air(hz,211,noise),breath=band(out,high?2955:1776,972)
    let voice=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const air=.53*windowed(t,.019,.018)+.39*windowed(t,.168,.011)
      const quaver=Math.sin(t*103)*windowed(t,.092,.061)
      voice+=tau*(high?1.92:1)*(204+193*windowed(t,.063,.069)+16*quaver+noise()*8)/hz
      const vowel=.5*Math.sin(voice)+.24*Math.sin(voice*2)+.31*Math.sin(voice*3+.13*Math.sin(voice*11))
      out[i]=windowed(t,.091,.064)*vowel+air*(.71*breath[i]+.22*out[i])
    }
    return out
  }
}
const pollyCheck=lesson(true),copyCheck=lesson(false)
const perchTap:Instrument=(hz,noise)=>clang(hz,noise,125,[
  [635,.39,.023],[1567,.44,.019],[2843,.29,.017],
],.25)

// The heraldic lion starts with a growl. The second voice gives him away.
const crestGrowl:Instrument=(hz,noise,band)=>{
  const out=air(hz,239,noise),throat=band(out,416,319)
  let growl=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,u=t/.239
    growl+=tau*(136-52*u+6*Math.sin(59*t)+noise()*10)/hz
    const pulse=.56+.37*Math.sin(111*t)
    out[i]=(.58*throat[i]+.55*Math.sin(growl)+.39*Math.sin(3*growl)+.22*Math.sin(4.27*growl))*
      pulse*windowed(t,.089,.146)*Math.min(1,50*t)
  }
  return out
}
const kittyCry:Instrument=(hz,noise)=>{
  const out=air(hz,231,noise)
  let chirp=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,u=t/.231
    chirp+=tau*(484+337*windowed(u,.42,.343)-166*u+14*Math.sin(87*t))/hz
    out[i]=(.37*Math.sin(chirp)+.24*Math.sin(2*chirp)+.16*Math.sin(3*chirp)+.027*out[i])*
      windowed(t,.097,.132)*Math.min(1,t*49)
  }
  return out
}
const yarnBat:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,138,[[247,.56,.024],[626,.27,.014]],.16)
  const paw=band(air(hz,138,noise),1216,870)
  for(let i=0;i<out.length;i++)out[i]+=.633*windowed(i/hz,.037,.033)*paw[i]
  return out
}

// Three seats squeak, then shut like box lids one after another.
const standUp:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,104,[[591,.41,.022],[982,.37,.011]],.26)
  let hinge=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    hinge+=tau*(349+738*Math.min(1,t*13)+134*Math.sin(t*91))/hz
    out[i]+=.363*Math.sin(hinge)*windowed(t,.045,.041)
  }
  return out
}
const sitDown:Instrument=(hz,noise)=>clang(hz,noise,92,[
  [203,.48,.022],[403,.37,.012],[1250,.32,.007],[2185,.18,.012],
],.41)

export const kingStorySounds={pollyCheck,copyCheck,perchTap,crestGrowl,kittyCry,yarnBat,standUp,sitDown}
