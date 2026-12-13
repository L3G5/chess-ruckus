import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// Before the first jump the whistle has no pea. The two nearby resonances
// beat slowly against one another, with a short breath before the pitch
// settles. Leave the top octave free for a much smaller answer.
const drillCall:Instrument=(hz,noise,band)=>{
  const out=air(hz,162,noise)
  const airJet=band(out,2675,1627)
  const note=1165+noise()*34
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const lift=1-.096*Math.exp(-97*t)-.048*Math.exp(-52*(.162-t))
    phase+=tau*note*lift/hz
    const edge=Math.min(1,35*t,25*(.162-t))
    const body=.61*Math.sin(phase)+.21*Math.sin(phase*1.008)+.096*Math.sin(phase*2.005)
    out[i]=edge*body+.42*airJet[i]*(edge+.32*windowed(t,.012,.012))
  }
  return out
}

// The pupil inside the whistle ricochets against the cheeks. First a
// hollow shell, then a smaller contact that changes sides and dies away.
const peaChatter:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,225,[[418,.52,.034],[955,.48,.024],[2640,.47,.011]],.35)
  for(const [j,time] of [.031,.073,.095,.116,.132,.153].entries()){
    const left=j%2===0
    const impact=clang(hz,noise,59,[[left?776:533,.64,.013],[left?2424:1912,.42,.008]],.37)
    const at=Math.round(hz*(time+noise()*.0022))
    for(let i=0;i<impact.length;i++)out[i+at]+=impact[i]*(.87-.091*j)
  }
  return out
}

// A wholly different note comes back out. A pea in the airstream
// interrupts the tone three times, then drops back to the bottom.
const peaChirp:Instrument=(hz,noise,band)=>{
  const out=air(hz,173,noise)
  const breath=band(out,2820,1335)
  let phase=0
  const detune=1+.019*noise()
  const knock=clang(hz,noise,46,[[648,.39,.016],[1506,.21,.011]],.16)
  const at=Math.round(hz*.125)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    phase+=tau*(1260+467*windowed(t,.075,.076)+58*Math.sin(t*189))*detune/hz
    const pulses=.28+.72*(.5-.5*Math.cos(tau*23*t))**.72
    const trill=(.6*Math.sin(phase)+.15*Math.sin(2*phase)+.53*breath[i])*pulses
    out[i]=Math.min(1,47*t,Math.max(0,35*(.131-t)))*trill+(knock[i-at]??0)
  }
  return out
}

// A polished gym floor bends very slightly. Squeeze a rubber sole on the
// way down and let it skid out of contact when the weight comes off.
const rubberHeel:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,219,[[116,.53,.065],[193,.62,.053],[414,.37,.026],[938,.24,.013]],.377)
  const sole=band(air(hz,219,noise),2288,975)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const skid=windowed(t,.094,.083)
    phase+=tau*(531+392*skid+23*Math.sin(t*533))/hz
    out[i]+=skid*(.25*Math.sin(phase)+.097*Math.sin(1.49*phase)+.27*sole[i])*(.71+.29*Math.sin(t*273))
  }
  return out
}

export const whistleSounds={drillCall,peaChatter,peaChirp,rubberHeel}
