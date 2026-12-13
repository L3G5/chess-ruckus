import {type Instrument,air,clang,tau,windowed} from '../ru-move-foley/sound'

export const pawnSounds={
  // A little quack of feedback when the horn reaches the wrong ear.
  // Keep the pressure low and the pitch moving, especially on headphones.
  squawk(hz,noise,band){
    const out=band(air(hz,139,noise),973,560)
    let phase=0
    const centre=646+noise()*29
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(centre+349*windowed(t,.048,.045)-148*windowed(t,.091,.041))
      const gate=Math.min(1,t*74)*windowed(t,.047,.087)**2
      out[i]=gate*(.13*out[i]+Math.sin(phase)+.26*Math.sin(2.05*phase))
    }
    return out
  },
  // Individual folds brush each other in a short, accelerating turn.
  pleats(hz,noise,band){
    const raw=air(hz,202,noise)
    const out=band(raw,1216,824),edges=band(raw,3050,1650)
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const folds=.7+.3*Math.cos(tau*t*(25+114*t))
      out[i]=windowed(t,.091,.1)**1.4*(out[i]+.72*edges[i]*folds)*folds
    }
    return out
  },
  // String coming taut, then a clean snap from the little brass hook.
  ribbon(hz,noise,band){
    const out=band(air(hz,111,noise),1870,1190)
    let phase=0
    const tension=637+noise()*28
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(tension+386*Math.exp(-t*68))
      out[i]=out[i]*Math.exp(-233*t)+Math.sin(phase)*Math.exp(-46*t)
    }
    return out
  },
  // The heavy one tinkles, the tiny one has a deep cast-iron clunk.
  teaBell(hz,noise){
    return clang(hz,noise,194,[[932,1,.046],[941,.4,.037],[1883,.25,.021],[3151,.27,.017]],.29)
  },
  ironDrop(hz,noise){
    return clang(hz,noise,174,[[116,1,.034],[180,.68,.024],[393,.51,.042],[697,.4,.02],[1287,.22,.01]],.89)
  },
  // Wheels over an uneven track, a sticking roller, then a very proper
  // bell sounding after both doors have left the car.
  doorTrack(hz,noise,band){
    const out=band(air(hz,167,noise),344,272)
    let phase=0
    const rise=209+noise()*11
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(rise+396*t+20*Math.sin(79*t))
      const wheel=.68+.32*Math.sin(tau*t*(18+122*t))
      const brake=windowed(t,.121,.042)
      out[i]=wheel*windowed(t,.088,.092)*out[i]+.89*brake*Math.sin(phase)
    }
    return out
  },
  liftChime(hz,noise){
    return clang(hz,noise,228,[[585,.68,.047],[742,.91,.053],[747,.33,.051],[1862,.16,.02]],.21)
  },
} satisfies Record<string,Instrument>
