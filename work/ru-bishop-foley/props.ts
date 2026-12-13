import {type Instrument,air,clang,tau,windowed} from '../ru-move-foley/sound'

/** A thin flare amplifies both ends of the conversation. The floor has
 * quite a lot to say. Leave a beat of silence after the first question. */
export const bishopSounds={
  flare(hz,noise){
    return clang(hz,noise,139,[[274,.29,.024],[511,.93,.03],[897,1,.039],[1903,.44,.031]],.47)
  },
  floorProbe(hz,noise){
    return clang(hz,noise,109,[[155,1,.029],[277,.78,.026],[668,.14,.027],[1176,.48,.019]],.36)
  },
  brassReply(hz,noise,band){
    const reed=band(air(hz,195,noise),950,446)
    const fundamental=183+noise()*7
    let phase=0
    for(let i=0;i<reed.length;i++){
      const t=i/hz
      const puff=windowed(t,.034,.033)**.74
      const tail=windowed(t,.07,.121)**.7
      phase+=tau/hz*(fundamental+86*puff-73*t*t*22+noise()*3)
      const tone=Math.sin(phase)+.67*Math.sin(2*phase)+.35*Math.sin(3*phase)
      reed[i]=(.735*puff+.67*tail)*(.22*reed[i]+Math.tanh(2.86*tone))
    }
    return reed
  },
  // Each stroke leaves a stiff cloth squeak in a different place.
  polish(hz,noise,band){
    const raw=air(hz,107,noise)
    const out=band(raw,1157,860),rub=band(raw,343,297)
    const pitch=686+47*noise()
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const pressure=windowed(t,.049,.049)
      phase+=tau/hz*(pitch+357*pressure+31*Math.sin(t*288))
      out[i]=pressure*(.37*out[i]+rub[i]+.32*pressure**2*Math.sin(phase))
    }
    return out
  },
  glint(hz,noise){
    return clang(hz,noise,228,[[1309,.76,.062],[1639,1,.071],[2625,.23,.051],[2970,.37,.035]],.03)
  },
  // A wobble speeds up the near side on each pass of the hoop.
  twirl(hz,noise,band){
    const out=band(air(hz,124,noise),1561,932)
    let phase=0
    const spin=1194+noise()*26
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau/hz*(spin+161*Math.sin(48*t+.75)+4*noise())
      out[i]=windowed(t,.058,.058)**1.6*(.58*out[i]+.57*Math.sin(phase)+.112*Math.sin(2.19*phase))
    }
    return out
  },
  // A wool mitten lands with a softer, longer snap than a bare hand.
  wool(hz,noise,band){
    const raw=air(hz,103,noise)
    const out=band(raw,332,526),brush=band(raw,1405,706)
    for(let i=0;i<out.length;i++){
      const t=i/hz
      out[i]=.83*out[i]*windowed(t,.014,.026)+.33*brush[i]*windowed(t,.018,.064)**2
        +Math.sin(tau*t*(215-485*t))*Math.exp(-52*t)
    }
    return out
  },
  earPop(hz,noise,band){
    const out=band(air(hz,183,noise),1303,414)
    const base=327+noise()*16
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const twang=539*Math.sin(86*t-.97)*Math.exp(-17*t)
      phase+=tau/hz*(base+193*Math.sin(24*t)+twang)
      out[i]=windowed(t,.044,.129)**2*Math.min(1,157*t)*(.11*out[i]+Math.sin(phase)+.28*Math.sin(2*phase))
    }
    return out
  },
  // Each new section of the plinth ratchets out and catches on a stop.
  plinth(hz,noise,band){
    const out=band(air(hz,181,noise),991,348)
    const stop=clang(hz,noise,84,[[226,.84,.019],[686,1,.018],[911,.37,.027],[1789,.33,.022]],.32)
    const end=Math.round(.096*hz)
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const clicks=(.5+.5*Math.cos(tau*t*(48+257*t)))**5
      const snap=stop[i-end]||0
      out[i]=snap+1.85*out[i]*clicks*windowed(t,.061,.059)
    }
    return out
  },
} satisfies Record<string,Instrument>
