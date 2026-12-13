import {air,clang,tau,windowed,type Instrument} from '../ru-move-foley/sound'

// Each click of the pawl gets further from the previous one as the
// striped float locks the reel. A bent string slides up behind it.
const tautLine:Instrument=(hz,noise,band)=>{
  const out=air(hz,232,noise),spin=band(out,1415,317)
  const tune=.98+.03*noise()
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    phase+=tau*tune*(274+261/(1+Math.exp(-86*(t-.064)))+12*Math.sin(165*t))/hz
    const line=Math.sin(phase)+.32*Math.sin(2.03*phase)+.08*Math.sin(4.012*phase)
    const tension=windowed(t,.095,.082)**2
    out[i]=.88*tension*line+spin[i]*windowed(t,.069,.069)*.25
  }
  for(const [j,mark] of [0,.009,.021,.037,.061,.101].entries()){
    const k=Math.round(hz*mark)
    const catchIt=clang(hz,noise,35,[[871,.4,.009],[1223,.57,.006],[2497,.33,.004]],.6)
    for(let i=0;i<catchIt.length;i++)out[k+i]+=catchIt[i]*(.71+.09*j)
  }
  return out
}

// A wet flick of the tail and several tiny rings of water with
// different sizes. All the ripples get shorter as they get smaller.
const wetFin:Instrument=(hz,noise,band)=>{
  const out=air(hz,178,noise),splatter=band(out,2720,1126)
  for(let i=0;i<out.length;i++){
    const t=i/hz
    out[i]=.9*splatter[i]*windowed(t,.021,.02)+.6*out[i]*Math.exp(-t*140)
  }
  for(let j=0;j<17;j++){
    const frequency=520+(1+noise())*934,mark=(1+noise())**2*.031
    const size=471/frequency,ring=1/size*64
    for(let i=Math.round(hz*mark);i<out.length;i++){
      const t=i/hz-mark
      out[i]+=size*Math.exp(-ring*t)*Math.sin(tau*t*frequency*(.87+.42*(1-Math.exp(-t*87))))
    }
  }
  return out
}

// Two little locks on the gallery. Both strike oak, but the upper
// one has a brass stop. The catch at the sill follows the first click.
const storey:Instrument=(hz,noise)=>{
  const out=clang(hz,noise,149,[[167,.9,.019],[391,.67,.024],[977,.78,.013],[2049,.45,.009]],.37)
  const lag=Math.round((.012+.002*noise())*hz)
  const latch=clang(hz,noise,125,[[739,.57,.028],[1533,.21,.018],[3034,.23,.014]],.63)
  for(let i=0;i<latch.length;i++)out[lag+i]+=latch[i]
  return out
}

// A wooden turnstile. The spokes pass the camera faster and faster
// then coast to a halt. The last one catches on the way through.
const roundDoor:Instrument=(hz,noise,band)=>{
  const out=air(hz,238,noise)
  const wood=band(out,521,307),airflow=band(out,1803,622)
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const speed=windowed(t,.086,.139)
    phase+=tau*(10+speed*17)/hz
    const brush=(.5+.5*Math.sin(phase))**4
    out[i]=speed*(wood[i]*.9*brush+.37*airflow[i]*(1-brush))
  }
  const stop=clang(hz,noise,49,[[179,.8,.014],[421,.61,.013],[1113,.41,.004]],.4)
  for(let i=0;i<stop.length;i++)out[i+Math.round(.188*hz)]+=1.53*stop[i]
  return out
}

export const balconySounds={tautLine,wetFin,storey,roundDoor}
