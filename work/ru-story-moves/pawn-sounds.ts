import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A cold thermostat closes twice. The casing rings on a different pitch
// from the switch, then shuts up as the pressure comes on.
const ironClick:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,134,[[642,.51,.017],[1488,.54,.021],[3151,.23,.011]],.4)
  const point=clang(hz,noise,81,[[438,.42,.024],[1936,.33,.012]],.31)
  const delay=Math.round((.031+noise()*.004)*hz)
  for(let i=0;i<point.length;i++)out[i+delay]+=point[i]
  return out
}
const steamJet:Instrument=(hz,noise,band)=>{
  const out=air(hz,235,noise),base=band(out,962,532),hiss=band(out,3227,1637)
  let note=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const burst=windowed(t,.069,.066)
    const jet=Math.min(1,t*17)*Math.max(0,1-(t-.052)*5.6)
    note+=tau*(712+355*burst+184*t)/hz
    out[i]=(.78*hiss[i]+.61*base[i])*jet+.16*Math.sin(note)*burst
  }
  return out
}

// A few crystals of rock salt tick inside a waxed paper envelope. Give
// each one its own little bounce when it arrives in the empty glove.
const saltShake:Instrument=(hz,noise,band)=>{
  const out=air(hz,161,noise)
  const crease=band(out,1866,1421)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]=crease[i]*(windowed(t,.045,.044)+.713*windowed(t,.111,.048))
  }
  for(let j=0;j<9;j++){
    const n=Math.round((.011+.011*j+.005*noise())*hz)
    const grain=clang(hz,noise,39,[[2111+noise()*1136,.52,.006]],.49)
    for(let i=0;i<grain.length;i++)out[n+i]+=grain[i]
  }
  return out
}
const saltRain:Instrument=(hz,noise)=>{
  const out=air(hz,206,noise)
  for(let i=0;i<out.length;i++)out[i]*=.02
  for(let i=0;i<7;i++){
    const note=clang(hz,noise,53,[[1081+noise()*631,.644,.013],[3214,.49,.007]],.336)
    const at=Math.round((.0064+.021*i+noise()*.004)*hz)
    for(let k=0;k<note.length;k++)out[k+at]+=note[k]*(1-i*.071)
  }
  return out
}

// The beak cuts through the crust. Two little flakes hit the board.
const crustCrunch:Instrument=(hz,noise,band)=>{
  const out=air(hz,181,noise),crumb=band(out,3197,1434)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const rip=windowed(t,.037,.037)*(.76+.24*Math.cos(565*t))
    const floor=.38*windowed(t,.106,.007)+.224*windowed(t,.152,.011)
    out[i]=(out[i]*.65+crumb[i]*.722)*(rip+floor)
  }
  return out
}
const pigeonCoo:Instrument=(hz,noise,band)=>{
  const out=air(hz,236,noise),throat=band(out,632,265)
  const tune=351+noise()*24
  let pulse=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const first=windowed(t,.045,.045),reply=windowed(t,.139,.096)
    pulse+=tau*(tune+66*first-154*t+16*Math.sin(95*t))/hz
    out[i]=(.803*Math.sin(pulse)+.262*Math.sin(2*pulse)+.073*Math.sin(3*pulse)+.28*throat[i])*
      (.821*first+reply)
  }
  return out
}
export const pawnStorySounds={ironClick,steamJet,saltShake,saltRain,crustCrunch,pigeonCoo}
