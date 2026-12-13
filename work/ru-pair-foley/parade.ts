import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The prize changes hands in midair. Three clusters of leaves rub in
// quick succession, then the stem meets the conductor's palm.
const carrotTop:Instrument=(hz,noise,band)=>{
  const out=air(hz,162,noise)
  const leaves=band(out,3178,1010),pit=band(out,794,654)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const brush=windowed(t,.04,.034)+.77*windowed(t,.087,.029)+.52*windowed(t,.118,.041)
    out[i]=brush*(.6*leaves[i]+.28*pit[i])*(.58+.42*Math.cos(717*t))
  }
  return out
}

// Two edges of one boot. A hollow cup for the toe, a much narrower
// strike for the heel. Leave the last beat of the march a bit heavier.
const redBoot:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,194,[[175,.55,.032],[516,.91,.027],[788,.45,.022],[1349,.32,.018]],.31)
  const sole=clang(hz,noise,124,[[265,.42,.024],[645,.64,.029],[1818,.58,.011]],.41)
  const start=Math.round((.039+.005*noise())*hz)
  for(let i=0;i<sole.length;i++)out[start+i]+=sole[i]*.84
  return out
}

// A single breath of pageantry. The higher brass note overshoots then
// settles just as the queen reaches the top of the split.
const fanfare:Instrument=(hz,noise,band)=>{
  const out=air(hz,233,noise)
  const lip=band(out,930,646)
  // The tip of the boot plucks the baton out of the conductor's hand.
  const pluck=clang(hz,noise,128,[[587,1.9,.046],[1171,1.21,.025],[1785,.88,.019],[2400,.38,.011]],.58)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const first=windowed(t,.04,.04)
    const held=Math.max(0,Math.min(1,(t-.072)*71,(.222-t)*15))
    const f=t<.072?294-14*Math.exp(-171*t):441+27*Math.exp(-57*(t-.072))+2.1*Math.sin(t*43)
    phase+=tau*f/hz
    const pressure=.61*first+held
    let brass=0
    for(let k=1;k<=8;k++)brass+=Math.sin(phase*k)*Math.pow(.46+.36*pressure,k)
    out[i]=(pluck[i]??0)+pressure*(brass+.076*lip[i])
  }
  return out
}

// A carrot snaps across its core first. A few wet strings part later.
const carrotSnap:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,218,[[311,.88,.024],[757,.68,.012],[2028,.37,.008]],.59)
  const fibers=band(air(hz,218,noise),1728,1122)
  for(let j=0;j<12;j++){
    const start=Math.round((.005+j*.012+.004*noise())*hz)
    const bite=clang(hz,noise,53,[[786+noise()*314,.78,.007],[1795+noise()*401,.59,.004]],.53)
    for(let i=0;i<bite.length;i++){
      const pull=fibers[start+i]*Math.exp(-i*116/hz)
      out[start+i]+=(.64*pull+.86*bite[i])*(1-.054*j)
    }
  }
  return out
}

export const paradeSounds={carrotTop,redBoot,fanfare,carrotSnap}
