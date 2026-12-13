import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// B♭3 is the actual note requested by the rook. Let the hinge chatter
// against it. A fresh take alters the friction, never the tuning.
export const hingePitch=440*2**(-11/12)
const hingeFlat:Instrument=(hz,noise,band)=>{
  const out=air(hz,238,noise)
  const rub=band(out,1067,212)
  const stick=24+4*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const phase=tau*t*hingePitch
    const wood=Math.sin(phase)+.57*Math.sin(phase*2)+.41*Math.sin(phase*3)+.32*Math.sin(phase*5)
    const skip=.48+.52*(.5+.5*Math.cos(tau*(stick*t+47*t*t)))**3
    out[i]=(wood*skip+.2*rub[i])*Math.min(1,64*t,(.238-t)*22)*(.69+.31*windowed(t,.092,.103))
  }
  return out
}

// Brass shoe against oak. The oak speaks first and the high ring lasts
// long enough for the key to start falling out of the lock.
const shoeOnOak:Instrument=(hz,noise)=>clang(hz,noise,237,[
  [152,.78,.017],[315,.66,.023],[717,.46,.059],[1565,.34,.091],[2559,.21,.077],[3840,.1,.063],
],.61)

// Seven boards slap the frame one after another. The outside chain
// overshoots and knocks twice against the iron mounting.
const slamGate:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,231,[[103,.79,.053],[167,.83,.026],[494,.41,.024]],.32)
  for(let j=0;j<9;j++){
    const plate=j>6
    const start=Math.floor(hz*(plate?(j===7?.078:.132):j*(.004+.002*noise())))
    const ring=plate?
      clang(hz,noise,93,[[1194,.41,.035],[2279,.19,.022],[3508,.27,.013]],.41):
      clang(hz,noise,105,[[195+24*j,.32,.026],[487+39*j,.33,.02],[978,.14,.018]],.4)
    for(let i=0;i<ring.length;i++)out[start+i]+=ring[i]*(j===8?.58:1)
  }
  return out
}

// An escaped key jangles against a second ring in the knight's hand.
const looseKey:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,235,[[1003,.53,.042],[1667,.76,.054],[3160,.41,.042]],.37)
  for(const [j,at] of [.031,.094,.137].entries()){
    const spark=clang(hz,noise,95,[[1745,.55,.039],[2381,.57,.042],[3632,.41,.036]],.28)
    const start=Math.round(at*hz)
    for(let i=0;i<spark.length;i++)out[start+i]+=spark[i]*(j===1?.82:.53)
  }
  return out
}

export const fortressSounds={hingeFlat,shoeOnOak,slamGate,looseKey}
