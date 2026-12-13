import {kingStorySounds} from './king-sounds'
import {queenStorySounds} from './queen-sounds'
import {rookStorySounds} from './rook-sounds'
import {bishopStorySounds} from './bishop-sounds'
import {pawnStorySounds} from './pawn-sounds'
import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The counterweight races to zero, ticking over the last four divisions.
const dialRun:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,211,[[363,.43,.019],[1342,.56,.015],[3804,.15,.011]],.18)
  for(const [i,at] of [.018,.041,.066,.096,.131].entries()){
    const edge=clang(hz,noise,77,[[625+58*i,.48,.013],[1603,.56,.015],[2181,.29,.01]],.21)
    const start=Math.round(hz*(at+.002*noise()))
    for(let j=0;j<edge.length;j++)out[start+j]+=edge[j]*(.91-.069*i)
  }
  return out
}

const iceCrack:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,159,[[782,.52,.011],[1927,.63,.017],[3166,.43,.01]],.42)
  const brittle=band(air(hz,159,noise),3635,1752)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=(windowed(t,.017,.009)+.63*windowed(t,.038,.018)+.44*windowed(t,.089,.012))*brittle[i]
  }
  return out
}

// The air hisses as the cord clears the hooves. A higher whistle follows
// the faster part of the turn just behind the rider's ears.
const cordAir:Instrument=(hz,noise,band)=>{
  const out=air(hz,199,noise)
  const braid=band(out,3139,1347)
  const breath=band(out,1358,908)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.199
    phase+=tau*(743+375*Math.sin(Math.PI*x))/hz
    const hiss=.147*Math.sin(phase)+.87*braid[i]+.71*breath[i]
    out[i]=hiss*(.78+.22*Math.sin(t*259))*Math.sin(Math.PI*x)**1.92
  }
  return out
}

const cordTwist:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,222,[[504,.36,.044],[1197,.27,.024],[2366,.21,.019]],.251)
  let a=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    a+=tau*(319+184*Math.exp(-14*t)+72*Math.sin(63*t)*Math.exp(-18*t))/hz
    out[i]+=(.55*Math.sin(a)+.25*Math.sin(2*a)+.17*Math.sin(3.02*a))*Math.exp(-17*t)
  }
  return out
}

export const storySounds={...kingStorySounds,...queenStorySounds,...rookStorySounds,...bishopStorySounds,...pawnStorySounds,dialRun,iceCrack,cordAir,cordTwist}
