import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// The first three coins land on a palm. They keep a bright edge but
// never quite finish ringing. Each new arrival chokes the one before.
const pocketPenny:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,161,[[625,.48,.021],[1355,.87,.047],[2788,.44,.028],[4415,.26,.023]],.21)
  const rim=clang(hz,noise,82,[[986,.27,.023],[1797,.29,.021],[3272,.36,.013]],.27)
  const at=Math.round(hz*(.036+.0027*noise()))
  for(let i=0;i<rim.length;i++)out[at+i]+=rim[i]
  return out
}

// A tiny ring is inflated very quickly. Keep the upper partial on the
// original path a fraction longer so that the two pitches slide past.
const coinGrow:Instrument=(hz,noise,band)=>{
  const out=air(hz,228,noise),shine=band(out,3270,1404)
  let a=0,b=0
  for(let i=0;i<out.length;i++){
    const t=i/hz,x=t/.228
    a+=tau*(179+1437*(1-x)**3)/hz
    b+=tau*(218+2111*(1-x)**2)/hz
    const spin=.49*Math.sin(a)+.17*Math.sin(a*2.5)+.19*Math.sin(b)
    out[i]=(spin+.37*shine[i])*(.69+.31*Math.cos(t*(212-340*t)))*Math.min(1,t*28,(.228-t)*12)
  }
  return out
}

// The penny in the bishop’s hands is a very different size. Wobbling
// modes follow the lip of a brass gong rather than a handheld bell.
const giantPenny:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,239,[[162,.87,.146],[319,.61,.117],[422,.42,.131],[728,.28,.102],[1285,.23,.079]],.33)
  const tuning=1+.012*noise()
  let a=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    a+=tau*tuning*(267-104*(1-Math.exp(-12*t))+12*Math.sin(74*t))/hz
    out[i]+=(.58*Math.sin(a)+.36*Math.sin(a*3.216))*Math.exp(-10*t)
  }
  return out
}

const coverEar:Instrument=(hz,noise,band)=>{
  const out=clang(hz,noise,138,[[206,.64,.026],[361,.38,.019],[1205,.18,.009]],.227)
  const palm=band(air(hz,138,noise),737,438)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]+=palm[i]*(1.27*windowed(t,.036,.036)+.41*windowed(t,.087,.037))
  }
  return out
}
export const refundSounds={pocketPenny,coinGrow,giantPenny,coverEar}
