import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A pair of hollow plastic lights. The second wand rings slightly higher
// and rattles against its neighbour before the two hands settle at the X.
const crossWands:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,137,[
    [413,.48,.014],[718,.94,.021],[1842,.78,.013],[2390,.52,.006],[3035,.18,.006],
  ],.85)
  const rattle=clang(hz,noise,84,[
    [537,.39,.009],[934,.81,.017],[1821,.37,.014],[3064,.28,.009],
  ],.41)
  for(const [j,delay] of [.004,.031].entries()){
    const start=Math.floor((delay+.001*noise())*hz)
    for(let i=0;i<rattle.length;i++)out[i+start]+=rattle[i]*(j?.32:1)
  }
  return out
}

// The disc pops free and the stretched spring relaxes in little jumps.
// A quiet second note is the higher end of the coil still vibrating.
const launchPad:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,238,[
    [118,.77,.036],[215,.54,.015],[467,.59,.022],[1737,.6,.007],
  ],.51)
  let phase=0
  const base=236+noise()*11
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const release=1-Math.exp(-35*t)
    const swing=Math.sin(tau*(14*t-10*t*t))*Math.exp(-6*t)
    phase+=tau*(base+release*212+127*swing)/hz
    const upper=.38*Math.sin(phase*2.038+1.5*swing)
    out[i]+=release*Math.exp(-8*t)*(1+.45*swing)*(Math.sin(phase)+upper+.19*Math.sin(phase*3.1))
  }
  return out
}

// A squeeze forces air past the collar of the atomizer. The fine hiss
// fades first, leaving a few beads and a little glass resonance.
const atomizer:Instrument=(hz,noise,band)=>{
  const out=air(hz,218,noise)
  const spray=band(out,4770,2050),neck=band(out,1047,352)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const push=Math.min(1,t*61)*Math.exp(-17*t)
    phase+=tau*(750-223*t+60*push)/hz
    out[i]=(.8*spray[i]+.49*out[i]+.3*neck[i]+.085*Math.sin(phase))*push
    const back=windowed(t,.101,.072)
    out[i]+=.17*back*(spray[i]+.3*neck[i])
  }
  for(let j=0;j<7;j++){
    const start=Math.floor(hz*(.062+j*.016+.005*noise()))
    const note=1026+336*noise()
    for(let i=start;i<out.length;i++){
      const t=(i-start)/hz
      out[i]+=.07*Math.sin(tau*note*t)*Math.exp(-189*t)
    }
  }
  return out
}

// A horse pulls in a breath through both nostrils, left then right.
// Cut the two streams off abruptly when the tiny flower arrives.
const noseful:Instrument=(hz,noise,band)=>{
  const out=air(hz,190,noise)
  const one=band(out,933,335),two=band(out,1480,373),snort=band(out,288,143)
  const interval=.038+noise()*.005
  for(let i=0;i<out.length;i++){
    const t=i/hz,draw=windowed(t,.116,.096)
    const a=windowed(t,.074,.057),b=windowed(t,.074+interval,.061)
    const valve=.85+.15*Math.sin(tau*(58*t-85*t*t))
    out[i]=valve*(a*one[i]+b*two[i]+draw*(.48*snort[i]+.1*out[i]))*Math.min(1,(.174-t)*81)
  }
  return out
}

export const runwaySounds={crossWands,launchPad,atomizer,noseful}
