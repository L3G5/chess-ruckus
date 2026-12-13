import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// Heavy glass has two close modes along the rim. The thick base gives
// a lower note, quickly damped by the brine.
const pickleJar:Instrument=(hz,noise)=>clang(hz,noise,239,[
  [314,.39,.038],[839,.87,.084],[848,.59,.088],[2015,.51,.061],[3321,.23,.03],[4515,.13,.016],
],.15)

const lidTwist:Instrument=(hz,noise,band)=>{
  const raw=air(hz,161,noise)
  const thread=band(raw,2931,990),wire=band(raw,1755,320)
  const variation=.96+.065*noise()
  let phase=0
  for(let i=0;i<raw.length;i++){
    const t=i/hz, speed=t/.161
    // Each ridge on the glass starts with a scrape. The rubber grips
    // the last one and chirps as the whole bishop stops turning.
    const edge=windowed(t,.032,.029)+.61*windowed(t,.082,.033)+.48*windowed(t,.13,.025)
    phase+=tau*variation*(666+788*speed+94*Math.sin(t*167)+37*wire[i])/hz
    raw[i]=edge*(.36*thread[i]+.44*wire[i]+.64*Math.sin(phase)+.47*Math.sin(2*phase))
  }
  return raw
}

const sealingPing:Instrument=(hz,noise)=>{
  const raw=clang(hz,noise,191,[[315,.61,.022],[552,.37,.048],[1432,.67,.083],[2665,.14,.039]],.21)
  let phase=0
  for(let i=0;i<raw.length;i++){
    const t=i/hz
    phase+=tau*(637-445*Math.exp(-t*135))/hz
    raw[i]+=.76*Math.exp(-36*t)*Math.sin(phase)
  }
  return raw
}

// Gravity unwinds the canvas, then a spring takes it back in a rush.
// The slats and reel share a size, so winding faster raises both ticks.
function roller(returning:boolean):Instrument{
  return (hz,noise,band)=>{
    const duration=returning?.181:.232
    const raw=air(hz,duration*1000,noise)
    const canvas=band(raw,780,633),side=band(raw,3804,719)
    const jitter=.996+noise()*.025
    let wheel=0,wood=0
    for(let i=0;i<raw.length;i++){
      const t=i/hz, x=t/duration
      const speed=returning?1.18-.52*x:.51+.42*x
      const drive=returning?1-x*.63:.63+x*.37
      wheel+=(returning?56:42)*speed*jitter/hz
      wood+=tau*(returning?532:316)*speed/hz
      const tooth=Math.exp(-6.1*(wheel%1))
      raw[i]=Math.min(1,x*18,(1-x)*17)*drive*(tooth*(.33*side[i]+.84*Math.sin(wood))+
        .29*canvas[i]+(returning?.29:.12)*Math.sin(wood*2.073))
    }
    return raw
  }
}
const blindRoll=roller(false),blindSpring=roller(true)

// The hussar's knees sound like an upholstered seat under an unexpected
// passenger. A quick ascending rush of air follows the kick.
const buckleDown:Instrument=(hz,noise,band)=>{
  const raw=air(hz,185,noise)
  const leather=band(raw,821,535),low=band(raw,228,113)
  let phase=0
  for(let i=0;i<raw.length;i++){
    const t=i/hz
    const squeal=windowed(t,.053,.049)+.59*windowed(t,.119,.061)
    phase+=tau*(533-198*t/.185+42*Math.sin(155*t)+35*leather[i])/hz
    raw[i]=(.31*Math.sin(phase)+.139*Math.sin(2*phase)+.38*leather[i])*squeal+
      .73*low[i]*windowed(t,.055,.055)
  }
  return raw
}

const heave:Instrument=(hz,noise,band)=>{
  const raw=air(hz,234,noise)
  const airColumn=band(raw,1618,1320)
  const pitch=1+noise()*.05
  let phase=0
  for(let i=0;i<raw.length;i++){
    const t=i/hz,x=t/.234
    phase+=tau*pitch*(158+904*x*x+11*Math.sin(t*119))/hz
    const flap=windowed(t,.032,.032)+.59*windowed(t,.116,.074)
    raw[i]=.47*airColumn[i]*flap+(.613*Math.sin(phase)+.147*Math.sin(2.01*phase))*
      Math.min(1,t/.021,(.234-t)/.172)
  }
  return raw
}

// A strip of loose goldwork catches the crown underneath it. Two tiny
// taps after the impact locate the wobble at the top of the head.
const crownSlip:Instrument=(hz,noise)=>{
  const raw=clang(hz,noise,232,[[630,.62,.044],[1183,.38,.059],[2231,.54,.046],[3576,.36,.062]],.13)
  const tap=clang(hz,noise,116,[[1594,.74,.026],[4177,.49,.037]],.079)
  const a=Math.round(.039*hz),b=Math.round(.086*hz)
  tap.forEach((x,i)=>{
    raw[i+a]+=.59*x
    raw[i+b]+=.39*x
  })
  return raw
}

export const royalSounds={pickleJar,lidTwist,sealingPing,blindRoll,blindSpring,buckleDown,heave,crownSlip}
