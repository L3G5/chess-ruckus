import {type Instrument,air,clang,tau,windowed} from '../ru-move-foley/sound'

// The medals come off the same ribbon. Their shapes and weights disagree.
const disc:Instrument=(hz,noise)=>clang(hz,noise,125,[[1097,.65,.033],[1372,1,.029],[1715,.7,.023],[3287,.31,.019]],.34)

export const kingSounds={
  medal:disc,
  // A load of brass lands in the velvet lining. Two little decorations
  // which were already in place strike each other a little later.
  decoration(hz,noise,band){
    const out=clang(hz,noise,204,[[146,1,.026],[263,.7,.031],[296,.36,.027],[799,.74,.059],[1753,.51,.031]],.31)
    const second=disc(hz,noise,band)
    const d=Math.round(.024*hz)
    for(let i=0;i<second.length;i++){
      out[i+d]+=.58*second[i]
      out[i+2*d]+=.42*second[i]
    }
    return out
  },
  // An old brass compass. A thin pointer rattles round a thick case,
  // accelerates, slows and wavers on either side of north.
  north(hz,noise,band){
    const out=band(air(hz,235,noise),1826,805)
    const centre=1176+noise()*27
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const pulse=windowed(t,.115,.112)
      const teeth=.5+.5*Math.cos(tau*(23*t+93*t*t))
      phase+=tau/hz*(centre-321*pulse+119*Math.sin(98*t))
      out[i]=pulse**1.5*(out[i]*teeth**4+.55*Math.sin(phase)*teeth+.31*Math.sin(2.33*phase))
    }
    return out
  },
  // A soft fingertip lands on the compass glass. Nothing left to debate.
  compassTap(hz,noise){
    return clang(hz,noise,94,[[491,.68,.015],[968,.82,.016],[1965,.43,.011],[2264,.35,.021]],.52)
  },
  // Wool almost swallows a test step. The march has quite another weight.
  feltStep(hz,noise,band){
    const raw=air(hz,130,noise)
    const base=band(raw,116,196),soft=band(raw,541,416)
    for(let i=0;i<base.length;i++){
      const t=i/hz
      const contact=windowed(t,.011,.018)
      const thud=Math.sin(tau*(159-464*t)*t)*Math.exp(-t*47)
      base[i]=base[i]*.6*contact+soft[i]*.62*windowed(t,.016,.082)**1.6+thud
    }
    return base
  },
  // New rubber changes pitch as the toe pulls away.
  galosh(hz,noise,band){
    const out=band(air(hz,101,noise),1058,577)
    const start=468+noise()*45
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(start+351*windowed(t,.046,.039)+36*Math.sin(412*t))
      out[i]=windowed(t,.043,.046)*(.135*out[i]+Math.sin(phase)+.18*Math.sin(2*phase))
    }
    return out
  },
  // The ribs have two stops. The safety catch is much more dignified
  // than the noise of the fabric coming back over the spokes.
  canopy(hz,noise,band){
    const gust=band(air(hz,172,noise),280,316)
    const out=clang(hz,noise,172,[[567,.66,.012],[967,.41,.012],[2087,.83,.018]],.39)
    const d=Math.ceil(.027*hz)
    for(let i=out.length-1;i>=0;i--){
      const t=i/hz
      const click=i>=d?out[i-d]:0
      out[i]=click+.7*gust[i]*windowed(t,.035,.049)**1.8
    }
    return out
  },
  wind(hz,noise,band){
    const raw=air(hz,218,noise)
    const out=band(raw,286,236),top=band(raw,956,641)
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const breathe=windowed(t,.123,.107)
      phase+=tau/hz*(306+304*breathe+23*Math.sin(88*t))
      out[i]=breathe**1.27*(.83*out[i]+.47*top[i]+.45*Math.sin(phase))
    }
    return out
  },
  inversion(hz,noise,band){
    const raw=air(hz,193,noise)
    const out=band(raw,1261,904),boom=band(raw,148,195)
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const edge=windowed(t,.018,.018)
      const snap=t>.016?Math.exp(-37*(t-.016)):0
      const vibrate=t>.026?Math.exp(-26*(t-.026)):0
      phase+=tau/hz*(124+472*snap)
      out[i]=out[i]*.66*edge+.87*snap*(Math.sin(phase)+.69*boom[i])
        +vibrate*(.46*Math.sin(tau*395*t)+.32*Math.sin(tau*552*t))
    }
    return out
  },
} satisfies Record<string,Instrument>
