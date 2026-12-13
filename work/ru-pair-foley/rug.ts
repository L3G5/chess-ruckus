import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// One blunt thud from each end, then the brass caps rattle on the wood.
const velvetDrop:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,218,[[168,.76,.045],[253,.41,.042],[508,.27,.027]],.118)
  const cap=clang(hz,noise,136,[[221,.46,.042],[365,.52,.031],[1665,.35,.037]],.27)
  const fabric=band(air(hz,218,noise),448,297)
  const offset=Math.round(hz*(.035+.004*noise()))
  for(let i=0;i<out.length;i++){
    out[i]+=.85*(cap[i-offset]??0)+.69*fabric[i]*windowed(i/hz,.076,.072)
  }
  return out
}

// The warp catches the seams. The pile muffles the roll less and less.
const rugRoll:Instrument=(hz,noise,band)=>{
  const out=air(hz,227,noise)
  const warp=band(out,733,282),fuzz=band(out,1865,1104)
  let path=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.227
    path+=tau*(14+36*x)/hz
    const seam=(.5+.5*Math.sin(path))**6
    out[i]=Math.min(1,21*t,20*(.227-t))*((.21+seam)*1.5*warp[i]+(.21+.39*x)*fuzz[i])
  }
  return out
}

const heelClick:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,158,[[391,.49,.036],[881,.6,.017],[1822,.61,.024],[3483,.31,.016]],.379)
  const floor=clang(hz,noise,114,[[128,.34,.029],[349,.27,.025],[746,.21,.022]],.063)
  const offset=Math.round(hz*(.022+.001*noise()))
  for(let i=0;i<floor.length;i++)out[i+offset]+=floor[i]
  return out
}

// A carpet thick enough to throw a queen. Start with a low ripple,
// end with a whip of the gold tassels.
const rugWave:Instrument=(hz,noise,band)=>{
  const out=air(hz,239,noise)
  const wool=band(out,379,269),fringe=band(out,2944,1628)
  const corners=clang(hz,noise,135,[[336,.51,.027],[717,.33,.018],[2899,.19,.02]],.42)
  const offset=Math.round(hz*.093)
  let roll=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    roll+=tau*(82+417*Math.exp(-34*Math.abs(t-.093)))/hz
    const flick=windowed(t,.114,.089)
    const pulse=windowed(t,.071,.071)
    out[i]=pulse*(.41*Math.sin(roll)+wool[i])+.82*flick*fringe[i]+(corners[i-offset]??0)
  }
  return out
}

// One pair of hands in a very big hall.
const loneClap:Instrument=(hz,noise,band)=>{
  const out=air(hz,216,noise)
  const palm=band(out,977,832),finger=band(out,2616,1414)
  const bounce=band(out,721,481)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const press=Math.exp(-104*t)+.63*windowed(t,.014,.009)
    const hall=.28*windowed(t,.069,.029)+.15*windowed(t,.126,.052)
    out[i]=(palm[i]+.58*finger[i])*press+hall*bounce[i]
  }
  return out
}
export const rugSounds={velvetDrop,rugRoll,heelClick,rugWave,loneClap}
