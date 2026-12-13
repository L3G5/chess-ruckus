import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A watchman tries a single bark. A low rasp trails the first vowel.
const yardBark:Instrument=(hz,noise,band)=>{
  const out=air(hz,204,noise)
  const throat=band(out,582,299)
  let pulse=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,v=t/.204
    pulse+=tau*(197+96*windowed(v,.216,.222)-91*v+11*noise())/hz
    const rasp=Math.sin(pulse*2.99+.29*Math.sin(9*pulse))+.68*Math.sin(5*pulse)
    const vowel=.47*Math.sin(pulse)+.23*Math.sin(2*pulse)+.31*rasp
    out[i]=(vowel+.26*throat[i]+.14*out[i])*
      Math.min(1,19*v,2*(1-v))*(.66+.31*Math.sin(pulse*.35))
  }
  return out
}

// The cork inside the ball rattles once on each squash and release.
const ballValve:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,132,[[246,.51,.015],[493,.29,.024],[1013,.22,.012]],.18)
  let tone=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    tone+=tau*(727+264*windowed(t,.058,.039)+54*Math.sin(t*43))/hz
    out[i]+=.33*windowed(t,.057,.05)*(Math.sin(tone)+.39*Math.sin(2*tone))
  }
  return out
}
const placard:Instrument=(hz,noise)=>clang(hz,noise,131,[
  [297,.39,.036],[703,.56,.023],[978,.51,.021],[2733,.19,.012],
],.49)

// The stork clacks its bill in pairs. The second contact is softer.
const billClack:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,151,[[942,.47,.008],[1628,.48,.013],[3765,.38,.007]],.37)
  const tail=clang(hz,noise,76,[[752,.37,.012],[1717,.37,.009],[3246,.15,.014]],.31)
  const gap=Math.round((.057+noise()*.005)*hz)
  for(let i=0;i<tail.length;i++)out[gap+i]+=tail[i]
  return out
}

const mailWing:Instrument=(hz,noise,band)=>{
  const airship=air(hz,225,noise)
  const down=band(airship,463,341),up=band(airship,1533,885)
  for(let i=0;i<airship.length;i++){
    const t=i/hz
    airship[i]=down[i]*windowed(t,.083,.08)+up[i]*windowed(t,.154,.066)*.62
  }
  return airship
}

// Brushing wet paint, followed by an equally wet palm print.
const bristles:Instrument=(hz,noise,band)=>{
  const out=air(hz,203,noise),rake=band(out,2212,913)
  let comb=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    comb+=(99+38*Math.sin(t*17)+noise()*13)/hz
    const gate=.26+.53*Math.exp(-3.85*(comb%1))
    out[i]=windowed(t,.103,.098)*gate*(.51*out[i]+.68*rake[i])
  }
  return out
}
const greenPrint:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,121,[[307,.56,.018],[674,.25,.017]],.35)
  const slap=band(air(hz,121,noise),983,734)
  let suction=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    suction+=tau*(351+377*windowed(t,.057,.039))/hz
    out[i]+=.67*slap[i]*windowed(t,.016,.016)+.34*Math.sin(suction)*windowed(t,.04,.035)
  }
  return out
}

export const rookStorySounds={yardBark,ballValve,placard,billClack,mailWing,bristles,greenPrint}
