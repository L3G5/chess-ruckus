// Pass all the new sounds through the same deterministic noise generator,
// normalization and tiny two-take sample cache as every other prop.
type Instrument=(hz:number, noise:()=>number, band:(x:Float32Array,f:number,width:number)=>Float32Array)=>Float32Array
const tau=2*Math.PI
const rise=(n:number)=>Math.min(1,Math.max(0,n))
const tent=(t:number,center:number,width:number)=>Math.max(0,1-Math.abs(t-center)/width)

export const tieSounds={
  // The nap of the roller slowly loads up with paint. Each turn leaves
  // a little line of bubbles. Let it sound a bit wetter on the second coat.
  paintRoll(hz,noise,band){
    const grain=new Float32Array(Math.ceil(.289*hz)).map(noise)
    const nap=band(grain,696,498),wet=band(grain,1860,1260)
    let bead=0
    for(let i=0;i<nap.length;i++){
      const t=i/hz
      bead*=.967
      if(noise()>.992)bead+=.5+.49*noise()
      const pressure=Math.sqrt(tent(t,.133,.137))*(.75+.25*Math.cos(63*t))
      nap[i]=pressure*(nap[i]+(.19+bead)*wet[i])
    }
    return nap
  },
  // One sticky sole. A rising squeak stops the instant the foot is free.
  peel(hz,noise,band){
    const out=band(new Float32Array(Math.ceil(.143*hz)).map(noise),1210,570)
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz,u=rise(t/.089)
      phase+=tau*(280+540*u*u+40*noise())/hz
      const pull=rise(t/.022)*rise((.093-t)/.008)
      const snap=t<.091?0:Math.exp(-126*(t-.091))
      out[i]=pull*(.18*out[i]+.17*Math.sin(phase)+.066*Math.sin(2*phase))+
        snap*(.78*Math.sin(tau*471*(t-.091))+.36*out[i])
    }
    return out
  },
  // Two notes on a rather old accordion. The pickup skips back into
  // precisely the same bit of crackle on all three passes.
  stuckRecord(hz,noise,band){
    const out=band(new Float32Array(Math.ceil(.222*hz)).map(noise),1340,1160)
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const first=t<.074
      const speed=1+.008*Math.sin(31*t)-.43*rise((t-.145)/.029)
      phase+=tau*speed*(first?293.66:369.99)/hz
      const note=rise(t/.007)*rise((.17-t)/.01)*(1-.73*tent(t,.074,.008))
      const reed=.59*Math.sin(phase)+.22*Math.sin(2*phase+.27)+.12*Math.sin(3*phase)+.35*Math.sin(1.009*phase)
      const skip=tent(t,.17,.004)+.61*tent(t,.178,.006)+.26*tent(t,.191,.004)
      out[i]=.81*note*reed+out[i]*(.05+1.25*skip)
    }
    return out
  },
  breathPuff(hz,noise,band){
    const raw=new Float32Array(Math.ceil(.296*hz)).map(noise)
    const low=band(raw,473,317),high=band(raw,1377,721)
    for(let i=0;i<raw.length;i++){
      const t=i/hz,u=i/raw.length
      const air=rise(u*6)*rise((1-u)*2.3)
      raw[i]=air*(low[i]*(1-u)+.64*high[i]*(.34+u))*(.79+.19*Math.sin(t*54))
    }
    return raw
  },
  wick(hz,noise,band){
    const out=band(new Float32Array(Math.ceil(.139*hz)).map(noise),1960,1680)
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      phase+=tau*(674+701*(1-Math.exp(-t*71)))/hz
      out[i]=.43*out[i]*Math.exp(-t*90)+.42*Math.sin(phase)*Math.exp(-t*26)
    }
    return out
  },
  tinyWings(hz,noise,band){
    const out=band(new Float32Array(Math.ceil(.228*hz)).map(noise),2114,937)
    const wing=band(out,1584,380)
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const up=tent(t,.019,.019)+.84*tent(t,.089,.023)+.54*tent(t,.162,.026)
      const down=tent(t,.043,.016)+.79*tent(t,.117,.013)+.44*tent(t,.195,.013)
      const buzz=Math.sin(tau*(304+174*t)*t)+.38*Math.sin(tau*(542-319*t)*t)
      out[i]=out[i]*up+wing[i]*(up+.79*down)+.078*buzz*(up+down)
    }
    return out
  },
} satisfies Record<string,Instrument>
