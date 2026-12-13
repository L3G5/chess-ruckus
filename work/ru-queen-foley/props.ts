import {type Instrument,air,clang,tau,windowed} from '../ru-move-foley/sound'

// Brush three courses with a bare finger. The high course speaks just
// behind two almost identical drones. A short body knock precedes the
// sustained note and the upper partials die first.
const brush=(top:number):Instrument=>(hz,noise,band)=>{
  const out=band(air(hz,234,noise),1900,1250)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]=out[i]*.42*Math.exp(-193*t)+.58*Math.sin(t*tau*197)*Math.exp(-120*t)
  }
  const offset=.007+.0005*noise()
  for(const [k,f] of [329.63,331.12,top].entries()){
    const start=Math.floor(hz*offset*k)
    const touched=.136+noise()*.015
    const tone=f*(1+noise()*.00075)
    const weight=k===2?1.27:.74
    for(let j=1;j<=7;j++){
      const ring=.082/(1+.23*j)
      const size=weight*Math.sin(Math.PI*j*touched)/j**.8
      const w=tau*tone*j*(1+.000071*j*j)
      for(let i=start;i<out.length;i++){
        const t=(i-start)/hz
        out[i]+=size*Math.sin(w*t)*Math.exp(-t/ring)
      }
    }
  }
  return out
}

// A pair of pit musicians take their cues from the two masks. The comedian
// gets a tiny recorder, the tragedian gets a collapsing reed note.
const maskTune=(sad:boolean):Instrument=>(hz,noise,band)=>{
  const out=band(air(hz,sad?196:151,noise),sad?763:1540,sad?302:722)
  const tune=1+.014*noise()
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const envelope=sad?windowed(t,.052,.139)*Math.min(1,t*119)
      :windowed(t,.029,.027)+.76*windowed(t,.084,.047)
    const note=sad?347-928*t+7*Math.sin(t*89):527+168*Math.min(1,t*11)
    phase+=tau/hz*tune*note
    out[i]=envelope*(.105*out[i]+Math.sin(phase)+(sad?.41:.145)*Math.sin(phase*2)+.091*Math.sin(phase*3))
  }
  return out
}
export const queenSounds={
  comedy:maskTune(false),tragedy:maskTune(true),
  // A papery whap with a hollow, pitched bottom.
  carton(hz,noise,band){
    const out=clang(hz,noise,109,[[202,1,.026],[419,.61,.011],[574,.32,.008]],.18)
    const rim=band(air(hz,109,noise),1462,1104)
    for(let i=0;i<out.length;i++){
      const t=i/hz
      out[i]+=.64*rim[i]*Math.exp(-117*t)+.44*rim[i]*windowed(t,.022,.019)
    }
    return out
  },
  // Each kernel pops at a different pitch. Little impacts on the way
  // back reuse the same short, hollow body much more quietly.
  kernel(hz,noise,band){
    const out=band(air(hz,72,noise),2741,1823)
    const tone=625+noise()*39
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(tone+704*Math.exp(-180*t))
      out[i]=.53*out[i]*Math.exp(-473*t)+Math.sin(phase)*Math.exp(-132*t)
    }
    return out
  },
  lowCourse:brush(440),middleCourse:brush(554.37),highCourse:brush(659.25),
  // After the last strum the ornament on the crown keeps vibrating.
  pearl(hz,noise){
    return clang(hz,noise,71,[[1762,.75,.008],[2740,.63,.009],[2974,.32,.011],[3613,.29,.01]],.57)
  },
  // First the fringe, then the body of the cloth catches the wind.
  fringe(hz,noise,band){
    const raw=air(hz,144,noise)
    const out=band(raw,2494,1470),body=band(raw,865,548)
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const fold=windowed(t,.048,.038)+.73*windowed(t,.089,.029)
      out[i]=fold*(body[i]+.74*out[i]*(1+.34*Math.sin(213*t)))
    }
    return out
  },
  silkSnap(hz,noise,band){
    const raw=air(hz,158,noise)
    const out=band(raw,323,240),edge=band(raw,1384,843)
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(723-420*windowed(t,.085,.091))
      const snap=t<.078?0:Math.exp(-91*(t-.078))
      out[i]=out[i]*.55*windowed(t,.081,.082)**2+
        (1.19*Math.sin(phase)+1.38*edge[i]+.26*raw[i])*snap
    }
    return out
  },
} satisfies Record<string,Instrument>
