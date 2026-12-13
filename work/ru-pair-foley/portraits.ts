import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// Five leather pleats come apart. The metal catch locks into the rail just
// before the mechanical canary pops its head out.
const bellows:Instrument=(hz,noise,band)=>{
  const out=air(hz,188,noise)
  const hiss=band(out,1490,780)
  const folds=[.008,.024,.045,.071,.102]
  for(let i=0;i<out.length;i++){
    const t=i/hz
    let rub=.18*windowed(t,.067,.069)
    for(const at of folds)rub+=windowed(t,at,.012)
    out[i]=rub*(hiss[i]+.18*Math.sin(tau*(604-1212*t)*t))
  }
  const latch=clang(hz,noise,74,[[507,.68,.007],[951,.79,.013],[2304,.41,.01]],.41)
  for(let i=0;i<latch.length;i++)out[i+Math.floor(hz*.114)]+=latch[i]
  return out
}

// Two slides with a little key hiss. The second is a questioning chirrup.
const canary:Instrument=(hz,noise,band)=>{
  const out=air(hz,215,noise)
  const breath=band(out,3130,480)
  const f0=1163+noise()*41
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const a=windowed(t,.037,.037),b=windowed(t,.15,.06)
    const rate=t<.08?f0+723*a:f0+186+485*Math.sin(24*(t-.092))
    phase+=tau*(rate+51*Math.sin(217*t))/hz
    const bird=Math.sin(phase)+.14*Math.sin(2*phase)+.17*breath[i]
    out[i]=bird*(a+.68*b*(.83+.17*Math.sin(248*t)))
  }
  return out
}

// The sitter is drawn into the camera. Air rushing through a narrowing
// gap winds up to a squeak. The little pop is scored separately.
const lensVacuum:Instrument=(hz,noise,band)=>{
  const out=air(hz,214,noise)
  const low=band(out,477,176),high=band(out,1319,633)
  let phase=0
  const bend=noise()*29
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.214
    phase+=tau*(204+bend+876*x*x*x)/hz
    const tube=Math.sin(phase)+.53*Math.sin(2*phase)+.21*Math.sin(4*phase)
    out[i]=(.32*tube+(1-x)*low[i]+x*high[i])*(.24+.76*x)*Math.min(1,9*x,22*(1-x))
  }
  return out
}

// A motor spins up. Paper starts to move in little steps and comes off
// the last rubber roller with a much lower note.
const printFeed:Instrument=(hz,noise,band)=>{
  const out=air(hz,221,noise)
  const sheet=band(out,2130,986)
  let motor=0
  const idle=181+6*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const speed=.5+.5*Math.min(1,47*t,(.221-t)*21)
    motor+=tau*idle*speed/hz
    const steps=.5+.5*Math.cos(motor*.25)
    const sound=.41*Math.sin(motor)+.53*Math.sin(2*motor)+.35*Math.sin(6*motor)
    out[i]=(sound+.23*sheet[i])*(.24+.76*steps**3)*Math.min(1,t*172,(.221-t)*47)
  }
  return out
}

export const portraitSounds={bellows,canary,lensVacuum,printFeed}
