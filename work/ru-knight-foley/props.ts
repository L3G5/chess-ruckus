import {type Instrument,air,clang,tau,windowed} from '../ru-move-foley/sound'

// Two reeds of different lengths sit in the paper curls. The paper
// unfurls before the pitch has settled. The blue one stays open longer.
const reed=(blue:boolean):Instrument=>(hz,noise,band)=>{
  const out=band(air(hz,blue?174:119,noise),1142,1417)
  const f0=(blue?426:654)+noise()*18
  let phase=0
  for(let i=0;i<out.length;i++){
    const t=i/hz
    const pressure=windowed(t,.049,.047)
    const held=windowed(t,blue?.087:.039,blue?.085:.062)
    phase+=tau/hz*(f0*(.84+.225*pressure+.124*held)+12*Math.sin(201*t)+6*noise())
    const body=Math.sin(phase)+.66*Math.sin(2*phase)+.23*Math.sin(3*phase)
    out[i]=Math.min(1,t*140)*(.133*out[i]+Math.tanh(body*1.76))*(.63*pressure+.69*held)
  }
  return out
}

export const knightSounds={
  redReed:reed(false),
  blueReed:reed(true),
  paperCurl(hz,noise,band){
    const out=band(air(hz,113,noise),1885,977)
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const bend=windowed(t,.065,.048)
      phase+=tau/hz*(358+417*bend+31*Math.sin(t*184))
      out[i]=bend**2*(.72*out[i]+.47*Math.sin(phase))
    }
    return out
  },
  // A ski edge skitters over the icy crust in irregular bursts.
  ski(hz,noise,band){
    const raw=air(hz,205,noise)
    const out=band(raw,1713,700),low=band(raw,542,620)
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const lean=windowed(t,.094,.094)
      const grain=.33+.67*(.5+.5*Math.sin(tau*t*(34+144*t)))**2
      phase+=tau/hz*(677+381*lean+39*noise())
      out[i]=lean**1.27*grain*(.81*low[i]+.67*out[i]+.146*Math.sin(phase))
    }
    return out
  },
  tips(hz,noise){
    return clang(hz,noise,103,[[411,.5,.02],[637,1,.029],[1054,.66,.014],[1907,.41,.011]],.57)
  },
  binding(hz,noise,band){
    const out=band(air(hz,174,noise),1715,836)
    let phase=0
    const tune=173+noise()*12
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const f=tune+336*Math.exp(-18*t)+133*Math.sin(147*t)*Math.exp(-12*t)
      phase+=tau/hz*f
      const tension=windowed(t,.038,.032)
      out[i]=(tension**1.64+.71*windowed(t,.053,.109)**1.3)*Math.min(1,86*t)
        *(.14*out[i]+Math.sin(phase)+.31*Math.sin(2.16*phase))
    }
    return out
  },
  // A stick on the head starts a pitched note. A few milliseconds
  // later the wires underneath rattle against the second membrane.
  snare(hz,noise,band){
    const raw=air(hz,127,noise)
    const wires=band(raw,2127,1954)
    const skin=band(raw,581,603)
    const resonant=189+noise()*5
    for(let i=0;i<raw.length;i++){
      const t=i/hz
      const body=Math.sin(tau*(resonant*t+.181*(1-Math.exp(-173*t))))
      const tail=t<.003?0:Math.exp(-42*(t-.003))
      raw[i]=Math.exp(-147*t)*(.29*raw[i]+.53*skin[i])+1.21*body*Math.exp(-38*t)
        +tail*(.61*wires[i]+.32*Math.sin(tau*271*t)+.225*Math.sin(tau*344*t))
    }
    return raw
  },
  muteDrum(hz,noise){
    return clang(hz,noise,111,[[131,1,.035],[251,.51,.024],[428,.42,.029]],.32)
  },
  axle(hz,noise){
    return clang(hz,noise,104,[[307,.53,.018],[827,.83,.026],[1613,1,.02],[2329,.43,.014]],.46)
  },
  // This weathercock has a hinge, a tin beak and an improbable crow.
  cockerel(hz,noise,band){
    const out=band(air(hz,249,noise),1982,1286)
    const base=454+noise()*14
    let phase=0
    for(let i=0;i<out.length;i++){
      const t=i/hz
      const a=windowed(t,.023,.021),b=windowed(t,.057,.022)
      const c=windowed(t,.094,.025),last=windowed(t,.164,.077)**.56
      phase+=tau/hz*(base+126*a+225*b+62*c+178*last+8*Math.sin(299*t)+6*noise())
      const note=Math.sin(phase)+.59*Math.sin(2*phase)+.34*Math.sin(3*phase)+.27*Math.sin(4*phase)
      out[i]=(.66*a+.943*b+.754*c+.78*last)*(.14*out[i]+Math.tanh(1.27*note))
    }
    return out
  },
} satisfies Record<string,Instrument>
