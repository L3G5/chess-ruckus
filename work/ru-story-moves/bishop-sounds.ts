import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The paste lets go in a ragged line, then the wooden rollers knock.
const unroll:Instrument=(hz,noise,band)=>{
  const out=air(hz,218,noise),soft=band(out,1127,418)
  const drum=clang(hz,noise,71,[[237,.54,.013],[785,.37,.021],[1227,.18,.019]],.21)
  const end=Math.round(.145*hz)
  let roll=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    roll+=(57-129*t+noise()*18)/hz
    const crackle=.321+.55*Math.exp(-7.6*(roll%1))
    out[i]=(.44*soft[i]+.32*out[i])*crackle*windowed(t,.087,.101)+(drum[i-end]??0)
  }
  return out
}

const vial:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,147,[[782,.29,.038],[2078,.277,.033]],.18)
  let bubble=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    bubble+=tau*(387+716*Math.min(1,t/.064))/hz
    out[i]+=.61*Math.sin(bubble)*windowed(t,.037,.036)
  }
  return out
}

// Hitting the lip damps the cup quickly. The foot lets it ring.
// Pitch both contacts to different modes of the same china bell.
const teaRim:Instrument=(hz,noise)=>clang(hz,noise,133,[
  [681,.33,.023],[1334,.42,.021],[2951,.294,.015],[4460,.211,.026],
],.4)
const teaFoot:Instrument=(hz,noise)=>clang(hz,noise,239,[
  [681,.171,.023],[1334,.46,.106],[1352,.184,.088],[2951,.32,.114],[4460,.189,.064],
],.24)

// The thumb moves across the teeth of the comb. Every other tooth
// vibrates at a slightly different length where it meets the spine.
const combTeeth:Instrument=(hz,noise)=>{
  const out=new Float32Array(Math.round(.235*hz))
  for(let i=0;i<11;i++){
    const note=clang(hz,noise,65,[[899-39*i,.497,.011],[2067-21*i,.176,.008]],.19)
    const at=Math.round(hz*i*(.0187-.000318*i+.000422*noise()))
    for(let j=0;j<note.length;j++)out[j+at]+=note[j]
  }
  return out
}

const circusHop:Instrument=(hz,noise,band)=>{
  const out=air(hz,213,noise)
  const wind=band(out,1613,218)
  let phase=0
  const slope=43+2*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz,u=t/.213
    phase+=tau*(544+361*(1-(u*2-1)**2)+8*Math.sin(slope*t))/hz
    out[i]=(.414*Math.sin(phase)+.083*Math.sin(2*phase)+.182*wind[i])*
      Math.min(1,12*u,6*(1-u))*(.612+.379*Math.sin(Math.PI*u))
  }
  return out
}
export const bishopStorySounds={unroll,vial,teaRim,teaFoot,combTeeth,circusHop}
