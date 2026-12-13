import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// A sleeve is shaken down twice, first when the king notices the bare
// buttonhole and next when he holds out the other wrist.
const sleeveSnap:Instrument=(hz,noise,band)=>{
  const out=air(hz,153,noise)
  const rustle=band(out,1834,963),linen=band(out,479,205)
  const edge=.081+.012*noise()
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const swing=.42*windowed(t,.055,.053)+.94*windowed(t,edge,.02)
    out[i]=(.61*linen[i]+.43*rustle[i]+.177*out[i])*swing+
      .328*Math.sin(tau*235*t)*windowed(t,edge+.004,.026)
  }
  return out
}

// Paired springy pops, as from the lips of a bottle. The hussar
// is so pleased with himself he overdoes the second one.
const toothPop:Instrument=(hz,noise,band)=>{
  const out=air(hz,167,noise)
  const fizz=band(out,2649,1476)
  let pop=0
  const lift=.033+noise()*.003
  for(let i=0;i<out.length;i++){
    const t=i/hz
    pop+=tau*(237+526*Math.min(1,t/lift))/hz
    out[i]=.31*fizz[i]*windowed(t,.079,.086)+
      (.683*Math.sin(pop)+.199*Math.sin(2.13*pop)+.216*out[i])*windowed(t,.023,.022)
  }
  return out
}

// The enamel hits gold a moment before the catch closes on the back.
const royalCuff:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,225,[[784,.34,.07],[1587,.5,.068],[2941,.31,.045],[3132,.21,.026]],.31)
  const post=clang(hz,noise,114,[[519,.47,.019],[2898,.18,.014]],.259)
  const at=Math.round(hz*(.038+.002*noise()))
  for(let i=0;i<post.length;i++)out[i+at]+=post[i]
  return out
}

const tinkly:Instrument=(hz,noise)=>{
  const out=new Float32Array(Math.round(hz*.237))
  // Light runs across the three tiny jewels on a crown.
  for(const [i,pitch] of [1568,1976,2349].entries()){
    const note=clang(hz,noise,132,[[pitch,.51,.044],[2.015*pitch,.184,.023]],.081)
    const at=Math.round(hz*(.041+.005*noise())*i)
    for(let j=0;j<note.length;j++)out[j+at]+=note[j]
  }
  return out
}

export const molarSounds={sleeveSnap,toothPop,royalCuff,tinkly}
