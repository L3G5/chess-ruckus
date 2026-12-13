import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The turnstile is oak with a hard spring catch. A short click, then the
// lower note of the panel. The same tooth rattles at the end of a turn.
const latch:Instrument=(hz,noise)=>{
  const steel=clang(hz,noise,114,[[969,.64,.013],[1703,.63,.008],[3675,.49,.011],[4038,.29,.009]],.45)
  const panel=clang(hz,noise,74,[[165,.75,.024],[337,.72,.021],[682,.51,.012]],.2)
  const lag=Math.round(hz*.019)
  panel.forEach((x,i)=>{steel[i+lag]+=x*.84})
  return steel
}

// One valve of a little carousel organ. A tremulous steam jet puffs
// into the flue and a crank tooth clicks as the key goes down.
const carousel:Instrument=(hz,noise,band)=>{
  const hiss=air(hz,195,noise)
  const flue=band(hiss,2280,914)
  const pitch=392*(1+.002*noise())
  let p=0
  for(let i=0;i<hiss.length;i++){
    const t=i/hz,e=Math.max(0,Math.min(1,t*128,(.176-t)*19))
    p+=tau*pitch*(1-.071*Math.exp(-t*154)+.006*Math.sin(41*t))/hz
    const wind=(.72+.26*Math.cos(41*t))*Math.exp(-4*t)
    const note=Math.sin(p)+.55*Math.sin(2*p)+.26*Math.sin(3*p)+.25*Math.sin(5*p)+.11*Math.sin(8*p)
    hiss[i]=e*(wind*note+.19*flue[i]*Math.exp(-t*30))+.34*hiss[i]*Math.exp(-t*320)
  }
  return hiss
}

// The driver sounds a little rubber bulb horn as he takes her weight.
// It rises and is pinched off immediately, before she can let go.
const cabHorn:Instrument=(hz,noise,band)=>{
  const out=air(hz,222,noise)
  const reed=band(out,1620,550)
  const pitch=1+.008*noise()
  let p=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const breath=windowed(t,.066,.066)+.66*windowed(t,.121,.079)
    p+=tau*135*pitch/hz*(1+Math.min(t*5,.74))
    const wave=Math.sin(p)+.73*Math.sin(2*p)+.78*Math.sin(3*p)+.34*Math.sin(5*p)+.42*Math.sin(7*p)
    out[i]=breath*(.48*wave+.14*reed[i])
  }
  return out
}

// The driver's heel makes two quick arcs on the parquet.
const cabTurn:Instrument=(hz,noise,band)=>{
  const out=air(hz,210,noise)
  const rough=band(out,2230,1920),edge=band(out,456,144)
  let p=0
  const high=912+noise()*21
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.21
    const clutch=windowed(t,.037,.037)+.66*windowed(t,.100,.079)
    p+=tau/hz*(high+125*Math.sin(t*50)+44*edge[i]-344*x)
    const rubber=Math.sin(p)+.24*Math.sin(p*3)
    out[i]=clutch*(.67*rubber*(.76+.24*Math.sin(p*.16))+.51*edge[i]+.35*rough[i])
  }
  return out
}

// A triangular brass handhold and the decisive ping of the split ring.
const buckle:Instrument=(hz,noise)=>clang(hz,noise,223,[
  [489,.26,.031],[1496,.51,.046],[1781,.41,.064],[2170,.74,.055],[3761,.54,.029],[5327,.49,.023],
],.57)
const leather:Instrument=(hz,noise,band)=>{
  const out=air(hz,174,noise)
  const scrape=band(out,1470,1521),pull=band(out,540,132)
  const nodes=[.019,.056,.081,.101,.118,.134,.145]
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const flex=nodes.reduce((a,n)=>a+windowed(t,n,.006+.032*n),0)
    const pitch=tau*t*(126+994*t)
    out[i]=(flex*.62+.23*windowed(t,.092,.080))*
      (scrape[i]*.34+pull[i]*.57+Math.sin(pitch)*.35+.19*Math.sin(3*pitch))
  }
  return out
}

// The bishop exhales all at once. Two moving resonances on an open
// breath make the surprise short enough for the answering hiccup.
const fright:Instrument=(hz,noise,band)=>{
  const out=air(hz,184,noise)
  const low=band(out,512,405),high=band(out,928,317)
  const pitch=193+noise()*7
  let p=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const puff=windowed(t,.025,.025)+.55*windowed(t,.066,.056)
    const o=windowed(t,.049,.049)+.45*windowed(t,.089,.088)
    p+=tau/hz*(pitch+49*puff-537*t)
    const breath=.37*low[i]+.29*high[i]+.076*out[i]
    out[i]=puff*breath+o*(.58*Math.sin(p)+.9*Math.sin(2*p)+.48*Math.sin(4*p))
  }
  return out
}
const lipTap:Instrument=(hz,noise)=>clang(hz,noise,91,[
  [272,.86,.012],[528,.59,.016],[1219,.56,.009],[2258,.34,.005],
],.76)

export const rideSounds={latch,carousel,cabHorn,cabTurn,buckle,leather,fright,lipTap}
