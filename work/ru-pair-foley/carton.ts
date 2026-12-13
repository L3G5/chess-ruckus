import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A turn feels harder as the handle comes up. Release the pressure
// in small uneven slips. The last squeak belongs to the other rook.
const wingSqueal:Instrument=(hz,noise,band)=>{
  const out=air(hz,214,noise)
  const grit=band(out,3421,927)
  let bend=0
  const detune=1+.04*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.214
    const tread=.67+.33*Math.sin(416*t-71*t*t)
    bend+=tau*detune*(412+413*x+67*Math.sin(29*t)+33*tread)/hz
    const rasp=.43*Math.sin(bend)+.23*Math.sin(2*bend)+.13*Math.sin(3.17*bend)
    out[i]=Math.min(1,51*t,37*(.214-t))*tread*(rasp+.48*grit[i])
  }
  return out
}

// The two wings tap against one another after the threads come free.
const looseWing:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,201,[[406,.41,.032],[1283,.61,.046],[2871,.51,.036]],.4)
  const wing=clang(hz,noise,139,[[783,.53,.022],[1677,.59,.036],[3626,.41,.02]],.23)
  const at=Math.round(hz*(.045+noise()*.008))
  for(let i=0;i<wing.length;i++)out[at+i]+=.77*wing[i]
  return out
}

const paperCavity:Instrument=(hz,noise,band)=>{
  const out=air(hz,212,noise)
  const carton=band(out,427,259),crease=band(out,2059,835)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const edge=windowed(t,.018,.016)+.81*windowed(t,.078,.038)
    const body=windowed(t,.121,.086)
    const open=.69+.31*Math.cos(683*t-1007*t*t)
    out[i]=(.65*edge+.18*body)*open*crease[i]+body*1.35*carton[i]
  }
  return out
}

// One thin knock and one hollow thwack from the overlapping flaps.
const foldFlaps:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,164,[[202,.55,.029],[443,.61,.036],[578,.3,.023]],.236)
  const next=clang(hz,noise,116,[[143,.65,.034],[251,.6,.027],[726,.24,.015]],.32)
  const grain=band(air(hz,164,noise),1202,574)
  const start=Math.round(hz*(.031+.005*noise()))
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=.68*(next[i-start]??0)+.73*grain[i]*windowed(t,.044,.044)
  }
  return out
}

const cartonSits:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,235,[[97,.67,.054],[189,.58,.056],[444,.3,.029]],.14)
  const board=band(air(hz,235,noise),1224,896)
  const straws=band(board,1698,656)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const crush=Math.min(t*87,1)*Math.exp(-14*t)
    const furrows=Math.sin(468*t-630*t*t)**6
    out[i]+=crush*(.66*board[i]+2.43*furrows*straws[i])
  }
  return out
}

export const cartonSounds={wingSqueal,looseWing,paperCavity,foldFlaps,cartonSits}
